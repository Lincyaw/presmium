import { randomUUID } from 'node:crypto'
import { EDITOR_DOCUMENT_QUERY, isRecord, PAGE_BATCH_LIMIT, PAPER_PREFIX, PAPER_TEMPLATES } from '@lincyaw/kernel'
import { describeObjects, resolveCatalogCall, validateArguments } from '@lincyaw/mcp/client'
import type { ListedTool } from '@lincyaw/mcp/client'
import type { DocumentBinding } from './bindings.ts'

const id = { type: 'string', minLength: 1, maxLength: 200 }
const index = { type: 'integer', minimum: 0 }
const skill = {
  ref: { type: 'object', additionalProperties: false, properties: { type: { const: 'skill' }, id }, required: ['type', 'id'] },
  input: { type: 'object', description: 'Only for a skill reference: path, offset or details.' },
}
const documentCatalog: ListedTool[] = [
  {
    name: 'find', kind: 'read',
    description: 'Component catalog. {} lists paper templates. {variant:"sensitivity"} gives one example and state names. Use the operation name as variant for its fields, e.g. "figure" or "step".',
    inputSchema: { type: 'object', additionalProperties: false, properties: { variant: id, schema: { type: 'boolean' }, ...skill } },
  },
  {
    name: 'read', kind: 'read',
    description: 'Read this editor including unsaved changes. {} gives page IDs and current position. {section:3} gives page 3, or use one of sectionId, stepId, blockId. For more entries repeat with offset:nextOffset and revision. Use ref and input only for bundled skill references.',
    inputSchema: { type: 'object', additionalProperties: false, properties: {
      ...EDITOR_DOCUMENT_QUERY, revision: index, ...skill,
    } },
  },
  {
    name: 'run', kind: 'operate',
    description: 'Immediately edit the open document. Send {operations:[...],done:boolean}. One page per call. Use done:false only when another batch follows, done:true on the last batch. All edits in a batch are atomic. No empty calls.',
    inputSchema: { type: 'object', additionalProperties: false, properties: {
      operations: { type: 'array', minItems: 1, maxItems: PAGE_BATCH_LIMIT, items: { type: 'object' } }, done: { type: 'boolean' },
    }, required: ['operations', 'done'] },
  },
]

export function documentTools(tools: readonly ListedTool[]): ListedTool[] {
  return documentCatalog.filter(tool => tool.name !== 'run' || tools.some(t => t.name === 'stream_pages'))
}

export function documentDescription(tools: readonly ListedTool[], args: Record<string, unknown>) {
  const result = describeObjects(tools, args)
  if (result.example) return { example: result.example, states: result.states, parameterSchema: result.parameterSchema }
  if (result.templates && !args.schema) return { templates: result.templates, next: 'Use {variant:"name"} for a template example and its states.' }
  const fields = isRecord(result.inputSchema) ? result.inputSchema.properties : result.input
  const operations = isRecord(fields) ? fields.operations : undefined
  return { operation: args.variant, fields: isRecord(operations) ? operations.items : operations }
}

/** The model owns the edit, never the editor address, stream cursor, or choice of host operation. */
export async function documentCall(binding: DocumentBinding, name: string, args: unknown) {
  const editor = binding.editor
  if (!editor?.clientId || editor.document !== binding.document.dir) throw new Error('editor-context-unavailable')
  const tools = binding.registeredTools ?? binding.tools
  const tool = documentTools(tools).find(t => t.name === name)
  if (!tool) throw new Error('operation-unavailable')
  const fields = await validateArguments(tool.inputSchema, args)
  if (fields.ref) {
    if (!isRecord(fields.ref) || fields.ref.type !== 'skill') throw new Error('operation-unavailable')
    return resolveCatalogCall(tools, name, { ref: fields.ref, input: fields.input ?? {} })
  }
  if (fields.input) throw new Error('object-reference-required')
  const ref = { type: 'document' }
  if (name === 'find') {
    const variant = String(fields.variant ?? 'component')
    return resolveCatalogCall(tools, name, { describe: true, ref, verb: 'run', action: 'stream',
      variant: Object.hasOwn(PAPER_TEMPLATES, variant) ? PAPER_PREFIX + variant : variant, schema: fields.schema === true })
  }
  if (name === 'read') {
    return resolveCatalogCall(tools, name, { ref, action: 'live', input: { ...fields, document: editor.document, clientId: editor.clientId } })
  }
  const stream = editor.stream ??= { streamId: randomUUID(), nextOffset: 0, targets: [] }
  return resolveCatalogCall(tools, name, { ref, action: 'stream', input: { ...fields, streamId: stream.streamId, offset: stream.nextOffset } })
}
