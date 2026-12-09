import {
  useId,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from 'react'
import { z } from 'zod'
import {
  BODY_MAX,
  TITLE_MAX,
  postInputSchema,
  type PostInput,
} from '../../shared/post.ts'
import { ApiError } from '../lib/api'
import { Button } from './button'

type FieldName = keyof PostInput
type FieldErrors = Partial<Record<FieldName, string[]>>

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

const controlBase =
  'w-full rounded-lg border bg-white px-3 py-2 text-gray-900 placeholder:text-gray-400 ' +
  'transition-colors focus:outline-none focus:ring-3 '
const controlOk = 'border-gray-300 focus:border-indigo-500 focus:ring-indigo-500/20'
const controlBad = 'border-red-400 focus:border-red-500 focus:ring-red-500/20'

/** The error message's id, so the control can point at it with aria-describedby. */
const errorId = (controlId: string) => `${controlId}-error`

interface FieldProps {
  /** The id of the control passed as `children`. */
  id: string
  label: string
  error?: string
  /** Shown opposite the label, e.g. a character count. */
  hint?: ReactNode
  children: ReactNode
}

/** A label, its control, and the control's error message. */
function Field({ id, label, error, hint, children }: FieldProps) {
  const labelElement = (
    <label htmlFor={id} className="text-sm font-medium text-gray-700">
      {label}
    </label>
  )

  return (
    <div className="flex flex-col gap-1.5">
      {hint ? (
        <div className="flex items-baseline justify-between">
          {labelElement}
          {hint}
        </div>
      ) : (
        labelElement
      )}
      {children}
      {error && (
        <p id={errorId(id)} className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  )
}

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

  function update(name: FieldName, value: string) {
    setValues((v) => ({ ...v, [name]: value }))
    // Clear a field's error as soon as the user starts fixing it.
    if (clientErrors[name]) setClientErrors((e) => ({ ...e, [name]: undefined }))
  }

  /** Everything a field needs that follows from its name: ids, value, error wiring. */
  function field(name: FieldName) {
    const controlId = `${id}-${name}`
    const error = fieldErrors[name]?.[0]

    return {
      id: controlId,
      error,
      control: {
        id: controlId,
        name,
        value: values[name],
        onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
          update(name, e.target.value),
        'aria-invalid': !!error,
        'aria-describedby': error ? errorId(controlId) : undefined,
        className: controlBase + (error ? controlBad : controlOk),
      },
    }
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

  const title = field('title')
  const body = field('body')
  const nearBodyLimit = values.body.length > BODY_MAX * 0.9

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
      <Field id={title.id} label="Title" error={title.error}>
        <input
          {...title.control}
          type="text"
          autoComplete="off"
          maxLength={TITLE_MAX}
          placeholder="What's it about?"
        />
      </Field>

      <Field
        id={body.id}
        label="Body"
        error={body.error}
        hint={
          <span
            className={`text-xs tabular-nums ${nearBodyLimit ? 'text-amber-600' : 'text-gray-400'}`}
          >
            {values.body.length.toLocaleString()} / {BODY_MAX.toLocaleString()}
          </span>
        }
      >
        <textarea
          {...body.control}
          rows={7}
          maxLength={BODY_MAX}
          placeholder="Write something…"
          className={`${body.control.className} resize-y leading-relaxed`}
        />
      </Field>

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
