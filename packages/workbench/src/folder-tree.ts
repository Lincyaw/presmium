import type { DocumentSummary } from '@lincyaw/kernel/contracts'
import type { DocTreeNode } from './knowledge-components.tsx'

type Folder = DocTreeNode & { kind: 'folder', count: number, children: string[] }
const paths = new Intl.Collator(undefined, { numeric: true })

/** Group documents by their containing folders. The final directory is the document itself.
 * These rows are local to the sidebar and never participate in placement or inheritance. */
export function folderTree(documents: Record<string, DocTreeNode>, list: readonly DocumentSummary[]) {
  const nodes: Record<string, DocTreeNode> = Object.create(null)
  const roots: string[] = []
  const folders = new Map<string, Folder>()
  const byPath = new Map<string, string>()
  const key = (path: string) => {
    let id = '/' + path
    while (Object.hasOwn(documents, id) || Object.hasOwn(nodes, id)) id = '/' + id
    return id
  }
  function add(doc: DocTreeNode, dir: string) {
    if (byPath.has(dir)) return
    byPath.set(dir, doc.id)
    const parts = dir.split('/')
    parts.pop()
    let children = roots
    let path = ''
    for (const title of parts) {
      path = path ? path + '/' + title : title
      let folder = folders.get(path)
      if (!folder) {
        folder = { id: key(path), title, path, kind: 'folder', count: 0, children: [] }
        folders.set(path, folder)
        children.push(folder.id)
        nodes[folder.id] = folder
      }
      folder.count++
      children = folder.children
    }
    children.push(doc.id)
    nodes[doc.id] = { ...doc, path: dir, children: [] }
  }
  for (const doc of Object.values(documents)) if (doc.path !== undefined) add(doc, doc.path)
  // Copies can share an ID. The service lists every directory but only one copy owns the ID.
  for (const doc of list) if (!doc.id && !byPath.has(doc.dir)) {
    add({ id: key(doc.dir), title: doc.title, kind: 'unplaced', children: [] }, doc.dir)
  }
  if (!folders.size && byPath.size === Object.keys(documents).length) return undefined
  function compare(a: string, b: string) {
    const left = nodes[a]!, right = nodes[b]!
    const first = Number(right.kind === 'folder') - Number(left.kind === 'folder')
    return first || paths.compare(left.path!, right.path!)
  }
  roots.sort(compare)
  for (const folder of folders.values()) folder.children.sort(compare)
  return { nodes, roots, byPath, grouped: folders.size > 1 || roots.length > 1 }
}
