const relative = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' })
const absolute = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})

const STEPS: [limit: number, unit: Intl.RelativeTimeFormatUnit][] = [
  [60, 'second'],
  [60, 'minute'],
  [24, 'hour'],
  [7, 'day'],
  [4.34524, 'week'],
  [12, 'month'],
]

/** SQLite's CURRENT_TIMESTAMP is UTC without a zone marker; make that explicit. */
export function parseTimestamp(value: string): Date {
  return new Date(value.includes('T') ? value : `${value.replace(' ', 'T')}Z`)
}

/** "just now", "5 minutes ago", "yesterday", "3 weeks ago"… */
export function timeAgo(date: Date): string {
  let amount = (date.getTime() - Date.now()) / 1000
  if (Math.abs(amount) < 45) return 'just now'

  for (const [limit, unit] of STEPS) {
    if (Math.abs(amount) < limit) return relative.format(Math.round(amount), unit)
    amount /= limit
  }
  return relative.format(Math.round(amount), 'year')
}

export function fullDate(date: Date): string {
  return absolute.format(date)
}
