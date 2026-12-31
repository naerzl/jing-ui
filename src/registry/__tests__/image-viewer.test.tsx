import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { ImageViewer } from '../ui/image-viewer'

const IMAGES = [
  {
    src: 'https://example.com/a.jpg',
    alt: '主图',
    title: '正面',
    thumbnail: 'https://example.com/a-thumb.jpg',
  },
  { src: 'https://example.com/b.jpg', alt: '细节图' },
  {
    src: 'https://example.com/c.jpg',
    alt: '包装图',
    title: '包装',
  },
]

describe('ImageViewer', () => {
  it('opens at the clicked image and supports zoom, rotate, reset and navigation', async () => {
    const user = userEvent.setup()
    render(<ImageViewer images={IMAGES} />)

    expect(screen.getAllByRole('button', { name: /查看图片/ })).toHaveLength(3)
    await user.click(screen.getByRole('button', { name: '查看图片 细节图' }))

    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('图片预览')).toBeInTheDocument()
    expect(within(dialog).getByText('2 / 3')).toBeInTheDocument()
    const image = within(dialog).getByRole('img', { name: '细节图' })
    expect(image).toHaveStyle({ transform: 'scale(1) rotate(0deg)' })

    await user.click(within(dialog).getByRole('button', { name: '放大' }))
    expect(within(dialog).getByText('125%')).toBeInTheDocument()
    expect(image).toHaveStyle({ transform: 'scale(1.25) rotate(0deg)' })

    await user.click(within(dialog).getByRole('button', { name: '旋转' }))
    expect(image).toHaveStyle({ transform: 'scale(1.25) rotate(90deg)' })

    await user.click(within(dialog).getByRole('button', { name: '重置视图' }))
    expect(within(dialog).getByText('100%')).toBeInTheDocument()
    expect(image).toHaveStyle({ transform: 'scale(1) rotate(0deg)' })

    await user.click(within(dialog).getByRole('button', { name: '下一张' }))
    expect(within(dialog).getByText('3 / 3')).toBeInTheDocument()
    expect(within(dialog).getByRole('img', { name: '包装图' })).toHaveStyle({
      transform: 'scale(1) rotate(0deg)',
    })
    expect(
      within(dialog).getByRole('button', { name: '下一张' }),
    ).toBeDisabled()
  })

  it('supports keyboard shortcuts and closes with Escape', async () => {
    const user = userEvent.setup()
    render(<ImageViewer images={IMAGES} />)

    await user.click(screen.getByRole('button', { name: '查看图片 主图' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('1 / 3')).toBeInTheDocument()

    fireEvent.keyDown(dialog, { key: 'ArrowRight' })
    expect(within(dialog).getByText('2 / 3')).toBeInTheDocument()
    fireEvent.keyDown(dialog, { key: 'ArrowLeft' })
    expect(within(dialog).getByText('1 / 3')).toBeInTheDocument()

    fireEvent.keyDown(dialog, { key: '+' })
    expect(within(dialog).getByText('125%')).toBeInTheDocument()
    fireEvent.keyDown(dialog, { key: '-' })
    expect(within(dialog).getByText('100%')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    )
  })

  it('renders nothing when there are no images', () => {
    const { container } = render(<ImageViewer images={[]} />)
    expect(container).toBeEmptyDOMElement()
  })
})
