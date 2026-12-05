import PostUpdate from './components/post-update'
import PostInput from './components/post-input'

export default function Welcome() {
  return (
    <main className="bg-[#f5f5f5f2] h-lvh flex">
      <PostInput />
      <PostUpdate />
    </main>
  )
}
