import { useEffect, useState } from 'react'
import PostRow from './post-row'
import FormUpdate from './form-update'
import { IoClose } from 'react-icons/io5'
import { PostProps, PostRowProps } from '../types'

const HOST = 'http://localhost:3001'

function PostUpdate() {
  const [posts, setPosts] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [postData, setPostData] = useState({
    postId: null,
    title: null,
    body: null,
  })

  // Now receives the id directly instead of reading it off the DOM event
  async function deleteHandler(id: PostProps) {
    try {
      const result = await fetch(`${HOST}/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      })
      if (result.ok) {
        setPosts((prev) =>
          prev.filter((post) => {
            return post?.id !== id
          }),
        )
      }
    } catch (error) {
      console.error(error)
    }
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

  // Now receives the id directly, so it no longer breaks if the markup changes
  async function showFormHandler(id: PostProps) {
    const result = await fetch(`${HOST}/${id}`)
    const resultJson = await result.json()
    const postData = resultJson?.post

    if (postData?.id) {
      const { id: postId, title, body } = postData
      setPostData({ postId, title, body })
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

  // Close the modal with Escape
  useEffect(() => {
    if (!showForm) return
    function onKeyDown(e) {
      if (e.key === 'Escape') setShowForm(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [showForm])

  return (
    <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-4 py-10 sm:px-6">
      <header className="flex items-baseline justify-between border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-bold text-gray-900">Posts</h2>
        <span className="text-sm text-gray-500">
          {posts.length} {posts.length === 1 ? 'post' : 'posts'}
        </span>
      </header>

      {posts.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 px-6 py-12 text-center text-gray-500">
          No posts yet. Create one to see it here.
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {posts.map(({ id, title, body }: PostRowProps) => (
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
      )}

      {showForm && postData && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4 backdrop-blur-sm"
          onClick={hideForm}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Edit post"
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-lg rounded-2xl bg-white p-8 shadow-xl"
          >
            <button
              type="button"
              aria-label="Close"
              onClick={hideForm}
              className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-lg text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500"
            >
              <IoClose className="text-2xl" />
            </button>
            <FormUpdate
              handleFormSubmission={handleFormSubmission}
              postData={postData}
            />
          </div>
        </div>
      )}
    </section>
  )
}

export default PostUpdate
