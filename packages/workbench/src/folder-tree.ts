import type { DocumentSummary } from '@lincyaw/kernel/contracts'
import type { DocTreeNode, DocTreeProps } from './knowledge-components.tsx'

type Row = DocTreeNode & { children: string[] }
const paths = new Intl.Collator(undefined, { numeric: true })

/** A directory with an index is an openable document, even when it contains other documents.
 * Build fresh child lists: folder navigation never changes placement or inheritance. */
export function folderTree({ nodes: documents, roots: documentRoots }: Pick<DocTreeProps, 'nodes' | 'roots'>, list: readonly DocumentSummary[]) {
  const nodes: Record<string, Row> = Object.create(null)
  const roots: string[] = []
  const folders = new Map<string, Row>()
  const byPath = new Map<string, string>()
  const key = (path: string) => {
    let id = '/' + path
    while (Object.hasOwn(documents, id) || Object.hasOwn(nodes, id)) id = '/' + id
    return id
  }
  function add(doc: DocTreeNode, dir: string) {
    if (byPath.has(dir)) return
    byPath.set(dir, doc.id)
    nodes[doc.id] = { ...doc, path: dir, children: [] }
  }
  // Index all paths first: a child can precede its directory's document in placement order.
  for (const doc of Object.values(documents)) if (doc.path !== undefined) add(doc, doc.path)
  // Copies can share an ID. The service lists every directory but only one copy owns the ID.
  for (const doc of list) if (!doc.id && !byPath.has(doc.dir)) {
    add({ id: key(doc.dir), title: doc.title, kind: 'unplaced', children: [] }, doc.dir)
  }
  if (!byPath.size) return undefined

  let top = roots
  const root = byPath.get('')
  if (root !== undefined) {
    roots.push(root)
    const index = nodes[root]!
    top = index.children
    if (byPath.size > 1) {
      index.count = byPath.size - 1
      folders.set('', index)
    }
  }
  for (const [dir, id] of byPath) {
    if (!dir) continue
    let children = top
    const parts = dir.split('/')
    parts.pop()
    let path = ''
    for (const title of parts) {
      path = path ? path + '/' + title : title
      let folder = folders.get(path)
      if (!folder) {
        const index = byPath.get(path)
        if (index !== undefined) {
          // The document's own iteration attaches it to its parent exactly once.
          folder = nodes[index]!
        } else {
          folder = { id: key(path), title, path, kind: 'folder', children: [] }
          children.push(folder.id)
          nodes[folder.id] = folder
        }
        folders.set(path, folder)
      }
      folder.count = (folder.count ?? 0) + 1
      children = folder.children
    }
    children.push(id)
  }
  function compare(a: string, b: string) {
    const left = nodes[a]!, right = nodes[b]!
    const first = Number(right.children.length > 0) - Number(left.children.length > 0)
    return first || paths.compare(left.path!, right.path!)
  }
  roots.sort(compare)
  // A flat directory can still differ from the document tree in parentage or order.
  if (!folders.size && roots.length === documentRoots.length && roots.every((id, i) => id === documentRoots[i])) return undefined
  for (const folder of folders.values()) folder.children.sort(compare)
  const hasDocumentHierarchy = documentRoots.some(id => documents[id]!.children.length > 0)
  return { nodes, roots, byPath, preferFolders: folders.size > 0 && !hasDocumentHierarchy }
}
