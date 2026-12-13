import { DOCUMENT_ENTRY, validateDocument } from '@lincyaw/kernel'

interface Preview {
  title: string
  detail?: [number, number, number]
  issue?: 'invalid' | 'missing' | 'duplicate'
}

/** Assign each file to its nearest document so skipping a nested document also skips its assets. */
export async function previewImport(files: File[]): Promise<{ rows: Preview[], files: File[], native: boolean }> {
  const entries = files.filter(file => file.name === DOCUMENT_ENTRY && file.webkitRelativePath)
  if (!entries.length) {
    const rows = files.filter(file => /\.(pptx|docx|md|markdown)$/i.test(file.name)).map(file => ({ title: file.webkitRelativePath || file.name }))
    return { rows, files: rows.length ? files : [], native: false }
  }
  const folders = entries.map(file => file.webkitRelativePath.slice(0, -DOCUMENT_ENTRY.length)).sort((a, b) => b.length - a.length)
  const valid = new Set<string>()
  const ids = new Set<string>()
  const rows: Preview[] = []
  for (const entry of entries) {
    const folder = entry.webkitRelativePath.slice(0, -DOCUMENT_ENTRY.length)
    const title = folder.split('/').at(-2)!
    try {
      const check = validateDocument(JSON.parse(await entry.text()))
      const doc = check.document
      if (!doc || check.issues.some(issue => issue.severity === 'error')) rows.push({ title, issue: 'invalid' })
      else if (ids.has(doc.id)) rows.push({ title, issue: 'duplicate' })
      else {
        ids.add(doc.id)
        valid.add(folder)
        rows.push({ title: doc.metadata.title || title, detail: [doc.sectionOrder.length, Object.keys(doc.steps).length, Object.keys(doc.assets).length] })
      }
    } catch { rows.push({ title, issue: 'invalid' }) }
  }
  const skipped = new Set<string>()
  const accepted = files.filter(file => {
    const path = file.webkitRelativePath
    const owner = folders.find(folder => path.startsWith(folder))
    if (owner) return valid.has(owner)
    const parts = path.split('/')
    if (parts.length >= 3 && !folders.some(dir => dir.startsWith(parts.slice(0, 2).join('/') + '/'))) skipped.add(parts[1]!)
    return false
  })
  for (const title of skipped) rows.push({ title, issue: 'missing' })
  return { rows, files: accepted, native: true }
}
