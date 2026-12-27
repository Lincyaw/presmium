import type { Schema } from '@cfworker/json-schema'
import { parameterChangesSchema } from './authoring-actions.ts'
import type { DocumentParameterChange } from './authoring-actions.ts'
import type { JsonObject, Layout } from './document.ts'
import type { FigureNode, FigurePicture } from '../document-figure.ts'
import { FIGURE_EDGES, FIGURE_ID, FIGURE_NODES } from '../document-figure.ts'

export const PAGE_TRANSITION_MS = 440
export const PAGE_BATCH_LIMIT = 24

/** A page starts its first step. A block appears on the open step. Step targets are stable block IDs. */
export type PageInstruction =
  | { op: 'page', id: string, title: string, firstStepId?: string, layout?: Layout['type'] }
  | { op: 'text' | 'math', id: string, text: string }
  | { op: 'script', text: string }
  | { op: 'code', id: string, language: string, text: string }
  | { op: 'image', id: string, assetId: string, alt: string }
  | { op: 'component', id: string, definitionId: string, parameters: JsonObject, state?: string | null, fromBlockId?: string, fromStepId?: string }
  | { op: 'figure', id: string, title: string, nodes: FigurePicture['nodes'], edges?: FigurePicture['edges'] }
  | { op: 'step', id: string, title: string, hide?: string[], show?: string[], states?: Record<string, string | null>,
      parameters?: Record<string, JsonObject>, changes?: Record<string, Record<string, Partial<FigureNode>>> }
  | { op: 'component.update', blockId: string, stepId?: string, parameters?: JsonObject, state?: string | null, changes?: DocumentParameterChange[] }
  | { op: 'node.update', blockId: string, nodeId: string, changes: Partial<FigureNode> }

const text: Schema = { type: 'string', minLength: 1, maxLength: 3000 }
const title: Schema = { ...text, maxLength: 200, pattern: '\\S' }
const id = FIGURE_ID
const state: Schema = { anyOf: [title, { type: 'null' }], description: 'A declared state name, or null to reset it.' }
const parameters: Schema = { type: 'object', description: 'Public component parameters. Each supplied top-level field replaces the corresponding value.' }
const ids: Schema = { type: 'array', items: id, minItems: 1, uniqueItems: true }
const patch = { ...FIGURE_NODES.additionalProperties, required: [], minProperties: 1 }
const byId = (values: Schema): Schema => ({ type: 'object', minProperties: 1, propertyNames: id, additionalProperties: values })
const operation = (op: PageInstruction['op'], fields: Record<string, Schema>, required = Object.keys(fields)): Schema =>
  ({ type: 'object', properties: { op: { const: op }, ...fields }, required: ['op', ...required], additionalProperties: false })

export const PAGE_INSTRUCTIONS: Schema = {
  type: 'array', minItems: 1, maxItems: PAGE_BATCH_LIMIT,
  description: 'Use unique IDs. Each page starts with a step. A step copies the last picture, then applies states and parameters by component block ID. Use component.update only for instances on pages created in this stream.',
  items: { oneOf: [
    operation('page', { id, title, firstStepId: { ...id, description: 'Give the first step an ID to target it later with component.update.' }, layout: { enum: ['stack', 'columns', 'canvas', 'scrolly'] } }, ['id', 'title']),
    operation('text', { id, text }), operation('math', { id, text }), operation('script', { text }),
    operation('code', { id, language: title, text }),
    operation('image', { id, assetId: title, alt: text }),
    { ...operation('component', { id, definitionId: { ...title, description: 'Document definition ID, presmium.figure, or a built-in presmium.paper.* ID. Discover with find document/stream variant component.' },
        fromBlockId: { ...title, description: 'Use an existing instance of this definition as a template. Supply only public overrides in parameters.' },
        fromStepId: { ...title, description: 'Take the template parameters and state at this step of its page.' }, parameters, state }, ['id', 'definitionId', 'parameters']),
      if: { required: ['fromStepId'] }, then: { required: ['fromBlockId'] } },
    { ...operation('component.update', { blockId: id, stepId: { ...id, description: 'Omit to edit the instance across all steps of its page in this stream.' },
        parameters: { ...parameters, minProperties: 1 }, changes: { ...parameterChangesSchema({}), description: 'Use path changes instead of parameters for nested fields.' }, state }, ['blockId']),
      anyOf: ['parameters', 'changes', 'state'].map(key => ({ required: [key] })), not: { required: ['parameters', 'changes'] } },
    operation('figure', { id, title, nodes: FIGURE_NODES, edges: FIGURE_EDGES }, ['id', 'title', 'nodes']),
    operation('step', { id, title, hide: ids, show: ids, states: byId(state), parameters: byId(parameters), changes: { ...byId(byId(patch)), description: 'Figure shortcut. Map block IDs to node IDs to changed fields.' } }, ['id', 'title']),
    operation('node.update', { blockId: id, nodeId: id, changes: patch }),
  ] },
}
