import Welcome from './welcome'

export default function App() {
  return (
    <>
      <section className="w-full h-15 relative">
        <h1 className="text-center w-full absolute top-1/2 -translate-y-1/2 font-bold text-2xl">
          Posts
        </h1>
      </section>
      <Welcome />
    </>
  )
}
