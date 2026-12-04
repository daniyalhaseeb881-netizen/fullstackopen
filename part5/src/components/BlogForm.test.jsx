import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { test, expect, vi } from 'vitest'
import BlogForm from './BlogForm'

test('5.16: <BlogForm /> calls createBlog with right details when a new blog is created', async () => {
  const createBlog = vi.fn()
  const user = userEvent.setup()

  render(<BlogForm createBlog={createBlog} />)

  const titleInput = screen.getByLabelText(/title/i)
  const authorInput = screen.getByLabelText(/author/i)
  const urlInput = screen.getByLabelText(/url/i)
  const sendButton = screen.getByText('create')

  await user.type(titleInput, 'Mastering Full Stack Open')
  await user.type(authorInput, 'Muhammad Daniyal Haseeb')
  await user.type(urlInput, 'https://fullstackopen.com/en/part5')
  await user.click(sendButton)

  expect(createBlog.mock.calls).toHaveLength(1)
  expect(createBlog.mock.calls[0][0]).toEqual({
    title: 'Mastering Full Stack Open',
    author: 'Muhammad Daniyal Haseeb',
    url: 'https://fullstackopen.com/en/part5',
  })
})