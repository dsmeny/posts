import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu'
import { pageBounds, pageRange } from '../lib/pagination'

interface PaginationProps {
  page: number
  totalPages: number
  limit: number
  total: number
  /** True while the requested page is still loading (keepPreviousData is showing the old one). */
  isLoadingPage: boolean
}

const base =
  'inline-flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-sm font-medium transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500'
const idle = 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
const current = 'bg-indigo-600 text-white shadow-sm'

/**
 * Real links, not buttons: each one has an href (so middle-click / "copy link"
 * work), and hovering one runs the "/" loader for that page, which starts the
 * fetch before you click.
 */
function PageLink({
  page,
  disabled = false,
  className,
  children,
  ...aria
}: {
  page: number
  disabled?: boolean
  className: string
  children: ReactNode
  'aria-label': string
  'aria-current'?: 'page'
}) {
  if (disabled) {
    return (
      <span aria-disabled="true" aria-label={aria['aria-label']} className={`${className} opacity-40`}>
        {children}
      </span>
    )
  }
  return (
    <Link to="/" search={{ page }} className={className} {...aria}>
      {children}
    </Link>
  )
}

export function Pagination({ page, totalPages, limit, total, isLoadingPage }: PaginationProps) {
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
        <PageLink
          page={page - 1}
          disabled={page <= 1}
          aria-label="Previous page"
          className={`${base} ${idle}`}
        >
          <LuChevronLeft className="size-4" />
        </PageLink>

        {pageRange(page, totalPages).map((item, i) =>
          item === 'gap' ? (
            <span key={`gap-${i}`} aria-hidden className="w-6 text-center text-gray-400">
              …
            </span>
          ) : (
            <PageLink
              key={item}
              page={item}
              aria-label={`Page ${item}`}
              aria-current={item === page ? 'page' : undefined}
              className={`${base} tabular-nums ${item === page ? current : idle}`}
            >
              {item}
            </PageLink>
          ),
        )}

        <PageLink
          page={page + 1}
          // While the next page is still loading we don't know yet whether
          // there's one after it, so hold "Next" until it arrives.
          disabled={isLoadingPage || page >= totalPages}
          aria-label="Next page"
          className={`${base} ${idle}`}
        >
          <LuChevronRight className="size-4" />
        </PageLink>
      </div>
    </nav>
  )
}
