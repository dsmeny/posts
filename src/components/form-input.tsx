function FormInput({ handleFormSubmission, postData }) {
  return (
    <div>
      <form
        id="post-form"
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
            value={postData?.title}
          />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor="body">body</label>
          <textarea
            name="body"
            rows={8}
            cols={40}
            placeholder="Add a body"
            value={postData?.body}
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
  )
}

export default FormInput
