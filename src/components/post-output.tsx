import PostRow from './post-row'
import data from '../data.json'

function PostOutPut() {
  return (
    <section className="flex-1 flex flex-col gap-5 p-10">
      <h2 className="text-center font-bold text-2xl">post output</h2>
      <div>
        <ul className="flex flex-col gap-5">
          {data.map(({ id, title, body }) => (
            <PostRow id={id} title={title} body={body} key={id} />
          ))}
        </ul>
      </div>
    </section>
  )
}

export default PostOutPut
