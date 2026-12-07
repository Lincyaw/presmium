/** A document's card on the workspace site's home page. */
export interface HomeDocument {
  dir: string
  title: string
  lang?: string
  tags?: string[]
  href: string
  /** Its presentation, below its pages, when it asks for one (`renderers.slides`). */
  slides?: string
  description?: string
  /** Its cover image's URL. */
  cover?: string
  pages?: number
  problems?: { errors: number, warnings: number }
  sections?: { id: string, title: string, href: string }[]
  /** The folder of the document it is placed under in the workspace's document tree. */
  parent?: string
}
