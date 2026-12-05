import { MdEdit } from 'react-icons/md'
import { FaRegTrashAlt } from 'react-icons/fa'

function PostRow({ id, title, body, showFormHandler, deleteHandler }) {
  return (
    <>
      <li id={id} className="flex flex-col gap-1 relative">
        <div className="flex items-center gap-3 text-shadow-gray-800">
          <h3 className="font-semibold text-shadow-gray-800 text-[1.3rem]">
            {title}
          </h3>
          <FaRegTrashAlt
            id={id}
            className="hover:text-blue-500 hover: cursor-pointer"
            onClick={deleteHandler}
          />
        </div>

        <p>
          {body}
          <span className="inline-block align-text-bottom ml-1 text-shadow-gray-800 hover:text-blue-500 hover: cursor-pointer">
            <MdEdit className="inline" onClick={showFormHandler} />
          </span>
        </p>
      </li>
    </>
  )
}

export default PostRow
