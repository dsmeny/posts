export type PageItem = number | 'gap'

/**
 * Which page buttons to show. Every page when there are only a few;
 * otherwise the first, the last, and the neighbours of the current one:
 *
 *   pageRange(1, 5)   → 1 2 3 4 5
 *   pageRange(6, 12)  → 1 … 5 6 7 … 12
 *   pageRange(2, 12)  → 1 2 3 … 12
 */
export function pageRange(current: number, total: number, siblings = 1): PageItem[] {
  // First + last + current + siblings on each side + two gaps.
  const maxButtons = 5 + siblings * 2
  if (total <= maxButtons) {
    return Array.from({ length: total }, (_, i) => i + 1)
  }

  const start = Math.max(2, current - siblings)
  const end = Math.min(total - 1, current + siblings)

  const items: PageItem[] = [1]
  if (start > 2) items.push('gap')
  for (let page = start; page <= end; page++) items.push(page)
  if (end < total - 1) items.push('gap')
  items.push(total)
  return items
}

/** 1-based positions of the first and last item on a page: "Showing 6–10 of 23". */
export function pageBounds(page: number, limit: number, total: number) {
  const first = (page - 1) * limit + 1
  const last = Math.min(page * limit, total)
  return { first, last }
}
