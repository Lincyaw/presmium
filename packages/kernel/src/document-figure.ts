import { Validator } from '@cfworker/json-schema'
import type { Schema } from '@cfworker/json-schema'
import { DOCUMENT_COLOR_NAMES } from './document-colors.ts'
import type { DocumentColorName } from './document-colors.ts'
import type { Definition, JsonObject } from './contracts/document.ts'

/** SVG user units, with (x, y) at the centre of the object. */
export const FIGURE_SIZE = { width: 960, height: 432 } as const
export const FIGURE_SHAPES = ['rect', 'ellipse', 'diamond', 'trapezoid', 'text'] as const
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

const id = { type: 'string', pattern: '^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,127}$', not: { enum: ['constructor', 'prototype'] } }
const color = { enum: [...DOCUMENT_COLOR_NAMES] }
const range = (minimum: number, maximum: number) => ({ type: 'number', minimum, maximum })
const objects = (required: string[], properties: JsonObject) => ({
  type: 'object', propertyNames: id, additionalProperties: { type: 'object', required, properties, additionalProperties: false },
})
const schema: JsonObject = {
  type: 'object', required: ['name', 'title'],
  properties: {
    name: { type: 'string', minLength: 1 }, title: { type: 'string' },
    nodes: objects(['type', 'x', 'y', 'width', 'height', 'label'], {
      type: { enum: [...FIGURE_SHAPES] }, x: range(0, FIGURE_SIZE.width), y: range(0, FIGURE_SIZE.height),
      width: range(FIGURE_MIN_SIZE, FIGURE_SIZE.width), height: range(FIGURE_MIN_SIZE, FIGURE_SIZE.height),
      label: { type: 'string' }, fontSize: range(FIGURE_FONT.min, FIGURE_FONT.max), color, border: { enum: [...FIGURE_BORDERS] },
    }),
    edges: objects(['from', 'to'], { from: id, to: id, color, dashed: { type: 'boolean' }, arrow: { type: 'boolean' } }),
  },
}

export function figureDefinition(id: string): Definition {
  return { id, kind: 'figure', schemaVersion: 1, implementation: { type: 'plugin', plugin: 'presmium.figure', name: 'PmFigure' }, parameterSchema: structuredClone(schema), states: [] }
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
