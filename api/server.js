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

app.listen(PORT, () => {
  console.log(`server running on port ${PORT}`)
})
