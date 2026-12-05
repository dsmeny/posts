import Form from './form-input'

function PostInput() {
  function handleFormSubmission(e) {
    e.preventDefault()

    const formElements = e.target

    const formData = new FormData(formElements)
    const title = formData.get('title')
    const body = formData.get('body')

    if (title && body) {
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
        <Form handleFormSubmission={handleFormSubmission} />
      </div>
    </section>
  )
}

export default PostInput
