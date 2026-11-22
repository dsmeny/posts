import React from 'react'

function PostRow({ id, title, body }) {
  return (
    <>
      <li id={id} className="flex flex-col gap-1">
        <h3 className="font-semibold text-shadow-gray-800 text-[1.3rem]">
          {title}
        </h3>
        <p>{body}</p>
      </li>
    </>
  )
}

export default PostRow
