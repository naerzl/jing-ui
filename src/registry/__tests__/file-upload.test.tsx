import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { FileUpload, type FileUploadRequest } from '../ui/file-upload'

function makeFile(name: string, size: number, type: string) {
  const file = new File(['x'], name, { type })
  Object.defineProperty(file, 'size', { value: size })
  return file
}

function selectFiles(input: HTMLInputElement, files: File[]) {
  Object.defineProperty(input, 'files', {
    value: files,
    configurable: true,
  })
  fireEvent.change(input)
}

function getInput(container: HTMLElement) {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')
  if (!input) throw new Error('file input not found')
  return input
}

describe('FileUpload', () => {
  it('adds valid files to the queue and removes them', async () => {
    const user = userEvent.setup()
    const onFilesChange = vi.fn()
    const { container } = render(
      <FileUpload
        multiple
        accept=".pdf,image/*"
        maxSize={5 * 1024 * 1024}
        maxFiles={2}
        onFilesChange={onFilesChange}
      />,
    )

    expect(screen.getByText('点击或拖拽文件到此处上传')).toBeInTheDocument()
    expect(
      screen.getByText('支持 PDF、图片，单个不超过 5 MB，最多 2 个'),
    ).toBeInTheDocument()

    const input = getInput(container)
    const pdf = makeFile('report.pdf', 1024, 'application/pdf')
    const png = makeFile('cover.png', 2048, 'image/png')
    selectFiles(input, [pdf, png])

    expect(await screen.findByText('report.pdf')).toBeInTheDocument()
    expect(screen.getByText('cover.png')).toBeInTheDocument()
    expect(screen.getAllByText('待上传')).toHaveLength(2)
    expect(screen.getByRole('list', { name: '文件列表' })).toBeInTheDocument()
    const latest = onFilesChange.mock.calls.at(-1)?.[0]
    expect(latest).toHaveLength(2)
    expect(latest[0]).toMatchObject({
      name: 'report.pdf',
      status: 'ready',
      progress: 0,
    })

    await user.click(screen.getByRole('button', { name: '移除 report.pdf' }))
    expect(screen.queryByText('report.pdf')).not.toBeInTheDocument()
    expect(screen.getByText('cover.png')).toBeInTheDocument()
  })

  it('reports type, size, count and duplicate rejections', async () => {
    const onReject = vi.fn()
    const { container } = render(
      <FileUpload
        multiple
        accept=".pdf"
        maxSize={5 * 1024 * 1024}
        maxFiles={2}
        onReject={onReject}
      />,
    )

    const input = getInput(container)
    const first = makeFile('first.pdf', 1024, 'application/pdf')
    const second = makeFile('second.pdf', 1024, 'application/pdf')
    selectFiles(input, [
      makeFile('notes.txt', 100, 'text/plain'),
      makeFile('big.pdf', 6 * 1024 * 1024, 'application/pdf'),
      first,
      first,
      second,
      makeFile('third.pdf', 1024, 'application/pdf'),
    ])

    const alert = await screen.findByRole('alert', { name: '文件未添加' })
    expect(alert).toHaveTextContent('notes.txt：不支持的文件类型')
    expect(alert).toHaveTextContent('big.pdf：文件超出大小限制（5 MB）')
    expect(alert).toHaveTextContent('first.pdf：文件已添加')
    expect(alert).toHaveTextContent('third.pdf：超出文件数量上限（2 个）')
    expect(onReject).toHaveBeenCalledWith(
      expect.any(File),
      'type',
      '不支持的文件类型',
    )
    expect(onReject).toHaveBeenCalledWith(
      expect.any(File),
      'size',
      '文件超出大小限制（5 MB）',
    )
    const list = screen.getByRole('list', { name: '文件列表' })
    expect(list).toHaveTextContent('first.pdf')
    expect(list).toHaveTextContent('second.pdf')
    expect(list).not.toHaveTextContent('third.pdf')

    await userEvent
      .setup()
      .click(screen.getByRole('button', { name: '关闭提示' }))
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('replaces the previous file in single mode only after validation', async () => {
    const { container } = render(
      <FileUpload accept=".pdf" maxSize={1024 * 1024} />,
    )
    const input = getInput(container)
    selectFiles(input, [makeFile('old.pdf', 10, 'application/pdf')])
    expect(await screen.findByText('old.pdf')).toBeInTheDocument()

    selectFiles(input, [
      makeFile('huge.pdf', 2 * 1024 * 1024, 'application/pdf'),
    ])
    expect(screen.getByText('old.pdf')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('huge.pdf')

    selectFiles(input, [makeFile('new.pdf', 10, 'application/pdf')])
    expect(await screen.findByText('new.pdf')).toBeInTheDocument()
    expect(screen.queryByText('old.pdf')).not.toBeInTheDocument()
  })

  it('tracks progress, supports retry after failure and aborts removed uploads', async () => {
    const user = userEvent.setup()
    let resolveFirst: (() => void) | undefined
    let rejectSecond: ((error: Error) => void) | undefined
    let attempts = 0
    const signals: AbortSignal[] = []
    const upload = vi.fn((_file: File, request: FileUploadRequest) => {
      attempts += 1
      signals.push(request.signal)
      if (attempts === 1) {
        request.onProgress(40)
        return new Promise<void>((resolve) => {
          resolveFirst = resolve
        })
      }
      if (attempts === 2) {
        return new Promise<void>((_, reject) => {
          rejectSecond = reject
        })
      }
      request.onProgress(100)
      return Promise.resolve()
    })

    const { container } = render(<FileUpload multiple upload={upload} />)
    const input = getInput(container)
    selectFiles(input, [makeFile('first.pdf', 10, 'application/pdf')])

    expect(screen.getByText('上传中')).toBeInTheDocument()
    expect(
      screen.getByRole('progressbar', { name: '上传进度 first.pdf' }),
    ).toHaveValue(40)

    resolveFirst?.()
    await waitFor(() => expect(screen.getByText('已完成')).toBeInTheDocument())

    selectFiles(input, [makeFile('second.pdf', 10, 'application/pdf')])
    await waitFor(() =>
      expect(screen.getByText('second.pdf')).toBeInTheDocument(),
    )
    rejectSecond?.(new Error('网络错误'))
    await waitFor(() =>
      expect(screen.getByText('网络错误')).toBeInTheDocument(),
    )
    expect(screen.getByText('上传失败')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '重试 second.pdf' }))
    await waitFor(() =>
      expect(screen.getByText('second.pdf')).toBeInTheDocument(),
    )
    await waitFor(() => expect(screen.getAllByText('已完成')).toHaveLength(2))
    expect(upload).toHaveBeenCalledTimes(3)

    const neverResolving = vi.fn((_file: File, request: FileUploadRequest) => {
      signals.push(request.signal)
      return new Promise<void>(() => {})
    })
    const view = render(<FileUpload upload={neverResolving} />)
    const secondInput = getInput(view.container)
    selectFiles(secondInput, [makeFile('cancel.pdf', 10, 'application/pdf')])
    const cancelSignal = signals.at(-1)
    expect(cancelSignal?.aborted).toBe(false)
    await user.click(screen.getByRole('button', { name: '移除 cancel.pdf' }))
    expect(cancelSignal?.aborted).toBe(true)
  })

  it('supports drag and drop and disables the queue', async () => {
    const onFilesChange = vi.fn()
    const { container, rerender } = render(
      <FileUpload multiple onFilesChange={onFilesChange} />,
    )
    const dropzone = container.querySelector('label')
    if (!dropzone) throw new Error('dropzone not found')

    fireEvent.dragEnter(dropzone, {
      dataTransfer: { types: ['Files'], files: [] },
    })
    expect(screen.getByText('松开鼠标即可添加文件')).toBeInTheDocument()
    fireEvent.drop(dropzone, {
      dataTransfer: {
        files: [makeFile('dropped.pdf', 10, 'application/pdf')],
      },
    })
    expect(await screen.findByText('dropped.pdf')).toBeInTheDocument()
    expect(screen.getByText('点击或拖拽文件到此处上传')).toBeInTheDocument()

    rerender(<FileUpload multiple disabled onFilesChange={onFilesChange} />)
    expect(getInput(container)).toBeDisabled()
    expect(
      screen.queryByRole('button', { name: '移除 dropped.pdf' }),
    ).not.toBeInTheDocument()
  })
})
