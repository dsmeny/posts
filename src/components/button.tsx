import type { ComponentProps } from 'react'
import { LuLoaderCircle } from 'react-icons/lu'

const variants = {
  primary:
    'bg-indigo-600 text-white shadow-sm hover:bg-indigo-500 disabled:bg-indigo-400',
  danger: 'bg-red-600 text-white shadow-sm hover:bg-red-500 disabled:bg-red-400',
  ghost: 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
}

interface ButtonProps extends ComponentProps<'button'> {
  variant?: keyof typeof variants
  pending?: boolean
}

export function Button({
  variant = 'primary',
  pending = false,
  className = '',
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      className={
        'inline-flex h-9 items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium ' +
        'transition-colors disabled:cursor-not-allowed ' +
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ' +
        `${variants[variant]} ${className}`
      }
    >
      {pending && <LuLoaderCircle aria-hidden className="size-4 animate-spin" />}
      {children}
    </button>
  )
}

/** Square, icon-only button. Always pass an aria-label. */
export function IconButton({
  className = '',
  ...props
}: ComponentProps<'button'> & { 'aria-label': string }) {
  return (
    <button
      type="button"
      {...props}
      className={
        'inline-flex size-8 items-center justify-center rounded-lg text-gray-400 transition-colors ' +
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 ' +
        className
      }
    />
  )
}
