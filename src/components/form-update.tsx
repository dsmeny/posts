import { useState } from 'react'

function FormUpdate({ handleFormSubmission, postData }) {
  const [postTitle, setPostTitle] = useState(postData?.title)
  const [postBody, setPostBody] = useState(postData?.body)

  if (!postData.postId) {
    return <p>loading...</p>
  }

  return (
    <div>
      <form
        id={postData.postId}
        method="post"
        onSubmit={handleFormSubmission}
        className="flex flex-col gap-5"
      >
        <div className="flex flex-col gap-1">
          <label htmlFor="title">title</label>
          <input
            name="title"
            type="text"
            placeholder="Add a title"
            className="focus:outline-none"
            onChange={(e) => setPostTitle(() => e.target.value)}
            value={postTitle ?? ''}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="body">body</label>
          <textarea
            name="body"
            rows={8}
            cols={40}
            placeholder="Add a body"
            value={postBody ?? ''}
            className="focus:outline-none border-gray-400 border p-1"
            onChange={(e) => setPostBody(() => e.target.value)}
          />
        </div>
        <div>
          <button
            type="submit"
            className="border-gray-400  border rounded-xl p-1.5  hover:border-gray-700 hover:cursor-pointer"
          >
            Submit
          </button>
        </div>
      </form>
    </div>
  )
}

export default FormUpdate
