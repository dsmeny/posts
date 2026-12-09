import { useState } from 'react'
import { LuInbox, LuRotateCw } from 'react-icons/lu'
import type { Post } from '../../shared/post.ts'
import { useDeletePost, usePosts } from '../hooks/posts'
import { Button } from './button'
import { EditPostDialog } from './edit-post-dialog'
import { Pagination } from './pagination'
import { PostCard } from './post-card'

interface PostListProps {
  page: number
  /** `replace` swaps the current history entry instead of adding one. */
  onPageChange: (page: number, options?: { replace?: boolean }) => void
}

export function PostList({ page, onPageChange }: PostListProps) {
  const { data, isPending, isError, error, refetch, isFetching, isPlaceholderData } =
    usePosts(page)
  const deletePost = useDeletePost()
  const [editing, setEditing] = useState<Post | null>(null)

  function handleDelete(id: number) {
    deletePost.mutate(id)
    // Deleting the only post on the last page would leave you on an empty page.
    // Replace (not push) so Back doesn't return you to that now-empty page.
    if (data?.posts.length === 1 && page > 1) {
      onPageChange(page - 1, { replace: true })
    }
  }

  return (
    <section aria-labelledby="posts-heading" className="flex min-w-0 flex-col gap-5">
      <header className="flex items-baseline justify-between">
        <h2 id="posts-heading" className="text-xl font-semibold text-gray-900">
          All posts
        </h2>
        <span className="flex items-center gap-2 text-sm text-gray-500" aria-live="polite">
          {isFetching && !isPending && (
            <LuRotateCw aria-label="Refreshing" className="size-3.5 animate-spin" />
          )}
          {data && `${data.total} ${data.total === 1 ? 'post' : 'posts'}`}
        </span>
      </header>

      {deletePost.isError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          Couldn't delete that post: {deletePost.error.message}
        </p>
      )}

      {isPending ? (
        <ListSkeleton />
      ) : isError ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-6 py-10 text-center">
          <p className="font-medium text-red-800">Couldn't load posts</p>
          <p className="text-sm text-red-700">{error.message}</p>
          <Button variant="ghost" onClick={() => refetch()} className="mt-1">
            <LuRotateCw className="size-4" /> Try again
          </Button>
        </div>
      ) : data.total === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-gray-300 px-6 py-14 text-center">
          <LuInbox aria-hidden className="size-8 text-gray-300" />
          <p className="font-medium text-gray-700">No posts yet</p>
          <p className="text-sm text-gray-500">Write your first one and it'll show up here.</p>
        </div>
      ) : data.posts.length === 0 ? (
        // Asked for a page past the end (e.g. posts were deleted elsewhere).
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-gray-300 px-6 py-10 text-center">
          <p className="text-gray-600">There's nothing on page {page}.</p>
          <Button variant="ghost" onClick={() => onPageChange(data.totalPages)}>
            Go to the last page
          </Button>
        </div>
      ) : (
        <>
          {/* Dimmed while keepPreviousData is showing the old page. */}
          <ul
            aria-busy={isPlaceholderData}
            className={`flex flex-col gap-4 transition-opacity ${isPlaceholderData ? 'opacity-50' : ''}`}
          >
            {data.posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onEdit={setEditing}
                onDelete={handleDelete}
              />
            ))}
          </ul>

          {data.totalPages > 1 && (
            <Pagination
              page={page}
              totalPages={data.totalPages}
              limit={data.limit}
              total={data.total}
              onPageChange={onPageChange}
              isLoadingPage={isPlaceholderData}
            />
          )}
        </>
      )}

      {/* key remounts the dialog per post so the form starts from fresh values. */}
      {editing && (
        <EditPostDialog
          key={editing.id}
          post={editing}
          onClose={() => setEditing(null)}
        />
      )}
    </section>
  )
}

function ListSkeleton() {
  return (
    <ul aria-busy="true" aria-label="Loading posts" className="flex flex-col gap-4">
      {[0, 1, 2].map((i) => (
        <li key={i} className="animate-pulse rounded-xl border border-gray-200 bg-white p-5">
          <div className="h-5 w-2/5 rounded bg-gray-200" />
          <div className="mt-2 h-3 w-16 rounded bg-gray-100" />
          <div className="mt-4 space-y-2">
            <div className="h-3 rounded bg-gray-100" />
            <div className="h-3 w-4/5 rounded bg-gray-100" />
          </div>
        </li>
      ))}
    </ul>
  )
}
