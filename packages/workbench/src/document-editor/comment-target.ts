import { isDocumentPlaceAnchor, walkDocumentPlaces } from '@lincyaw/kernel'
import type { DocumentThreadAnchor, PresmiumDocument } from '@lincyaw/kernel'

type Place = { section: string, block?: string }
const locations = new WeakMap<PresmiumDocument, Map<string, Place>>()

/** Text anchors name native text units, not necessarily the source blocks used by AI focus. */
export function commentTarget(document: PresmiumDocument, anchor: DocumentThreadAnchor) {
  let places = locations.get(document)
  if (!places) {
    const index = new Map<string, Place>()
    let current: Place | undefined
    walkDocumentPlaces(document, {
      place(id) {
        if (id.startsWith('page:') && document.sections[id.slice(5)]) current = { section: id.slice(5) }
        else if (current) current = { section: current.section, block: id }
        if (current) index.set(id, current)
      },
      text(id) { if (current) index.set(id, current) },
    })
    locations.set(document, places = index)
  }
  const unit = isDocumentPlaceAnchor(anchor) ? anchor.blockId : anchor.from.blockId
  const place = places.get(unit)
  if (!place) return
  const stepId = isDocumentPlaceAnchor(anchor) ? anchor.stepId : undefined
  const step = stepId === undefined ? undefined : document.sections[place.section]!.stepOrder.indexOf(stepId)
  if (step === -1) return
  return { ...place, unit, step, stepId }
}
