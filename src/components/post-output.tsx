import { useEffect, useState } from 'react'
import PostRow from './post-row'
import data from '../data.json'

function PostOutPut() {
  const [posts, setPosts] = useState([])

  useEffect(() => {
    async function getPosts() {
      try {
        const result = await fetch('http://localhost:3001')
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
      <div>
        <ul className="flex flex-col gap-5">
          {posts.map(({ id, title, body }) => (
            <PostRow id={id} title={title} body={body} key={id} />
          ))}
        </ul>
      </div>
    </section>
  )
}

export default PostOutPut
