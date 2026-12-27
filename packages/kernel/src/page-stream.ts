import { Validator } from '@cfworker/json-schema'
import type { DocumentBlock, DocumentDefaults, PresmiumDocument, Section, Step, StepProduction, VisualState } from './contracts/document.ts'
import { PAGE_INSTRUCTIONS, PAGE_TRANSITION_MS } from './contracts/page-stream.ts'
import type { PageInstruction } from './contracts/page-stream.ts'
import { componentSchemas, guardParameterMutation } from './document-components.ts'
import { ensureFigureDefinition, isFigureDefinition } from './document-figure.ts'
import type { FigureNode, FigurePicture } from './document-figure.ts'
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

function changeNodes(source: PresmiumDocument, draft: PageDraft, visual: VisualState, changes: Record<string, Partial<FigureNode>>): VisualState {
  const block = draft.blocks[visual.blockId]
  if (block?.type !== 'component' || !isFigureDefinition(draft.definitions[block.definitionId] ?? source.definitions[block.definitionId])) throw new Error('stream-figure-missing')
  const nodes = { ...visual.parameters!.nodes as FigurePicture['nodes'] }
  for (const [id, patch] of Object.entries(changes)) {
    if (!Object.hasOwn(nodes, id)) throw new Error('stream-node-missing')
    nodes[id] = { ...nodes[id]!, ...patch }
  }
  return { ...visual, parameters: { ...visual.parameters, nodes } }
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
  for (const [key, state] of Object.entries(change.states ?? {})) target(key).state = state
  for (const [key, patch] of Object.entries(change.parameters ?? {})) {
    const visual = target(key), block = draft.blocks[key]
    if (block?.type !== 'component' || !Object.hasOwn(source.definitions, block.definitionId) || isFigureDefinition(source.definitions[block.definitionId])) throw new Error('stream-component-missing')
    const definition = source.definitions[block.definitionId]!
    const parameters = { ...block.parameters, ...visual.parameters }
    guardParameterMutation(parameters, { ...parameters, ...patch }, componentSchemas(definition, previous.visuals.find(v => v.blockId === key)), componentSchemas(definition, visual))
    visual.parameters = { ...visual.parameters, ...patch }
  }
  for (const [key, edits] of Object.entries(change.changes ?? {})) visuals.set(key, changeNodes(source, draft, target(key), edits))
  draft.steps[id] = { id, sectionId: section.id, title, visuals: [...visuals.values()], narrationIds: [] }
  section.stepOrder.push(id)
}

function updateNode(source: PresmiumDocument, draft: PageDraft, { blockId, nodeId, changes }: Extract<PageInstruction, { op: 'node.update' }>) {
  const page = Object.values(draft.sections).find(value => pageChildren(draft, value).includes(blockId))
  if (!page) throw new Error('stream-block-missing')
  for (const id of page.stepOrder) {
    const step = draft.steps[id]!
    const visuals = step.visuals.map(visual => visual.blockId === blockId ? changeNodes(source, draft, visual, { [nodeId]: changes }) : visual)
    draft.steps[id] = { ...step, visuals }
  }
  return page
}

function addBlock(source: PresmiumDocument, draft: PageDraft, page: Section, step: Step,
  instruction: Exclude<PageInstruction, { op: 'step' | 'script' | 'node.update' | 'page' }>) {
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
      const { definitionId, parameters, state } = instruction
      if (!Object.hasOwn(source.definitions, definitionId) || isFigureDefinition(source.definitions[definitionId])) throw new Error('stream-definition-missing')
      const definition = source.definitions[definitionId]!
      guardParameterMutation({}, parameters, [], componentSchemas(definition, { blockId: id, visible: true, state }), true)
      add({ id, type: 'component', definitionId, parameters }, state ? { state } : undefined)
      break
    }
    case 'figure': {
      const definition = ensureFigureDefinition(draft, source)
      add({ id, type: 'component', definitionId: definition.id, parameters: { name: id, title: instruction.title } },
        { parameters: { nodes: instruction.nodes, edges: instruction.edges ?? {} } })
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
  for (const op of structuredClone(input) as PageInstruction[]) {
    if ('id' in op) {
      if (used.has(op.id) || op.op === 'page' && used.has(`page:${op.id}`)) throw new Error('page-id-collision')
      used.add(op.id)
    }
    if (op.op === 'page') {
      const first = randomUUID(), { id, title } = op
      draft.sectionOrder.push(id)
      const columns = op.layout === 'columns' ? randomUUID() : undefined
      if (columns) draft.blocks[columns] = { id: columns, type: 'container', layout: 'columns', children: [], properties: {} }
      draft.sections[id] = { id, title, stepOrder: [first], children: columns ? [columns] : [], layout: { type: op.layout ?? 'stack' } }
      draft.steps[first] = { id: first, sectionId: id, visuals: columns ? [{ blockId: columns, visible: true }] : [], narrationIds: [] }
      touched.add(id)
      continue
    }
    if (op.op === 'node.update') {
      touched.add(updateNode(source, draft, op).id)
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
