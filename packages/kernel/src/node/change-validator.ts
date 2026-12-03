import { types } from 'node:util'
import { Validator } from '@cfworker/json-schema'
import type { Schema } from '@cfworker/json-schema'
import { documentChangeSchemaSource, validateDocumentChange as interpreted } from '../authoring.ts'
import validDocumentStructure, { schema as compiledDocumentSchema } from '../document-validator.ts'
import { isRecord } from '../errors.ts'
import type { DocumentChange } from '../contracts/workspace.ts'
import type { DocumentIssue } from '../contracts/document.ts'

const envelopeSchema = JSON.parse(documentChangeSchemaSource) as Exclude<Schema, boolean>
const change = envelopeSchema.$defs!.DocumentChange as Exclude<Schema, boolean>
const { $schema: _schema, $id: _id, $defs, ...document } = JSON.parse(compiledDocumentSchema) as Exclude<Schema, boolean>
// A changed replacement constraint or stale compiled schema always retains the original interpreter.
const matches = JSON.stringify(change.properties!.replacement) === JSON.stringify({ $ref: '#/$defs/PresmiumDocument' })
  && JSON.stringify(envelopeSchema.$defs!.PresmiumDocument) === JSON.stringify(document)
  && Object.entries($defs ?? {}).every(([name, definition]) => JSON.stringify(envelopeSchema.$defs![name]) === JSON.stringify(definition))
change.properties!.replacement = {}
const envelope = matches ? new Validator(envelopeSchema, '2020-12', false) : undefined
const objectKeys = new Set(['constructor', '__defineGetter__', '__defineSetter__', 'hasOwnProperty', '__lookupGetter__', '__lookupSetter__', 'isPrototypeOf', 'propertyIsEnumerable', 'toString', 'valueOf', '__proto__', 'toLocaleString'])

/** Eligibility checks never read getters or proxy traps; unfamiliar values use the original validator. */
function plainJsonData(value: unknown): boolean {
  const prototypeKeys = Reflect.ownKeys(Object.prototype)
  if (prototypeKeys.length !== objectKeys.size || prototypeKeys.some(key => typeof key !== 'string' || !objectKeys.has(key))) return false
  if (prototypeKeys.some(key => key !== '__proto__' && !('value' in Object.getOwnPropertyDescriptor(Object.prototype, key)!))) return false
  const seen = new WeakSet<object>()
  let nodes = 0
  const inspect = (item: unknown, depth: number): boolean => {
    if (++nodes > 1_000_000 || depth > 128) return false
    if (item === null || typeof item === 'string' || typeof item === 'boolean') return true
    if (typeof item === 'number') return Number.isFinite(item)
    if (typeof item !== 'object' || types.isProxy(item) || seen.has(item)) return false
    const array = Array.isArray(item), prototype = Object.getPrototypeOf(item)
    if (array ? prototype !== Array.prototype : prototype !== Object.prototype && prototype !== null) return false
    seen.add(item)
    const keys = Reflect.ownKeys(item), length = array ? Object.getOwnPropertyDescriptor(item, 'length')!.value as number : 0
    if (array && (length > 1_000_000 || keys.length !== length + 1)) return false
    for (const key of keys) {
      if (typeof key !== 'string') return false
      if (array && key !== 'length' && (!Number.isInteger(Number(key)) || Number(key) < 0 || String(Number(key)) !== key || Number(key) >= length)) return false
      const descriptor = Object.getOwnPropertyDescriptor(item, key)
      if (!descriptor || !('value' in descriptor) || !inspect(descriptor.value, depth + 1)) return false
    }
    return true
  }
  return inspect(value, 0)
}

export function validateDocumentChange(value: unknown): { change?: DocumentChange, issues: DocumentIssue[] } {
  try {
    if (envelope && !types.isProxy(value) && isRecord(value) && Object.hasOwn(value, 'replacement') && plainJsonData(value)
      && envelope.validate(value).valid && validDocumentStructure(value.replacement)) return { change: value as unknown as DocumentChange, issues: [] }
  } catch { /* Unusual JavaScript values and failed fast checks retain the original diagnostic path. */ }
  return interpreted(value)
}
