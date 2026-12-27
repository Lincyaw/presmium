import type { Schema } from '@cfworker/json-schema'
import type { JsonObject, Layout } from './document.ts'
import type { FigureNode, FigurePicture } from '../document-figure.ts'
import { FIGURE_EDGES, FIGURE_ID, FIGURE_NODES } from '../document-figure.ts'

export const PAGE_TRANSITION_MS = 440

/** A page starts its first step. A block appears on the open step. Step targets are stable block IDs. */
export type PageInstruction =
  | { op: 'page', id: string, title: string, layout?: Layout['type'] }
  | { op: 'text' | 'math', id: string, text: string }
  | { op: 'script', text: string }
  | { op: 'code', id: string, language: string, text: string }
  | { op: 'image', id: string, assetId: string, alt: string }
  | { op: 'component', id: string, definitionId: string, parameters: JsonObject, state?: string }
  | { op: 'figure', id: string, title: string, nodes: FigurePicture['nodes'], edges?: FigurePicture['edges'] }
  | { op: 'step', id: string, title: string, hide?: string[], show?: string[], states?: Record<string, string>,
      parameters?: Record<string, JsonObject>, changes?: Record<string, Record<string, Partial<FigureNode>>> }
  | { op: 'node.update', blockId: string, nodeId: string, changes: Partial<FigureNode> }

const text: Schema = { type: 'string', minLength: 1, maxLength: 3000 }
const title: Schema = { ...text, maxLength: 200, pattern: '\\S' }
const id = FIGURE_ID
const ids: Schema = { type: 'array', items: id, minItems: 1, uniqueItems: true }
const patch = { ...FIGURE_NODES.additionalProperties, required: [], minProperties: 1 }
const byId = (values: Schema): Schema => ({ type: 'object', minProperties: 1, propertyNames: id, additionalProperties: values })
const operation = (op: PageInstruction['op'], fields: Record<string, Schema>, required = Object.keys(fields)): Schema =>
  ({ type: 'object', properties: { op: { const: op }, ...fields }, required: ['op', ...required], additionalProperties: false })

export const PAGE_INSTRUCTIONS: Schema = {
  type: 'array', minItems: 1, maxItems: 24,
  description: 'Use document-unique IDs. Each page starts with one step. New blocks are visible from the current step. A step copies the previous step and applies all changes together. changes maps figure block IDs to node IDs to changed properties. node.update edits one figure node across the entire draft.',
  items: { oneOf: [
    operation('page', { id, title, layout: { enum: ['stack', 'columns', 'canvas', 'scrolly'] } }, ['id', 'title']),
    operation('text', { id, text }), operation('math', { id, text }), operation('script', { text }),
    operation('code', { id, language: title, text }),
    operation('image', { id, assetId: title, alt: text }),
    operation('component', { id, definitionId: title, parameters: { type: 'object' }, state: title }, ['id', 'definitionId', 'parameters']),
    operation('figure', { id, title, nodes: { ...FIGURE_NODES, minProperties: 1, maxProperties: 100 }, edges: FIGURE_EDGES }, ['id', 'title', 'nodes']),
    operation('step', { id, title, hide: ids, show: ids, states: byId(title), parameters: byId({ type: 'object' }), changes: byId(byId(patch)) }, ['id', 'title']),
    operation('node.update', { blockId: id, nodeId: id, changes: patch }),
  ] },
}
