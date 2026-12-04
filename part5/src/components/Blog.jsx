import { Card, CardContent, Typography, Button, Box } from '@mui/material'

const Blog = ({ blog, updateBlog, deleteBlog, currentUser }) => {
  if (!blog) {
    return null
  }

  const handleLike = () => {
    const updatedBlog = {
      user: blog.user?.id || blog.user,
      likes: blog.likes + 1,
      author: blog.author,
      title: blog.title,
      url: blog.url,
    }
    updateBlog(blog.id, updatedBlog)
  }

  const handleDelete = () => {
    if (window.confirm(`Remove blog ${blog.title} by ${blog.author}?`)) {
      deleteBlog(blog.id)
    }
  }

  const showDelete =
    currentUser && blog.user?.username === currentUser.username

  return (
    <Card sx={{ mt: 3, maxWidth: 600 }}>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          {blog.title} {blog.author}
        </Typography>

        <Typography variant="body1" sx={{ mb: 1 }}>
          <a href={blog.url} target="_blank" rel="noreferrer">
            {blog.url}
          </a>
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, my: 1.5 }}>
          <Typography variant="body1">likes {blog.likes}</Typography>
          {currentUser && (
            <Button variant="contained" size="small" onClick={handleLike}>
              like
            </Button>
          )}
        </Box>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          added by {blog.user?.name}
        </Typography>

        {showDelete && (
          <Button
            variant="outlined"
            color="error"
            size="small"
            onClick={handleDelete}
          >
            remove
          </Button>
        )}
      </CardContent>
    </Card>
  )
}

export default Blog