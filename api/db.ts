import { createClient, type Row } from '@libsql/client'
import type { Post } from '../shared/post.ts'

const { TURSO_DATABASE_URL, TURSO_AUTH_TOKEN } = process.env

if (!TURSO_DATABASE_URL || !TURSO_AUTH_TOKEN) {
  throw new Error('Missing TURSO_DATABASE_URL or TURSO_AUTH_TOKEN in api/.env')
}

export const db = createClient({
  url: TURSO_DATABASE_URL,
  authToken: TURSO_AUTH_TOKEN,
})

await db.execute(`
  CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`)

/** libsql rows are loosely typed; turn one into a real Post at the boundary. */
export function toPost(row: Row): Post {
  return {
    id: Number(row.id),
    title: String(row.title),
    body: String(row.body),
    created_at: String(row.created_at),
  }
}
