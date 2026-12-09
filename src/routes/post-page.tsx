import { useState } from 'react'
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query'
import {
  getRouteApi,
  Link,
  useCanGoBack,
  useNavigate,
  useRouter,
} from '@tanstack/react-router'
import { LuArrowLeft, LuPencil, LuTrash2 } from 'react-icons/lu'
import { Button } from '../components/button'
import { EditPostDialog } from '../components/edit-post-dialog'
import { postKeys, postQuery, useDeletePost } from '../hooks/posts'
import { fullDate, parseTimestamp, timeAgo } from '../lib/format'

const route = getRouteApi('/posts/$postId')

export function PostPage() {
  const { postId } = route.useParams() // already a number, thanks to params.parse

  // The loader guaranteed this is cached, so there's no loading state to
  // handle — `post` is never undefined. It's still a live query, so an edit
  // (which writes to this cache entry) re-renders the page immediately.
  const { data: post } = useSuspenseQuery(postQuery(postId))

  const router = useRouter()
  const canGoBack = useCanGoBack()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const deletePost = useDeletePost()
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const created = parseTimestamp(post.created_at)

  async function handleDelete() {
    await deletePost.mutateAsync(post.id)
    await navigate({ to: '/', replace: true })
    // Now that this page is gone, drop the post's cache entry so a later
    // visit (e.g. via Forward) can't show the deleted post from cache.
    queryClient.removeQueries({ queryKey: postKeys.detail(post.id) })
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      {/* A real link to "/", but if you came from the list, act like Back —
          that returns you to the same page number and scroll position. */}
      <Link
        to="/"
        onClick={(e) => {
          if (canGoBack) {
            e.preventDefault()
            router.history.back()
          }
        }}
        className="-ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900"
      >
        <LuArrowLeft aria-hidden className="size-4" /> All posts
      </Link>

      <article className="mt-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-xs sm:p-10">
        <header className="flex flex-col gap-4 border-b border-gray-100 pb-6 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h2 className="text-2xl leading-tight font-bold tracking-tight break-words text-gray-900 sm:text-3xl">
              {post.title}
            </h2>
            <time
              dateTime={created.toISOString()}
              className="mt-2 block text-sm text-gray-500"
            >
              {fullDate(created)} · {timeAgo(created)}
            </time>
          </div>

          {!confirming && (
            <div className="flex shrink-0 gap-2">
              <Button variant="ghost" onClick={() => setEditing(true)}>
                <LuPencil className="size-4" /> Edit
              </Button>
              <Button
                variant="ghost"
                onClick={() => setConfirming(true)}
                className="hover:bg-red-50 hover:text-red-600"
              >
                <LuTrash2 className="size-4" /> Delete
              </Button>
            </div>
          )}
        </header>

        {confirming && (
          <div
            role="group"
            aria-label="Confirm delete"
            className="mt-6 flex items-center justify-between gap-3 rounded-lg bg-red-50 px-4 py-3"
          >
            <span className="text-sm text-red-800">
              {deletePost.isError
                ? `Couldn't delete: ${deletePost.error.message}`
                : 'Delete this post? This can’t be undone.'}
            </span>
            <div className="flex gap-2">
              <Button
                variant="ghost"
                autoFocus
                onClick={() => {
                  setConfirming(false)
                  deletePost.reset()
                }}
                className="h-8 px-3"
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => void handleDelete().catch(() => {})}
                disabled={deletePost.isPending}
                pending={deletePost.isPending}
                className="h-8 px-3"
              >
                Delete
              </Button>
            </div>
          </div>
        )}

        <p className="mt-6 text-lg leading-relaxed break-words whitespace-pre-line text-gray-700">
          {post.body}
        </p>
      </article>

      {editing && <EditPostDialog post={post} onClose={() => setEditing(false)} />}
    </main>
  )
}

/** Shown by the router while the loader is still fetching (after a short delay). */
export function PostPageSkeleton() {
  return (
    <main aria-busy="true" aria-label="Loading post" className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <div className="h-5 w-24 animate-pulse rounded bg-gray-200" />
      <div className="mt-4 animate-pulse rounded-2xl border border-gray-200 bg-white p-6 sm:p-10">
        <div className="h-8 w-3/5 rounded bg-gray-200" />
        <div className="mt-3 h-4 w-40 rounded bg-gray-100" />
        <div className="mt-8 space-y-3">
          <div className="h-4 rounded bg-gray-100" />
          <div className="h-4 rounded bg-gray-100" />
          <div className="h-4 w-3/4 rounded bg-gray-100" />
        </div>
      </div>
    </main>
  )
}
