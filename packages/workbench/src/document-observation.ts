import { blockSubtree, componentSchemas, DOCUMENT_PARAMETER_MAX_PATH_DEPTH, DOCUMENT_READ_MAX_ENTRIES, DOCUMENT_READ_MAX_TEXT, documentBlockSection, documentTextNodes, inlinePlainText, isFigureDefinition, isRecord, resolveBlockStep, stepVisuals } from '@lincyaw/kernel'
import type { AuthoringClientAction, AuthoringClientActionResult, AuthoringClientSnapshot, ClientDocumentEntry, JsonValue, PresmiumDocument } from '@lincyaw/kernel'

type Query = Extract<AuthoringClientAction, { type: 'document.read' }>
type Observation = Extract<AuthoringClientActionResult, { type: 'document.read' }>
const excerpt = (text: string) => text.length <= DOCUMENT_READ_MAX_TEXT ? text
  : text.slice(0, DOCUMENT_READ_MAX_TEXT - 1).replace(/[\uD800-\uDBFF]$/, '') + '…'

const restricted = (schema: unknown) => isRecord(schema) && (schema.writeOnly || schema.readOnly ||
  ['$ref', 'oneOf', 'allOf', 'anyOf', 'if', 'patternProperties'].some(key => Object.hasOwn(schema, key)))

/** Only explicitly described public values. Never include scene paths, schema contents or implementation data. */
function* parameters(blockId: string, value: JsonValue, schemas: unknown[], figure: boolean, path: string[] = []): Generator<ClientDocumentEntry> {
  if (!value || typeof value !== 'object' || path.length >= DOCUMENT_PARAMETER_MAX_PATH_DEPTH || schemas.some(restricted)) return
  let fields: NonNullable<ClientDocumentEntry['parameters']> = {}
  const row = (): ClientDocumentEntry => ({ kind: 'parameter', blockId, path, parameters: fields,
    ...figure && path[0] === 'nodes' && typeof path[1] === 'string' ? { nodeId: path[1] } : {} })
  for (const [key, child] of Object.entries(value)) {
    if (!key || key.length > 200 || ['__proto__', 'constructor', 'prototype'].includes(key)) continue
    const descriptions = schemas.filter(isRecord).map(schema => Array.isArray(value) ? schema.items
      : isRecord(schema.properties) && Object.hasOwn(schema.properties, key) ? schema.properties[key]
      : figure && path.length === 1 && (path[0] === 'nodes' || path[0] === 'edges') ? schema.additionalProperties : undefined)
    if (!descriptions.some(isRecord) || descriptions.some(restricted)) continue
    if (child !== null && typeof child === 'object') {
      yield* parameters(blockId, child, descriptions, figure, [...path, key])
    } else {
      fields[key] = typeof child === 'string' ? excerpt(child) : child
      if (Object.keys(fields).length >= 12 || JSON.stringify(fields).length >= 600) { yield row(); fields = {} }
    }
  }
  if (Object.keys(fields).length) yield row()
}

function* documentEntries(content: PresmiumDocument, action: Query, position: AuthoringClientSnapshot['position']): Generator<ClientDocumentEntry> {
  const { section, sectionId, stepId, blockId } = action
  const targets = [
    ...section !== undefined ? [content.sectionOrder[section - 1]] : [],
    ...sectionId !== undefined ? [sectionId] : [],
    ...blockId !== undefined ? [documentBlockSection(content, blockId)] : [],
    ...stepId !== undefined ? [Object.hasOwn(content.steps, stepId) ? content.steps[stepId]!.sectionId : undefined] : [],
  ]
  const target = targets[0]
  if (targets.length && (!target || targets.some(id => id !== target) || !content.sectionOrder.includes(target))) throw new Error('client-document-target-missing')
  if (!target) {
    for (const [index, id] of content.sectionOrder.entries()) yield { kind: 'section', section: index + 1, sectionId: id, title: excerpt(content.sections[id]!.title) }
    return
  }
  const page = content.sections[target]!
  yield { kind: 'section', section: content.sectionOrder.indexOf(target) + 1, sectionId: target, title: excerpt(page.title) }
  const selected = stepId ?? (position?.sectionId === target ? position.stepId : undefined) ?? page.stepOrder.at(-1)
  for (const id of page.stepOrder) {
    if ((stepId || blockId) && id !== selected) continue
    const step = content.steps[id]!
    yield { kind: 'step', stepId: id, ...step.title ? { title: excerpt(step.title) } : {} }
    if (stepId && !blockId) for (const narrationId of step.narrationIds) {
      const text = content.narrations[narrationId]!.content.map(n => n.type === 'text' ? n.text : n.type === 'pronunciation' ? n.display : '').join('')
      if (text) yield { kind: 'script', stepId, text: excerpt(text) }
    }
  }
  const visuals = stepVisuals(content.steps)(selected)
  const index = selected ? page.stepOrder.indexOf(selected) : 0
  const blocks = blockId ? [content.blocks[blockId]!] : page.children.flatMap(id => Object.values(blockSubtree(content, id) ?? {}))
  for (const block of blocks) {
    const visual = visuals.get(block.id)
    const shared = { blockId: block.id, stepId: selected, visible: Boolean(visual?.visible) }
    if (block.type === 'component') {
      const definition = content.definitions[block.definitionId]
      const state = resolveBlockStep(block, definition, visual, index)
      yield { kind: 'component', ...shared, definitionId: block.definitionId, ...state.state ? { state: state.state } : {} }
      if (definition) yield* parameters(block.id, state.parameters, componentSchemas(definition, visual), isFigureDefinition(definition))
    } else if (block.type === 'text') {
      for (const node of documentTextNodes(block.content)) yield { kind: 'text', ...shared, nodeId: node.id,
        text: excerpt('children' in node ? inlinePlainText(node.children) : node.value) }
    } else if (block.type === 'image') yield { kind: 'image', ...shared, text: excerpt(block.alt) }
    else if (block.type === 'code') yield { kind: 'code', ...shared, text: excerpt(block.echo === false ? block.title ?? '' : block.value ?? block.title ?? '') }
    else yield { kind: block.type, ...shared }
  }
}

/** One page of observations on a single immutable editor revision. Reserve the full transport receipt. */
export function observeDocument(content: PresmiumDocument, action: Query, position: AuthoringClientSnapshot['position'], fits: (result: Observation) => boolean): Observation {
  const offset = action.offset ?? 0
  const result: Observation = { type: action.type, family: 'document', title: excerpt(content.metadata.title),
    sectionCount: content.sectionOrder.length, entries: [], offset }
  let index = 0
  for (const entry of documentEntries(content, action, position)) {
    if (index++ < offset) continue
    if (result.entries.length >= DOCUMENT_READ_MAX_ENTRIES || !fits({ ...result, entries: [...result.entries, entry], nextOffset: index })) {
      if (!result.entries.length) throw new Error('client-document-result-too-large')
      return { ...result, nextOffset: index - 1 }
    }
    result.entries.push(entry)
  }
  if (offset > index) throw new Error('client-document-offset-invalid')
  return result
}
