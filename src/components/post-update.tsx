import { useEffect, useState } from 'react'
import PostRow from './post-row'
import FormUpdate from './form-update'
import { IoClose } from 'react-icons/io5'

const HOST = 'http://localhost:3001'

function PostUpdate() {
  const [posts, setPosts] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [postData, setPostData] = useState({
    postId: null,
    title: null,
    body: null,
  })

  function deleteHandler(e) {
    const id = e.currentTarget.id

    fetch(`${HOST}/${id}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    })
  }

  function handleFormSubmission(e) {
    e.preventDefault()

    const formElements = e.target
    const updatedFormData = new FormData(formElements)
    const id = formElements.id
    const title = updatedFormData.get('title')
    const body = updatedFormData.get('body')

    if (title && body) {
      fetch(HOST, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id, title, body }),
      })
    }

    hideForm()
  }

  function hideForm() {
    setShowForm(false)
  }

  async function showFormHandler(e) {
    const id = e.target.parentNode.parentNode.parentNode.id
    const result = await fetch(`${HOST}/${id}`)
    const resultJson = await result.json()
    const postData = resultJson?.post

    if (postData?.id) {
      const { id: postId, title, body } = postData
      setPostData(() => {
        return {
          postId,
          title,
          body,
        }
      })
    }
    setShowForm(true)
  }

  useEffect(() => {
    async function getPosts() {
      try {
        const result = await fetch(HOST)
        const postData = await result.json()
        const allPosts = postData.posts

        if (postData) {
          setPosts(allPosts)
        }
      } catch (error) {
        console.error(error)
      }
    }

    getPosts()
  }, [])

  return (
    <section className="flex-1 flex flex-col gap-5 p-10">
      <h2 className="text-center font-bold text-2xl">post output</h2>
      <div className="relative ">
        <ul className="flex flex-col gap-5">
          {posts.map(({ id, title, body }) => (
            <PostRow
              id={id}
              title={title}
              body={body}
              key={id}
              showFormHandler={showFormHandler}
              deleteHandler={deleteHandler}
            />
          ))}
        </ul>
        {showForm && postData && (
          <div className="absolute bg-amber-50 top-1/2 left-1/2 -translate-1/2 p-10 rounded-2xl">
            <IoClose
              className="absolute left-97 text-2xl text-gray-400"
              onClick={hideForm}
            />
            <FormUpdate
              handleFormSubmission={handleFormSubmission}
              postData={postData}
            />
          </div>
        )}
      </div>
    </section>
  )
}

export default PostUpdate
