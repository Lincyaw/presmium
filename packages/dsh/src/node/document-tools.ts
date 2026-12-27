import { randomUUID } from 'node:crypto'
import { EDITOR_DOCUMENT_READ, isRecord, PAGE_BATCH_LIMIT, PAGE_OPERATIONS, PAPER_PREFIX, PAPER_TEMPLATES, paperName } from '@lincyaw/kernel'
import { describeObjects, resolveCatalogCall, validateArguments } from '@lincyaw/mcp/client'
import type { ListedTool } from '@lincyaw/mcp/client'
import type { DocumentBinding } from './bindings.ts'

const id = { type: 'string', minLength: 1, maxLength: 200 }
const skill = {
  ref: { type: 'object', additionalProperties: false, properties: { type: { const: 'skill' }, id }, required: ['type', 'id'] },
  input: { type: 'object', description: 'Skill only. Default: short Studio guide where available. For a specific file pass path (e.g. SKILL.md) and optional offset. Use details:true with find to list files.' },
}
const studioGuides = new Set(['presmium-author', 'presmium-animate', 'presmium-figure'])
const documentCatalog: ListedTool[] = [
  {
    name: 'find', kind: 'read',
    description: 'Look up an unfamiliar operation or template. {} lists names. "figure" means editable nodes and edges, "presmium.paper.figure" means a paper illustration. Add schema:true for exact fields.',
    inputSchema: { type: 'object', additionalProperties: false, properties: { variant: id, schema: { type: 'boolean' }, ...skill } },
  },
  {
    name: 'read', kind: 'read',
    description: 'Read unsaved or saved content. {} gives page IDs and current position. {section:3} gives page 3, or use sectionId, stepId or blockId. For more entries pass the returned next object unchanged as the complete arguments. Use ref and input only for bundled skill references.',
    inputSchema: { type: 'object', additionalProperties: false, properties: {
      ...EDITOR_DOCUMENT_READ, ...skill,
    } },
  },
  {
    name: 'run', kind: 'operate',
    description: 'Draw immediately in the open document. For animation, send page + figure with the first picture alone and done:false, then append step batches to that page. Each call renders in place. Send done:true on the last nonempty batch. Stop after saved:true.',
    inputSchema: { type: 'object', additionalProperties: false, properties: {
      operations: { type: 'array', minItems: 1, maxItems: PAGE_BATCH_LIMIT, items: { type: 'object' } }, done: { type: 'boolean' },
    }, required: ['operations', 'done'] },
  },
]

export function documentTools(tools: readonly ListedTool[]): ListedTool[] {
  return documentCatalog.filter(tool => tool.name !== 'run' || tools.some(t => t.name === 'stream_pages'))
}

export function documentDescription(tools: readonly ListedTool[], args: Record<string, unknown>) {
  const variant = String(args.variant)
  if (!PAGE_OPERATIONS.includes(variant) && !paperName(variant)) {
    return { unavailable: variant, operations: PAGE_OPERATIONS, next: 'Use node.update to revise a figure, step to animate, or page.select to append. Use {} to list paper templates.' }
  }
  const result = describeObjects(tools, args)
  if (result.example) return { example: result.example, states: result.states, parameterSchema: result.parameterSchema }
  if (result.templates && !args.schema) return { operations: PAGE_OPERATIONS, templates: result.templates, next: 'Use an operation name or a full template ID as variant.' }
  const fields = isRecord(result.inputSchema) ? result.inputSchema.properties : result.input
  const operations = isRecord(fields) ? fields.operations : undefined
  return { operation: variant, fields: isRecord(operations) ? operations.items : operations }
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
    const input = name === 'read' && studioGuides.has(String(fields.ref.id))
      ? { path: 'references/studio.md', ...isRecord(fields.input) ? fields.input : {} }
      : fields.input ?? {}
    return resolveCatalogCall(tools, name, { ref: fields.ref, input })
  }
  if (fields.input) throw new Error('object-reference-required')
  const ref = { type: 'document' }
  if (name === 'find') {
    const variant = fields.variant === 'presmium.figure' ? 'figure' : String(fields.variant ?? 'component')
    return resolveCatalogCall(tools, name, { describe: true, ref, verb: 'run', action: 'stream',
      variant: !PAGE_OPERATIONS.includes(variant) && Object.hasOwn(PAPER_TEMPLATES, variant) ? PAPER_PREFIX + variant : variant, schema: fields.schema === true })
  }
  if (name === 'read') {
    return resolveCatalogCall(tools, name, { ref, action: 'live', input: { ...fields, document: editor.document, clientId: editor.clientId } })
  }
  const stream = editor.stream ??= { streamId: randomUUID(), nextOffset: 0, targets: [] }
  return resolveCatalogCall(tools, name, { ref, action: 'stream', input: { ...fields, streamId: stream.streamId, offset: stream.nextOffset } })
}
