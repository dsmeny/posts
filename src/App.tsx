import { useState } from 'react'
import { LuNotebookPen } from 'react-icons/lu'
import { Composer } from './components/composer'
import { PostList } from './components/post-list'

export default function App() {
  // Lives here (not in PostList) so the composer can jump back to page 1.
  const [page, setPage] = useState(1)

  return (
    <div className="min-h-dvh bg-gray-50 text-gray-900 antialiased">
      <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-2.5 px-4 sm:px-6">
          <span className="flex size-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <LuNotebookPen aria-hidden className="size-4" />
          </span>
          <h1 className="text-lg font-semibold tracking-tight">Posts</h1>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
        <aside className="lg:sticky lg:top-22">
          <Composer onCreated={() => setPage(1)} />
        </aside>
        <PostList page={page} onPageChange={setPage} />
      </main>
    </div>
  )
}
