import { Link, Outlet } from '@tanstack/react-router'
import { LuNotebookPen } from 'react-icons/lu'

/** The shell shared by every route; the matched route renders into <Outlet />. */
export function RootLayout() {
  return (
    <div className="min-h-dvh bg-gray-50 text-gray-900 antialiased">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-2.5 px-4 sm:px-6">
          <Link
            to="/"
            className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-500"
          >
            <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
              <LuNotebookPen aria-hidden className="size-4" />
            </span>
            <h1 className="text-lg font-semibold tracking-tight">Posts</h1>
          </Link>
        </div>
      </header>

      <Outlet />
    </div>
  )
}
