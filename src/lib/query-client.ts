import { QueryClient } from '@tanstack/react-query'

// One QueryClient for the whole app. It's handed to React (QueryClientProvider)
// and to the router (as loader context), so loaders and components share a cache.
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Treat fetched data as fresh for 30s: remounting or revisiting a page
      // won't refetch immediately, but stale data still refreshes on focus.
      staleTime: 30_000,
    },
  },
})
