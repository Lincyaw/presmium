import { Validator } from '@cfworker/json-schema'
import type { Schema } from '@cfworker/json-schema'
import jsonPatch from 'fast-json-patch'
import { DOCUMENT_COLOR_NAMES } from './document-colors.ts'
import type { DocumentColorName } from './document-colors.ts'
import { isRecord } from './errors.ts'
import { randomUUID } from './random-uuid.ts'
import type { Definition, JsonObject, PresmiumDocument } from './contracts/document.ts'

/** SVG user units, with (x, y) at the centre of the object. */
export const FIGURE_SIZE = { width: 960, height: 432 } as const
const primitives = ['rect', 'ellipse', 'diamond', 'trapezoid', 'text'] as const
export const FIGURE_SYMBOLS = ['person', 'client', 'gateway', 'service', 'queue', 'cache', 'database', 'repository', 'artifact', 'seat', 'ticket'] as const
export const FIGURE_SHAPES = [...primitives, ...FIGURE_SYMBOLS] as const
export const FIGURE_BORDERS = ['solid', 'dashed', 'none'] as const
export const FIGURE_FONT = { min: 8, max: 96, initial: 26 } as const
export const FIGURE_MIN_SIZE = 24
export type FigureNode = {
  type: typeof FIGURE_SHAPES[number]
  x: number
  y: number
  width: number
  height: number
  label: string
  fontSize?: number
  color?: DocumentColorName
  border?: typeof FIGURE_BORDERS[number]
}
export type FigureEdge = { from: string, to: string, color?: DocumentColorName, dashed?: boolean, arrow?: boolean }
export type FigurePicture = { nodes: Record<string, FigureNode>, edges: Record<string, FigureEdge> }
export type FigureParameters = FigurePicture & { name: string, title: string }

export const FIGURE_ID = { type: 'string', pattern: '^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$', not: { enum: ['constructor', 'prototype'] } } satisfies Schema
const color = { enum: [...DOCUMENT_COLOR_NAMES] }
const range = (minimum: number, maximum: number) => ({ type: 'number' as const, minimum, maximum })
export const FIGURE_NODES = {
  type: 'object', propertyNames: FIGURE_ID, additionalProperties: {
    type: 'object', required: ['type', 'x', 'y', 'width', 'height', 'label'], additionalProperties: false,
    properties: {
      type: { enum: [...FIGURE_SHAPES] }, x: range(0, FIGURE_SIZE.width), y: range(0, FIGURE_SIZE.height),
      width: range(FIGURE_MIN_SIZE, FIGURE_SIZE.width), height: range(FIGURE_MIN_SIZE, FIGURE_SIZE.height),
      label: { type: 'string' }, fontSize: range(FIGURE_FONT.min, FIGURE_FONT.max), color, border: { enum: [...FIGURE_BORDERS] },
    },
  },
} satisfies Schema
export const FIGURE_EDGES = {
  type: 'object', propertyNames: FIGURE_ID, additionalProperties: {
    type: 'object', required: ['from', 'to'], additionalProperties: false,
    properties: { from: FIGURE_ID, to: FIGURE_ID, color, dashed: { type: 'boolean' }, arrow: { type: 'boolean' } },
  },
} satisfies Schema
const schema = {
  type: 'object', required: ['name', 'title'],
  properties: {
    name: { type: 'string', minLength: 1 }, title: { type: 'string' },
    nodes: FIGURE_NODES, edges: FIGURE_EDGES,
  },
} satisfies JsonObject

const builtin = {
  kind: 'figure', schemaVersion: 1, implementation: { type: 'plugin', plugin: 'presmium.figure', name: 'PmFigure' },
  parameterSchema: schema, states: [],
} satisfies Omit<Definition, 'id'>

export function figureDefinition(id: string): Definition {
  return { id, ...structuredClone(builtin) }
}

// Only upgrade exact, previously shipped definitions. A custom palette or schema stays authoritative.
const previousFigures = [[], ['person', 'seat', 'ticket', 'database']].map(symbols => {
  const previous = structuredClone(builtin)
  const types: { enum: string[] } = previous.parameterSchema.properties.nodes.additionalProperties.properties.type
  types.enum = [...primitives, ...symbols, 'actor']
  return previous
})

export function upgradeDocumentFigures(source: PresmiumDocument): PresmiumDocument {
  const ids = new Set(Object.keys(source.definitions).filter(id => {
    const definition = source.definitions[id]!
    return isFigureDefinition(definition) && previousFigures.some(old => !jsonPatch.compare({ ...old, id }, definition).length)
  }))
  if (!ids.size) return source
  const document = structuredClone(source)
  const blocks = new Set<string>()
  const upgrade = (parameters?: JsonObject) => {
    if (!isRecord(parameters?.nodes)) return
    for (const node of Object.values(parameters.nodes)) {
      if (isRecord(node) && node.type === 'actor') {
        node.type = typeof node.label === 'string' && node.label.trim() && !/^[-+]?\d+(?:\.\d+)?$/.test(node.label.trim()) ? 'person' : 'ellipse'
      }
    }
  }
  for (const id of ids) document.definitions[id] = figureDefinition(id)
  for (const block of Object.values(document.blocks)) {
    if (block.type !== 'component' || !ids.has(block.definitionId)) continue
    blocks.add(block.id)
    upgrade(block.parameters)
  }
  for (const step of Object.values(document.steps)) {
    for (const visual of step.visuals) if (blocks.has(visual.blockId)) upgrade(visual.parameters)
  }
  return document
}

// Match the complete built-in contract. A saved definition may predate a shape or include custom data.
export function ensureFigureDefinition(document: Pick<PresmiumDocument, 'definitions'>, source?: Pick<PresmiumDocument, 'definitions'>): Definition {
  const definition = figureDefinition(randomUUID())
  for (const table of [document.definitions, source?.definitions]) {
    const match = table && Object.values(table).find(value =>
      isFigureDefinition(value) && !jsonPatch.compare({ ...definition, id: value.id }, value).length)
    if (match) return match
  }
  document.definitions[definition.id] = definition
  return definition
}

export function isFigureDefinition(value: Definition | undefined): boolean {
  const impl = value?.implementation
  return value?.schemaVersion === 1 && impl?.type === 'plugin' && impl.plugin === 'presmium.figure' && impl.name === 'PmFigure'
}

// Enforce the built-in contract even if a hand-written document supplies a looser public schema.
const validator = new Validator(schema as Schema, '2020-12', true)
export function readDocumentFigure(parameters: unknown): FigureParameters | undefined {
  if (!validator.validate(parameters).valid) return
  const { name, title, nodes = {}, edges = {} } = parameters as FigureParameters
  for (const { x, y, width, height } of Object.values(nodes)) {
    if (x < width / 2 || y < height / 2 || x + width / 2 > FIGURE_SIZE.width || y + height / 2 > FIGURE_SIZE.height) return
  }
  for (const { from, to } of Object.values(edges)) {
    if (from === to || !Object.hasOwn(nodes, from) || !Object.hasOwn(nodes, to)) return
  }
  return { name, title, nodes, edges }
}
