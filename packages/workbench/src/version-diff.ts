import { diffArrays } from 'diff'
import { blockFirstText, blockSubtree, finalVisuals, inlinePlainText, isFigureDefinition, readDocumentFigure, resolveBlockStep, stepCaptionText, validateDocument } from '@lincyaw/kernel'
import type { PresmiumDocument, RichTextNode } from '@lincyaw/kernel'

/** Stable block IDs align the two documents even when a paragraph or an entire page moved. */
export interface VersionLine {
  key: string
  text: string
  kind: 'title' | 'page' | 'block' | 'script' | 'source'
  id?: string
  node?: RichTextNode
  figure?: ReturnType<typeof readDocumentFigure>
  content?: string
}

export function versionDocument(source: string | undefined) {
  if (!source) return
  try {
    const checked = validateDocument(JSON.parse(source.replace(/^\uFEFF/, '')))
    if (checked.document && !checked.issues.some(issue => issue.severity === 'error')) return checked.document
  } catch { /* Older and malformed files can still be compared as source. */ }
}

export function documentLines(doc: PresmiumDocument): VersionLine[] {
  const lines: VersionLine[] = []
  if (doc.metadata.title !== doc.sections[doc.sectionOrder[0]!]?.title) lines.push({ key: 'title', kind: 'title', text: doc.metadata.title })
  for (const page of doc.sectionOrder) {
    const section = doc.sections[page]!
    lines.push({ key: 'page:' + page, kind: 'page', text: section.title })
    const visuals = finalVisuals(doc, page)
    for (const id of section.children) {
      const block = doc.blocks[id]!
      if (block.type === 'text') {
        for (const node of block.content) {
          const text = node.type === 'paragraph' || node.type === 'heading' ? inlinePlainText(node.children)
            : node.type === 'math' || node.type === 'code' ? node.value : ''
          lines.push({ key: JSON.stringify([id, node.id]), kind: 'block', id, node, text, content: JSON.stringify(node) })
        }
        continue
      }
      const definition = block.type === 'component' ? doc.definitions[block.definitionId] : undefined
      const figure = block.type === 'component' && isFigureDefinition(definition)
        ? readDocumentFigure(resolveBlockStep(block, definition, visuals.get(id), section.stepOrder.length - 1).parameters) : undefined
      const label = block.type === 'code' ? block.value : undefined
      lines.push({ key: 'block:' + id, kind: 'block', id, figure, text: label ?? blockFirstText(doc, id),
        content: JSON.stringify([blockSubtree(doc, id), block.type === 'image' && block.assetId ? doc.assets[block.assetId] : undefined, figure]) })
    }
    for (const step of section.stepOrder) {
      const script = stepCaptionText(doc, step)
      if (script) lines.push({ key: 'script:' + step, kind: 'script', text: script })
    }
  }
  return lines
}

export function sourceLines(source?: string): VersionLine[] {
  return (source?.match(/[^\n]*\n|[^\n]+$/g) ?? []).map(line => ({ key: line, kind: 'source', text: line.replace(/\r?\n$/, '') }))
}

export interface ComparisonRow { before?: number, after?: number, changed: boolean }

/** A removed run followed by an added run shares a gutter. Both columns use one vertical scroll. */
export function compareLines(before: VersionLine[], after: VersionLine[]) {
  const chunks = diffArrays(before, after, { comparator: (a, b) => a.key === b.key, timeout: 120, maxEditLength: 4000 })
  if (!chunks) return
  const rows: ComparisonRow[] = []
  let left = 0, right = 0, removed = 0, added = 0
  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i]!
    if (chunk.removed || chunk.added) {
      const minus = chunk.removed ? chunk.count : 0
      const plus = chunk.added ? chunk.count : chunks[i + 1]?.added ? chunks[++i]!.count : 0
      for (let j = 0; j < Math.max(minus, plus); j++) rows.push({ before: j < minus ? left++ : undefined, after: j < plus ? right++ : undefined, changed: true })
      removed += minus
      added += plus
    } else {
      for (let j = 0; j < chunk.count; j++) {
        const a = before[left]!, b = after[right]!
        const changed = a.text !== b.text || a.content !== b.content
        rows.push({ before: left++, after: right++, changed })
        if (changed) { removed++; added++ }
      }
    }
  }
  return { rows, removed, added }
}
