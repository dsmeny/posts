import 'dotenv/config'
import express from 'express'
import morgan from 'morgan'
import { db } from './db.js'
import cors from 'cors'

const app = express()

const PORT = process.env.PORT || 3001

app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use(morgan('dev'))
app.use(cors())

app.get('/', async (req, res) => {
  try {
    const result = await db.execute(`SELECT * FROM posts`)
    res.status(200).json({ posts: result.rows })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Database query failed' })
  }
})

app.get('/:id', async (req, res) => {
  try {
    const id = Number(req.params.id)
    const result = await db.execute({
      sql: `SELECT * FROM posts WHERE id = ?`,
      args: [id],
    })

    res.status(200).json({ post: result.rows[0] })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Database query failed' })
  }
})

app.post('/', async (req, res) => {
  try {
    const { title, body } = req.body

    const result = await db.execute({
      sql: `INSERT INTO posts (title, body) VALUES(?,?)
      RETURNING id, title, body`,
      args: [title, body],
    })

    res.status(201).json({ message: result })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Database query failed' })
  }
})

app.put('/', async (req, res) => {
  try {
    const { id, title, body } = req.body
    const postId = Number(id)

    const result = await db.execute({
      sql: `UPDATE posts SET title = ?, body = ? WHERE id = ? RETURNING id, title, body`,
      args: [title, body, postId],
    })

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Post not found' })
    }

    res.status(200).json({ message: result.rows[0] })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Database query failed' })
  }
})

app.delete('/:id', async (req, res) => {
  try {
    const id = req.params.id

    const result = await db.execute({
      sql: `DELETE FROM posts WHERE id = ?`,
      args: [id],
    })

    res.send(204).json({ result })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Database query failed' })
  }
})

app.listen(PORT, () => {
  console.log(`server running on port ${PORT}`)
})
