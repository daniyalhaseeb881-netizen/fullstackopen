import { useState } from 'react'
import { TextField, Button, Box, Typography } from '@mui/material'

const LoginForm = ({ handleLogin }) => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const onSubmit = (event) => {
    event.preventDefault()
    handleLogin({ username, password })
    setUsername('')
    setPassword('')
  }

  return (
    <Box sx={{ mt: 3, maxWidth: 400 }}>
      <Typography variant="h5" gutterBottom>
        Log in to application
      </Typography>
      <form onSubmit={onSubmit}>
        <Box sx={{ mb: 2 }}>
          <TextField
            fullWidth
            label="username"
            name="Username"
            value={username}
            onChange={({ target }) => setUsername(target.value)}
          />
        </Box>
        <Box sx={{ mb: 2 }}>
          <TextField
            fullWidth
            type="password"
            label="password"
            name="Password"
            value={password}
            onChange={({ target }) => setPassword(target.value)}
          />
        </Box>
        <Button variant="contained" color="primary" type="submit">
          login
        </Button>
      </form>
    </Box>
  )
}

export default LoginForm