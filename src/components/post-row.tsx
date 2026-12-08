import { MdEdit } from 'react-icons/md'
import { FaRegTrashAlt } from 'react-icons/fa'
import type { PostRowProps } from '../types'

const actionBtn =
  'inline-flex size-9 items-center justify-center rounded-lg text-gray-400 transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'

function PostRow({
  id,
  title,
  body,
  showFormHandler,
  deleteHandler,
}: PostRowProps) {
  return (
    <li className="group rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex items-start justify-between gap-4">
        <h3 className="text-lg font-semibold leading-snug text-gray-900">
          {title}
        </h3>

        {/* Always visible on touch screens, revealed on hover/focus on desktop */}
        <div className="-mr-2 -mt-1 flex shrink-0 items-center sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
          <button
            type="button"
            aria-label={`Edit "${title}"`}
            onClick={() => showFormHandler(id)}
            className={`${actionBtn} hover:bg-blue-50 hover:text-blue-600`}
          >
            <MdEdit className="size-5" />
          </button>
          <button
            type="button"
            aria-label={`Delete "${title}"`}
            onClick={() => deleteHandler(id)}
            className={`${actionBtn} hover:bg-red-50 hover:text-red-600`}
          >
            <FaRegTrashAlt className="size-4" />
          </button>
        </div>
      </div>

      <p className="mt-2 max-w-prose text-[0.95rem] leading-relaxed text-gray-600">
        {body}
      </p>
    </li>
  )
}

export default PostRow
