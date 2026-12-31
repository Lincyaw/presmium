import type { Schema } from '@cfworker/json-schema'
import { parameterChangesSchema } from './authoring-actions.ts'
import type { DocumentParameterChange } from './authoring-actions.ts'
import type { JsonObject, Layout } from './document.ts'
import type { FigureEdge, FigureNode, FigurePicture } from '../document-figure.ts'
import { DOCUMENT_ID_SCHEMA as target } from '../document-schema.ts'
import { FIGURE_EDGES, FIGURE_ID, FIGURE_NODES } from '../document-figure.ts'

export const PAGE_TRANSITION_MS = 440
export const PAGE_BATCH_LIMIT = 24
export const PAGE_STREAM_MAX_REQUEST_CHARS = 65536

/** A page starts its first step. A block appears on the open step. Step targets are stable block IDs. */
export type PageInstruction =
  | { op: 'document.update', title: string }
  | { op: 'page.update', pageId: string, title: string }
  | { op: 'page.select', pageId: string }
  | { op: 'step.update', stepId: string, title?: string, hide?: string[], show?: string[] }
  | { op: 'text.update', blockId: string, nodeId?: string, text: string }
  | { op: 'script.update', stepId: string, find: string, text: string }
  | { op: 'page', id: string, title: string, firstStepId?: string, layout?: Layout['type'] }
  | { op: 'text' | 'math', id: string, text: string }
  | { op: 'script', text: string }
  | { op: 'code', id: string, language: string, text: string }
  | { op: 'image', id: string, assetId: string, alt: string }
  | { op: 'component', id: string, definitionId: string, parameters: JsonObject, state?: string | null, fromBlockId?: string, fromStepId?: string,
      tsx?: string, parameterSchema?: JsonObject, states?: string[] }
  | { op: 'figure', id: string, title?: string, nodes: FigurePicture['nodes'], edges?: FigurePicture['edges'] }
  | { op: 'figure', id: string, title?: string, svg: string }
  | { op: 'step', id: string, title: string, hide?: string[], show?: string[], states?: Record<string, string | null>,
      parameters?: Record<string, JsonObject>, changes?: Record<string, Record<string, Partial<FigureNode>>>,
      edges?: Record<string, Record<string, FigureEdge | null>> }
  | { op: 'component.update', blockId: string, stepId?: string, parameters?: JsonObject, state?: string | null, changes?: DocumentParameterChange[] }
  | { op: 'node.update', blockId: string, nodeId: string, changes: Partial<FigureNode> }

const text: Schema = { type: 'string', minLength: 1, maxLength: 3000 }
const title: Schema = { ...text, maxLength: 200, pattern: '\\S' }
const id = FIGURE_ID
const source = { type: 'string', minLength: 1, maxLength: 60000, pattern: '\\S' } satisfies Schema
const state: Schema = { anyOf: [title, { type: 'null' }], description: 'A declared state name, or null to reset it.' }
const parameters: Schema = { type: 'object', description: 'Public component parameters. Each supplied top-level field replaces the corresponding value.' }
const ids: Schema = { type: 'array', items: target, minItems: 1, uniqueItems: true }
const patch = { ...FIGURE_NODES.additionalProperties, required: [], minProperties: 1 }
const byId = (values: Schema, key = target): Schema => ({ type: 'object', minProperties: 1, propertyNames: key, additionalProperties: values })
const operation = (op: PageInstruction['op'], fields: Record<string, Schema>, required = Object.keys(fields)) =>
  ({ type: 'object', properties: { op: { const: op }, ...fields }, required: ['op', ...required], additionalProperties: false } satisfies Schema)

const instructions = {
  type: 'array', minItems: 1, maxItems: PAGE_BATCH_LIMIT,
  description: 'Use unique IDs. Each page starts with a step. A step copies the last picture, then applies states and parameters by component block ID. Updates target this stream’s pages. Only the bound assistant can edit earlier pages or rename the document. page.select opens a page at its last step for additions. Targeted updates never move the insertion point.',
  items: { oneOf: [
    operation('document.update', { title }),
    operation('page.update', { pageId: target, title }),
    operation('page.select', { pageId: target }),
    { ...operation('step.update', { stepId: target, title, hide: ids, show: ids }, ['stepId']), minProperties: 3 },
    { ...operation('text.update', { blockId: target, nodeId: target, text }, ['blockId', 'text']),
      description: 'Replace a single text run, formula or non-executable code. Supply nodeId when the block contains multiple nodes.' },
    { ...operation('script.update', { stepId: target, find: text, text }),
      description: 'Replace an exact unique phrase in this step’s script, preserving cue and pronunciation nodes.' },
    operation('page', { id, title, firstStepId: { ...id, description: 'Give the first step an ID to target it later with component.update.' }, layout: { enum: ['stack', 'columns', 'canvas', 'scrolly'] } }, ['id', 'title']),
    operation('text', { id, text }), operation('math', { id, text }), operation('script', { text }),
    operation('code', { id, language: title, text }),
    operation('image', { id, assetId: title, alt: text }),
    { ...operation('component', { id, definitionId: { ...title, description: 'Document definition ID, presmium.figure, or a built-in presmium.paper.* ID. Discover with find document/stream variant component.' },
        fromBlockId: { ...title, description: 'Use an existing instance of this definition as a template. Supply only public overrides in parameters.' },
        fromStepId: { ...title, description: 'Take the template parameters and state at this step of its page.' }, parameters, state,
        tsx: { ...source, description: 'New default-export React component. Creates figures/<definitionId>.tsx and registers the definition. Requires done:true. Check withFiles for write approval.' },
        parameterSchema: { type: 'object', description: 'Public parameters of the new component. Defaults to the supplied parameter keys.' },
        states: { type: 'array', items: target, uniqueItems: true, description: 'Ordered state IDs of the new component.' },
      }, ['id', 'definitionId', 'parameters']),
      if: { required: ['tsx'] }, then: { properties: { definitionId: id }, not: { anyOf: [{ required: ['fromBlockId'] }, { required: ['fromStepId'] }] } },
      else: { not: { anyOf: [{ required: ['parameterSchema'] }, { required: ['states'] }] }, if: { required: ['fromStepId'] }, then: { required: ['fromBlockId'] } } },
    { ...operation('component.update', { blockId: target, stepId: { ...target, description: 'Omit to edit the instance across all steps of its page.' },
        parameters: { ...parameters, minProperties: 1 }, changes: { ...parameterChangesSchema({}), description: 'Use path changes instead of parameters for nested fields.' }, state }, ['blockId']),
      anyOf: ['parameters', 'changes', 'state'].map(key => ({ required: [key] })), not: { required: ['parameters', 'changes'] } },
    { ...operation('figure', { id, title: { ...title, description: 'Accessible description. Defaults to the current page title.' }, nodes: FIGURE_NODES, edges: FIGURE_EDGES,
        svg: { ...source, description: 'Standalone SVG with xmlns="http://www.w3.org/2000/svg" instead of nodes and edges. Creates figures/<id>.svg and an image. Requires done:true. Check withFiles for write approval.' } }, ['id']),
      if: { required: ['svg'] }, then: { not: { anyOf: [{ required: ['nodes'] }, { required: ['edges'] }] } }, else: { required: ['nodes'] } },
    operation('step', { id, title, hide: ids, show: ids, states: byId(state), parameters: byId(parameters),
      changes: { ...byId(byId(patch, id)), description: 'Figure block ID → node ID → changed fields. New nodes require type, x, y, width, height and label.' },
      edges: { ...byId(byId({ anyOf: [FIGURE_EDGES.additionalProperties, { type: 'null' }] }, id)), description: 'Figure block ID → edge ID → full edge {from,to,...} to add or replace, or null to remove. Other edges persist.' },
    }, ['id', 'title']),
    operation('node.update', { blockId: target, nodeId: id, changes: patch }),
  ] },
} satisfies Schema

export const PAGE_INSTRUCTIONS: Schema = instructions
export const PAGE_OPERATIONS: readonly string[] = instructions.items.oneOf.map(branch => branch.properties.op.const)

/** Generated paths are document-relative. Every file is create-only, with a single safe ID as its basename. */
export function pageStreamFile(op: PageInstruction) {
  if (op.op === 'figure' && 'svg' in op) return { id: `${op.id}.svg`, path: `figures/${op.id}.svg`, content: op.svg }
  if (op.op === 'component' && op.tsx !== undefined) return { id: op.definitionId, path: `figures/${op.definitionId}.tsx`, content: op.tsx }
}
