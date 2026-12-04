import { Alert } from '@mui/material'

const Notification = ({ notification }) => {
  if (notification === null) {
    return null
  }

  return (
    <Alert
      severity={notification.type === 'error' ? 'error' : 'success'}
      sx={{
        mt: 2,
        mb: 2,
        color: notification.type === 'error' ? 'rgb(255, 0, 0)' : undefined,
      }}
    >
      {notification.message}
    </Alert>
  )
}

export default Notification