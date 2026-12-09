import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { postsApi } from '../lib/api'
import type { Post, PostPage } from '../../shared/post.ts'

// Every page gets its own cache entry:  ['posts', 'list', 1], ['posts', 'list', 2]…
// and every single post gets one too:   ['posts', 'detail', 7]
// Mutations target a prefix like ['posts', 'list'] to touch a whole group.
export const postKeys = {
  all: ['posts'] as const,
  lists: () => [...postKeys.all, 'list'] as const,
  list: (page: number) => [...postKeys.lists(), page] as const,
  detail: (id: number) => [...postKeys.all, 'detail', id] as const,
}

// Key + fetcher bundled together. Components pass these to useQuery, and the
// router's loaders pass the very same objects to prefetchQuery/ensureQueryData,
// so both always agree on where the data lives in the cache.
export const postsPageQuery = (page: number) =>
  queryOptions({
    queryKey: postKeys.list(page),
    queryFn: () => postsApi.list(page),
  })

export const postQuery = (id: number) =>
  queryOptions({
    queryKey: postKeys.detail(id),
    queryFn: () => postsApi.get(id),
  })

export function usePosts(page: number) {
  return useQuery({
    ...postsPageQuery(page),
    // When `page` changes, the new key has no data yet. Instead of dropping
    // back to a loading skeleton, keep showing the previous page until the
    // new one arrives. `isPlaceholderData` is true during that gap.
    placeholderData: keepPreviousData,
  })
}

/**
 * Create: a new post lands at the top of page 1 and pushes every other post
 * down one slot, so every cached page is now wrong. Rather than reshuffle
 * them by hand, mark them all stale and let TanStack refetch what's on screen.
 * Returning the promise keeps the mutation "pending" until that refetch lands.
 */
export function useCreatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: postsApi.create,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: postKeys.lists() }),
  })
}

/**
 * Update: the post stays in the same slot, so patch it in place — on whichever
 * page has it, and in its own detail entry.
 */
export function useUpdatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: postsApi.update,
    onSuccess: (updated) => {
      queryClient.setQueryData<Post>(postKeys.detail(updated.id), updated)
      queryClient.setQueriesData<PostPage>({ queryKey: postKeys.lists() }, (old) =>
        old && {
          ...old,
          posts: old.posts.map((post) => (post.id === updated.id ? updated : post)),
        },
      )
    },
  })
}

/**
 * Delete, optimistically: remove the post from every cached page right away,
 * restore the snapshots if the server says no, then refetch either way (which
 * also pulls the next post up from the following page to fill the gap).
 *
 * The post's detail entry is left alone here: if the detail page is still on
 * screen, clearing it would make that page refetch a post that no longer
 * exists. The detail page clears it itself after navigating away.
 */
export function useDeletePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: postsApi.remove,
    onMutate: async (id) => {
      // Stop an in-flight refetch from overwriting the optimistic change.
      await queryClient.cancelQueries({ queryKey: postKeys.lists() })
      const snapshots = queryClient.getQueriesData<PostPage>({
        queryKey: postKeys.lists(),
      })
      queryClient.setQueriesData<PostPage>({ queryKey: postKeys.lists() }, (old) =>
        old && withoutPost(old, id),
      )
      return { snapshots }
    },
    onError: (_error, _id, context) => {
      context?.snapshots.forEach(([key, data]) => queryClient.setQueryData(key, data))
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: postKeys.lists() }),
  })
}

function withoutPost(page: PostPage, id: number): PostPage {
  const total = page.total - 1
  return {
    ...page,
    posts: page.posts.filter((post) => post.id !== id),
    total,
    totalPages: Math.ceil(total / page.limit),
  }
}
