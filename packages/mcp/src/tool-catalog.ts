import { PAPER_PREFIX, PAPER_TEMPLATES, paperName, AUTHORING_WINDOW_ACTIONS, DOCUMENT_PAGE_DUPLICATION_SCHEMA, DOCUMENT_PART_QUERY_SCHEMA, isRecord } from '@lincyaw/kernel'
import { fromJsonSchema } from '@modelcontextprotocol/server'
import type { JsonSchemaType } from '@modelcontextprotocol/server'
import type { ListedTool } from './client.ts'
import { collections, objectRoutes } from './object-routes.ts'
import type { Route, Verb } from './object-routes.ts'
import { compactSchema, schemaArguments, selectSchemaVariant } from './schemas.ts'

type Args = Record<string, unknown>
const failure = (message: string, status = 400) => Object.assign(new Error(message), { status })
const string = { type: 'string', minLength: 1, maxLength: 200 }
const reference = { type: 'object', required: ['type'], additionalProperties: false, properties: {
  type: string, document: { type: 'string', maxLength: 200 }, id: { oneOf: [{ type: 'string', minLength: 1, maxLength: 2048 }, { type: 'integer' }] },
  scope: { const: 'workspace' }, revision: string, source: { type: 'object' }, plan: { type: 'object' }, request: { type: 'object' },
} }
const input = { type: 'object', description: 'Fields for this action. Use find with describe:true to inspect them.' }
const properties = { ref: reference, action: string, input }
const schema = (fields: Args) => ({ type: 'object', additionalProperties: false, properties: fields })
const descriptions: Record<Verb, string> = {
  find: 'Find documents by default, or list objects of ref.type. Use query to search documents. describe:true lists object types or the actions on one type; add verb and action for its input. For document/change and document/stream use variant for one operation or schema:true for full JSON Schema. For document/stream, variant "component" lists paper templates. Use the returned presmium.paper.* ID as variant for an example and states. Reuse returned refs.',
  read: 'Read one object by ref. For a document use {type:"document",document:"folder"}. With no arguments, read the current editor page and step. For a task, pass the ref returned by run. Discover supported views with find.',
  edit: 'Save a change to ref. Example: {ref:{type:"page",id:1},action:"title",input:{title:"Introduction"}}. Batch content edits with document/change. Use the source in returned refs to pin intent.',
  run: 'Use document/stream to write directly into the open document. Begin with page at offset 0. Add component blocks by definitionId, animate with step, correct with component.update. Keep streamId, use nextOffset, set done:true on the last batch. The last batch automatically saves the turn. Continue using nextOffset to revise. Use build/start for builds. Read the returned job ref for progress; pass the same ref with action cancel to request cancellation. Each action enforces its own approval.',
}
const verbs: Verb[] = ['find', 'read', 'edit', 'run']
const schemas = { find: schema({ ...properties, query: string, describe: { type: 'boolean' }, verb: { enum: verbs }, variant: string, schema: { type: 'boolean' } }),
  read: schema(properties), edit: schema(properties), run: schema(properties) }
export const INVENTORY_URI = 'presmium://host/operations'

export function objectTools(tools: readonly ListedTool[]): ListedTool[] {
  const routes = objectRoutes(tools)
  return verbs.filter(verb => verb === 'find' || routes.some(route => route.verb === verb)).map(verb => ({
    name: verb, description: descriptions[verb], inputSchema: schemas[verb], kind: verb === 'read' || verb === 'find' ? 'read' : 'operate',
  }))
}
export async function validateArguments(schema: Args, args: unknown): Promise<Args> {
  const result = await fromJsonSchema<Args>(compactSchema(schema) as JsonSchemaType)['~standard'].validate(args)
  if (result.issues) throw Object.assign(failure('operation-arguments-invalid'), { detail: { issues: result.issues.slice(0, 3).map(issue => issue.message.slice(0, 200)) } })
  return result.value
}
function bind(route: Route, ref: Args, input: Args): Args {
  const args = { ...input }
  if (route.operation === 'build' && args.wait === undefined) args.wait = false
  const set = (field: string, value: unknown) => {
    if (Object.hasOwn(args, field)) throw failure('object-reference-conflict')
    args[field] = value
  }
  if ((ref.plan || ref.request) && (ref.id !== undefined || ref.source || ref.revision || ref.plan && ref.request)) throw failure('object-reference-conflict')
  if (ref.scope !== undefined) {
    if (route.type !== 'window') throw failure('object-reference-conflict')
    if (route.operation === 'get_authoring_clients') set('scope', ref.scope)
    else if (route.operation !== 'editor_action' || !isRecord(args.action) || !(AUTHORING_WINDOW_ACTIONS as readonly unknown[]).includes(args.action.type)) throw failure('object-action-unavailable', 404)
  }
  if (ref.document !== undefined) set('document', ref.document)
  if (ref.plan !== undefined) {
    const allowed = route.operation === 'apply_transcription_adoption' ? ['planId','source','candidate','draftRevision']
      : route.operation === 'apply_project_change' ? ['planId','digest'] : route.operation === 'apply_document_change' ? ['planId'] : ['planId','digest','source']
    if (!isRecord(ref.plan) || Object.keys(ref.plan).some(key => !allowed.includes(key))) throw failure('object-reference-conflict')
    if (!['apply_page_change','apply_page_duplication','apply_authoring_action','apply_project_change','apply_transcription_adoption','apply_document_change'].includes(route.operation)) throw failure('object-reference-conflict')
    const confirmation = args.confirmDeletion
    if (confirmation !== undefined) delete args.confirmDeletion
    const plan = { ...ref.plan, ...confirmation !== undefined ? { confirmDeletion: confirmation } : {} }
    if (route.operation === 'apply_project_change' || route.operation === 'apply_document_change') {
      for (const [key, value] of Object.entries(plan)) set(key, value)
    } else set('request', plan)
  }
  if (ref.request !== undefined) {
    if (route.type !== 'windowRequest' || !isRecord(ref.request) || Object.keys(ref.request).some(key => !['document','handle','clientId','epoch','requestId','scope'].includes(key))) throw failure('object-reference-conflict')
    for (const [key, value] of Object.entries(ref.request)) set(key, value)
  }
  if (route.operation === 'plan_transcription_adoption' && ref.id !== undefined) {
    if (!isRecord(args.draft) || args.draft.candidate !== undefined || !ref.revision || ref.source !== undefined) throw failure('object-reference-conflict')
    return { ...args, draft: { ...args.draft, candidate: { id: ref.id, revision: ref.revision } } }
  }
  if (ref.source !== undefined) {
    if (['plan_page_change','plan_page_duplication'].includes(route.operation)) {
      if (!isRecord(args.request) || args.request.source !== undefined) throw failure('object-reference-conflict')
      args.request = { ...args.request, source: ref.source }
    } else set('source', ref.source)
  }
  if (ref.id !== undefined && route.operation === 'plan_page_duplication') {
    if (!isRecord(args.request) || args.request.sectionId !== undefined) throw failure('object-reference-conflict')
    return { ...args, request: { ...args.request, sectionId: ref.id } }
  }
  if (ref.id !== undefined && route.operation === 'plan_page_change') {
    if (!isRecord(args.request) || !isRecord(args.request.action) || args.request.action.sectionId !== undefined || args.request.action.type === 'create') throw failure('object-reference-conflict')
    return { ...args, request: { ...args.request, action: { ...args.request.action, sectionId: ref.id } } }
  }
  if (ref.revision !== undefined) set(route.type === 'file' ? 'version' : 'revision', ref.revision)
  const collection = Object.hasOwn(collections, route.type) && collections[route.type]
  if (route.action === 'title' && route.operation === 'edit_document') {
    if (typeof args.title !== 'string' || route.type === 'step' && typeof ref.id !== 'string' || route.type === 'document' && ref.id !== undefined) throw failure('object-title-target-invalid')
    const { title, ...rest } = args
    if (Object.hasOwn(rest, 'operations')) throw failure('object-reference-conflict')
    return { ...rest, operations: [{ type: 'setTitle', target: { kind: route.type, ...ref.id !== undefined ? { id: ref.id } : {} }, title }] }
  }
  if (collection && route.operation === 'get_document_outline') set('collection', collection)
  if (collection && route.operation === 'read_document_part') {
    if (typeof ref.id !== 'string') throw failure('object-id-required')
    const { path, ...rest } = args
    if (Object.hasOwn(rest, 'target')) throw failure('object-reference-conflict')
    return { ...rest, target: { collection, id: ref.id, ...path !== undefined ? { path } : {} } }
  }
  if (ref.id !== undefined) {
    if (!route.identity) throw failure('object-id-unexpected')
    set(route.identity, route.identity === 'query' ? { id: ref.id } : ref.id)
  }
  return args
}

function defaultAction(verb: Verb, ref: Args, query: unknown): string {
  switch (verb) {
    case 'find': return query ? 'search' : 'list'
    case 'edit': return 'change'
    case 'run': return 'start'
    case 'read':
      if (ref.id !== undefined && ref.type === 'tree') return 'preview'
      if (ref.id !== undefined && ref.type === 'presentation') return 'page'
      return 'get'
  }
}

export interface CatalogCall { tool: ListedTool, arguments: Args, discovery?: true }
export async function resolveCatalogCall(tools: readonly ListedTool[], name: string, args: unknown): Promise<CatalogCall> {
  if (!verbs.includes(name as Verb)) throw failure('operation-unavailable', 404)
  const verb = name as Verb
  const wrapper = await validateArguments(schemas[verb], args ?? {})
  if (verb === 'find' && wrapper.describe === true) {
    return { tool: objectTools(tools)[0]!, arguments: wrapper, discovery: true }
  }
  if (wrapper.verb || wrapper.variant || wrapper.schema) throw failure('object-description-required')
  const current = verb === 'read' && tools.some(tool => tool.name === 'get_context')
  const ref = isRecord(wrapper.ref) ? wrapper.ref : { type: current ? 'current' : verb === 'read' ? 'presentation' : 'document' }
  const action = wrapper.action ?? defaultAction(verb, ref, wrapper.query)
  const matches = objectRoutes(tools).filter(item => item.type === ref.type && item.verb === verb && item.action === action)
  const route = matches[0]
  if (matches.length !== 1 || !route) throw failure('object-action-unavailable', 404)
  const tool = tools.find(tool => tool.name === route.operation)!
  const input = isRecord(wrapper.input) ? wrapper.input : {}
  if (wrapper.query !== undefined && 'query' in input) throw failure('object-reference-conflict')
  const native = bind(route, ref, { ...input, ...wrapper.query !== undefined ? { query: wrapper.query } : {} })
  return { tool, arguments: await validateArguments(tool.inputSchema, native) }
}

/** Translate a trusted host call to its public object address. The server still resolves and validates it. */
export function operationCall(tool: ListedTool, args: Args): { name: string, args: Args } {
  const route = objectRoutes([tool]).find(item => item.operation === tool.name)!
  return { name: route.verb, args: { ref: { type: route.type }, action: route.action, input: args } }
}

/** Remove fields supplied by a ref, including fields in individual union branches. */
function withoutFields(schema: Args, names: string[]): Args {
  if (!names.length) return schema
  const fields = isRecord(schema.properties) ? Object.fromEntries(Object.entries(schema.properties).filter(([key]) => !names.includes(key))) : undefined
  return { ...schema, ...fields ? { properties: fields } : {},
    ...Array.isArray(schema.required) ? { required: schema.required.filter(key => !names.includes(String(key))) } : {},
    ...Array.isArray(schema.oneOf) ? { oneOf: schema.oneOf.map(branch => isRecord(branch) ? withoutFields(branch, names) : branch) } : {} }
}

export function describeObjects(tools: readonly ListedTool[], args: Args): Args {
  const ref = isRecord(args.ref) ? args.ref : undefined
  const routes = objectRoutes(tools)
  const query = String(args.query ?? '').toLowerCase()
  const matching = routes.filter(route => [route.type, route.action].some(name => name.toLowerCase().includes(query)) && (!args.verb || route.verb === args.verb))
  if (!ref) return { types: [...new Set(matching.map(route => route.type))].sort(), next: 'Pass ref:{type} and describe:true for its supported actions.' }
  const matches = matching.filter(route => route.type === ref.type && (!args.action || route.action === args.action))
  if (!matches.length) throw failure('object-action-unavailable', 404)
  if (matches.length !== 1 || !args.action) return { ref, actions: matches.map(({ verb, action }) => ({ verb, action })) }
  const route = matches[0]!, tool = tools.find(item => item.name === route.operation)!
  let fields = compactSchema(tool.inputSchema)
  const batch = route.operation === 'edit_document' && route.action === 'change'
  const stream = route.operation === 'stream_pages'
  const paper = stream && typeof args.variant === 'string' && paperName(args.variant)
  if (paper) {
    const { parameterSchema: { examples, ...parameters }, states } = PAPER_TEMPLATES[paper]!
    return { ref, verb: route.verb, action: route.action, permission: tool.kind,
      example: { op: 'component', id: 'visual', definitionId: args.variant, parameters: examples[0] },
      states: states.map(state => state.id), ...args.schema ? { parameterSchema: parameters } : {},
    }
  }
  const operations = isRecord(fields.properties) ? fields.properties.operations : undefined
  const definition = batch && isRecord(fields.$defs) ? fields.$defs.DocumentOperation : stream && isRecord(operations) ? operations.items : undefined
  if (args.variant && isRecord(definition)) {
    if (isRecord(fields.properties) && isRecord(operations)) {
      const selected = selectSchemaVariant({ ...definition, ...fields.$defs ? { $defs: fields.$defs } : {} }, String(args.variant))
      const { $defs: _definitions, ...items } = selected
      fields = compactSchema({ ...fields, properties: { ...fields.properties, operations: { ...operations, items } } })
    }
  } else if (args.variant) fields = selectSchemaVariant(fields, String(args.variant))
  const native = isRecord(fields.properties) ? fields.properties : {}
  if (route.action === 'title' && route.operation === 'edit_document') fields = { ...schema({ title: DOCUMENT_PAGE_DUPLICATION_SCHEMA.properties.title, source: native.source, requestId: native.requestId, details: native.details }), required: ['title'] }
  else if (ref.plan) fields = route.type === 'document' ? { ...fields, properties: { change: native.change }, required: ['change'] }
    : schema(['page','authoring','project'].includes(route.type) ? { confirmDeletion: { const: true } } : {})
  else if (ref.request && route.type === 'windowRequest') fields = schema({})
  else if (route.operation === 'read_document_part' && route.type !== 'document') {
    fields = schema({ path: DOCUMENT_PART_QUERY_SCHEMA.properties.target.oneOf[0].properties.path, offset: native.offset, source: native.source })
  } else if (['plan_page_change', 'plan_page_duplication'].includes(route.operation) && isRecord(native.request)) {
    const bound = ref.source ? ['source'] : []
    if (ref.id !== undefined && route.operation === 'plan_page_duplication') bound.push('sectionId')
    let request = withoutFields(native.request, bound)
    if (ref.id !== undefined && isRecord(request.properties) && isRecord(request.properties.action)) {
      request = { ...request, properties: { ...request.properties, action: withoutFields(request.properties.action, ['sectionId']) } }
    }
    fields = { ...fields, properties: { ...native, request } }
  } else if (route.operation === 'plan_transcription_adoption' && ref.id !== undefined && isRecord(native.draft)) {
    fields = { ...fields, properties: { ...native, draft: withoutFields(native.draft, ['candidate']) } }
  }
  const bound: string[] = []
  if (ref.document !== undefined) bound.push('document')
  if (ref.source !== undefined) bound.push('source')
  if (ref.revision !== undefined) bound.push(route.type === 'file' ? 'version' : 'revision')
  if (ref.id !== undefined && route.identity) bound.push(route.identity)
  if (route.type !== 'document' && route.operation === 'get_document_outline') bound.push('collection')
  fields = withoutFields(fields, bound)
  const needsId = route.type !== 'document' && route.operation === 'read_document_part' || route.type === 'step' && route.action === 'title'
  const summary = schemaArguments(fields)
  if ((batch || stream) && summary.operations && isRecord(fields.properties) && isRecord(fields.properties.operations)) {
    const items = fields.properties.operations.items
    const operation = args.variant ? items : definition
    if (isRecord(operation)) summary.operations.items = schemaArguments(operation)
    if (stream && (!args.variant || args.variant === 'page')) summary.operations.example = [{ op: 'page', id: 'opening-1', title: 'Introduction' }]
    if (stream && args.variant === 'component') summary.operations.example = [{ op: 'component', id: 'diagram', definitionId: 'presmium.figure', parameters: { name: 'diagram', title: 'Start', nodes: { ball: { type: 'ellipse', x: 240, y: 216, width: 80, height: 80, label: '' } } } }]
    if (stream && args.variant === 'component.update') summary.operations.example = [{ op: 'component.update', blockId: 'diagram', changes: [{ op: 'set', path: ['nodes', 'ball', 'color'], value: 'accent' }] }]
    if (batch && (!args.variant || args.variant === 'setTitle')) summary.operations.example = [{ type: 'setTitle', target: { kind: 'document' }, title: 'Introduction' }]
  }
  const paperComponents = stream && args.variant === 'component'
    ? { templates: Object.keys(PAPER_TEMPLATES).map(name => PAPER_PREFIX + name),
      next: 'Use a template ID as variant for its parameters, example and states. Omit state to save the full picture. Manual slides reveal one animation state per click. Use an initial state and step.states for explicit timing or narration.' }
    : {}
  const full = args.schema || !Object.keys(summary).length && Array.isArray(fields.oneOf)
  return { ref, verb: route.verb, action: route.action, permission: tool.kind, ...paperComponents,
    ...needsId ? { requiredRef: ['id'] } : {}, ...full ? { inputSchema: fields } : { input: summary } }

}
