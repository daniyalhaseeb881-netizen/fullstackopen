import { Link } from 'react-router-dom'
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Typography,
  Box,
} from '@mui/material'

const BlogList = ({ blogs }) => {
  return (
    <Box sx={{ mt: 3 }}>
      <Typography variant="h4" gutterBottom>
        blogs
      </Typography>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>
                <strong>Blog</strong>
              </TableCell>
              <TableCell align="right">
                <strong>Likes</strong>
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {[...blogs]
              .sort((a, b) => b.likes - a.likes)
              .map((blog) => (
                <TableRow key={blog.id} className="blog" hover>
                  <TableCell>
                    <Link
                      to={`/blogs/${blog.id}`}
                      style={{ textDecoration: 'none', color: '#1976d2' }}
                    >
                      {blog.title} {blog.author}
                    </Link>
                  </TableCell>
                  <TableCell align="right">{blog.likes}</TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  )
}

export default BlogList