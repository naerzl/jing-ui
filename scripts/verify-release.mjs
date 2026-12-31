import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import {
  extractChangelogSection,
  readVersion,
  runVersionRefSync,
} from './lib/version-refs.mjs'

const root = process.cwd()
const args = process.argv.slice(2)

function readOption(name) {
  const prefix = `--${name}=`
  const withEquals = args.find((arg) => arg.startsWith(prefix))
  if (withEquals) return withEquals.slice(prefix.length)
  const index = args.indexOf(`--${name}`)
  if (index !== -1 && index + 1 < args.length) return args[index + 1]
  return undefined
}

const offline = args.includes('--offline')
const preRelease = args.includes('--pre-release')
const notesFile = readOption('notes-file')
const remote = readOption('remote') ?? 'origin'

const failures = []
const notices = []

function pass(message) {
  console.log(`[ok] ${message}`)
}

function skip(message) {
  notices.push(message)
  console.log(`[skip] ${message}`)
}

function fail(message) {
  failures.push(message)
  console.log(`[fail] ${message}`)
}

function run(command, commandArgs, options = {}) {
  return spawnSync(command, commandArgs, {
    cwd: root,
    encoding: 'utf8',
    timeout: options.timeout ?? 20_000,
    env: {
      ...process.env,
      GIT_TERMINAL_PROMPT: '0',
      GH_PROMPT_DISABLED: '1',
      GH_NO_UPDATE_NOTIFIER: '1',
    },
  })
}

function firstLine(result) {
  return `${result.stdout ?? ''}${result.stderr ?? ''}`
    .trim()
    .split('\n')
    .find((line) => line.trim().length > 0)
}

const version = readVersion(root)
const tag = `v${version}`
console.log(`发布校验：${tag}`)

const packageJson = JSON.parse(
  readFileSync(path.join(root, 'package.json'), 'utf8'),
)
pass(`package.json 版本为 ${packageJson.version}`)

let changelogSection
const changelogPath = path.join(root, 'CHANGELOG.md')
if (!existsSync(changelogPath)) {
  fail('缺少 CHANGELOG.md')
} else {
  const changelog = readFileSync(changelogPath, 'utf8')
  changelogSection = extractChangelogSection(changelog, version)
  if (!changelogSection) {
    fail(`CHANGELOG.md 缺少 ## ${version} 条目`)
  } else if (changelogSection.body.length === 0) {
    fail(`CHANGELOG.md 的 ## ${version} 条目为空`)
  } else {
    pass(`CHANGELOG.md 包含 ## ${version} 条目`)
  }
}

const syncResult = runVersionRefSync({ root, checkOnly: true })
if (syncResult.errors.length > 0) {
  for (const error of syncResult.errors) fail(error)
} else {
  pass(
    `版本引用与 registry 内部依赖已与 ${tag} 一致（${syncResult.fileCount} 个文件、${syncResult.referenceCount} 处引用）`,
  )
}

if (preRelease) {
  pass(
    '--pre-release 模式：已校验本地发布元数据，跳过 tag 与 GitHub Release 检查',
  )
} else {
  const localTag = run('git', ['rev-parse', '--verify', `refs/tags/${tag}`])
  if (localTag.status === 0) {
    pass(`本地 git tag ${tag} 存在`)
  } else {
    fail(`本地缺少 git tag ${tag}`)
  }

  if (offline) {
    skip('已指定 --offline，跳过远端 tag 与 GitHub Release 校验')
  } else {
    const remoteUrl = run('git', ['remote', 'get-url', remote])
    if (remoteUrl.status !== 0) {
      skip(`未找到 git 远端 ${remote}，已跳过远端 tag 校验`)
    } else {
      const remoteTag = run('git', [
        'ls-remote',
        '--tags',
        remote,
        `refs/tags/${tag}`,
      ])
      const remoteOutput = (remoteTag.stdout ?? '').trim()
      if (remoteTag.status !== 0) {
        skip(
          `无法访问远端 ${remote}（${firstLine(remoteTag) ?? '网络或认证不可用'}），已跳过远端 tag 校验`,
        )
      } else if (remoteOutput.length === 0) {
        fail(`远端 ${remote} 缺少 git tag ${tag}`)
      } else {
        pass(`远端 ${remote} 的 git tag ${tag} 存在`)
      }
    }

    const ghVersion = run('gh', ['--version'])
    if (ghVersion.error?.code === 'ENOENT' || ghVersion.status !== 0) {
      skip('未安装或无法执行 gh CLI，已跳过 GitHub Release 校验')
    } else {
      const release = run('gh', [
        'release',
        'view',
        tag,
        '--json',
        'tagName,url,isDraft,isPrerelease,publishedAt,name',
      ])
      if (release.status === 0) {
        let data
        try {
          data = JSON.parse(release.stdout)
        } catch {
          data = null
        }
        if (!data) {
          skip('无法解析 gh release view 输出，已跳过 GitHub Release 校验')
        } else if (data.isDraft) {
          fail(`GitHub Release ${tag} 仍为草稿`)
        } else {
          pass(`GitHub Release ${tag} 存在：${data.url}`)
        }
      } else {
        const output = `${release.stdout ?? ''}\n${release.stderr ?? ''}`
        if (/not found|http 404/i.test(output)) {
          fail(`GitHub 缺少 Release ${tag}`)
        } else {
          skip(
            `无法访问 GitHub（${firstLine(release) ?? '网络或认证不可用'}），已跳过 GitHub Release 校验`,
          )
        }
      }
    }
  }
}

if (notesFile) {
  if (!changelogSection || changelogSection.body.length === 0) {
    fail('无法生成 Release notes：CHANGELOG.md 中缺少对应版本内容')
  } else {
    const target = path.resolve(root, notesFile)
    mkdirSync(path.dirname(target), { recursive: true })
    writeFileSync(
      target,
      `${changelogSection.body}${changelogSection.body.endsWith('\n') ? '' : '\n'}`,
    )
    pass(`已从 CHANGELOG.md 生成 Release notes：${notesFile}`)
  }
}

if (failures.length > 0) {
  console.error(`\n发布校验失败（${failures.length} 项）：`)
  for (const failure of failures) console.error(`- ${failure}`)
  process.exitCode = 1
} else {
  if (notices.length > 0) {
    console.log(
      `提示：已跳过 ${notices.length} 项联网校验（${notices.join('；')}）`,
    )
  }
  console.log(`\n✅ 发布校验通过（${tag}）`)
}
