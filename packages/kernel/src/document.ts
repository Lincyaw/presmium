import { stepVisuals } from './steps.ts'
import { Validator } from '@cfworker/json-schema'
import { DOCUMENT_JSON_SCHEMA } from './document-schema.ts'
import validStructure, { schema as compiledSchema } from './document-validator.ts'
import { isRecord } from './errors.ts'
import { captionSourceFingerprint, captionTimingProblem, stepCaptionText } from './document-caption-timings.ts'
import { validateDocumentParameters } from './parameters.ts'
import { PAPER_PREFIX, PAPER_TEMPLATES, paperName, paperScene, validPaperParameters } from './paper.ts'
import { isFigureDefinition, readDocumentFigure, upgradeDocumentFigures } from './document-figure.ts'
import { DOCUMENT_SCHEMA_VERSION, isDocumentPlaceAnchor } from './contracts/document.ts'
import { documentBlockSection } from './document-places.ts'
import type { Definition, JsonObject, DocumentIssue, DocumentValidation, InlineNode, RichTextNode, PresmiumDocument } from './contracts/document.ts'

export { DOCUMENT_JSON_SCHEMA } from './document-schema.ts'
export { DOCUMENT_ENTRY, DOCUMENT_SCHEMA_VERSION } from './contracts/document.ts'

/** The code of the issue a document in an older schema version gets; `presmium migrate` or Studio's Upgrade converts it. */
export const DOCUMENT_UPGRADE_CODE = 'document.schema-upgrade'

const structural = new Validator(DOCUMENT_JSON_SCHEMA, '2020-12', false)
// A stale generated validator must never bypass a newer schema's constraints.
const compiledMatches = JSON.stringify(DOCUMENT_JSON_SCHEMA) === compiledSchema
const escape = (key: string) => key.replaceAll('~', '~0').replaceAll('/', '~1')
const at = (path: string, key: string | number) => `${path}/${escape(String(key))}`
const own = (table: object, key: string) => Object.hasOwn(table, key)

/** The same structural and semantic checks serve agent changes, native editing and compilation. */
export function validateDocument(value: unknown): DocumentValidation {
  const issues: DocumentIssue[] = []
  const issue = (path: string, code: string, message: string, severity: DocumentIssue['severity'] = 'error') => { issues.push({ path, code, message, severity }) }
  const active = new WeakSet<object>()
  let nodes = 0
  const json = (item: unknown, path: string, depth = 0): boolean => {
    if (++nodes > 1_000_000 || depth > 128) { issue(path, 'json.limit', 'The document exceeds the supported JSON size or nesting limit.'); return false }
    if (item === null || typeof item === 'string' || typeof item === 'boolean') return true
    if (typeof item === 'number') { if (Number.isFinite(item)) return true; issue(path, 'json.number', 'JSON numbers must be finite.'); return false }
    if (typeof item !== 'object') { issue(path, 'json.value', 'A document contains only JSON values.'); return false }
    if (active.has(item)) { issue(path, 'json.cycle', 'A JSON value cannot contain an object cycle.'); return false }
    if (!Array.isArray(item) && ![Object.prototype, null].includes(Object.getPrototypeOf(item))) { issue(path, 'json.object', 'A JSON object cannot have a custom object prototype.'); return false }
    active.add(item)
    const valid = Object.entries(item).every(([key, child]) => json(child, at(path, key), depth + 1))
    active.delete(item)
    return valid
  }
  if (!json(value, '')) return { issues }
  if (isRecord(value) && typeof value.schemaVersion === 'number' && value.schemaVersion < DOCUMENT_SCHEMA_VERSION) {
    issue('/schemaVersion', DOCUMENT_UPGRADE_CODE, `This document uses the older format (schema version ${value.schemaVersion}). Run presmium migrate, or press Upgrade in Studio, to convert it to version ${DOCUMENT_SCHEMA_VERSION}.`)
    return { issues }
  }
  let checked
  try {
    checked = compiledMatches && validStructure(value) ? { valid: true, errors: [] } : structural.validate(value)
  }
  catch (error) { issue('', 'schema.invalid', error instanceof Error ? error.message : 'Document schema validation failed.'); return { issues } }
  if (!checked.valid) {
    for (const error of checked.errors.slice(0, 100)) issue(error.instanceLocation.replace(/^#/, ''), `schema.${error.keyword}`, error.error)
    return { issues }
  }
  const doc = upgradeDocumentFigures(value as PresmiumDocument)
  const lectureRenderer = doc.metadata.renderers?.lecture
  if (isRecord(lectureRenderer) && own(lectureRenderer, 'script')) issue('/metadata/renderers/lecture/script', 'narration.external-source', 'External lecture scripts are not supported. Author narration in index.pmd narrations and bind it through each step narrationIds.')
  const titleTargets = new Map(Object.keys(doc.sections).map(id => [`page:${id}`, id]))
  const ids = new Map<string, string>()
  const identify = (id: string, path: string) => {
    const section = titleTargets.get(id)
    if (section !== undefined) issue(path, 'id.reserved', `ID ${id} is reserved for the title of section ${section}.`)
    const prior = ids.get(id)
    if (prior !== undefined) issue(path, 'id.duplicate', `ID ${id} is already used at ${prior}.`)
    else ids.set(id, path)
  }
  identify(doc.id, '/id')
  if (doc.placement.parent === doc.id) issue('/placement/parent', 'placement.self', 'A document cannot be placed under itself.')
  for (const name of ['sections', 'blocks', 'steps', 'narrations', 'assets', 'definitions'] as const) {
    for (const [key, entity] of Object.entries(doc[name])) {
      const path = at(`/${name}`, key)
      if (entity.id !== key) issue(`${path}/id`, 'id.key', 'An entity ID must match its map key.')
      identify(entity.id, `${path}/id`)
    }
  }
  const reference = (table: object, id: string, path: string, kind: string): boolean => {
    if (own(table, id)) return true
    issue(path, 'reference.missing', `Unknown ${kind} ${id}.`)
    return false
  }
  for (const [index, id] of doc.sectionOrder.entries()) reference(doc.sections, id, `/sectionOrder/${index}`, 'section')
  for (const id of Object.keys(doc.sections)) if (!doc.sectionOrder.includes(id)) issue(at('/sections', id), 'section.order', 'Every section must appear once in sectionOrder.')
  const parents = new Map<string, string>()
  const sectionOf = new Map<string, string>()
  const blockParents = new Map<string, string>()
  const visiting = new Set<string>()
  const visit = (id: string, path: string, section: string, owner?: string) => {
    if (!reference(doc.blocks, id, path, 'block')) return
    if (visiting.has(id)) { issue(path, 'block.cycle', 'Block ownership cannot contain a cycle.'); return }
    if (parents.has(id)) { issue(path, 'block.parent', `Block ${id} already belongs to ${parents.get(id)}.`); return }
    parents.set(id, path); sectionOf.set(id, section); visiting.add(id)
    if (owner !== undefined) blockParents.set(id, owner)
    const block = doc.blocks[id]!
    if (block.type === 'container' || block.type === 'component') for (const [index, child] of (block.children ?? []).entries()) visit(child, at(at('/blocks', id), `children`) + `/${index}`, section, id)
    visiting.delete(id)
  }
  for (const [id, section] of Object.entries(doc.sections)) for (const [index, child] of section.children.entries()) visit(child, at('/sections', id) + `/children/${index}`, id)
  for (const id of Object.keys(doc.blocks)) if (!parents.has(id)) issue(at('/blocks', id), 'block.orphan', 'Every content block must have one section or container parent.')
  const richIds = new Map<string, Set<string>>()
  const rich = (node: RichTextNode | { id: string, type: string, children?: unknown[] }, path: string, collected: Set<string>) => {
    identify(node.id, `${path}/id`); collected.add(node.id)
    if (node.type === 'table') {
      const table = node as Extract<RichTextNode, { type: 'table' }>
      if ((table.headerRows ?? 0) > table.children.length) issue(`${path}/headerRows`, 'table.header', 'Header rows cannot exceed table rows.')
      let spans: { from: number, to: number, until: number }[] = []
      const widths = table.children.map((row, rowIndex) => {
        spans = spans.filter(span => span.until > rowIndex).sort((a, b) => a.from - b.from)
        let column = 0, index = 0
        const added: typeof spans = []
        for (const [cellIndex, cell] of row.children.entries()) {
          const cellPath = `${path}/children/${rowIndex}/children/${cellIndex}`
          const colspan = cell.colspan ?? 1, rowspan = cell.rowspan ?? 1
          if (!Number.isSafeInteger(colspan) || !Number.isSafeInteger(rowspan)) {
            issue(cellPath, 'table.span', 'Cell spans must be safe positive integers.')
            continue
          }
          while (spans[index] && spans[index]!.from <= column) { column = Math.max(column, spans[index]!.to); index++ }
          const end = column + colspan
          const overlap = spans[index] && spans[index]!.from < end
          if (overlap) issue(cellPath, 'table.overlap', 'A cell cannot overlap a cell spanning from an earlier row.')
          if (rowIndex + rowspan > table.children.length) issue(`${cellPath}/rowspan`, 'table.span', 'A row span cannot extend beyond the table rows.')
          if (!Number.isSafeInteger(end) || table.columnWidths && end > table.columnWidths.length) issue(`${cellPath}/colspan`, 'table.span', 'A cell span cannot extend beyond the declared table columns.')
          if (rowspan > 1 && !overlap) added.push({ from: column, to: end, until: rowIndex + rowspan })
          column = end
        }
        const width = spans.reduce((width, span) => Math.max(width, span.to), column)
        spans.push(...added)
        return width
      })
      if (table.headerColumns !== undefined && widths.some(width => table.headerColumns! > width)) issue(`${path}/headerColumns`, 'table.header', 'Header columns cannot exceed table columns.')
      if (table.columnWidths && widths.some(width => width !== table.columnWidths!.length)) issue(`${path}/columnWidths`, 'table.widths', 'Column widths must match the logical table columns.')
    }
    if ('children' in node && Array.isArray(node.children)) for (const [index, child] of node.children.entries()) if (isRecord(child) && typeof child.id === 'string') rich(child as unknown as RichTextNode, `${path}/children/${index}`, collected)
    if (node.type === 'extension' && 'fallback' in node && Array.isArray(node.fallback)) node.fallback.forEach((child, index) => rich(child as RichTextNode, `${path}/fallback/${index}`, collected))
  }
  const schema = (value: JsonSchemaLike, parameters: unknown, path: string) => {
    const result = validateDocumentParameters(value, parameters)
    for (const error of result.issues) issue(path + error.path, result.available ? 'parameters.schema' : 'parameters.schema-unavailable', error.message)
  }
  const componentParameters = (definition: Definition, parameters: JsonObject, path: string) => {
    schema(definition.parameterSchema, parameters, path)
    const scene = paperScene(definition)
    if (scene && !validPaperParameters(paperName(scene)!, parameters)) issue(path, 'parameters.paper', 'Check the paper component fields, data dimensions and selected indices.')
    if (isFigureDefinition(definition) && !readDocumentFigure(parameters)) issue(path, 'figure.invalid', 'Check figure geometry and make sure each edge connects two different existing objects.')
  }
  for (const [id, block] of Object.entries(doc.blocks)) {
    const path = at('/blocks', id)
    if (block.type === 'text') {
      const collected = new Set<string>(); richIds.set(id, collected)
      block.content.forEach((node, index) => rich(node, `${path}/content/${index}`, collected))
      for (const [index, item] of (block.reveal?.order ?? []).entries()) if (!collected.has(item)) issue(`${path}/reveal/order/${index}`, 'reveal.target', 'Reveal items must name rich-text nodes of this block.')
    } else if (block.type === 'image') {
      if (block.assetId !== undefined && reference(doc.assets, block.assetId, `${path}/assetId`, 'asset') && doc.assets[block.assetId]!.kind !== 'image') issue(`${path}/assetId`, 'asset.kind', 'An image block requires an image asset.')
    } else if (block.type === 'component') {
      if (reference(doc.definitions, block.definitionId, `${path}/definitionId`, 'definition')) {
        const definition = doc.definitions[block.definitionId]!
        componentParameters(definition, block.parameters, `${path}/parameters`)
      }
    } else if (block.type === 'code') {
      if (block.highlight && block.origin?.highlightRegions) issue(`${path}/highlight`, 'code.highlight-owner', 'Choose authored line numbers or tracked source regions, not both.')
      for (const [field, values] of [['highlight', block.highlight], ['origin/highlightRegions', block.origin?.highlightRegions]] as const) for (const step of Object.keys(values ?? {})) {
        if (reference(doc.steps, step, `${path}/${field}/${escape(step)}`, 'step') && doc.steps[step]!.sectionId !== sectionOf.get(id)) issue(`${path}/${field}/${escape(step)}`, 'code.highlight-section', 'A code highlight must belong to a step of its own section.')
      }
      for (const [index, variant] of (block.variants ?? []).entries()) identify(variant.id, `${path}/variants/${index}/id`)
    } else if (block.type === 'embed') {
      if (block.source.document === doc.id) {
        if (!own(doc.blocks, block.source.block)) issue(`${path}/source/block`, 'embed.missing', `This document has no block ${block.source.block} to show.`, 'warning')
        else {
          let owner: string | undefined = block.id
          while (owner !== undefined && owner !== block.source.block) owner = blockParents.get(owner)
          if (owner !== undefined) issue(`${path}/source/block`, 'embed.cycle', 'A synced block cannot show itself or a block that contains it.')
        }
      }
    } else if (block.type === 'container') {
      if (block.properties.columnWidths && block.properties.columnWidths.length !== block.children.length) issue(`${path}/properties/columnWidths`, 'container.columns', 'Column widths must match the child count.')
      if (block.layout === 'tabs' && block.properties.tabTitles && block.properties.tabTitles.length !== block.children.length) issue(`${path}/properties/tabTitles`, 'container.tabs', 'Tab titles must match the child count.')
    }
  }
  const target = (node: Extract<InlineNode, { type: 'reference' }>, path: string) => {
    if (node.target.document !== doc.id) return
    const { section, block } = node.target
    if (section !== undefined && !own(doc.sections, section)) issue(`${path}/target/section`, 'reference.missing', `This document has no page ${section}.`, 'warning')
    else if (block !== undefined && !own(doc.blocks, block)) issue(`${path}/target/block`, 'reference.missing', `This document has no block ${block}.`, 'warning')
    else if (section !== undefined && block !== undefined && sectionOf.get(block) !== section) issue(`${path}/target/block`, 'reference.missing', `Block ${block} is not on page ${section}.`, 'warning')
  }
  const inlines = (nodes: InlineNode[], path: string) => nodes.forEach((node, index) => {
    if (node.type === 'reference') target(node, `${path}/${index}`)
    else if (node.type === 'link') inlines(node.children, `${path}/${index}/children`)
  })
  const richInlines = (node: RichTextNode, path: string): void => {
    if (node.type === 'paragraph' || node.type === 'heading') inlines(node.children, `${path}/children`)
    else if (node.type === 'list') node.children.forEach((item, index) => item.children.forEach((child, at) => richInlines(child, `${path}/children/${index}/children/${at}`)))
    else if (node.type === 'blockquote') node.children.forEach((child, index) => richInlines(child, `${path}/children/${index}`))
    else if (node.type === 'table') node.children.forEach((row, index) => row.children.forEach((cell, at) => inlines(cell.children, `${path}/children/${index}/children/${at}/children`)))
    else if (node.type === 'extension') node.fallback.forEach((child, index) => richInlines(child, `${path}/fallback/${index}`))
  }
  for (const [id, block] of Object.entries(doc.blocks)) {
    if (block.type === 'text') block.content.forEach((node, index) => richInlines(node, `${at('/blocks', id)}/content/${index}`))
    else if (block.type === 'image' && block.caption) inlines(block.caption, `${at('/blocks', id)}/caption`)
  }
  for (const [id, definition] of Object.entries(doc.definitions)) {
    const scene = paperScene(definition)
    const binding = definition.data?.template
    if (id.startsWith(PAPER_PREFIX) && scene !== id
      || typeof binding === 'string' && binding.startsWith(PAPER_PREFIX) && !scene) {
      issue(at('/definitions', id), 'definition.invalid', 'Bind the paper template to its registered Presmium motion scene.')
    }
    if (scene) {
      const template = PAPER_TEMPLATES[paperName(scene)!]!
      const durations = definition.data?.durations
      if (!Array.isArray(durations) || durations.length !== template.states.length
        || durations.some(value => typeof value !== 'number' || value < 0 || value > 500)
        || definition.states.length !== template.states.length
        || template.states.some((state, index) => definition.states[index]?.id !== state.id)) {
        issue(at('/definitions', id), 'state.invalid', 'The paper scene needs its declared states in order and one duration per state.')
      }
    }
    const states = new Set<string>()
    for (const [index, state] of definition.states.entries()) {
      if (states.has(state.id)) issue(at('/definitions', id) + `/states/${index}/id`, 'state.duplicate', 'Definition state IDs must be unique within the definition.')
      states.add(state.id)
    }
  }
  const effectiveVisuals = stepVisuals(doc.steps)
  const orderedSteps = new Set<string>()
  for (const [id, section] of Object.entries(doc.sections)) for (const [index, stepId] of section.stepOrder.entries()) {
    const path = at('/sections', id) + `/stepOrder/${index}`
    if (orderedSteps.has(stepId)) issue(path, 'step.owner', 'A step belongs to one section order.')
    orderedSteps.add(stepId)
    if (reference(doc.steps, stepId, path, 'step') && doc.steps[stepId]!.sectionId !== id) issue(path, 'step.section', 'A step must belong to the section that orders it.')
  }
  for (const [id, step] of Object.entries(doc.steps)) {
    const path = at('/steps', id)
    if (!orderedSteps.has(id)) issue(path, 'step.orphan', 'Every step must appear in its section stepOrder.')
    reference(doc.sections, step.sectionId, `${path}/sectionId`, 'section')
    const visuals = new Set<string>(), effective = effectiveVisuals(id)
    for (const [index, visual] of step.visuals.entries()) {
      const location = `${path}/visuals/${index}`
      if (visuals.has(visual.blockId)) issue(`${location}/blockId`, 'visual.duplicate', 'A step has one override per block.')
      visuals.add(visual.blockId)
      if (!reference(doc.blocks, visual.blockId, `${location}/blockId`, 'block')) continue
      if (sectionOf.get(visual.blockId) !== step.sectionId) issue(`${location}/blockId`, 'visual.section', 'Visual state must target a block owned by the same section.')
      const actual = effective.get(visual.blockId)!
      const block = doc.blocks[visual.blockId]!
      if (block.type === 'component') {
        const definition = doc.definitions[block.definitionId]
        if (definition) {
          const parameters = { ...block.parameters, ...actual.parameters }
          if (actual.parameters) componentParameters(definition, parameters, `${location}/parameters`)
          const state = actual.state === undefined ? undefined : definition.states.find(state => state.id === actual.state)
          if (actual.state !== undefined && !state) issue(`${location}/state`, 'state.missing', 'The component definition does not declare this state.')
          if (state?.parameterSchema) schema(state.parameterSchema, parameters, `${location}/parameters`)
        }
      } else if (visual.state !== undefined && block.type !== 'embed') issue(`${location}/state`, 'state.unsupported', 'Named animation states require a component definition.')
    }
    for (const [index, narration] of step.narrationIds.entries()) reference(doc.narrations, narration, `${path}/narrationIds/${index}`, 'narration')
    const seen = new Set<string>([id]); let inherited = step.inherits
    while (inherited !== undefined) {
      if (seen.has(inherited)) { issue(`${path}/inherits`, 'step.cycle', 'Step inheritance cannot contain a cycle.'); break }
      seen.add(inherited)
      if (!reference(doc.steps, inherited, `${path}/inherits`, 'step')) break
      if (doc.steps[inherited]!.sectionId !== step.sectionId) { issue(`${path}/inherits`, 'step.section', 'Inherited steps must belong to the same section.'); break }
      inherited = doc.steps[inherited]!.inherits
    }
  }
  const cues = new Set<string>()
  for (const [id, narration] of Object.entries(doc.narrations)) if (narration.provenance) {
    const path = at('/narrations', id) + '/provenance/assetId'
    if (reference(doc.assets, narration.provenance.assetId, path, 'asset') && doc.assets[narration.provenance.assetId]!.kind !== 'audio') issue(path, 'asset.kind', 'Transcription provenance requires the original audio asset.')
  }
  for (const [id, narration] of Object.entries(doc.narrations)) for (const [index, node] of narration.content.entries()) if (node.type === 'cue') {
    const path = at('/narrations', id) + `/content/${index}`
    identify(node.id, `${path}/id`); cues.add(node.id)
    if (node.target) reference(doc.blocks, node.target.blockId, `${path}/target/blockId`, 'block')
    if (node.parameters && ['pauseMs', 'durationMs', 'delayMs'].some(key => own(node.parameters!, key))) issue(`${path}/parameters`, 'production.owner', 'Cue timing belongs to production.cueTimings.')
  }
  const voice = (production: PresmiumDocument['production']['defaults'], path: string) => {
    const source = production.voiceSource
    if (source?.type === 'recording' && reference(doc.assets, source.assetId, `${path}/voiceSource/assetId`, 'asset') && !['audio', 'video'].includes(doc.assets[source.assetId]!.kind)) issue(`${path}/voiceSource/assetId`, 'asset.kind', 'Recorded speech requires audio or video.')
    if (source?.type === 'recording' && source.sourceRange && source.sourceRange.endMs <= source.sourceRange.startMs) issue(`${path}/voiceSource/sourceRange`, 'media.range', 'A recording range must end after it starts.')
  }
  voice(doc.production.defaults, '/production/defaults')
  for (const [id, override] of Object.entries(doc.production.sectionOverrides ?? {})) { reference(doc.sections, id, at('/production/sectionOverrides', id), 'section'); voice(override, at('/production/sectionOverrides', id)) }
  for (const [id, override] of Object.entries(doc.production.stepOverrides)) { reference(doc.steps, id, at('/production/stepOverrides', id), 'step'); voice(override, at('/production/stepOverrides', id)) }
  for (const id of Object.keys(doc.production.narrationOverrides ?? {})) reference(doc.narrations, id, at('/production/narrationOverrides', id), 'narration')
  for (const id of Object.keys(doc.production.cueTimings ?? {})) if (!cues.has(id)) issue(at('/production/cueTimings', id), 'cue.missing', 'Cue timing must reference an authored narration cue.')
  for (const [stepId, timing] of Object.entries(doc.production.captionTimings ?? {})) {
    const step = doc.steps[stepId]
    const stale = !step || JSON.stringify(step.narrationIds) !== JSON.stringify(timing.narrationIds) || captionSourceFingerprint(doc, stepId) !== timing.sourceFingerprint
    const problem = stale ? 'caption-source-changed' : captionTimingProblem(timing, stepCaptionText(doc, stepId))
    if (problem) issue(at('/production/captionTimings', stepId), 'caption.timing-stale', 'Manual caption timing requires review: ' + problem, 'warning')
  }
  for (const [index, clip] of doc.production.mediaClips.entries()) {
    const path = `/production/mediaClips/${index}`
    identify(clip.id, `${path}/id`)
    if (reference(doc.assets, clip.assetId, `${path}/assetId`, 'asset') && !['audio', 'video'].includes(doc.assets[clip.assetId]!.kind)) issue(`${path}/assetId`, 'asset.kind', 'A media clip requires audio or video.')
    reference(doc.steps, clip.attachment.stepId, `${path}/attachment/stepId`, 'step')
    if (clip.sourceRange.endMs <= clip.sourceRange.startMs) issue(`${path}/sourceRange`, 'media.range', 'A media range must end after it starts.')
  }
  const lecture = doc.metadata.renderers?.lecture
  if (lecture && ['voice', 'gap', 'script'].some(key => own(lecture, key))) issue('/metadata/renderers/lecture', 'production.owner', 'Voice, narration sources and playback timing belong only to production and narration entities.')
  const textTargets = new Set([...richIds.values()].flatMap(values => [...values]))
  for (const id of doc.sectionOrder) textTargets.add(`page:${id}`)
  for (const [id, block] of Object.entries(doc.blocks)) if (block.type === 'code' && block.value !== undefined) textTargets.add(id)
  for (const [id, thread] of Object.entries(doc.comments ?? {})) {
    const path = at('/comments', id)
    if (id !== thread.id) issue(`${path}/id`, 'id.key', 'A thread ID must match its map key.')
    identify(thread.id, `${path}/id`)
    const anchor = thread.anchor
    if (anchor && isDocumentPlaceAnchor(anchor)) {
      if (!Object.hasOwn(doc.blocks, anchor.blockId)) issue(`${path}/anchor/blockId`, 'comment.target', 'A place comment must name an existing block.')
      else if (anchor.stepId !== undefined) {
        const step = Object.hasOwn(doc.steps, anchor.stepId) ? doc.steps[anchor.stepId] : undefined
        const section = step ? doc.sections[step.sectionId] : undefined
        if (!step || !section || !section.stepOrder.includes(anchor.stepId) || step.sectionId !== documentBlockSection(doc, anchor.blockId)) issue(`${path}/anchor/stepId`, 'comment.target', 'A place comment must name a step of the block\'s own section.')
      }
    } else if (anchor) {
      for (const edge of ['from', 'to'] as const) if (!textTargets.has(anchor[edge].blockId)) issue(`${path}/anchor/${edge}/blockId`, 'comment.target', 'A comment anchor must name a stable rich-text node or section title.')
    }
    for (const [index, comment] of thread.comments.entries()) {
      identify(comment.id, `${path}/comments/${index}/id`)
      comment.content?.forEach((node, child) => rich(node, `${path}/comments/${index}/content/${child}`, new Set()))
    }
  }
  return issues.some(issue => issue.severity === 'error') ? { issues } : { document: doc, issues }
}

type JsonSchemaLike = PresmiumDocument['definitions'][string]['parameterSchema']
