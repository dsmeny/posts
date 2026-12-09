import { getRouteApi } from '@tanstack/react-router'
import { Composer } from '../components/composer'
import { PostList } from '../components/post-list'

// A typed handle on the "/" route without importing router.ts (which imports
// this file). Its search params come back already validated: { page: number }.
const route = getRouteApi('/')

export function PostsPage() {
  // The URL is now the single source of truth for which page we're on.
  // Refresh, Back/Forward, and shared links all just work.
  const { page } = route.useSearch()
  const navigate = route.useNavigate()

  function goToPage(next: number, options?: { replace?: boolean }) {
    navigate({ search: { page: next }, ...options })
  }

  return (
    <main className="mx-auto grid max-w-5xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[22rem_minmax(0,1fr)] lg:items-start">
      <aside className="lg:sticky lg:top-22">
        <Composer onCreated={() => goToPage(1)} />
      </aside>
      <PostList page={page} onPageChange={goToPage} />
    </main>
  )
}
