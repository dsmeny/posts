import express, { type ErrorRequestHandler, type Response } from 'express'
import morgan from 'morgan'
import { z } from 'zod'
import { db, toPost } from './db.ts'
import {
  pageQuerySchema,
  postInputSchema,
  type PostPage,
} from '../shared/post.ts'

const PORT = Number(process.env.PORT) || 3001
const COLUMNS = 'id, title, body, created_at'

const app = express()
app.use(express.json())
app.use(morgan('dev'))

// Express 5 forwards rejected promises from async handlers to the error
// handler at the bottom, so the routes don't need their own try/catch.
const posts = express.Router()

/** Returns a positive integer id, or sends a 400 and returns null. */
function parseId(raw: string, res: Response): number | null {
  const id = Number(raw)
  if (Number.isInteger(id) && id > 0) return id
  res.status(400).json({ error: 'Post id must be a positive integer' })
  return null
}

/** Returns validated input, or sends a 400 with per-field messages and returns null. */
function parseInput(body: unknown, res: Response) {
  const result = postInputSchema.safeParse(body)
  if (result.success) return result.data
  res.status(400).json({
    error: 'Invalid post',
    fields: z.flattenError(result.error).fieldErrors,
  })
  return null
}

// GET /api/posts?page=2&limit=5
posts.get('/', async (req, res) => {
  const query = pageQuerySchema.safeParse(req.query)
  if (!query.success) {
    return void res.status(400).json({
      error: 'Invalid pagination',
      fields: z.flattenError(query.error).fieldErrors,
    })
  }
  const { page, limit } = query.data
  const offset = (page - 1) * limit // page 1 → 0, page 2 → 5, page 3 → 10…

  // One round trip, and both reads see the same snapshot of the table.
  const [countResult, pageResult] = await db.batch(
    [
      'SELECT COUNT(*) AS total FROM posts',
      {
        // `id DESC` breaks ties between posts created in the same second, so
        // the order is stable and no post shows up on two pages.
        sql: `SELECT ${COLUMNS} FROM posts ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
        args: [limit, offset],
      },
    ],
    'read',
  )

  const total = Number(countResult.rows[0].total)
  const body: PostPage = {
    posts: pageResult.rows.map(toPost),
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  }
  res.json(body)
})

posts.get('/:id', async (req, res) => {
  const id = parseId(req.params.id, res)
  if (id === null) return

  const result = await db.execute({
    sql: `SELECT ${COLUMNS} FROM posts WHERE id = ?`,
    args: [id],
  })
  const row = result.rows[0]
  if (!row) return void res.status(404).json({ error: 'Post not found' })

  res.json(toPost(row))
})

posts.post('/', async (req, res) => {
  const input = parseInput(req.body, res)
  if (!input) return

  const result = await db.execute({
    sql: `INSERT INTO posts (title, body) VALUES (?, ?) RETURNING ${COLUMNS}`,
    args: [input.title, input.body],
  })
  res.status(201).json(toPost(result.rows[0]))
})

posts.put('/:id', async (req, res) => {
  const id = parseId(req.params.id, res)
  if (id === null) return
  const input = parseInput(req.body, res)
  if (!input) return

  const result = await db.execute({
    sql: `UPDATE posts SET title = ?, body = ? WHERE id = ? RETURNING ${COLUMNS}`,
    args: [input.title, input.body, id],
  })
  const row = result.rows[0]
  if (!row) return void res.status(404).json({ error: 'Post not found' })

  res.json(toPost(row))
})

posts.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id, res)
  if (id === null) return

  const result = await db.execute({
    sql: `DELETE FROM posts WHERE id = ?`,
    args: [id],
  })
  if (result.rowsAffected === 0) {
    return void res.status(404).json({ error: 'Post not found' })
  }

  res.status(204).end()
})

app.use('/api/posts', posts)

app.use((_req, res) => {
  res.status(404).json({ error: 'Not found' })
})

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  // express.json() marks malformed bodies with a 4xx status; anything else is ours.
  const status = typeof err?.status === 'number' ? err.status : 500
  if (status >= 500) console.error(err)
  res
    .status(status)
    .json({ error: status >= 500 ? 'Something went wrong' : err.message })
}
app.use(errorHandler)

app.listen(PORT, () => {
  console.log(`API listening on http://localhost:${PORT}`)
})
