import { useId, useState, type FormEvent } from 'react'
import { z } from 'zod'
import {
  BODY_MAX,
  TITLE_MAX,
  postInputSchema,
  type PostInput,
} from '../../shared/post.ts'
import { ApiError } from '../lib/api'
import { Button } from './button'

type FieldErrors = Partial<Record<keyof PostInput, string[]>>

interface PostFormProps {
  initialValues?: PostInput
  submitLabel: string
  pendingLabel: string
  isPending: boolean
  /** The mutation's error, if the last attempt failed. */
  error: Error | null
  onSubmit: (values: PostInput) => Promise<unknown>
  onCancel?: () => void
  /** Clear the fields after a successful submit (for "new post"). */
  resetOnSuccess?: boolean
}

const EMPTY: PostInput = { title: '', body: '' }

const inputBase =
  'w-full rounded-lg border bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 ' +
  'transition-colors focus:outline-none focus:ring-3 '
const inputOk = 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-500/20'
const inputBad = 'border-red-400 focus:border-red-500 focus:ring-red-500/20'

export function PostForm({
  initialValues = EMPTY,
  submitLabel,
  pendingLabel,
  isPending,
  error,
  onSubmit,
  onCancel,
  resetOnSuccess = false,
}: PostFormProps) {
  const id = useId()
  const [values, setValues] = useState(initialValues)
  const [clientErrors, setClientErrors] = useState<FieldErrors>({})

  // Server-side validation uses the same schema, so this rarely fires — but if
  // it does, show the messages on the right fields.
  const serverFields = error instanceof ApiError ? error.fields : undefined
  const fieldErrors: FieldErrors = { ...serverFields, ...clientErrors }
  const generalError = error && !serverFields ? error.message : null

  function update(field: keyof PostInput, value: string) {
    setValues((v) => ({ ...v, [field]: value }))
    // Clear a field's error as soon as the user starts fixing it.
    if (clientErrors[field]) setClientErrors((e) => ({ ...e, [field]: undefined }))
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    const parsed = postInputSchema.safeParse(values)
    if (!parsed.success) {
      setClientErrors(z.flattenError(parsed.error).fieldErrors)
      return
    }
    setClientErrors({})

    try {
      await onSubmit(parsed.data)
      if (resetOnSuccess) setValues(EMPTY)
    } catch {
      // The mutation holds the error; it's rendered below via `error`.
    }
  }

  const titleError = fieldErrors.title?.[0]
  const bodyError = fieldErrors.body?.[0]
  const nearBodyLimit = values.body.length > BODY_MAX * 0.9

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-title`} className="text-sm font-medium text-gray-700">
          Title
        </label>
        <input
          id={`${id}-title`}
          name="title"
          type="text"
          autoComplete="off"
          maxLength={TITLE_MAX}
          placeholder="What's it about?"
          value={values.title}
          onChange={(e) => update('title', e.target.value)}
          aria-invalid={!!titleError}
          aria-describedby={titleError ? `${id}-title-error` : undefined}
          className={inputBase + (titleError ? inputBad : inputOk)}
        />
        {titleError && (
          <p id={`${id}-title-error`} className="text-sm text-red-600">
            {titleError}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-baseline justify-between">
          <label htmlFor={`${id}-body`} className="text-sm font-medium text-gray-700">
            Body
          </label>
          <span
            className={`text-xs tabular-nums ${nearBodyLimit ? 'text-amber-600' : 'text-gray-400'}`}
          >
            {values.body.length.toLocaleString()} / {BODY_MAX.toLocaleString()}
          </span>
        </div>
        <textarea
          id={`${id}-body`}
          name="body"
          rows={7}
          maxLength={BODY_MAX}
          placeholder="Write something…"
          value={values.body}
          onChange={(e) => update('body', e.target.value)}
          aria-invalid={!!bodyError}
          aria-describedby={bodyError ? `${id}-body-error` : undefined}
          className={`${inputBase} resize-y leading-relaxed ${bodyError ? inputBad : inputOk}`}
        />
        {bodyError && (
          <p id={`${id}-body-error`} className="text-sm text-red-600">
            {bodyError}
          </p>
        )}
      </div>

      {generalError && (
        <p
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
        >
          {generalError}
        </p>
      )}

      <div className="flex justify-end gap-2">
        {onCancel && (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={isPending} pending={isPending}>
          {isPending ? pendingLabel : submitLabel}
        </Button>
      </div>
    </form>
  )
}
