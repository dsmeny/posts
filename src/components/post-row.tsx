import { MdEdit } from 'react-icons/md'

function PostRow({ id, title, body }) {
  return (
    <>
      <li id={id} className="flex flex-col gap-1">
        <h3 className="font-semibold text-shadow-gray-800 text-[1.3rem]">
          {title}
        </h3>
        <p>
          {body}
          <span className="inline-block align-text-bottom ml-1 text-shadow-gray-800 hover:text-blue-500 hover: cursor-pointer">
            <MdEdit className="inline" />
          </span>
        </p>
      </li>
    </>
  )
}

export default PostRow
