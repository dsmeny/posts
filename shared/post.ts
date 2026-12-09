// Shared between the API (validates requests) and the client (validates the
// form and types the responses). Change a rule here and both sides follow.
import { z } from 'zod'

export const TITLE_MAX = 120
export const BODY_MAX = 5000

export const postInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(TITLE_MAX, `Keep the title under ${TITLE_MAX} characters`),
  body: z
    .string()
    .trim()
    .min(1, 'Body is required')
    .max(BODY_MAX, `Keep the body under ${BODY_MAX} characters`),
})

export type PostInput = z.infer<typeof postInputSchema>

export interface Post extends PostInput {
  id: number
  /** SQLite CURRENT_TIMESTAMP, UTC: "YYYY-MM-DD HH:MM:SS" */
  created_at: string
}

export const PAGE_SIZE = 5
export const MAX_PAGE_SIZE = 50

// Query strings are always strings ("?page=2"), so coerce them to numbers.
export const pageQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(PAGE_SIZE),
})

export interface PostPage {
  posts: Post[]
  page: number
  limit: number
  total: number
  totalPages: number
}
