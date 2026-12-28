import type { DocumentSummary } from '@lincyaw/kernel'
import type { McpHost } from './host.ts'

// Keep meaningful punctuation (e.g. C++), but accept the separators used in folder names.
const key = (value: string) => value.normalize('NFKC').toLowerCase().replace(/[\s_\p{Dash_Punctuation}]+/gu, ' ').trim()

interface Match {
  doc: DocumentSummary
  match: 'title' | 'directory'
  exact: boolean
}

/** Rank before limiting. Within a group, keep the workspace's tree order. */
function matchingNames(documents: DocumentSummary[], query: string, titleOnly = false): Match[] {
  const q = key(query)
  if (!q) return []
  const hits: Match[] = []
  for (const doc of documents) {
    const title = key(doc.title)
    const directory = titleOnly ? '' : key(doc.dir)
    if (title === q) hits.push({ doc, match: 'title', exact: true })
    else if (directory === q || !q.includes('/') && directory.endsWith('/' + q)) hits.push({ doc, match: 'directory', exact: true })
    else if (title.includes(q)) hits.push({ doc, match: 'title', exact: false })
    else if (directory.includes(q)) hits.push({ doc, match: 'directory', exact: false })
  }
  return hits.sort((a, b) => Number(b.exact) - Number(a.exact) || Number(b.match === 'title') - Number(a.match === 'title'))
}

export async function searchDocuments(host: McpHost, query: string, limit: number, titleOnly: boolean) {
  const documents = await host.documents()
  const byId = new Map(documents.filter(doc => doc.id).map(doc => [doc.id, doc]))
  const matches = matchingNames(documents, query, titleOnly).slice(0, limit)
  const hits = matches.map(({ doc, match }) => {
    const ancestors: string[] = []
    let parent = doc.parent
    while (parent && ancestors.length < byId.size) {
      const entry = byId.get(parent)
      if (!entry) break
      ancestors.push(entry.title)
      parent = entry.parent
    }
    return { id: doc.id, document: doc.dir, title: doc.title, ancestors: ancestors.reverse(), match }
  })
  if (titleOnly || hits.length === limit || !host.documentTree) return { hits }
  // The index also returns title matches. Request the full limit before removing duplicates.
  const indexed = await host.documentTree.search(query, limit)
  const single = documents.length === 1 && !documents[0]!.id ? documents[0] : undefined
  const seen = new Set(matches.map(({ doc }) => doc.dir))
  const more = indexed.flatMap(hit => {
    const doc = byId.get(hit.id) ?? single
    return doc && !seen.has(doc.dir) ? [{ ...hit, document: doc.dir }] : []
  })
  return { hits: [...hits, ...more].slice(0, limit) }
}

export class LookupError extends Error {
  readonly status: number
  readonly detail: Record<string, unknown>
  constructor(code: string, status: number, detail: Record<string, unknown>) {
    super(code)
    this.status = status
    this.detail = detail
  }
}

export function lookupDocument(documents: DocumentSummary[], named: string | undefined, allowName: boolean): string {
  if (named !== undefined && documents.some(doc => doc.dir === named)) return named
  const matches = named === undefined ? [] : matchingNames(documents, named)
  const exact = matches.filter(hit => hit.exact)
  if (allowName && exact.length === 1) return exact[0]!.doc.dir
  const choices = named === undefined ? documents : (exact.length ? exact : matches).map(hit => hit.doc)
  const detail = {
    requested: named, available: documents.length,
    candidates: choices.slice(0, 5).map(doc => ({ title: doc.title.slice(0, 160), ref: { type: 'document', document: doc.dir } })),
    total: choices.length,
    next: { tool: 'find', ...named?.trim() && choices.length ? { query: named } : {} },
  }
  if (!documents.length) throw new LookupError('documents-unavailable', 409, detail)
  if (named === undefined) throw new LookupError('document-required', 400, detail)
  if (exact.length > 1) throw new LookupError('document-ambiguous', 409, detail)
  if (exact.length === 1) throw new LookupError('document-directory-required', 400, detail)
  throw new LookupError('document-not-found', 404, detail)
}
