import { Link, useRouter, type ErrorComponentProps } from '@tanstack/react-router'
import { LuFileQuestion, LuRotateCw, LuTriangleAlert } from 'react-icons/lu'
import { Button } from '../components/button'

const linkButton =
  'inline-flex h-9 items-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white shadow-sm ' +
  'hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500'

/** Rendered when a loader throws notFound(), or no route matches the URL. */
export function NotFound({ message }: { message: string }) {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-20 text-center">
      <LuFileQuestion aria-hidden className="size-10 text-gray-300" />
      <h2 className="text-xl font-semibold text-gray-900">Not found</h2>
      <p className="text-gray-600">{message}</p>
      <Link to="/" className={`mt-3 ${linkButton}`}>
        Back to all posts
      </Link>
    </main>
  )
}

/** Rendered when a loader throws anything else (server down, 500…). */
export function RouteError({ error }: ErrorComponentProps) {
  const router = useRouter()

  return (
    <main className="mx-auto flex max-w-md flex-col items-center gap-3 px-4 py-20 text-center">
      <LuTriangleAlert aria-hidden className="size-10 text-red-300" />
      <h2 className="text-xl font-semibold text-gray-900">Something went wrong</h2>
      {/* Anything can be thrown in JS, so the router types `error` as unknown. */}
      <p className="text-gray-600">
        {error instanceof Error ? error.message : 'Unexpected error'}
      </p>
      <div className="mt-3 flex gap-2">
        <Link to="/" className="inline-flex h-9 items-center rounded-lg px-4 text-sm font-medium text-gray-600 hover:bg-gray-100">
          All posts
        </Link>
        {/* Re-runs the current route's loaders. */}
        <Button onClick={() => router.invalidate()}>
          <LuRotateCw className="size-4" /> Try again
        </Button>
      </div>
    </main>
  )
}
