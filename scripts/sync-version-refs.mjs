import { runVersionRefSync } from './lib/version-refs.mjs'

const checkOnly = process.argv.includes('--check')
const result = runVersionRefSync({ checkOnly })

for (const warning of result.warnings) console.warn(`提示：${warning}`)
if (result.errors.length > 0) {
  console.error(result.errors.map((error) => `- ${error}`).join('\n'))
  process.exitCode = 1
} else if (checkOnly) {
  console.log(
    `版本引用已与 package.json v${result.version} 一致（${result.fileCount} 个文件、${result.referenceCount} 处引用与内部依赖）`,
  )
} else if (result.changedFiles.length > 0) {
  console.log(
    `已将当前版本引用同步到 v${result.version}：${result.changedFiles.join('、')}`,
  )
} else {
  console.log(
    `版本引用已与 package.json v${result.version} 一致，无需修改（${result.fileCount} 个文件、${result.referenceCount} 处引用与内部依赖）`,
  )
}
