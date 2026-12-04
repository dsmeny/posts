import { useRef } from 'react'
import Form from './form-input'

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
        <Form formRef={formRef} handleFormSubmission={handleFormSubmission} />
      </div>
    </section>
  )
}

export default PostInput
