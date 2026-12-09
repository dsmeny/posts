import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { LuPencil, LuTrash2 } from 'react-icons/lu'
import type { Post } from '../../shared/post.ts'
import { fullDate, parseTimestamp, timeAgo } from '../lib/format'
import { Button, IconButton } from './button'

interface PostCardProps {
  post: Post
  onEdit: (post: Post) => void
  onDelete: (id: number) => void
}

export function PostCard({ post, onEdit, onDelete }: PostCardProps) {
  const [confirming, setConfirming] = useState(false)
  const created = parseTimestamp(post.created_at)

  return (
    <li className="group rounded-xl border border-gray-200 bg-white p-5 shadow-xs transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-lg leading-snug font-semibold break-words text-gray-900">
            {/* Hovering this starts the detail page's loader (defaultPreload: 'intent'),
                so by the time you click, the post is usually already cached. */}
            <Link
              to="/posts/$postId"
              params={{ postId: post.id }}
              className="rounded-sm decoration-indigo-300 decoration-2 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
            >
              {post.title}
            </Link>
          </h3>
          <time
            dateTime={created.toISOString()}
            title={fullDate(created)}
            className="text-xs text-gray-500"
          >
            {timeAgo(created)}
          </time>
        </div>

        {/* Always visible on touch screens; revealed on hover/focus on larger ones. */}
        {!confirming && (
          <div className="-mt-1 -mr-2 flex shrink-0 items-center sm:opacity-0 sm:transition-opacity sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
            <IconButton
              aria-label={`Edit "${post.title}"`}
              onClick={() => onEdit(post)}
              className="hover:bg-indigo-50 hover:text-indigo-600"
            >
              <LuPencil className="size-4" />
            </IconButton>
            <IconButton
              aria-label={`Delete "${post.title}"`}
              onClick={() => setConfirming(true)}
              className="hover:bg-red-50 hover:text-red-600"
            >
              <LuTrash2 className="size-4" />
            </IconButton>
          </div>
        )}
      </div>

      {/* Long posts are clipped in the list; the full text is on the post's page. */}
      <p className="mt-3 line-clamp-3 max-w-prose leading-relaxed break-words whitespace-pre-line text-gray-600">
        {post.body}
      </p>

      {confirming && (
        <div
          role="group"
          aria-label="Confirm delete"
          className="mt-4 flex items-center justify-between gap-3 rounded-lg bg-red-50 px-3 py-2"
        >
          <span className="text-sm text-red-800">Delete this post?</span>
          <div className="flex gap-2">
            <Button
              variant="ghost"
              autoFocus
              onClick={() => setConfirming(false)}
              className="h-8 px-3"
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              onClick={() => onDelete(post.id)}
              className="h-8 px-3"
            >
              Delete
            </Button>
          </div>
        </div>
      )}
    </li>
  )
}
