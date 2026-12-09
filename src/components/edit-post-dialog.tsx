import { useEffect, useId, useRef } from 'react'
import { LuX } from 'react-icons/lu'
import type { Post } from '../../shared/post.ts'
import { useUpdatePost } from '../hooks/posts'
import { IconButton } from './button'
import { PostForm } from './post-form'

interface EditPostDialogProps {
  post: Post
  onClose: () => void
}

/**
 * Uses the native <dialog> element: showModal() gives us the backdrop, Escape
 * to close, focus trapping, and inert page content for free — no keydown
 * listeners or stopPropagation tricks needed.
 */
export function EditPostDialog({ post, onClose }: EditPostDialogProps) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const updatePost = useUpdatePost()

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    dialog.showModal()
    // showModal() focuses the first focusable element (the close button);
    // the title field is where the user actually wants to be.
    dialog.querySelector<HTMLInputElement>('input[name="title"]')?.focus()
  }, [])

  const close = () => ref.current?.close()

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // A click whose target is the <dialog> itself landed on the backdrop.
      onClick={(e) => e.target === e.currentTarget && close()}
      className="m-auto w-full max-w-lg rounded-2xl bg-white p-0 shadow-2xl transition duration-150 backdrop:bg-gray-950/40 backdrop:backdrop-blur-sm starting:scale-95 starting:opacity-0"
    >
      <div className="p-6 sm:p-8">
        <div className="mb-6 flex items-center justify-between">
          <h2 id={titleId} className="text-lg font-semibold text-gray-900">
            Edit post
          </h2>
          <IconButton
            aria-label="Close"
            onClick={close}
            className="-mr-2 hover:bg-gray-100 hover:text-gray-700"
          >
            <LuX className="size-5" />
          </IconButton>
        </div>

        <PostForm
          initialValues={{ title: post.title, body: post.body }}
          submitLabel="Save changes"
          pendingLabel="Saving…"
          isPending={updatePost.isPending}
          error={updatePost.error}
          onSubmit={async (values) => {
            await updatePost.mutateAsync({ id: post.id, ...values })
            close()
          }}
          onCancel={close}
        />
      </div>
    </dialog>
  )
}
