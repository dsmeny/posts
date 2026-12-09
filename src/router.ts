import {
  createRootRoute,
  createRoute,
  createRouter,
  stripSearchParams,
} from '@tanstack/react-router'
import { z } from 'zod'
import { RootLayout } from './routes/root-layout'
import { PostsPage } from './routes/posts-page'

// Code-based routing: the whole route tree is declared right here.
// (File-based routing generates this same tree from a routes/ folder.)

const rootRoute = createRootRoute({ component: RootLayout })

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
  component: PostsPage,
})

const routeTree = rootRoute.addChildren([postsRoute])

export const router = createRouter({ routeTree })

// Teaches TypeScript about our routes, so useSearch(), navigate() and <Link>
// are type-checked everywhere: a typo'd path or `page: "2"` won't compile.
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
