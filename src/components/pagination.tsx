import { LuChevronLeft, LuChevronRight } from 'react-icons/lu'
import { pageBounds, pageRange } from '../lib/pagination'

interface PaginationProps {
  page: number
  totalPages: number
  limit: number
  total: number
  onPageChange: (page: number) => void
  /** True while the requested page is still loading (keepPreviousData is showing the old one). */
  isLoadingPage: boolean
}

const base =
  'inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ' +
  'disabled:cursor-not-allowed disabled:opacity-40'
const idle = 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
const current = 'bg-indigo-600 text-white shadow-sm'

export function Pagination({
  page,
  totalPages,
  limit,
  total,
  onPageChange,
  isLoadingPage,
}: PaginationProps) {
  const { first, last } = pageBounds(page, limit, total)

  return (
    <nav
      aria-label="Pagination"
      className="flex flex-col items-center gap-3 sm:flex-row sm:justify-between"
    >
      <p className="text-sm text-gray-500" aria-live="polite">
        Showing <span className="font-medium text-gray-700">{first}–{last}</span> of{' '}
        <span className="font-medium text-gray-700">{total}</span>
      </p>

      <div className="flex items-center gap-1">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
          className={`${base} ${idle}`}
        >
          <LuChevronLeft className="size-4" />
        </button>

        {pageRange(page, totalPages).map((item, i) =>
          item === 'gap' ? (
            <span key={`gap-${i}`} aria-hidden className="w-6 text-center text-gray-400">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange(item)}
              aria-current={item === page ? 'page' : undefined}
              aria-label={`Page ${item}`}
              className={`${base} tabular-nums ${item === page ? current : idle}`}
            >
              {item}
            </button>
          ),
        )}

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          // While the next page is still loading we don't know yet whether
          // there's one after it, so hold "Next" until it arrives.
          disabled={isLoadingPage || page >= totalPages}
          aria-label="Next page"
          className={`${base} ${idle}`}
        >
          <LuChevronRight className="size-4" />
        </button>
      </div>
    </nav>
  )
}
