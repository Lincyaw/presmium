import type { Definition, JsonObject, StateDescriptor } from './contracts/document.ts'
import { PAGE_TRANSITION_MS } from './contracts/page-stream.ts'
import { validateDocumentParameters } from './parameters.ts'
import { paperFieldsValid, PAPER_MATERIALS } from './paper-materials.ts'
import { TALK_TEMPLATES } from './paper-talk.ts'

export const PAPER_PREFIX = 'presmium.paper.'
export const MOTION_PACKAGE = '@lincyaw/addon-motion'

interface PaperTemplate {
  parameterSchema: JsonObject & { examples: JsonObject[] }
  states: StateDescriptor[]
}

export const PAPER_TEMPLATES: Readonly<Record<string, PaperTemplate>> = { ...TALK_TEMPLATES, ...PAPER_MATERIALS }

/** Only catalogue IDs select a bundled scene. A document cannot supply an import path. */
export function paperName(id: string): string | undefined {
  if (typeof id !== 'string' || !id.startsWith(PAPER_PREFIX)) return
  const name = id.slice(PAPER_PREFIX.length)
  return Object.hasOwn(PAPER_TEMPLATES, name) ? name : undefined
}

/** Enforce the published schema even for a hand-written component with a looser local schema. */
export function validPaperParameters(name: string, parameters: JsonObject): boolean {
  return validateDocumentParameters(PAPER_TEMPLATES[name]!.parameterSchema, parameters).valid && paperFieldsValid(name, parameters)
}

/** Keep the examples in discovery. Each document stores only the contracts it uses. */
export function paperDefinition(name: string): Definition {
  if (!Object.hasOwn(PAPER_TEMPLATES, name)) throw new Error('stream-definition-missing')
  const { parameterSchema: { examples, ...parameterSchema }, states } = PAPER_TEMPLATES[name]!
  const id = PAPER_PREFIX + name
  return {
    id, kind: 'scene', schemaVersion: 1, implementation: { type: 'plugin', plugin: 'presmium.motion', name: 'PmScene' },
    parameterSchema: structuredClone(parameterSchema), states: structuredClone(states),
    data: { template: id, durations: states.map(() => PAGE_TRANSITION_MS) },
  }
}

export function paperScene(definition: Definition): string | undefined {
  const { implementation, data } = definition
  if (definition.kind === 'scene' && implementation.type === 'plugin' && implementation.plugin === 'presmium.motion'
    && implementation.name === 'PmScene' && typeof data?.template === 'string' && paperName(data.template)) return data.template
}
