import type { ListedTool } from './client.ts'

export type Verb = 'find' | 'read' | 'edit' | 'run'
export interface Route {
  type: string
  verb: Verb
  action: string
  operation: string
  /** Argument holding the identity carried by ref.id. */
  identity?: string
}

const routes: Route[] = []
function object(type: string, actions: Partial<Record<Verb, Record<string, string>>>, identity?: string) {
  for (const [verb, entries] of Object.entries(actions)) {
    for (const [action, operation] of Object.entries(entries)) routes.push({ type, verb: verb as Verb, action, operation, identity })
  }
}

object('document', {
  run: { stream: 'stream_pages' },
  find: { list: 'list_documents', search: 'search_documents' },
  read: { get: 'get_document_outline', live: 'read_editor_document', full: 'get_document', field: 'read_document_part', capabilities: 'get_authoring_capabilities' },
  edit: { previewSplit: 'preview_document_split', split: 'split_document', change: 'edit_document', title: 'edit_document', preview: 'plan_document_change', apply: 'apply_document_change' },
})
object('current', { read: { get: 'get_context' }, edit: { narration: 'edit_narration' } })
object('page', { find: { search: 'find_pages' }, edit: { title: 'rename_page', preview: 'plan_page_change', apply: 'apply_page_change', previewCopy: 'plan_page_duplication', copy: 'apply_page_duplication' } }, 'section')
object('step', { edit: { title: 'edit_document' } }, 'id')
object('authoring', { edit: { preview: 'plan_authoring_action', apply: 'apply_authoring_action' }, read: { impact: 'read_authoring_action_impact' } })
object('thread', { edit: { create: 'comment_create', reply: 'comment_reply', resolve: 'comment_resolve', reopen: 'comment_reopen' } }, 'threadId')
object('comment', { edit: { update: 'comment_update', react: 'comment_react', delete: 'comment_delete' } }, 'commentId')
object('component', { edit: { update: 'component_parameters_patch', updateStep: 'component_step_parameters_patch', resetStep: 'component_step_parameters_reset', useDefinition: 'component_definition_use' } }, 'blockId')
object('captions', { edit: { time: 'caption_timing_set', reset: 'caption_timing_reset', resize: 'caption_scale_set' } })
object('production', { read: { get: 'read_production_plan' }, edit: { enable: 'production_enable', voice: 'voice_set' } })
object('tree', { read: { get: 'get_tree' },
  edit: { create: 'create_document', move: 'move_document', title: 'rename_document', copy: 'duplicate_document', trash: 'trash_document', restore: 'restore_document', purge: 'purge_document' } }, 'id')
object('tree', { read: { links: 'get_backlinks', preview: 'get_document_preview' } }, 'document')
object('embed', { edit: { detach: 'convert_embed_to_copy' } }, 'block')
object('project', { read: { capabilities: 'get_project_capabilities' }, edit: { preview: 'plan_project_change', apply: 'apply_project_change' } })
object('history', { find: { list: 'get_document_history' }, read: { file: 'read_history_file' }, edit: { undo: 'undo_document_change', redo: 'redo_document_change', revert: 'revert_document_change' } })
object('file', { find: { list: 'list_files', search: 'list_files' }, read: { get: 'read_source' }, edit: { change: 'edit_source' } }, 'path')
object('changes', { read: { get: 'get_workspace_changes' }, edit: { change: 'change_workspace_changes' } })
object('review', { read: { get: 'get_review' }, edit: { change: 'change_review' } })
object('window', { find: { list: 'get_authoring_clients' }, read: { get: 'get_authoring_clients', runtime: 'get_runtime', focus: 'get_focus', position: 'get_position' }, run: { control: 'editor_action', request: 'request_authoring_client', navigate: 'navigate' } }, 'clientId')
object('windowRequest', { read: { get: 'get_authoring_client_request' }, run: { cancel: 'cancel_authoring_client_request' } })
object('audio', { read: { get: 'inspect_document_audio', file: 'inspect_workspace_audio', capabilities: 'get_audio_authoring_capabilities' }, edit: { import: 'import_workspace_audio', adopt: 'adopt_recording' } })
object('clip', { edit: { preview: 'validate_media_clip_change', change: 'change_media_clip' } })
object('image', { read: { get: 'inspect_workspace_image', capabilities: 'get_image_authoring_capabilities' }, edit: { import: 'import_workspace_image' } })
object('upload', { run: { prepare: 'prepare_media_upload' } })
object('transcription', { find: { list: 'get_transcriptions' }, read: { get: 'get_transcription', capabilities: 'get_transcription_capabilities' }, run: { start: 'start_transcription', cancel: 'cancel_transcription' } }, 'query')
object('transcript', { read: { get: 'get_transcription_result' }, edit: { preview: 'plan_transcription_adoption', adopt: 'apply_transcription_adoption' } }, 'id')
object('voiceover', { find: { list: 'get_voiceover_jobs' }, read: { get: 'get_voiceover_job', capabilities: 'get_voice_authoring_capabilities' }, run: { start: 'start_voiceover', prepare: 'get_voiceover_status', cancel: 'cancel_voiceover' } }, 'query')
object('voice', { find: { list: 'get_voice_catalog' }, read: { cloneStatus: 'get_voice_clone_status', quote: 'quote_voice_preview' }, run: { clone: 'clone_voice', preview: 'preview_voice' } })
object('speechSettings', { read: { get: 'get_speech_settings' }, edit: { change: 'change_speech_settings' } })
object('presentation', { find: { list: 'list_sections', search: 'search' }, read: { get: 'deck_info', page: 'get_section', step: 'get_step', code: 'get_code_ref', outputs: 'get_outputs', location: 'locate_source' } }, 'section')
object('classroom', { read: { get: 'get_classroom' }, run: { start: 'classroom_start', end: 'classroom_end' } })
object('diagnostics', { read: { get: 'get_diagnostics' }, run: { check: 'check_document' } })
object('code', { run: { execute: 'run_code' } })
object('build', { find: { list: 'get_builds' }, read: { get: 'get_builds' }, run: { start: 'build', cancel: 'cancel_build' } }, 'jobId')
object('capture', { run: { slides: 'capture_slides', reading: 'capture_reading', overview: 'capture_overview' } }, 'section')
object('skill', { find: { list: 'list_skills' }, read: { get: 'read_skill' } }, 'name')

export const collections: Record<string, string> = { page: 'sections', step: 'steps', block: 'blocks', narration: 'narrations', asset: 'assets', definition: 'definitions', thread: 'comments' }
for (const type of Object.keys(collections)) {
  object(type, { find: { list: 'get_document_outline' }, read: { get: 'read_document_part' } })
}

export function objectRoutes(tools: readonly ListedTool[]): Route[] {
  const names = new Set(tools.map(tool => tool.name))
  const offered = routes.filter(route => names.has(route.operation))
  const known = new Set(routes.map(route => route.operation))
  if (names.has('deck_info') && !names.has('get_document_outline')) offered.push({ type: 'document', verb: 'read', action: 'get', operation: 'deck_info' })
  for (const tool of tools) {
    if (known.has(tool.name)) continue
    const address = tool.object
    offered.push({ type: address ? 'plugin:' + address.type : 'plugin', verb: tool.kind === 'read' ? 'read' : 'run',
      action: address?.action ?? tool.name, operation: tool.name, identity: address?.identity })
  }
  return offered
}
