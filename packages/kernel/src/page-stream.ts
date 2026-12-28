import { Validator } from '@cfworker/json-schema'
import type { ComponentBlock, Definition, DocumentBlock, DocumentDefaults, JsonObject, PresmiumDocument, Section, Step, VisualState } from './contracts/document.ts'
import { PAGE_INSTRUCTIONS, pageStreamFile } from './contracts/page-stream.ts'
import type { DocumentParameterChange } from './contracts/authoring-actions.ts'
import type { PageInstruction } from './contracts/page-stream.ts'
import { MOTION_PACKAGE, paperDefinition, paperName, paperScene } from './paper.ts'
import { componentBinding } from './renderer-components.ts'
import { resolveBlockStep, stepVisuals } from './steps.ts'
import { componentSchemas, effectiveComponentParameters, guardParameterMutation, parameterOverrides, patchParameters } from './document-components.ts'
import { changeFigureNode, ensureFigureDefinition, FIGURE_NODES, FIGURE_SIZE, incompatibleFigureFields, isFigureDefinition } from './document-figure.ts'
import type { FigurePicture } from './document-figure.ts'
import { documentIds, documentPageDefaults, followFirstPageTitle } from './document-pages.ts'
import { replaceStepNarrationText } from './document-narrations.ts'
import { documentBlockSection, documentTextNodes } from './document-places.ts'
import { validateDocument } from './document.ts'
import { randomUUID } from './random-uuid.ts'

const batch = new Validator(PAGE_INSTRUCTIONS, '2020-12', false)

function validateStream(document: PresmiumDocument) {
  const issue = validateDocument(document).issues.find(value => value.severity === 'error')
  if (!issue) return
  if (issue.code === 'figure.invalid') throw new Error('stream-figure-invalid')
  if (issue.code === 'asset.kind' || issue.code === 'reference.missing' && issue.path.endsWith('/assetId')) throw new Error('stream-asset-invalid')
  if (issue.code === 'state.missing' || issue.code === 'state.unsupported') throw new Error('stream-state-invalid')
  if (issue.code.startsWith('parameters.')) throw new Error('stream-parameters-invalid')
  throw new Error('stream-document-invalid')
}

type ComponentUpdate = Extract<PageInstruction, { op: 'component.update' }>

function definitionOf(document: PresmiumDocument, id: string): Definition {
  const name = paperName(id)
  if (Object.hasOwn(document.definitions, id)) {
    const existing = document.definitions[id]!
    if (name && paperScene(existing) !== id) throw new Error('page-id-collision')
    return existing
  }
  if (name) {
    const plugins = document.metadata.plugins ?? []
    if (!plugins.includes(MOTION_PACKAGE)) document.metadata = { ...document.metadata, plugins: [...plugins, MOTION_PACKAGE] }
    return document.definitions[id] = paperDefinition(name)
  }
  if (id === 'presmium.figure') return ensureFigureDefinition(document)
  throw new Error('stream-definition-missing')
}

function instance(document: PresmiumDocument, id: string) {
  const block = document.blocks[id]
  if (block?.type !== 'component') throw new Error('stream-component-missing')
  return { block, definition: definitionOf(document, block.definitionId) }
}

function checkComponentInput(definition: Definition, state: string | undefined, parameters: JsonObject) {
  if (state !== undefined && !definition.states.some(value => value.id === state)) throw new Error('stream-state-invalid')
  if (definition.kind === 'scene' && definition.implementation.type === 'file' && Object.hasOwn(parameters, 'scene')) throw new Error('component-parameter-not-public')
}

function instantiate(document: PresmiumDocument, instruction: Extract<PageInstruction, { op: 'component' }>) {
  const { id, fromBlockId, fromStepId } = instruction
  const definition = definitionOf(document, instruction.definitionId)
  if (!componentBinding(document.id, definition)) throw new Error('stream-definition-unsupported')
  let baseline: JsonObject = {}, visual: VisualState | undefined
  if (fromBlockId) {
    const original = document.blocks[fromBlockId]
    if (original?.type !== 'component' || original.definitionId !== definition.id) throw new Error('stream-template-invalid')
    visual = fromStepId ? effectiveComponentParameters(document, fromBlockId, fromStepId).visual : undefined
    baseline = structuredClone(resolveBlockStep(original, definition, visual, 0).parameters)
  }
  // With no requested reveal, deliver the complete picture in a single click.
  const state = instruction.state === undefined
    ? visual?.state ?? (paperScene(definition) ? definition.states.at(-1)?.id : undefined)
    : instruction.state ?? undefined
  const parameters = { ...baseline, ...instruction.parameters }
  checkComponentInput(definition, state, parameters)
  guardParameterMutation(baseline, parameters, fromBlockId ? componentSchemas(definition, visual) : [],
    componentSchemas(definition, { blockId: id, visible: true, state }), !fromBlockId)
  return { block: { id, type: 'component' as const, definitionId: definition.id, parameters }, state }
}

function changedParameters(before: JsonObject, update: ComponentUpdate, unmatched?: Set<DocumentParameterChange>): JsonObject {
  return update.changes ? patchParameters(before, update.changes, unmatched) : { ...before, ...update.parameters }
}

/** A global edit updates both the base and any step that overrides an affected field. */
function changeVisual(block: ComponentBlock, definition: Definition, visual: VisualState, update: ComponentUpdate, base?: JsonObject, unmatched?: Set<DocumentParameterChange>, local = visual): VisualState {
  const next = { ...local }
  if (update.state === null) delete next.state
  else if (update.state !== undefined) next.state = update.state
  const before = resolveBlockStep(block, definition, visual, 0).parameters
  const after = changedParameters(before, update, unmatched)
  const state = update.state === undefined ? visual.state : next.state
  checkComponentInput(definition, state, after)
  if (!update.parameters && !update.changes) return next
  guardParameterMutation(before, after, componentSchemas(definition, visual), componentSchemas(definition, { ...next, state }), false, update.changes)
  const fields = update.changes?.map(change => change.path[0]!) ?? Object.keys(update.parameters!)
  const keys = base ? fields.filter(key => Object.hasOwn(local.parameters ?? {}, key)) : fields
  if (keys.length) next.parameters = parameterOverrides(local.parameters, base ?? block.parameters, after, keys)
  return next
}

// Fit only newly placed objects in the assistant's picture. Stationary objects and explicit edits keep their coordinates.
function placeNodes(nodes: FigurePicture['nodes'], before: FigurePicture['nodes'] = {}) {
  const moving = Object.entries(nodes).filter(([id, node]) => {
    const old = before[id]
    return !old || old.x !== node.x || old.y !== node.y || old.width !== node.width || old.height !== node.height
  })
  const fixed = new Set(Object.values(nodes))
  for (const [, node] of moving) fixed.delete(node)
  for (const [id, node] of moving) {
    const w = node.width / 2, h = node.height / 2
    const x = Math.max(w, Math.min(node.x, FIGURE_SIZE.width - w))
    const y = Math.max(h, Math.min(node.y, FIGURE_SIZE.height - h))
    let best = { ...node, x, y }, distance = Infinity
    const tryPosition = (cx: number, cy: number) => {
      const d = (cx - x) ** 2 + (cy - y) ** 2
      if (d >= distance || cx < w || cy < h || cx + w > FIGURE_SIZE.width || cy + h > FIGURE_SIZE.height) return
      for (const other of fixed) {
        if (Math.abs(other.x - cx) < w + other.width / 2 && Math.abs(other.y - cy) < h + other.height / 2) return
      }
      distance = d
      best = { ...node, x: cx, y: cy }
    }
    tryPosition(x, y)
    if (distance > 0) {
      // Keep a row or column aligned, leaving room for a short connector where possible.
      const side = x > FIGURE_SIZE.width / 2 ? FIGURE_SIZE.width - w : w
      for (const gap of [24, 0]) {
        for (const other of fixed) {
          const dx = w + other.width / 2 + gap, dy = h + other.height / 2 + gap
          tryPosition(x, other.y - dy)
          tryPosition(x, other.y + dy)
          tryPosition(other.x + dx, y)
          tryPosition(other.x - dx, y)
          // A narrow side channel can require both a horizontal and a vertical correction.
          tryPosition(side, other.y - dy)
          tryPosition(side, other.y + dy)
        }
        if (Number.isFinite(distance)) break
      }
    }
    nodes[id] = best
    fixed.add(best)
  }
}

function addStep(document: PresmiumDocument, previous: Step, change: Extract<PageInstruction, { op: 'step' }>, scope: 'stream' | 'document') {
  const { id, title } = change, section = document.sections[previous.sectionId]!
  const picture = previous.inherits ? [...stepVisuals(document.steps)(previous.id).values()] : previous.visuals
  const visuals = new Map(picture.map(visual => [visual.blockId, { ...visual }]))
  const target = (blockId: string) => {
    const visual = visuals.get(blockId)
    if (!visual) throw new Error('stream-block-missing')
    return visual
  }
  for (const key of change.hide ?? []) target(key).visible = false
  for (const key of change.show ?? []) {
    if (change.hide?.includes(key)) throw new Error('stream-visibility')
    target(key).visible = true
  }
  const { states = {}, parameters = {}, changes = {}, edges = {} } = change
  for (const blockId of new Set([...Object.keys(states), ...Object.keys(parameters), ...Object.keys(changes), ...Object.keys(edges)])) {
    const visual = target(blockId)
    const { block, definition } = instance(document, blockId)
    const update: ComponentUpdate = { op: 'component.update', blockId }
    if (Object.hasOwn(states, blockId)) update.state = states[blockId]
    if (Object.hasOwn(parameters, blockId)) update.parameters = parameters[blockId]
    const nodeChanges = Object.hasOwn(changes, blockId) && changes[blockId]
    const edgeChanges = Object.hasOwn(edges, blockId) && edges[blockId]
    if (nodeChanges || edgeChanges) {
      if (!isFigureDefinition(definition)) throw new Error('stream-figure-missing')
      const current = resolveBlockStep(block, definition, visual, 0).parameters
      if (nodeChanges) {
        if (update.parameters?.nodes !== undefined) throw new Error('stream-parameters-invalid')
        const before = current.nodes as FigurePicture['nodes']
        const nodes = { ...before }
        for (const [id, fields] of Object.entries(nodeChanges)) {
          if (!Object.hasOwn(nodes, id) && FIGURE_NODES.additionalProperties.required.some(key => !Object.hasOwn(fields, key))) throw new Error('stream-node-incomplete')
          nodes[id] = Object.hasOwn(nodes, id) ? changeFigureNode(nodes[id]!, fields) : { ...fields } as FigurePicture['nodes'][string]
        }
        if (scope === 'document') placeNodes(nodes, before)
        update.parameters = { ...update.parameters, nodes }
      }
      if (edgeChanges) {
        if (update.parameters?.edges !== undefined) throw new Error('stream-parameters-invalid')
        const links = { ...current.edges as FigurePicture['edges'] }
        for (const [id, edge] of Object.entries(edgeChanges)) {
          if (edge) links[id] = edge
          else if (Object.hasOwn(links, id)) delete links[id]
          else throw new Error('stream-edge-missing')
        }
        update.parameters = { ...update.parameters, edges: links }
      }
    }
    visuals.set(blockId, changeVisual(block, definition, visual, update))
  }
  document.steps[id] = { id, sectionId: section.id, title, visuals: [...visuals.values()], narrationIds: [] }
  section.stepOrder.push(id)
}

/** A single-frame edit pins the old values on direct inheritors, leaving the rest of the chain intact. */
function changeFrame(document: PresmiumDocument, page: Section, block: ComponentBlock, definition: Definition, stepId: string, update: ComponentUpdate) {
  if (!page.stepOrder.includes(stepId)) throw new Error('stream-step-missing')
  const picture = stepVisuals({ ...document.steps })
  const before = picture(stepId).get(block.id)
  if (!before) throw new Error('stream-block-missing')
  const after = changeVisual(block, definition, before, update)
  const fields = update.changes?.map(change => change.path[0]!) ?? Object.keys(update.parameters ?? {})
  for (const id of page.stepOrder) {
    const step = document.steps[id]!
    if (id !== stepId && step.inherits !== stepId) continue
    const current = step.visuals.find(value => value.blockId === block.id)
    const keys = id === stepId ? fields : fields.filter(key => !Object.hasOwn(current?.parameters ?? {}, key))
    const state = update.state !== undefined && (id === stepId || current?.state === undefined)
    if (!keys.length && !state) continue
    const desired = id === stepId ? after : picture(id).get(block.id)!
    const parent = id === stepId ? picture(step.inherits).get(block.id) : after
    const parameters = { ...block.parameters, ...desired.parameters }
    // An absent field cannot mask an inherited value. Only that frame needs a complete picture.
    if (state && desired.state === undefined && parent?.state !== undefined
      || keys.some(key => !Object.hasOwn(parameters, key) && Object.hasOwn(parent?.parameters ?? {}, key))) {
      const { inherits, ...frame } = step
      document.steps[id] = { ...frame, visuals: [...picture(id).values()].map(value => value.blockId === block.id ? desired : value) }
      continue
    }
    const next: VisualState = current ? { ...current } : { blockId: block.id, visible: desired.visible }
    if (state && desired.state === undefined) delete next.state
    else if (state) next.state = desired.state
    if (keys.length) next.parameters = parameterOverrides(current?.parameters, block.parameters, parameters, keys)
    const visuals = current ? step.visuals.map(value => value === current ? next : value) : [...step.visuals, next]
    document.steps[id] = { ...step, visuals }
  }
}

function updateComponent(document: PresmiumDocument, page: Section, update: ComponentUpdate) {
  const { blockId, stepId } = update
  const { block, definition } = instance(document, blockId)
  if (stepId !== undefined) return changeFrame(document, page, block, definition, stepId, update)
  const unmatched = update.changes ? new Set(update.changes) : undefined
  const base = update.changes || update.parameters ? changedParameters(block.parameters, update, unmatched) : undefined
  if (base) {
    const schemas = componentSchemas(definition)
    guardParameterMutation(block.parameters, base, schemas, schemas, false, update.changes)
    document.blocks[blockId] = { ...block, parameters: base }
  }
  const picture = stepVisuals({ ...document.steps })
  for (const id of page.stepOrder) {
    const step = document.steps[id]!
    const index = step.visuals.findIndex(value => value.blockId === blockId)
    if (index < 0) continue
    const visuals = [...step.visuals]
    const visual = step.inherits ? picture(id).get(blockId)! : visuals[index]!
    visuals[index] = changeVisual(block, definition, visual, update, base, unmatched, visuals[index])
    document.steps[id] = { ...step, visuals }
  }
  if (unmatched?.size) throw new Error('component-parameter-path-missing')
}

function nodeUpdate(document: PresmiumDocument, page: Section, input: Extract<PageInstruction, { op: 'node.update' }>): ComponentUpdate {
  const { blockId, nodeId } = input
  const { block, definition } = instance(document, blockId)
  if (!isFigureDefinition(definition)) throw new Error('stream-figure-missing')
  const changes: DocumentParameterChange[] = Object.entries(input.changes).map(([key, value]) =>
    ({ op: 'set', path: ['nodes', nodeId, key], value }))
  if (input.changes.type) {
    // Only emit removes that actually match a picture. A node may first appear several steps in.
    const pictures = [block.parameters, ...page.stepOrder.map(id =>
      document.steps[id]!.visuals.find(visual => visual.blockId === blockId)?.parameters)]
    for (const key of incompatibleFigureFields(input.changes.type)) {
      if (pictures.some(p => Object.hasOwn((p?.nodes as FigurePicture['nodes'])?.[nodeId] ?? {}, key))) {
        changes.push({ op: 'remove', path: ['nodes', nodeId, key] })
      }
    }
  }
  return { op: 'component.update', blockId, changes }
}

function addBlock(document: PresmiumDocument, page: Section, step: Step,
  instruction: Extract<PageInstruction, { op: 'text' | 'math' | 'code' | 'image' | 'component' | 'figure' }>, file: ReturnType<typeof pageStreamFile>) {
  const { id } = instruction
  const add = (block: DocumentBlock, overrides?: Partial<VisualState>) => {
    document.blocks[id] = block
    const first = page.children.length === 1 ? document.blocks[page.children[0]!] : undefined
    if (page.layout.type === 'columns' && first?.type === 'container' && first.layout === 'columns') {
      const widths = first.properties.columnWidths
      const properties = widths ? { ...first.properties, columnWidths: [...widths, 1] } : first.properties
      document.blocks[first.id] = { ...first, properties, children: [...first.children, id] }
    } else page.children.push(id)
    step.visuals.push({ blockId: id, visible: true, ...overrides })
  }
  switch (instruction.op) {
    case 'text': case 'math':
      add({ id, type: 'text', content: [instruction.op === 'math' ? { id: randomUUID(), type: 'math', value: instruction.text }
        : { id: randomUUID(), type: 'paragraph', children: [{ type: 'text', text: instruction.text }] }] })
      break
    case 'code': add({ id, type: 'code', language: instruction.language, value: instruction.text }); break
    case 'image': add({ id, type: 'image', assetId: instruction.assetId, alt: instruction.alt }); break
    case 'figure':
    case 'component': {
      if (instruction.op === 'figure' && 'svg' in instruction) {
        const { id: assetId, path } = file!, alt = instruction.title ?? page.title
        document.assets[assetId] = { id: assetId, kind: 'image', location: path, mediaType: 'image/svg+xml', title: alt }
        add({ id, type: 'image', assetId, alt })
        break
      }
      if (instruction.op === 'component' && instruction.tsx !== undefined) {
        const { definitionId, parameters, states = [] } = instruction
        document.definitions[definitionId] = {
          id: definitionId, kind: 'component', schemaVersion: 1, implementation: { type: 'file', path: file!.path },
          parameterSchema: instruction.parameterSchema ?? { type: 'object', properties: Object.fromEntries(Object.keys(parameters).map(key => [key, {}])) },
          states: states.map(id => ({ id })),
        }
      }
      const { block, state } = instantiate(document, instruction.op === 'figure' ? {
        op: 'component', id, definitionId: ensureFigureDefinition(document).id,
        parameters: { name: id, title: instruction.title ?? page.title, nodes: instruction.nodes, edges: instruction.edges ?? {} },
      } : instruction)
      if (!page.children.length && page.layout.type === 'stack' && paperScene(document.definitions[block.definitionId]!)) {
        page.layout = { ...page.layout, renderers: { ...page.layout.renderers, slides: { layout: 'full' } } }
      }
      add(block, state ? { state } : undefined)
      break
    }
  }
}

function updateText(document: PresmiumDocument, { blockId, nodeId, text }: Extract<PageInstruction, { op: 'text.update' }>) {
  const block = document.blocks[blockId]!
  if (block.type === 'code' && block.value !== undefined && block.echo !== false && !block.execution && !block.variants && (!nodeId || nodeId === blockId)) {
    document.blocks[blockId] = { ...block, value: text }
    return
  }
  if (block.type !== 'text') throw new Error('stream-text-unsupported')
  const content = structuredClone(block.content)
  if (nodeId === undefined && content.length !== 1) throw new Error('stream-text-ambiguous')
  const node = nodeId === undefined ? content[0] : [...documentTextNodes(content)].find(node => node.id === nodeId)
  if (!node) throw new Error('stream-node-missing')
  if (node.type === 'math' || node.type === 'code') node.value = text
  else if (node.type === 'paragraph' || node.type === 'heading' || node.type === 'tableCell') {
    const [run] = node.children
    if (!run) node.children = [{ type: 'text', text }]
    else if (run.type === 'text' && node.children.length === 1) run.text = text
    else throw new Error('stream-text-ambiguous')
  } else throw new Error('stream-text-unsupported')
  document.blocks[blockId] = { ...block, content }
}

function updateScript(document: PresmiumDocument, step: Step, { find, text }: Extract<PageInstruction, { op: 'script.update' }>) {
  const matched = step.narrationIds.filter(id => document.narrations[id]!.content.some(node => node.type === 'text' && node.text.includes(find)))
  if (Object.values(document.steps).some(other => other !== step && matched.some(id => other.narrationIds.includes(id)))) throw new Error('stream-script-shared')
  try {
    Object.assign(document, replaceStepNarrationText(document, step.id, find, text))
  } catch (error) {
    if (error instanceof Error && error.message === 'document-narration-text-ambiguous') throw new Error('stream-script-ambiguous')
    if (error instanceof Error && error.message === 'document-narration-text-missing') throw new Error('stream-script-missing')
    throw error
  }
}

/** Pin direct inheritors' original visibility, so editing one step never changes the next picture. */
function updateStep(document: PresmiumDocument, step: Step, { title, hide = [], show = [] }: Extract<PageInstruction, { op: 'step.update' }>) {
  const next = { ...step, visuals: [...step.visuals] }
  if (title !== undefined) next.title = title.trim()
  document.steps[step.id] = next
  if (!hide.length && !show.length) return
  const before = stepVisuals(document.steps)(step.id)
  const visible = new Set(show)
  const pinned: VisualState[] = []
  for (const blockId of [...hide, ...show]) {
    const original = before.get(blockId)
    if (!original && documentBlockSection(document, blockId) !== step.sectionId) throw new Error('stream-block-missing')
    const wasVisible = original?.visible ?? false
    const value = visible.has(blockId)
    if (value && hide.includes(blockId)) throw new Error('stream-visibility')
    if (value === wasVisible) continue
    pinned.push({ blockId, visible: wasVisible })
    const index = next.visuals.findIndex(visual => visual.blockId === blockId)
    if (index < 0) next.visuals.push({ blockId, visible: value })
    else next.visuals[index] = { ...next.visuals[index]!, visible: value }
  }
  for (const id of document.sections[step.sectionId]!.stepOrder) {
    const child = document.steps[id]!
    if (child.inherits !== step.id) continue
    const extra = pinned.filter(pin => !child.visuals.some(visual => visual.blockId === pin.blockId))
    if (extra.length) document.steps[id] = { ...child, visuals: [...child.visuals, ...extra] }
  }
}

/** Replace only the original, untouched empty page. Preserve a renamed page, notes, timing and comments. */
function emptyStarter(doc: PresmiumDocument): boolean {
  if (doc.sectionOrder.length !== 1 || doc.sectionOrder[0] !== 'intro' || doc.comments && Object.keys(doc.comments).length) return false
  const page = documentPageDefaults({ sectionId: 'intro', stepId: 'intro-step', blockId: 'intro-body', nodeId: 'intro-paragraph' }, doc.metadata.title)
  return JSON.stringify(doc.sections) === JSON.stringify({ intro: page.section })
    && JSON.stringify(doc.blocks) === JSON.stringify({ 'intro-body': page.block })
    && JSON.stringify(doc.steps) === JSON.stringify({ 'intro-step': page.step })
    && JSON.stringify(doc.production) === JSON.stringify({ defaults: {}, stepOverrides: { 'intro-step': page.timing }, mediaClips: [] })
}

/** A batch updates the native document atomically. Only the trusted caller can grant access outside this stream.
 * Playback resolves timing after all batches, with the final step order and inherited settings. */
export function streamDocumentPages(source: PresmiumDocument, sectionIds: readonly string[], input: unknown,
  _inherited?: DocumentDefaults, scope: 'stream' | 'document' = 'stream') {
  if (!batch.validate(input).valid) throw new Error('stream-instruction')
  const operations = structuredClone(input) as PageInstruction[]
  if (operations.every(op => op.op === 'page.select')) throw new Error('stream-instruction')
  const pages = new Set(sectionIds), edited = new Set<string>()
  if (pages.size !== sectionIds.length || sectionIds.some(id => !Object.hasOwn(source.sections, id))) throw new Error('stream-page-missing')
  const document = { ...source, sectionOrder: [...source.sectionOrder], sections: { ...source.sections }, steps: { ...source.steps },
    blocks: { ...source.blocks }, assets: { ...source.assets }, definitions: { ...source.definitions }, narrations: { ...source.narrations },
    production: { ...source.production, stepOverrides: { ...source.production.stepOverrides } } }
  if (!pages.size && operations.find(op => op.op !== 'document.update')?.op === 'page' && emptyStarter(source)) {
    document.sectionOrder = []
    document.sections = {}
    document.blocks = {}
    document.steps = {}
    document.production.stepOverrides = {}
  }
  const used = documentIds(document)
  const files: { path: string, content: string }[] = []
  let open = sectionIds.at(-1)
  let target: { section: string, step?: string } | undefined
  const pageAt = (id: string | undefined, error = 'stream-page-missing') => {
    if (!id || !Object.hasOwn(document.sections, id) || scope !== 'document' && !pages.has(id)) throw new Error(error)
    return document.sections[id]!
  }
  for (const raw of operations) {
    if (raw.op === 'document.update') {
      if (scope !== 'document') throw new Error('stream-document-denied')
      document.metadata = { ...document.metadata, title: raw.title.trim() }
      continue
    }
    if (raw.op === 'page.select') {
      open = pageAt(raw.pageId).id
      pages.delete(open)
      pages.add(open)
      continue
    }
    if (raw.op === 'page.update') {
      const page = pageAt(raw.pageId)
      document.sections[page.id] = { ...page, title: raw.title.trim() }
      target = { section: page.id }
      continue
    }
    if (raw.op === 'step.update' || raw.op === 'script.update') {
      const step = document.steps[raw.stepId]
      const page = pageAt(step?.sectionId, 'stream-step-missing')
      if (raw.op === 'step.update') updateStep(document, step!, raw)
      else updateScript(document, step!, raw)
      edited.add(page.id)
      target = { section: page.id, step: raw.stepId }
      continue
    }
    if (raw.op === 'text.update' || raw.op === 'component.update' || raw.op === 'node.update') {
      const page = pageAt(documentBlockSection(document, raw.blockId), 'stream-block-missing')
      if (raw.op === 'text.update') updateText(document, raw)
      else updateComponent(document, page, raw.op === 'node.update' ? nodeUpdate(document, page, raw) : raw)
      edited.add(page.id)
      target = { section: page.id, step: raw.op === 'component.update' ? raw.stepId : undefined }
      continue
    }
    if ('id' in raw) {
      if (used.has(raw.id) || raw.op === 'page' && used.has(`page:${raw.id}`)) throw new Error('page-id-collision')
      used.add(raw.id)
    }
    if (raw.op === 'page') {
      const first = raw.firstStepId ?? randomUUID(), { id, title } = raw
      if (used.has(first)) throw new Error('page-id-collision')
      used.add(first)
      pages.add(id)
      open = id
      document.sectionOrder.push(id)
      const columns = raw.layout === 'columns' ? randomUUID() : undefined
      if (columns) document.blocks[columns] = { id: columns, type: 'container', layout: 'columns', children: [], properties: {} }
      document.sections[id] = { id, title, stepOrder: [first], children: columns ? [columns] : [], layout: { type: raw.layout ?? 'stack' } }
      document.steps[first] = { id: first, sectionId: id, visuals: columns ? [{ blockId: columns, visible: true }] : [], narrationIds: [] }
      target = { section: id, step: first }
      continue
    }
    const current = pageAt(open)
    const page = document.sections[current.id] = { ...current, children: [...current.children], stepOrder: [...current.stepOrder] }
    const step = document.steps[page.stepOrder.at(-1)!]!
    if (raw.op === 'step') addStep(document, step, raw, scope)
    else if (raw.op === 'script') {
      const id = randomUUID()
      document.narrations[id] = { id, content: [{ type: 'text', text: raw.text }] }
      document.steps[step.id] = { ...step, narrationIds: [...step.narrationIds, id] }
    } else {
      const frame = document.steps[step.id] = { ...step, visuals: [...step.visuals] }
      const file = pageStreamFile(raw)
      if (file) {
        if (used.has(file.id) || Object.hasOwn(document.definitions, file.id) || file.id.startsWith('presmium.')) throw new Error('page-id-collision')
        used.add(file.id)
        files.push({ path: file.path, content: file.content })
      }
      if (scope === 'document' && raw.op === 'figure' && 'nodes' in raw) placeNodes(raw.nodes)
      addBlock(document, page, frame, raw, file)
    }
    target = { section: page.id, step: page.stepOrder.at(-1) }
  }
  if (scope === 'document' && operations.some(op => op.op === 'page.update') && !operations.some(op => op.op === 'document.update')) {
    document.metadata = { ...document.metadata }
    followFirstPageTitle(source, document)
  }
  validateStream(document)
  return { document, files, sectionIds: [...pages], edited: [...edited], target }
}
