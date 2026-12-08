export interface PostRowProps {
  id?: string
  title?: string
  body?: string
  showFormHandler: () => void
  deleteHandler: () => void
}
