import { useEffect } from 'react'
import {
  keepPreviousData,
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { postsApi } from '../lib/api'
import type { PostPage } from '../../shared/post.ts'

// Every page gets its own cache entry: ['posts', 'list', 1], ['posts', 'list', 2]…
// Mutations target the common prefix ['posts', 'list'] to touch all of them.
export const postKeys = {
  all: ['posts'] as const,
  lists: () => [...postKeys.all, 'list'] as const,
  list: (page: number) => [...postKeys.lists(), page] as const,
}

/** Key + fetcher in one place, shared by useQuery and prefetchQuery. */
const postsPageQuery = (page: number) =>
  queryOptions({
    queryKey: postKeys.list(page),
    queryFn: () => postsApi.list(page),
  })

export function usePosts(page: number) {
  const queryClient = useQueryClient()

  const query = useQuery({
    ...postsPageQuery(page),
    // When `page` changes, the new key has no data yet. Instead of dropping
    // back to a loading skeleton, keep showing the previous page until the
    // new one arrives. `isPlaceholderData` is true during that gap.
    placeholderData: keepPreviousData,
  })

  // Fetch the next page in the background so clicking "Next" is instant.
  const hasNextPage =
    !query.isPlaceholderData && !!query.data && page < query.data.totalPages
  useEffect(() => {
    if (hasNextPage) queryClient.prefetchQuery(postsPageQuery(page + 1))
  }, [hasNextPage, page, queryClient])

  return query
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

/** Update: the post stays in the same slot, so patch it in place on whichever page has it. */
export function useUpdatePost() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: postsApi.update,
    onSuccess: (updated) => {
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
