import { Validator } from '@cfworker/json-schema'
import type { ComponentBlock, Definition, DocumentBlock, DocumentDefaults, JsonObject, PresmiumDocument, Section, Step, StepProduction, VisualState } from './contracts/document.ts'
import { PAGE_INSTRUCTIONS, PAGE_TRANSITION_MS } from './contracts/page-stream.ts'
import type { DocumentParameterChange } from './contracts/authoring-actions.ts'
import type { PageInstruction } from './contracts/page-stream.ts'
import { componentBinding } from './renderer-components.ts'
import { resolveBlockStep } from './steps.ts'
import { componentSchemas, effectiveComponentParameters, guardParameterMutation, parameterOverrides, patchParameters } from './document-components.ts'
import { ensureFigureDefinition, isFigureDefinition } from './document-figure.ts'
import type { FigurePicture } from './document-figure.ts'
import { DOCUMENT_PAGE_DEFAULT_TIMING, documentIds, pageContents } from './document-pages.ts'
import { validateDocument } from './document.ts'
import { randomUUID } from './random-uuid.ts'

/** Draft pages use native sections, blocks and steps throughout preview and insertion. */
export type PageDraft = Pick<PresmiumDocument, 'sectionOrder' | 'sections' | 'steps' | 'blocks' | 'definitions' | 'narrations'>
const batch = new Validator(PAGE_INSTRUCTIONS, '2020-12', false)

function joinPages(source: PresmiumDocument, draft: PageDraft): PresmiumDocument {
  for (const table of ['sections', 'steps', 'blocks', 'definitions', 'narrations'] as const) {
    if (Object.keys(draft[table]).some(id => Object.hasOwn(source[table], id))) throw new Error('page-id-collision')
  }
  return { ...source, sectionOrder: [...source.sectionOrder, ...draft.sectionOrder],
    sections: { ...source.sections, ...draft.sections }, steps: { ...source.steps, ...draft.steps },
    blocks: { ...source.blocks, ...draft.blocks }, definitions: { ...source.definitions, ...draft.definitions },
    narrations: { ...source.narrations, ...draft.narrations } }
}

/** Give silent pages time on screen while respecting document, ancestor and workspace timing defaults. */
export function withDraftPages(source: PresmiumDocument, draft: PageDraft, inherited?: DocumentDefaults): PresmiumDocument {
  const document = joinPages(source, draft)
  const defaults = { ...inherited?.production?.defaults, ...source.production.defaults }
  const stepOverrides = { ...source.production.stepOverrides }
  for (const section of Object.values(draft.sections)) for (const [index, id] of section.stepOrder.entries()) {
    const timing: StepProduction = {}
    if (defaults.minimumHoldMs === undefined) timing.minimumHoldMs = index === 0 ? DOCUMENT_PAGE_DEFAULT_TIMING.minimumHoldMs : PAGE_TRANSITION_MS
    if (defaults.trailingPauseMs === undefined) timing.trailingPauseMs = index === 0 ? DOCUMENT_PAGE_DEFAULT_TIMING.trailingPauseMs : PAGE_TRANSITION_MS
    if (Object.keys(timing).length) stepOverrides[id] = timing
  }
  document.production = { ...source.production, stepOverrides }
  if (!validateDocument(document).document) throw new Error('stream-document-invalid')
  return document
}

// Closed pages do not need to be revalidated on each new frame. Include every dependency of touched pages.
function validatePages(source: PresmiumDocument, draft: PageDraft, touched: Set<string>) {
  const pages: PresmiumDocument = {
    id: source.id, schemaVersion: source.schemaVersion, placement: source.placement, metadata: { title: source.metadata.title },
    sectionOrder: [...touched], sections: {}, blocks: {}, steps: {}, narrations: {}, assets: {}, definitions: {},
    production: { defaults: {}, stepOverrides: {}, mediaClips: [] },
  }
  for (const sectionId of touched) {
    const section = pages.sections[sectionId] = draft.sections[sectionId]!
    for (const id of pageContents(draft, sectionId)) {
      const block = pages.blocks[id] = draft.blocks[id]!
      if (block.type === 'component') pages.definitions[block.definitionId] = draft.definitions[block.definitionId] ?? source.definitions[block.definitionId]!
      if (block.type === 'image' && block.assetId && Object.hasOwn(source.assets, block.assetId)) pages.assets[block.assetId] = source.assets[block.assetId]!
    }
    for (const id of section.stepOrder) {
      const step = pages.steps[id] = draft.steps[id]!
      for (const key of step.narrationIds) pages.narrations[key] = draft.narrations[key]!
    }
  }
  const issue = validateDocument(pages).issues.find(value => value.severity === 'error')
  if (!issue) return
  if (issue.code === 'figure.invalid') throw new Error('stream-figure-invalid')
  if (issue.code === 'asset.kind' || issue.code === 'reference.missing' && issue.path.endsWith('/assetId')) throw new Error('stream-asset-invalid')
  if (issue.code === 'state.missing' || issue.code === 'state.unsupported') throw new Error('stream-state-invalid')
  if (issue.code.startsWith('parameters.')) throw new Error('stream-parameters-invalid')
  throw new Error('stream-document-invalid')
}

function pageChildren(draft: PageDraft, page: Section): string[] {
  const first = draft.blocks[page.children[0]!]
  return first?.type === 'container' ? first.children : page.children
}

type ComponentUpdate = Extract<PageInstruction, { op: 'component.update' }>

function definitionOf(source: PresmiumDocument, draft: PageDraft, id: string): Definition {
  if (Object.hasOwn(draft.definitions, id)) return draft.definitions[id]!
  if (Object.hasOwn(source.definitions, id)) return source.definitions[id]!
  if (id === 'presmium.figure') return ensureFigureDefinition(draft, source)
  throw new Error('stream-definition-missing')
}

function instance(source: PresmiumDocument, draft: PageDraft, id: string) {
  const block = draft.blocks[id]
  if (block?.type !== 'component') throw new Error('stream-component-missing')
  return { block, definition: definitionOf(source, draft, block.definitionId) }
}

function checkComponentInput(definition: Definition, state: string | undefined, parameters: JsonObject) {
  if (state !== undefined && !definition.states.some(value => value.id === state)) throw new Error('stream-state-invalid')
  if (definition.kind === 'scene' && definition.implementation.type === 'file' && Object.hasOwn(parameters, 'scene')) throw new Error('component-parameter-not-public')
}

function instantiate(source: PresmiumDocument, draft: PageDraft, instruction: Extract<PageInstruction, { op: 'component' }>) {
  const { id, fromBlockId, fromStepId } = instruction
  const definition = definitionOf(source, draft, instruction.definitionId)
  if (!componentBinding(source.id, definition)) throw new Error('stream-definition-unsupported')
  let baseline: JsonObject = {}, visual: VisualState | undefined
  if (fromBlockId) {
    const original = source.blocks[fromBlockId]
    if (original?.type !== 'component' || original.definitionId !== definition.id) throw new Error('stream-template-invalid')
    visual = fromStepId ? effectiveComponentParameters(source, fromBlockId, fromStepId).visual : undefined
    baseline = structuredClone(resolveBlockStep(original, definition, visual, 0).parameters)
  }
  const state = instruction.state === undefined ? visual?.state : instruction.state ?? undefined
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
function changeVisual(block: ComponentBlock, definition: Definition, visual: VisualState, update: ComponentUpdate, base?: JsonObject, unmatched?: Set<DocumentParameterChange>): VisualState {
  const next = { ...visual }
  if (update.state === null) delete next.state
  else if (update.state !== undefined) next.state = update.state
  const before = resolveBlockStep(block, definition, visual, 0).parameters
  const after = changedParameters(before, update, unmatched)
  checkComponentInput(definition, next.state, after)
  if (!update.parameters && !update.changes) return next
  guardParameterMutation(before, after, componentSchemas(definition, visual), componentSchemas(definition, next), false, update.changes)
  const fields = update.changes?.map(change => change.path[0]!) ?? Object.keys(update.parameters!)
  const keys = base ? fields.filter(key => Object.hasOwn(visual.parameters ?? {}, key)) : fields
  if (keys.length) next.parameters = parameterOverrides(visual.parameters, base ?? block.parameters, after, keys)
  return next
}

function addStep(source: PresmiumDocument, draft: PageDraft, previous: Step, change: Extract<PageInstruction, { op: 'step' }>) {
  const { id, title } = change, section = draft.sections[previous.sectionId]!
  const visuals = new Map(previous.visuals.map(visual => [visual.blockId, { ...visual }]))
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
  const { states = {}, parameters = {}, changes = {} } = change
  for (const blockId of new Set([...Object.keys(states), ...Object.keys(parameters), ...Object.keys(changes)])) {
    const visual = target(blockId)
    const { block, definition } = instance(source, draft, blockId)
    const update: ComponentUpdate = { op: 'component.update', blockId }
    if (Object.hasOwn(states, blockId)) update.state = states[blockId]
    if (Object.hasOwn(parameters, blockId)) update.parameters = parameters[blockId]
    if (Object.hasOwn(changes, blockId)) {
      if (!isFigureDefinition(definition)) throw new Error('stream-figure-missing')
      if (update.parameters?.nodes !== undefined) throw new Error('stream-parameters-invalid')
      const current = resolveBlockStep(block, definition, visual, 0).parameters
      const nodes = { ...current.nodes as FigurePicture['nodes'] }
      for (const [id, fields] of Object.entries(changes[blockId]!)) {
        if (!Object.hasOwn(nodes, id)) throw new Error('stream-node-missing')
        nodes[id] = { ...nodes[id]!, ...fields }
      }
      update.parameters = { ...update.parameters, nodes }
    }
    visuals.set(blockId, changeVisual(block, definition, visual, update))
  }
  draft.steps[id] = { id, sectionId: section.id, title, visuals: [...visuals.values()], narrationIds: [] }
  section.stepOrder.push(id)
}

function updateComponent(source: PresmiumDocument, draft: PageDraft, update: ComponentUpdate) {
  const { blockId, stepId } = update
  const page = Object.values(draft.sections).find(value => pageChildren(draft, value).includes(blockId))
  if (!page) throw new Error('stream-block-missing')
  const { block, definition } = instance(source, draft, blockId)
  const unmatched = stepId === undefined && update.changes ? new Set(update.changes) : undefined
  const base = stepId === undefined && (update.changes || update.parameters) ? changedParameters(block.parameters, update, unmatched) : undefined
  if (base) {
    const schemas = componentSchemas(definition)
    guardParameterMutation(block.parameters, base, schemas, schemas, false, update.changes)
    draft.blocks[blockId] = { ...block, parameters: base }
  }
  if (stepId !== undefined && !page.stepOrder.includes(stepId)) throw new Error('stream-step-missing')
  for (const id of stepId ? [stepId] : page.stepOrder) {
    const step = draft.steps[id]!
    const index = step.visuals.findIndex(value => value.blockId === blockId)
    if (index < 0) {
      if (stepId) throw new Error('stream-block-missing')
      continue
    }
    const visuals = [...step.visuals]
    visuals[index] = changeVisual(block, definition, visuals[index]!, update, base, unmatched)
    draft.steps[id] = { ...step, visuals }
  }
  if (unmatched?.size) throw new Error('component-parameter-path-missing')
  return page
}

function expandInstruction(source: PresmiumDocument, draft: PageDraft, input: PageInstruction): Exclude<PageInstruction, { op: 'figure' | 'node.update' }> {
  if (input.op === 'figure') {
    const { id, title, nodes, edges = {} } = input
    return { op: 'component', id, definitionId: ensureFigureDefinition(draft, source).id, parameters: { name: id, title, nodes, edges } }
  }
  if (input.op === 'node.update') {
    const { blockId, nodeId } = input
    if (!isFigureDefinition(instance(source, draft, blockId).definition)) throw new Error('stream-figure-missing')
    return { op: 'component.update', blockId, changes: Object.entries(input.changes).map(([key, value]) =>
      ({ op: 'set' as const, path: ['nodes', nodeId, key], value })) }
  }
  return input
}

function addBlock(source: PresmiumDocument, draft: PageDraft, page: Section, step: Step,
  instruction: Exclude<PageInstruction, { op: 'step' | 'script' | 'node.update' | 'component.update' | 'figure' | 'page' }>) {
  const { id } = instruction
  const add = (block: DocumentBlock, overrides?: Partial<VisualState>) => {
    draft.blocks[id] = block
    pageChildren(draft, page).push(id)
    step.visuals.push({ blockId: id, visible: true, ...overrides })
  }
  switch (instruction.op) {
    case 'text': case 'math':
      add({ id, type: 'text', content: [instruction.op === 'math' ? { id: randomUUID(), type: 'math', value: instruction.text }
        : { id: randomUUID(), type: 'paragraph', children: [{ type: 'text', text: instruction.text }] }] })
      break
    case 'code': add({ id, type: 'code', language: instruction.language, value: instruction.text }); break
    case 'image': add({ id, type: 'image', assetId: instruction.assetId, alt: instruction.alt }); break
    case 'component': {
      const { block, state } = instantiate(source, draft, instruction)
      add(block, state ? { state } : undefined)
      break
    }
  }
}

/** Copy the open page and step only. Earlier snapshots are immutable, including on a rejected batch. */
export function appendPageInstructions(source: PresmiumDocument, prior: PageDraft | undefined, input: unknown): PageDraft {
  if (!batch.validate(input).valid) throw new Error('stream-instruction')
  const draft: PageDraft = { sectionOrder: [...prior?.sectionOrder ?? []], sections: { ...prior?.sections }, steps: { ...prior?.steps },
    blocks: { ...prior?.blocks }, definitions: { ...prior?.definitions }, narrations: { ...prior?.narrations } }
  const last = draft.sectionOrder.at(-1)
  if (last) {
    const section = draft.sections[last] = structuredClone(draft.sections[last]!)
    const first = draft.blocks[section.children[0]!]
    if (first?.type === 'container') draft.blocks[first.id] = { ...first, children: [...first.children] }
    const step = draft.steps[section.stepOrder.at(-1)!]!
    draft.steps[step.id] = { ...step, visuals: [...step.visuals], narrationIds: [...step.narrationIds] }
  }
  const used = documentIds(prior ? joinPages(source, prior) : source), touched = new Set<string>()
  for (const raw of structuredClone(input) as PageInstruction[]) {
    const op = expandInstruction(source, draft, raw)
    if ('id' in op) {
      if (used.has(op.id) || op.op === 'page' && used.has(`page:${op.id}`)) throw new Error('page-id-collision')
      used.add(op.id)
    }
    if (op.op === 'page') {
      const first = op.firstStepId ?? randomUUID(), { id, title } = op
      if (used.has(first)) throw new Error('page-id-collision')
      used.add(first)
      draft.sectionOrder.push(id)
      const columns = op.layout === 'columns' ? randomUUID() : undefined
      if (columns) draft.blocks[columns] = { id: columns, type: 'container', layout: 'columns', children: [], properties: {} }
      draft.sections[id] = { id, title, stepOrder: [first], children: columns ? [columns] : [], layout: { type: op.layout ?? 'stack' } }
      draft.steps[first] = { id: first, sectionId: id, visuals: columns ? [{ blockId: columns, visible: true }] : [], narrationIds: [] }
      touched.add(id)
      continue
    }
    if (op.op === 'component.update') {
      touched.add(updateComponent(source, draft, op).id)
      continue
    }
    const page = draft.sections[draft.sectionOrder.at(-1)!]
    if (!page) throw new Error('stream-page-missing')
    touched.add(page.id)
    const step = draft.steps[page.stepOrder.at(-1)!]!
    if (op.op === 'step') addStep(source, draft, step, op)
    else if (op.op === 'script') {
      const id = randomUUID()
      draft.narrations[id] = { id, content: [{ type: 'text', text: op.text }] }
      step.narrationIds.push(id)
    } else addBlock(source, draft, page, step, op)
  }
  validatePages(source, draft, touched)
  return draft
}
