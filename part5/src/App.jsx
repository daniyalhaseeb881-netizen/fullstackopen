import { useState, useEffect } from 'react'
import {
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useMatch,
} from 'react-router-dom'
import { Container, AppBar, Toolbar, Button, Typography } from '@mui/material'
import Notification from './components/Notification'
import BlogList from './components/BlogList'
import Blog from './components/Blog'
import BlogForm from './components/BlogForm'
import LoginForm from './components/LoginForm'
import blogService from './services/blogs'
import loginService from './services/login'

const App = () => {
  const [blogs, setBlogs] = useState([])
  const [user, setUser] = useState(null)
  const [notification, setNotification] = useState(null)

  const navigate = useNavigate()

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

  const handleLogin = async (credentials) => {
    try {
      const loggedInUser = await loginService.login(credentials)

      window.localStorage.setItem(
        'loggedBlogappUser',
        JSON.stringify(loggedInUser)
      )
      blogService.setToken(loggedInUser.token)
      setUser(loggedInUser)
      navigate('/')
    } catch {
      notifyWith('wrong username or password', 'error')
    }
  }

  const handleLogout = () => {
    window.localStorage.removeItem('loggedBlogappUser')
    setUser(null)
    navigate('/')
  }

  const addBlog = async (blogObject) => {
    try {
      const returnedBlog = await blogService.create(blogObject)
      const blogWithUser = {
        ...returnedBlog,
        user: returnedBlog.user?.name ? returnedBlog.user : user,
      }

      setBlogs(blogs.concat(blogWithUser))
      notifyWith(
        `a new blog ${returnedBlog.title} by ${returnedBlog.author} added`
      )
      navigate('/')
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
      navigate('/')
    } catch {
      notifyWith('failed to delete blog', 'error')
    }
  }

  const match = useMatch('/blogs/:id')
  const matchedBlog = match
    ? blogs.find((blog) => blog.id === match.params.id)
    : null

  const navHover = { '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' } }

  return (
    <Container>
      <AppBar position="static">
        <Toolbar>
          <Button color="inherit" component={Link} to="/" sx={navHover}>
            blogs
          </Button>
          {user ? (
            <>
              <Button
                color="inherit"
                component={Link}
                to="/create"
                sx={navHover}
              >
                create new
              </Button>
              <Typography variant="body1" sx={{ ml: 'auto', mr: 2 }}>
                {user.name} logged in
              </Typography>
              <Button
                color="inherit"
                variant="outlined"
                onClick={handleLogout}
              >
                logout
              </Button>
            </>
          ) : (
            <Button
              color="inherit"
              component={Link}
              to="/login"
              sx={{ ml: 'auto', ...navHover }}
            >
              login
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Notification notification={notification} />

      <Routes>
        <Route path="/" element={<BlogList blogs={blogs} />} />
        <Route
          path="/create"
          element={
            user ? (
              <BlogForm createBlog={addBlog} />
            ) : (
              <Navigate replace to="/login" />
            )
          }
        />
        <Route
          path="/blogs/:id"
          element={
            <Blog
              blog={matchedBlog}
              updateBlog={updateBlog}
              deleteBlog={deleteBlog}
              currentUser={user}
            />
          }
        />
        <Route
          path="/login"
          element={<LoginForm handleLogin={handleLogin} />}
        />
      </Routes>
    </Container>
  )
}

export default App