import { Validator } from '@cfworker/json-schema'
import type { Schema } from '@cfworker/json-schema'
import jsonPatch from 'fast-json-patch'
import { DOCUMENT_COLOR_NAMES } from './document-colors.ts'
import type { DocumentColorName } from './document-colors.ts'
import { randomUUID } from './random-uuid.ts'
import type { Definition, JsonObject, PresmiumDocument } from './contracts/document.ts'

/** SVG user units, with (x, y) at the centre of the object. */
export const FIGURE_SIZE = { width: 960, height: 432 } as const
const primitives = ['rect', 'ellipse', 'diamond', 'trapezoid', 'text'] as const
export const FIGURE_SYMBOLS = ['person', 'seat', 'ticket', 'database', 'actor'] as const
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

const basic = structuredClone(builtin)
basic.parameterSchema.properties.nodes.additionalProperties.properties.type.enum = [...primitives, 'actor']

/** Only the exact built-in definition can gain symbols on edit. Custom palettes and annotations stay authoritative. */
export function editableFigureDefinition(value: Definition): Definition {
  if (!isFigureDefinition(value) || jsonPatch.compare({ ...basic, id: value.id }, value).length) return value
  return figureDefinition(value.id)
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
