export interface PostProps {
  id?: number
  title?: string
  body?: string
}

export interface PostRowProps extends PostProps {
  showFormHandler: () => void
  deleteHandler: () => void
}
