import { DOCUMENT_READ_MAX_RESPONSE_CHARS, fitDocumentFragment, isRecord } from '@lincyaw/kernel'
import type { DocumentSummary } from '@lincyaw/kernel'
import { collections } from './object-routes.ts'

type Args = Record<string, unknown>

/** Refs carry addressing data only. The next call validates its target, version and permissions again. */
export function objectResult(operation: string, args: Args, result: unknown, document: string | undefined, documents: DocumentSummary[], bound?: string): unknown {
  if (!isRecord(result)) return result
  const ref = (type: string, id?: unknown, extra: Args = {}) => ({
    type, ...document !== undefined ? { document } : {}, ...id !== undefined ? { id } : {}, ...extra,
  })
  const rows = (key: string, map: (row: Args) => Args) => ({
    ...result, [key]: Array.isArray(result[key]) ? result[key].map(row => isRecord(row) ? map(row) : row) : result[key],
  })
  const task = (type: string, row: Args) => ({ ...row, ref: ref(type, row.id, typeof row.document === 'string' ? { document: row.document } : {}) })
  const transcript = (row: Args) => ({ ...row, ref: ref('transcript', row.transcriptionId, { revision: row.revision }) })
  const withPlan = (type: string, action: string, plan: Args) => {
    const requiredInput = type === 'document' ? ['change']
      : result.confirmationRequired || isRecord(result.deletion) && result.deletion.confirmationRequired ? ['confirmDeletion'] : []
    return { ...result, next: { tool: 'edit', action, ref: { ...type === 'project' ? { type } : ref(type), plan },
      ...requiredInput.length ? { requiredInput } : { input: {} } } }
  }
  switch (operation) {
    case 'plan_document_change': return withPlan('document', 'apply', { planId: result.planId })
    case 'plan_project_change': return withPlan('project', 'apply', { planId: result.planId, digest: result.digest })
    case 'plan_page_change':
    case 'plan_page_duplication':
    case 'plan_authoring_action': return withPlan(operation === 'plan_authoring_action' ? 'authoring' : 'page', operation === 'plan_page_duplication' ? 'copy' : 'apply',
      { planId: result.planId, source: result.source, digest: result.digest })
    case 'plan_transcription_adoption': return result.planId ? withPlan('transcript', 'adopt', { planId: result.planId, source: result.source, candidate: result.candidate, draftRevision: result.draftRevision }) : result
    case 'stream_pages':
    case 'editor_action':
    case 'get_authoring_client_request':
      return isRecord(result.request) ? { ...result, ref: { type: 'windowRequest', request: result.request } } : result
    case 'list_documents': return rows('documents', row => bound !== undefined && row.document !== bound
      ? { ...row, scope: 'select-first' }
      : { ...row, ref: { type: 'document', document: row.document } })
    case 'get_tree': return isRecord(result.nodes) ? { ...result, nodes: Object.fromEntries(Object.entries(result.nodes).map(([id, node]) => [id, isRecord(node) ? { ...node, ref: { type: 'tree', id } } : node])) } : result
    case 'search_documents': return rows('hits', row => {
      const dir = documents.find(doc => doc.id === row.id)?.dir
      return { ...row, ref: dir === undefined || bound !== undefined && dir !== bound ? { type: 'tree', id: row.id } : { type: row.block ? 'block' : row.section ? 'page' : 'document', document: dir, ...row.block || row.section ? { id: row.block ?? row.section } : {} } }
    })
    case 'read_document_part': {
      if (result.complete || typeof result.text !== 'string' || !isRecord(result.target)) return result
      const { target, text, source } = result
      const type = Object.keys(collections).find(key => collections[key] === target.collection)
      const address = type ? { ref: ref(type, target.id, { source }) } : { ref: ref('document', undefined, { source }), action: 'field' }
      const selection = type ? target.path ? { path: target.path } : {} : { target }
      return fitDocumentFragment(text, 0, end => {
        const nextOffset = Number(result.offset) + end
        return { ...result, text: text.slice(0, end), nextOffset, next: { ...address, input: { ...selection, offset: nextOffset } } }
      })
    }
    case 'find_pages':
    case 'get_document_outline': {
      const type = Object.keys(collections).find(type => collections[type] === result.collection)
      if (!type || !Array.isArray(result.entries)) return result
      const entries = result.entries.map(row => ({ ...row, ref: ref(type, row.id, { source: result.source }) }))
      const page = { ...result, entries }
      while (entries.length > 1 && JSON.stringify(page, null, 2).length > DOCUMENT_READ_MAX_RESPONSE_CHARS) {
        entries.pop()
        Object.assign(page, { complete: false, nextOffset: Number(args.offset ?? 0) + entries.length })
      }
      return page
    }
    case 'get_context': return { ...result, pageRef: ref('page', result.pageId, { source: result.source }), stepRef: ref('step', result.stepId, { source: result.source }) }
    case 'list_sections': return rows('sections', row => ({ ...row, ref: ref('presentation', row.id) }))
    case 'search': return rows('results', row => ({ ...row, ref: ref('presentation', row.section) }))
    case 'list_skills': return rows('skills', row => ({ ...row, ref: { type: 'skill', id: row.name } }))
    case 'read_source': return { ...result, ref: { type: 'file', id: result.path, revision: result.version, ...typeof args.document === 'string' ? { document: args.document } : {} } }
    case 'list_files': return rows('files', row => ({ ...row, ref: { type: 'file', id: row.path, ...typeof args.document === 'string' ? { document: args.document } : {} } }))
    case 'build':
    case 'get_builds': {
      if (!Array.isArray(result.jobs)) return result
      const jobs = result.jobs.map(row => task('build', row))
      return { ...result, jobs, ...jobs.length === 1 ? { ref: jobs[0]!.ref } : {} }
    }
    case 'cancel_build': return isRecord(result.job) ? { ...result, job: task('build', result.job) } : result
    case 'start_voiceover': return task('voiceover', result)
    case 'get_voiceover_jobs':
    case 'get_voiceover_status': return rows('jobs', row => task('voiceover', row))
    case 'get_voiceover_job': return isRecord(result.job) ? { ...result, job: task('voiceover', result.job) } : result
    case 'get_transcriptions': return rows('tasks', row => ({ ...task('transcription', row), ...isRecord(row.result) ? { result: transcript(row.result) } : {} }))
    case 'start_transcription':
    case 'get_transcription': return { ...task('transcription', result), ...isRecord(result.result) ? { result: transcript(result.result) } : {} }
    case 'get_authoring_clients': return rows('clients', row => ({ ...row, ref: args.scope === 'workspace' ? { type: 'window', id: row.clientId, scope: 'workspace' } : ref('window', row.clientId) }))
    default: return result
  }
}
