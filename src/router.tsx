import type { QueryClient } from '@tanstack/react-query'
import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  notFound,
  stripSearchParams,
} from '@tanstack/react-router'
import { z } from 'zod'
import { postQuery, postsPageQuery } from './hooks/posts'
import { ApiError } from './lib/api'
import { queryClient } from './lib/query-client'
import { NotFound, RouteError } from './routes/fallbacks'
import { PostPage, PostPageSkeleton } from './routes/post-page'
import { PostsPage } from './routes/posts-page'
import { RootLayout } from './routes/root-layout'

// Code-based routing: the whole route tree is declared right here.
// (File-based routing generates this same tree from a routes/ folder.)

/** Everything a loader can reach via `context`. */
interface RouterContext {
  queryClient: QueryClient
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: () => <NotFound message="That page doesn't exist." />,
})

// ── "/" — the paginated list ────────────────────────────────────────────────

/**
 * What the URL is allowed to say on "/". The router JSON-parses search params
 * first, so `?page=2` arrives as the number 2. Anything invalid — ?page=0,
 * ?page=banana, ?page=2.5 — falls back to 1 instead of throwing.
 */
const postsSearchSchema = z.object({
  page: z.number().int().min(1).default(1).catch(1),
})

const postsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  validateSearch: postsSearchSchema,
  search: {
    // Page 1 is the default, so keep it out of the URL: "/" not "/?page=1".
    middlewares: [stripSearchParams({ page: 1 })],
  },
  // The loader re-runs whenever these change.
  loaderDeps: ({ search }) => ({ page: search.page }),
  // Start fetching the page as early as possible — including when you merely
  // hover a pagination link. Deliberately NOT awaited: navigation happens
  // instantly and keepPreviousData keeps the old page on screen (dimmed)
  // until the new one lands, instead of the router freezing on the old URL.
  loader: ({ context, deps }) => {
    void context.queryClient.prefetchQuery(postsPageQuery(deps.page))
  },
  component: PostsPage,
})

// ── "/posts/$postId" — a single post ────────────────────────────────────────

const postRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/posts/$postId',
  // URL params are strings; give the rest of the app a number.
  params: {
    parse: ({ postId }) => ({ postId: Number(postId) }),
    stringify: ({ postId }) => ({ postId: String(postId) }),
  },
  // Awaited: the page doesn't render until the post is in the cache, so the
  // component never has a loading state of its own. If the data is already
  // cached (e.g. you hovered the link a moment ago), this resolves instantly.
  loader: async ({ context, params }) => {
    if (!Number.isInteger(params.postId) || params.postId < 1) throw notFound()
    try {
      await context.queryClient.ensureQueryData(postQuery(params.postId))
    } catch (error) {
      if (error instanceof ApiError && error.status === 404) throw notFound()
      throw error
    }
  },
  // Shown only if the loader takes longer than `defaultPendingMs`.
  pendingComponent: PostPageSkeleton,
  notFoundComponent: () => <NotFound message="That post doesn't exist, or it was deleted." />,
  errorComponent: RouteError,
  component: PostPage,
})

const routeTree = rootRoute.addChildren([postsRoute, postRoute])

export const router = createRouter({
  routeTree,
  context: { queryClient },
  // Run a link's loader when the user hovers/focuses/touches it, before the click.
  defaultPreload: 'intent',
  // Let TanStack Query decide what's fresh; the router shouldn't cache loader
  // results on top of it.
  defaultPreloadStaleTime: 0,
  // Going Back to the list returns you to where you'd scrolled.
  scrollRestoration: true,
})

// Teaches TypeScript about our routes, so useSearch(), useParams(), navigate()
// and <Link> are type-checked everywhere: a typo'd path or `page: "2"` won't compile.
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
