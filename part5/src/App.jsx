import { useState, useEffect, useRef } from 'react'
import Blog from './components/Blog'
import Notification from './components/Notification'
import Togglable from './components/Togglable'
import BlogForm from './components/BlogForm'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)

  const blogFormRef = useRef()

  useEffect(() => {
    blogService.getAll().then((blogs) => setBlogs(blogs))
  }, [])

  useEffect(() => {
    const loggedUserJSON = window.localStorage.getItem('loggedBlogappUser')
    if (loggedUserJSON) {
      const user = JSON.parse(loggedUserJSON)
      setUser(user)
      blogService.setToken(user.token)
    }
  }, [])

  const notifyWith = (message, type = 'success') => {
    setNotification({ message, type })
    setTimeout(() => {
      setNotification(null)
    }, 5000)
  }

  const handleLogin = async (event) => {
    event.preventDefault()
    try {
      const user = await loginService.login({
        username,
        password,
      })

      window.localStorage.setItem('loggedBlogappUser', JSON.stringify(user))
      blogService.setToken(user.token)
      setUser(user)
      setUsername('')
      setPassword('')
    } catch {
      notifyWith('wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    setUser(null)
  }

  const addBlog = async (blogObject) => {
    try {
      const returnedBlog = await blogService.create(blogObject)
      const blogWithUser = {
        ...returnedBlog,
        user: returnedBlog.user?.name ? returnedBlog.user : user,
      }

      blogFormRef.current.toggleVisibility()
      setBlogs(blogs.concat(blogWithUser))
      notifyWith(
        `a new blog ${returnedBlog.title} by ${returnedBlog.author} added`
      )
    } catch {
      notifyWith('failed to add blog: title and url are required', 'error')
    }
  }

  const updateBlog = async (id, blogObject) => {
    try {
      const existingBlog = blogs.find((b) => b.id === id)
      const returnedBlog = await blogService.update(id, blogObject)
      const updatedWithUser = {
        ...returnedBlog,
        user: existingBlog.user,
      }
      setBlogs(
        blogs.map((blog) => (blog.id !== id ? blog : updatedWithUser))
      )
    } catch {
      notifyWith('failed to update likes', 'error')
    }
  }

  const deleteBlog = async (id) => {
    try {
      const blogToRemove = blogs.find((b) => b.id === id)
      await blogService.remove(id)
      setBlogs(blogs.filter((blog) => blog.id !== id))
      notifyWith(
        `removed blog ${blogToRemove.title} by ${blogToRemove.author}`
      )
    } catch {
      notifyWith('failed to delete blog', 'error')
    }
  }

  if (user === null) {
    return (
      <div>
        <h2>Log in to application</h2>
        <Notification notification={notification} />
        <form onSubmit={handleLogin}>
          <div>
            <label>
              username
              <input
                type="text"
                value={username}
                name="Username"
                onChange={({ target }) => setUsername(target.value)}
              />
            </label>
          </div>
          <div>
            <label>
              password
              <input
                type="password"
                value={password}
                name="Password"
                onChange={({ target }) => setPassword(target.value)}
              />
            </label>
          </div>
          <button type="submit">login</button>
        </form>
      </div>
    )
  }

  return (
    <div>
      <h2>blogs</h2>
      <Notification notification={notification} />
      <p>
        {user.name} logged in{' '}
        <button onClick={handleLogout}>logout</button>
      </p>

      <Togglable buttonLabel="create new blog" ref={blogFormRef}>
        <BlogForm createBlog={addBlog} />
      </Togglable>

      {[...blogs]
        .sort((a, b) => b.likes - a.likes)
        .map((blog) => (
          <Blog
            key={blog.id}
            blog={blog}
            updateBlog={updateBlog}
            deleteBlog={deleteBlog}
            currentUser={user}
          />
        ))}
    </div>
  )
}

export default App