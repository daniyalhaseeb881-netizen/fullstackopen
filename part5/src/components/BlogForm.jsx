import { useState } from 'react'
import { TextField, Button, Box, Typography } from '@mui/material'

const BlogForm = ({ createBlog }) => {
  const [title, setTitle] = useState('')
  const [author, setAuthor] = useState('')
  const [url, setUrl] = useState('')

  const addBlog = (event) => {
    event.preventDefault()
    createBlog({
      title,
      author,
      url,
    })

    setTitle('')
    setAuthor('')
    setUrl('')
  }

  return (
    <Box sx={{ mt: 3, maxWidth: 450 }}>
      <Typography variant="h5" gutterBottom>
        create new
      </Typography>
      <form onSubmit={addBlog}>
        <Box sx={{ mb: 2 }}>
          <TextField
            fullWidth
            label="title"
            name="title"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="write blog title here"
          />
        </Box>
        <Box sx={{ mb: 2 }}>
          <TextField
            fullWidth
            label="author"
            name="author"
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            placeholder="write blog author here"
          />
        </Box>
        <Box sx={{ mb: 2 }}>
          <TextField
            fullWidth
            label="url"
            name="url"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="write blog url here"
          />
        </Box>
        <Button variant="contained" color="primary" type="submit">
          create
        </Button>
      </form>
    </Box>
  )
}

export default BlogForm