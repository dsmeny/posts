import { useRef } from 'react'

function PostInput() {
  const formRef = useRef(null)

  function handleFormSubmission(e) {
    e.preventDefault()

    const formElem = formRef.current

    const formData = new FormData(formElem)
    const title = formData.get('title')
    const body = formData.get('body')

    fetch('http://localhost:3001', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title, body }),
    })
  }
  return (
    <section className="flex-1 border-r-2 flex flex-col border-b-gray-500 bg-amber-50">
      <h2>Post input</h2>
      <div className="items-center justify-center">
        <form
          id="post-form"
          method="post"
          onSubmit={handleFormSubmission}
          ref={formRef}
        >
          <div>
            <label htmlFor="title">title</label>
            <input name="title" type="text" placeholder="Add a title" />
          </div>
          <div>
            <label htmlFor="body">body</label>
            <input name="body" type="text" placeholder="Add a body" />
          </div>
          <button type="submit">Submit</button>
        </form>
      </div>
    </section>
  )
}

export default PostInput
