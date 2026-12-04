import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { test, expect, vi } from 'vitest'
import Blog from './Blog'

const sampleBlog = {
  id: '12345',
  title: 'Testing React components with Vitest',
  author: 'Muhammad Daniyal Haseeb',
  url: 'https://fullstackopen.com/en/part5',
  likes: 10,
  user: {
    username: 'daniyal',
    name: 'Muhammad Daniyal Haseeb',
  },
}

test('5.13: renders title and author, but does not render url or likes by default', () => {
  render(<Blog blog={sampleBlog} />)

  const titleAndAuthor = screen.getByText(
    'Testing React components with Vitest Muhammad Daniyal Haseeb'
  )
  expect(titleAndAuthor).toBeDefined()

  const urlElement = screen.queryByText('https://fullstackopen.com/en/part5')
  expect(urlElement).toBeNull()

  const likesElement = screen.queryByText('likes 10', { exact: false })
  expect(likesElement).toBeNull()
})

test('5.14: renders url and likes when the view button is clicked', async () => {
  render(<Blog blog={sampleBlog} />)

  const user = userEvent.setup()
  const viewButton = screen.getByText('view')
  await user.click(viewButton)

  const urlElement = screen.getByText('https://fullstackopen.com/en/part5')
  expect(urlElement).toBeDefined()

  const likesElement = screen.getByText('likes 10', { exact: false })
  expect(likesElement).toBeDefined()
})

test('5.15: calls the like event handler twice when like button is clicked twice', async () => {
  const mockUpdateBlog = vi.fn()

  render(<Blog blog={sampleBlog} updateBlog={mockUpdateBlog} />)

  const user = userEvent.setup()
  const viewButton = screen.getByText('view')
  await user.click(viewButton)

  const likeButton = screen.getByText('like')
  await user.click(likeButton)
  await user.click(likeButton)

  expect(mockUpdateBlog.mock.calls).toHaveLength(2)
})