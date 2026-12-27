import type { JsonObject } from './contracts/document.ts'

export const text = (maxLength: number) => ({ type: 'string', minLength: 1, maxLength })
export const list = (items: JsonObject, minItems: number, maxItems: number) => ({ type: 'array', items, minItems, maxItems })
export const record = (properties: JsonObject, required = Object.keys(properties)) => ({
  type: 'object', properties, required, additionalProperties: false,
})
