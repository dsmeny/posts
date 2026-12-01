import { useRef } from 'react'

function PostInput() {
  const formRef = useRef(null)

  function handleFormSubmission(e) {
    e.preventDefault()

    const formElem = formRef.current

    const formData = new FormData(formElem)
    const title = formData.get('title')
    const body = formData.get('body')

    if (title != '' && body != '') {
      fetch('http://localhost:3001', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title, body }),
      })
    }
  }
  return (
    <section className="flex-1 border-r-2 flex flex-col justify-center items-center border-b-gray-500 bg-amber-50">
      <h2>Add a post</h2>
      <div className="flex items-center justify-center border-gray-400 border rounded-2xl p-10 w-1/2">
        <form
          id="post-form"
          method="post"
          onSubmit={handleFormSubmission}
          ref={formRef}
          className="flex flex-col gap-5"
        >
          <div className="flex flex-col gap-1">
            <label htmlFor="title">title</label>
            <input
              name="title"
              type="text"
              placeholder="Add a title"
              className="focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label htmlFor="body">body</label>
            <textarea
              name="body"
              rows={8}
              cols={40}
              placeholder="Add a body"
              className="focus:outline-none border-gray-400 border p-1"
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
    </section>
  )
}

export default PostInput
