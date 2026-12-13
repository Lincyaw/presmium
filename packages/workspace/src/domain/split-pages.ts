import { pageDeletionImpact } from '@lincyaw/kernel'
import type { PresmiumDocument } from '@lincyaw/kernel'

/** Partition page-owned entities. Shared files, assets and plugin definitions remain usable in both documents. */
export function splitPages(source: PresmiumDocument, sections: string[]) {
  const selected = new Set(sections)
  if (!selected.size || selected.size !== sections.length || selected.size >= source.sectionOrder.length
    || sections.some(id => !source.sectionOrder.includes(id))) return { error: 'split-selection-invalid' } as const
  if (source.metadata.translations || source.metadata.translationOf) return { error: 'split-translated' } as const

  const retained = structuredClone(source)
  const extracted = structuredClone(source)
  const movedThreads = new Set<string>()
  const keptThreads = new Set<string>()
  for (const id of source.sectionOrder) {
    const moving = selected.has(id)
    const other = moving ? retained : extracted
    const impact = pageDeletionImpact(source, id)
    delete other.sections[id]
    for (const block of impact.blocks) delete other.blocks[block]
    for (const step of impact.steps) {
      delete other.steps[step]
      delete other.production.stepOverrides[step]
      delete other.production.captionTimings?.[step]
    }
    delete other.production.sectionOverrides?.[id]
    for (const thread of impact.detachedComments) (moving ? movedThreads : keptThreads).add(thread)
  }
  for (const id of Object.keys(source.comments ?? {})) {
    if (movedThreads.has(id) && keptThreads.has(id)) return { error: 'split-comment-crosses-pages' } as const
    const other = movedThreads.has(id) ? retained : extracted
    delete other.comments?.[id]
  }
  const attached = new Set(Object.values(source.steps).flatMap(step => step.narrationIds))
  for (const doc of [retained, extracted]) {
    doc.sectionOrder = source.sectionOrder.filter(id => Object.hasOwn(doc.sections, id))
    doc.production.mediaClips = doc.production.mediaClips.filter(clip => Object.hasOwn(doc.steps, clip.attachment.stepId))
    const used = new Set(Object.values(doc.steps).flatMap(step => step.narrationIds))
    for (const step of Object.values(doc.steps)) {
      if (step.inherits && !Object.hasOwn(doc.steps, step.inherits)) return { error: 'page-referenced' } as const
    }
    for (const [id, narration] of Object.entries(doc.narrations)) {
      if (used.has(id) || doc === retained && !attached.has(id)) {
        if (narration.content.some(node => node.type === 'cue' && node.target && !Object.hasOwn(doc.blocks, node.target.blockId))) return { error: 'page-referenced' } as const
        continue
      }
      delete doc.narrations[id]
      delete doc.production.narrationOverrides?.[id]
      for (const node of narration.content) if (node.type === 'cue') delete doc.production.cueTimings?.[node.id]
    }
  }
  return { retained, extracted }
}
