import type { Post, PostInput, PostPage } from '../../shared/post.ts'

export class ApiError extends Error {
  readonly status: number
  readonly fields?: Partial<Record<keyof PostInput, string[]>>

  constructor(status: number, message: string, fields?: ApiError['fields']) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fields = fields
  }
}

/**
 * Thin fetch wrapper: JSON in, JSON out, and non-2xx responses become thrown
 * ApiErrors. TanStack Query treats a thrown error as a failed query/mutation,
 * which is what drives `isError`, retries, and rollbacks.
 */
async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(`/api${path}`, {
    ...init,
    headers: init.body
      ? { 'Content-Type': 'application/json', ...init.headers }
      : init.headers,
  })

  if (!res.ok) {
    const data = await res.json().catch(() => null)
    throw new ApiError(
      res.status,
      data?.error ?? `Request failed (${res.status})`,
      data?.fields,
    )
  }

  return res.status === 204 ? (undefined as T) : res.json()
}

export const postsApi = {
  list: (page: number) =>
    request<PostPage>(`/posts?${new URLSearchParams({ page: String(page) })}`),

  get: (id: number) => request<Post>(`/posts/${id}`),

  create: (input: PostInput) =>
    request<Post>('/posts', { method: 'POST', body: JSON.stringify(input) }),

  update: ({ id, ...input }: PostInput & { id: number }) =>
    request<Post>(`/posts/${id}`, {
      method: 'PUT',
      body: JSON.stringify(input),
    }),

  remove: (id: number) =>
    request<void>(`/posts/${id}`, { method: 'DELETE' }),
}
