import { useCreatePost } from '../hooks/posts'
import { PostForm } from './post-form'

interface ComposerProps {
  /** Called after a post is saved — new posts appear at the top of page 1. */
  onCreated: () => void
}

export function Composer({ onCreated }: ComposerProps) {
  const createPost = useCreatePost()

  return (
    <section
      aria-labelledby="composer-heading"
      className="rounded-2xl border border-gray-200 bg-white p-6 shadow-xs"
    >
      <h2 id="composer-heading" className="mb-5 text-lg font-semibold text-gray-900">
        New post
      </h2>
      <PostForm
        submitLabel="Publish"
        pendingLabel="Publishing…"
        isPending={createPost.isPending}
        error={createPost.error}
        onSubmit={async (values) => {
          await createPost.mutateAsync(values)
          onCreated()
        }}
        resetOnSuccess
      />
    </section>
  )
}
