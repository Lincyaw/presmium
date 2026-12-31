import { isDeepStrictEqual } from 'node:util'
import { PAPER_PREFIX, PAPER_TEMPLATES, paperName, AUTHORING_WINDOW_ACTIONS, DOCUMENT_PAGE_DUPLICATION_SCHEMA, DOCUMENT_PART_QUERY_SCHEMA, isRecord, pageStreamFile, SOURCE_MAX_FILES } from '@lincyaw/kernel'
import type { ApprovalKind, PageInstruction, SourceTransactionChange } from '@lincyaw/kernel'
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
  find: 'Use query to search document titles, folders and indexed content. Add input:{titleOnly:true} for document titles alone. Omit query to list documents, or pass ref.type to find other objects. describe:true lists object types or the actions on one type. Add verb and action for its input. For document/change and document/stream use variant for one operation or schema:true for full JSON Schema. For document/stream, variant "component" lists paper templates. Use the returned presmium.paper.* ID as variant for an example and states. Reuse returned refs.',
  read: 'Read one object by ref. Use the directory from find in ref.document. A unique full title or folder name also works for unbound document and page reads. With no arguments, read the current editor page and step. For a task, pass the ref returned by run. For a long block or field, call read with the returned next object to keep the same source.',
  edit: 'Save a change to ref. Batch upsertDefinition, addAsset, insertBlock and optional fileChanges with document/change. For page/apply use next.ref and empty input unless deletion requires confirmDeletion. Check find with describe:true for approval status.',
  run: 'Use document/stream in the open document. Begin with page at offset 0. Add component blocks by definitionId, animate with step, correct with component.update. Keep streamId and use nextOffset. The last batch (done:true) saves the turn and can create SVG (figure.svg) or React (component.tsx) files. Check withFiles for approval. Continue using nextOffset to revise. Use build/start for builds. Read the returned job ref for progress or use action cancel.',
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
    } else {
      // Some clients echo the plan in input.request. Never let it override the fixed reference.
      if (route.type === 'page' && isRecord(args.request) && (!Object.keys(args.request).length || isDeepStrictEqual(args.request, ref.plan))) delete args.request
      set('request', plan)
    }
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
    if (Object.hasOwn(rest, 'operations') || Object.hasOwn(rest, 'fileChanges')) throw failure('object-reference-conflict')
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

export const fileBatchTools = new Set(['edit_document', 'apply_document_change', 'stream_pages', 'editor_action', 'request_authoring_client'])

/** Resolve file writes only after native validation, including both advanced routes to pages.stream. */
function batchPaths(name: string, args: Args): string[] {
  if (!fileBatchTools.has(name)) return []
  if (name === 'edit_document' || name === 'apply_document_change') {
    const change = name === 'edit_document' ? args : args.change as Args
    return (change.fileChanges as SourceTransactionChange[] | undefined)?.map(file => file.path) ?? []
  }
  const action = name === 'stream_pages' ? args : (name === 'editor_action' ? args : args.request as Args).action as Args
  if (name !== 'stream_pages' && action.type !== 'pages.stream') return []
  const paths = (action.operations as PageInstruction[]).flatMap(op => pageStreamFile(op)?.path ?? [])
  if (paths.length && action.done !== true) throw failure('stream-files-require-done')
  if (paths.length >= SOURCE_MAX_FILES || new Set(paths).size !== paths.length) throw failure('stream-files-invalid')
  return paths
}

export interface CatalogCall { tool: ListedTool, arguments: Args, discovery?: true, writePaths?: string[] }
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
  const input = isRecord(wrapper.input) ? wrapper.input : {}
  const query = wrapper.query ?? input.query
  if (verb === 'find' && typeof query === 'string' && !query.trim()) throw failure('search-query-empty')
  const action = wrapper.action ?? defaultAction(verb, ref, query)
  const matches = objectRoutes(tools).filter(item => item.type === ref.type && item.verb === verb && item.action === action)
  const route = matches[0]
  if (matches.length !== 1 || !route) throw failure('object-action-unavailable', 404)
  const tool = tools.find(tool => tool.name === route.operation)!
  if (wrapper.query !== undefined && 'query' in input) throw failure('object-reference-conflict')
  const native = bind(route, ref, { ...input, ...wrapper.query !== undefined ? { query: wrapper.query } : {} })
  const validated = await validateArguments(tool.inputSchema, native)
  const writePaths = batchPaths(tool.name, validated)
  if (writePaths.length && tool.fileApproval === 'off') throw failure('file-writes-disabled', 403)
  return { tool, arguments: validated, ...writePaths.length ? { writePaths } : {} }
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

export function describeObjects(tools: readonly ListedTool[], args: Args, status?: (kind: ApprovalKind) => Args | undefined): Args {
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
  const files = batch || route.operation !== 'edit_document'
  const approval = tool.kind === 'read' ? {} : {
    approval: tool.approval,
    ...tool.figureCreation && tool.figureCreation !== 'stream' && files
      ? { newFigures: { permission: 'write', approval: 'allow', directory: 'figures/', extensions: ['svg', 'tsx'],
          requires: tool.figureCreation === 'source' ? 'ref.document and create:true for every file' : 'operations and base:null for every file' } } : {},
    ...tool.approval === 'ask' ? { approvalStatus: status?.(tool.kind) } : {},
    ...tool.fileApproval && files ? { withFiles: { permission: 'write', approval: tool.fileApproval,
      ...tool.fileApproval === 'ask' ? { approvalStatus: status?.('write') } : {} } } : {},
  }
  const paper = stream && typeof args.variant === 'string' && paperName(args.variant)
  if (paper) {
    const { parameterSchema: { examples, ...parameters }, states } = PAPER_TEMPLATES[paper]!
    return { ref, verb: route.verb, action: route.action, permission: tool.kind, ...approval,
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
    : schema(route.operation === 'apply_page_change' || ['authoring','project'].includes(route.type) ? { confirmDeletion: { const: true, description: 'Only for a preview that requires deletion confirmation.' } } : {})
  else if (route.operation === 'apply_page_change' || route.operation === 'apply_page_duplication') {
    fields = schema({ document: native.document,
      request: { ...native.request as Args, description: 'Required only without ref.plan. Prefer the preview’s next.ref and input:{}.' },
      ...route.operation === 'apply_page_change' ? { confirmDeletion: { const: true, description: 'Only with ref.plan when the preview requires deletion confirmation.' } } : {} })
  }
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
  return { ref, verb: route.verb, action: route.action, permission: tool.kind, ...approval, ...paperComponents,
    ...needsId ? { requiredRef: ['id'] } : {}, ...full ? { inputSchema: fields } : { input: summary } }

}
