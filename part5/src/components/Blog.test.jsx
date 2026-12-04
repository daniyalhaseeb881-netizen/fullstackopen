import { describe, test, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Blog from './Blog'

describe('<Blog />', () => {
  const blog = {
    id: '12345',
    title: 'Testing React components with Vitest',
    author: 'Muhammad Daniyal Haseeb',
    url: 'https://vitest.dev',
    likes: 5,
    user: {
      id: 'user1',
      username: 'daniyal',
      name: 'Muhammad Daniyal Haseeb',
    },
  }

  test('displays blog info and likes to unauthenticated users without buttons', () => {
    render(<Blog blog={blog} currentUser={null} />)

    expect(
      screen.getByText(
        'Testing React components with Vitest Muhammad Daniyal Haseeb'
      )
    ).toBeDefined()
    expect(screen.getByText('https://vitest.dev')).toBeDefined()
    expect(screen.getByText('likes 5')).toBeDefined()

    expect(screen.queryByRole('button', { name: 'like' })).toBeNull()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
  })

  test('shows only like button to authenticated user who is not the creator', () => {
    const otherUser = {
      username: 'otheruser',
      name: 'Other User',
    }

    render(<Blog blog={blog} currentUser={otherUser} />)

    expect(screen.getByRole('button', { name: 'like' })).toBeDefined()
    expect(screen.queryByRole('button', { name: 'remove' })).toBeNull()
  })

  test('shows both like and remove buttons to the blog creator', () => {
    const creatorUser = {
      username: 'daniyal',
      name: 'Muhammad Daniyal Haseeb',
    }

    render(<Blog blog={blog} currentUser={creatorUser} />)

    expect(screen.getByRole('button', { name: 'like' })).toBeDefined()
    expect(screen.getByRole('button', { name: 'remove' })).toBeDefined()
  })

  test('clicking the like button twice calls event handler twice', async () => {
    const creatorUser = {
      username: 'daniyal',
      name: 'Muhammad Daniyal Haseeb',
    }
    const mockUpdateHandler = vi.fn()

    render(
      <Blog
        blog={blog}
        currentUser={creatorUser}
        updateBlog={mockUpdateHandler}
      />
    )

    const user = userEvent.setup()
    const likeButton = screen.getByRole('button', { name: 'like' })
    await user.click(likeButton)
    await user.click(likeButton)

    expect(mockUpdateHandler.mock.calls).toHaveLength(2)
  })
})