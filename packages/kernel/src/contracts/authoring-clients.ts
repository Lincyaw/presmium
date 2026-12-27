import type { Schema } from '@cfworker/json-schema'
import { PAGE_INSTRUCTIONS } from './page-stream.ts'
import type { PageInstruction } from './page-stream.ts'
import type { CanonicalSource } from '../ir.ts'
import type { Member } from './server.ts'
import type { ProductionBinding, ProductionPlaybackState } from './production.ts'
import { PRODUCTION_PLAYBACK_RATES } from './production.ts'
import { DOCUMENT_PARAMETER_MAX_PATH_DEPTH } from './authoring-actions.ts'
import { DOCUMENT_PAGE_DUPLICATION_SCHEMA } from './authoring.ts'

export const AUTHORING_CLIENT_MAX_REQUEST_CHARS = 4096
export const AUTHORING_CLIENT_MAX_RESPONSE_CHARS = 7168
export const AUTHORING_CLIENT_MAX_CLIENTS = 16
export const AUTHORING_CLIENT_MAX_REQUESTS = 64
export const AUTHORING_CLIENT_REQUEST_TIMEOUT_MS = 30000
export const AUTHORING_CLIENT_ACK_MAX_BYTES = 32768
export const AUTHORING_CLIENT_EVENT_MAX_BYTES = 8 << 10
export const AUTHORING_CLIENT_ACTIONS = ['pages.stream', 'document.read', 'state.read', 'source.flush', 'preview.prepare', 'view.set', 'native-history.undo', 'native-history.redo', 'recording.start', 'recording.stop', 'recording.cancel', 'recording.discard', 'recording.save', 'recording.listen', 'recording.pause', 'comment-drafts.inspect', 'comment-drafts.read', 'comment-drafts.restore', 'comment-drafts.discard', 'body-drafts.inspect', 'body-drafts.read', 'body-drafts.restore', 'body-drafts.discard', 'body-drafts.retry', 'component-drafts.inspect', 'component-drafts.read', 'component-drafts.restore', 'component-drafts.discard', 'production-drafts.inspect', 'production-drafts.read', 'production-drafts.discard', 'playback.pause', 'position.step', 'playback.play', 'playback.seek', 'playback.rate'] as const
export type AuthoringClientActionType = typeof AUTHORING_CLIENT_ACTIONS[number]
export type AuthoringClientView = 'document' | 'reading' | 'presentation' | 'production'
/** Browser-owned actions that may write the saved source of the same document. */
export const authoringClientActionChangesSource = (type: AuthoringClientActionType): boolean => ['pages.stream', 'source.flush', 'native-history.undo', 'native-history.redo', 'recording.save', 'body-drafts.retry'].includes(type)
/** Local observations and backup operations retain lease/input checks without requiring a readable current source. */
export const authoringClientActionUsesLocalDraft = (type: AuthoringClientActionType): boolean => ['document.read', 'body-drafts.inspect', 'body-drafts.read', 'body-drafts.restore', 'body-drafts.discard', 'production-drafts.inspect', 'production-drafts.read', 'comment-drafts.inspect', 'comment-drafts.read'].includes(type)
export const authoringClientActionMutatesDraft = (type: AuthoringClientActionType): boolean => ['production-drafts.discard', 'comment-drafts.restore', 'comment-drafts.discard', 'component-drafts.restore', 'component-drafts.discard', 'body-drafts.restore', 'body-drafts.discard', 'body-drafts.retry'].includes(type)
export type AuthoringClientAction =
  | { type: 'document.read', section?: number, sectionId?: string, stepId?: string, blockId?: string, offset?: number }
  | { type: 'pages.stream', streamId: string, offset: number, operations: PageInstruction[], done: boolean }
  | { type: 'state.read' }
  | { type: 'source.flush' }
  | { type: 'preview.prepare' }
  | { type: 'view.set', view: AuthoringClientView }
  | { type: 'native-history.undo' | 'native-history.redo' }
  | { type: 'recording.start' | 'recording.stop' | 'recording.cancel' | 'recording.save' | 'recording.listen' | 'recording.pause' }
  | { type: 'recording.discard', confirm: true }
  | { type: 'comment-drafts.inspect', cursor?: { after: string, token: string }, limit?: number, details?: boolean }
  | { type: 'comment-drafts.read', draft: ClientCommentDraftReference, offset: number, maxChars?: number }
  | { type: 'comment-drafts.restore', draft: ClientCommentDraftReference, composerId?: string, expectedCurrent?: ClientCommentDraftReference | null }
  | { type: 'comment-drafts.discard', draft: ClientCommentDraftReference }
  | { type: 'body-drafts.inspect', cursor?: { after: string, token: string }, limit?: number }
  | { type: 'body-drafts.read', draft: ClientBodyDraftReference, offset: number, maxChars?: number }
  | { type: 'body-drafts.restore', draft: ClientBodyDraftReference }
  | { type: 'body-drafts.discard', draft: ClientBodyDraftReference, confirm: true }
  | { type: 'body-drafts.retry', draft: ClientBodyDraftReference }
  | { type: 'component-drafts.inspect', cursor?: { after: string, token: string }, limit?: number }
  | { type: 'component-drafts.read', draft: ClientComponentDraftReference, offset: number, maxChars?: number }
  | { type: 'component-drafts.restore', draft: ClientComponentDraftReference, expectedCurrent: ClientComponentDraftReference | null }
  | { type: 'component-drafts.discard', draft: ClientComponentDraftReference, current: boolean }
  | { type: 'production-drafts.inspect', cursor?: { after: string, token: string }, limit?: number }
  | { type: 'production-drafts.read', draft: string, offset: number, maxChars?: number }
  | { type: 'production-drafts.discard', draft: string, confirm: true }
  | { type: 'playback.pause' }
  | { type: 'position.step', sectionId: string, stepId: string }
  | { type: 'playback.play', binding: ProductionBinding }
  | { type: 'playback.seek', binding: ProductionBinding, timeMs: number }
  | { type: 'playback.rate', binding: ProductionBinding, rate: number }

/** Opaque exact-branch reference resolved only by the native document actor. */
export type ClientBodyDraftReference = string
export interface ClientBodyDraftMetadata {
  draft: ClientBodyDraftReference
  current: boolean
  storage: 'durable' | 'rescue' | 'session'
  updatedAt: number
  baseVersion: string
  /** Matches the browser's last observed saved version; does not assert server freshness. */
  baseObserved: boolean
  composing: boolean
  pendingSubmission: boolean
}
export interface ClientCommentDraftReference { id: string, revision: number, token: string }
export interface ClientComponentDraftReference { id: string, revision: number, token: string, blockId: string, stepId?: string }
/** No parameter values, baselines, workspace identity or member IDs enter this metadata. */
export interface ClientComponentDraftMetadata {
  draft: ClientComponentDraftReference
  definitionId: string
  current: boolean
  storage: 'durable' | 'session'
  status: 'available' | 'pending' | 'session-only'
  updatedAt: number
  baseVersion: string
  sourceCurrent: boolean
  composing: boolean
  reset: boolean
}
/** Explicit inspection deliberately excludes content, source signatures, comment baselines and pending values. */
export interface ClientCommentDraftMetadata {
  draft: ClientCommentDraftReference
  kind: 'create' | 'reply' | 'edit'
  storage: 'durable' | 'session'
  updatedAt: number
  baseVersion: string
  composing: boolean
  pendingSubmission: boolean
  ownersKnown: boolean
  active: boolean
  discardable: boolean
  restore?: { composerId: string, expectedCurrent: ClientCommentDraftReference | null }
  restorable?: true
  threadId?: string
  commentId?: string
}
const PRODUCTION_DRAFT_KINDS = ['step-timing', 'caption-timing', 'recording-range', 'voice', 'media-clip', 'transcription'] as const
export interface ClientProductionDraftMetadata {
  draft: string
  kind: typeof PRODUCTION_DRAFT_KINDS[number]
  stepId: string
  field?: 'minimumHoldMs' | 'trailingPauseMs'
  assetId?: string
  clipId?: string
  targetAvailable: boolean
  requiresReview: boolean
  storage: 'tab' | 'memory'
  discardable: boolean
}
const documentEntryKinds = ['section', 'step', 'script', 'container', 'embed', 'image', 'text', 'code', 'component', 'parameter'] as const
export const DOCUMENT_READ_MAX_ENTRIES = 32
export const DOCUMENT_READ_MAX_TEXT = 480
export interface ClientDocumentEntry {
  kind: typeof documentEntryKinds[number]
  section?: number
  sectionId?: string
  stepId?: string
  blockId?: string
  definitionId?: string
  nodeId?: string
  title?: string
  text?: string
  state?: string
  visible?: boolean
  path?: string[]
  parameters?: Record<string, string | number | boolean | null>
}
export type AuthoringClientActionResult =
  | { type: 'document.read', family: 'document', title: string, sectionCount: number, offset: number, entries: ClientDocumentEntry[], nextOffset?: number }
  | { type: 'body-drafts.inspect', family: 'body', coverage: 'stored-and-session' | 'partial', token: string, drafts: ClientBodyDraftMetadata[], next?: { after: string, token: string } }
  | { type: 'body-drafts.read', family: 'body', draft: ClientBodyDraftReference, storage: 'durable' | 'rescue' | 'session', format: 'presmium-document-json-v1', offset: number, endOffset: number, totalUtf16: number, totalUtf8: number, sha256: string, jsonText: string }
  | { type: 'body-drafts.restore' | 'body-drafts.discard' | 'body-drafts.retry', family: 'body', draft: ClientBodyDraftReference,
      outcome: 'restored' | 'already-saved' | 'source-restored' | 'backup-discarded' | 'saved', dirty: boolean, conflicted: boolean, backupPending?: true, backupRetained?: true }

  | { type: 'production-drafts.inspect', family: 'production', coverage: 'tab-state' | 'partial', token: string, drafts: ClientProductionDraftMetadata[], next?: { after: string, token: string } }
  | { type: 'production-drafts.read', family: 'production', draft: string, format: 'presmium-production-draft-json-v1', offset: number, endOffset: number, totalUtf16: number, totalUtf8: number, sha256: string, jsonText: string }
  | { type: 'production-drafts.discard', family: 'production', draft: string, discarded: true }

  | { type: 'comment-drafts.inspect', family: 'comment', coverage: 'stored-and-session' | 'session-only', skippedInvalid: number, token: string, drafts: ClientCommentDraftMetadata[], next?: { after: string, token: string } }
  | { type: 'comment-drafts.read', family: 'comment', draft: ClientCommentDraftReference, storage: 'durable' | 'session', format: 'presmium-rich-text-json-v1', offset: number, endOffset: number, totalUtf16: number, totalUtf8: number, sha256: string, jsonText: string }
  | { type: 'comment-drafts.restore', family: 'comment', draft: ClientCommentDraftReference, composerId: string, restored: ClientCommentDraftReference, preservedCurrent: ClientCommentDraftReference | null, targetState: 'current' | 'changed' }
  | { type: 'comment-drafts.discard', family: 'comment', draft: ClientCommentDraftReference, discarded: true }
  | { type: 'component-drafts.inspect', family: 'component', coverage: 'stored-and-session' | 'session-only', skippedInvalid: number, token: string, drafts: ClientComponentDraftMetadata[], next?: { after: string, token: string } }
  | { type: 'component-drafts.read', family: 'component', draft: ClientComponentDraftReference, storage: 'durable' | 'session', format: 'presmium-component-parameters-json-v1', offset: number, endOffset: number, totalUtf16: number, totalUtf8: number, sha256: string, jsonText: string }
  | { type: 'component-drafts.restore', family: 'component', draft: ClientComponentDraftReference, restored: ClientComponentDraftMetadata, preservedCurrent: ClientComponentDraftReference | null }
  | { type: 'component-drafts.discard', family: 'component', draft: ClientComponentDraftReference, current: boolean, discarded: true }

/** Reports contain no editor text. Time is an observed sample, never a server-estimated playhead. */
export interface AuthoringClientSnapshot {
  revision: number
  source: CanonicalSource
  view: 'document' | 'scrolly' | 'present'
  mode?: AuthoringClientView
  recording?: { phase: 'idle' | 'requesting' | 'recording' | 'stopping' | 'ready' | 'failed', elapsedMs: number, candidate?: { byteLength: number, mime: string, assetId?: string }, error?: string, audition?: 'idle' | 'loading' | 'playing' | 'failed' }
  editing: { dirty: boolean, saving: boolean, composing: boolean, conflicted: boolean, locked: boolean, loading: boolean }
  interaction: string
  position?: { sectionId: string, stepId?: string }
  binding?: ProductionBinding
  preview?: { status: 'unprepared' | 'preparing' | 'prepared' | 'unavailable', source?: CanonicalSource, irRevision?: string, projectRevision?: number }
  playback?: ProductionPlaybackState
  actions: AuthoringClientActionType[]
  unsubmittedContent: 'not-inspected'
}
export interface AuthoringClientConnection { clientId: string, epoch: string, connectionId: string }
/** This credential belongs to the host-side transport; it is never returned by MCP client/state reads. */
export interface AuthoringClientLease extends AuthoringClientConnection { credential: string }
export interface AuthoringClientOpen { clientId: string, epoch: string, snapshot: AuthoringClientSnapshot }
export interface AuthoringClientDescriptor extends AuthoringClientConnection {
  document: string
  connected: boolean
  observedAt: string
  verification: 'reported-state'
  snapshot: AuthoringClientSnapshot
  pendingRequest?: { requestId: string, action: AuthoringClientActionType, cancellationRequested?: true }
}
export interface AuthoringClientList { document: string, clients: AuthoringClientDescriptor[], nextAfter?: string, unavailable: readonly string[] }
export interface AuthoringClientRequest {
  clientId: string
  epoch: string
  requestId: string
  source: CanonicalSource
  expectedClientState: { connectionId: string, revision: number }
  action: AuthoringClientAction
}
export type AuthoringClientRequestState = 'sent' | 'executing' | 'done' | 'refused' | 'failed' | 'expired'
export interface AuthoringClientRequestResult extends AuthoringClientConnection {
  document: string
  requestId: string
  action: AuthoringClientActionType
  /** Accepted batch. For a confirmed save, sourceCurrent compares that saved revision with disk at read time. */
  pageStream?: {
    streamId: string, nextOffset: number, saved: boolean, sourceCurrent?: boolean
    /** Whole saved document, in page order. Only the per-page list can be truncated. */
    summary?: { pageCount: number, stepCount: number, stepsPerPage: number[], truncated?: true }
  }
  source: CanonicalSource
  state: AuthoringClientRequestState
  cancellationRequested?: true
  admittedAt: string
  expiresAt: string
  observedAt?: string
  snapshot?: AuthoringClientSnapshot
  result?: AuthoringClientActionResult
  error?: { code: string }
  verification: 'not-acknowledged' | 'browser-acknowledged'
  current: boolean
}
export type AuthoringClientEvent =
  | { type: 'connected', connectionId: string }
  | { type: 'request', request: AuthoringClientRequest, expiresAt: string, streamScope?: 'document' }
  | { type: 'cancel', requestId: string, connectionId: string }
export interface AuthoringClientReport { sequence: number, snapshot: AuthoringClientSnapshot }
export interface AuthoringClientAcknowledgement extends AuthoringClientReport {
  requestId: string
  state: 'executing' | 'done' | 'refused' | 'failed'
  error?: { code: string }
  result?: AuthoringClientActionResult
}
export interface AuthoringClients {
  list(document: string, query: { clientId?: string, after?: string }, member: Member): Promise<AuthoringClientList>
  request(document: string, request: AuthoringClientRequest, member: Member, streamScope?: 'document'): Promise<AuthoringClientRequestResult>
  get(document: string, query: { clientId: string, epoch: string, requestId: string }, member: Member, readScope?: 'document'): Promise<AuthoringClientRequestResult>
  cancel?(document: string, query: { clientId: string, epoch: string, requestId: string }, member: Member): Promise<AuthoringClientRequestResult>
}

/** Reserve the complete receipt and the host-only lease, rather than budgeting only the text fragment. */
export function authoringClientResultFits(context: { request: AuthoringClientRequest, connection: AuthoringClientConnection, document: string, snapshot: AuthoringClientSnapshot }, result: AuthoringClientActionResult): boolean {
  const { request, document, snapshot } = context, time = '2000-01-01T00:00:00.000Z'
  const connection = { clientId: context.connection.clientId, epoch: context.connection.epoch, connectionId: context.connection.connectionId }
  const receipt: AuthoringClientRequestResult = { ...connection, document, requestId: request.requestId, action: request.action.type, source: request.source,
    state: 'done', admittedAt: time, expiresAt: time, observedAt: time, snapshot, result, verification: 'browser-acknowledged', current: false }
  const body = { connection: { ...connection, credential: '0'.repeat(100) }, report: { sequence: Number.MAX_SAFE_INTEGER, snapshot, result, requestId: request.requestId, state: 'done' } }
  const wire = JSON.stringify(body)
  const frame = JSON.stringify({ type: 'authoring-client-publish', id: '0'.repeat(80), connectionId: connection.connectionId, sequence: Number.MAX_SAFE_INTEGER, kind: 'ack', value: body.report })
  // Clock samples can change without changing the client revision; recheck the actual snapshot before sending.
  return JSON.stringify(receipt, null, 2).length <= AUTHORING_CLIENT_MAX_RESPONSE_CHARS - 128
    && wire.length <= AUTHORING_CLIENT_MAX_RESPONSE_CHARS - 128 && new TextEncoder().encode(wire).byteLength <= AUTHORING_CLIENT_ACK_MAX_BYTES
    && new TextEncoder().encode(frame).byteLength <= AUTHORING_CLIENT_EVENT_MAX_BYTES - 128
}

const id: Schema = { type: 'string', minLength: 1, maxLength: 80, pattern: '^[a-zA-Z0-9.-]+$' }
const entity: Schema = { type: 'string', minLength: 1, maxLength: 200 }
const integer: Schema = { type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER }
const number: Schema = { type: 'number', minimum: 0 }
const bool: Schema = { type: 'boolean' }
const object = (properties: Record<string, Schema>, required = Object.keys(properties)): Schema => ({ type: 'object', additionalProperties: false, properties, required })
const digest: Schema = { type: 'string', pattern: '^[a-f0-9]{64}$' }
const draftReference = object({ id: entity, revision: { type: 'integer', minimum: 1, maximum: Number.MAX_SAFE_INTEGER }, token: digest })
const bodyDraftReference = digest
const bodyMetadata = object({ draft: bodyDraftReference, current: bool, storage: { enum: ['durable', 'rescue', 'session'] }, updatedAt: integer, baseVersion: entity, baseObserved: bool, composing: bool, pendingSubmission: bool })
const componentDraftReference = object({ id: entity, revision: { type: 'integer', minimum: 1, maximum: Number.MAX_SAFE_INTEGER }, token: digest, blockId: entity, stepId: entity }, ['id', 'revision', 'token', 'blockId'])
const componentMetadata = object({ draft: componentDraftReference, definitionId: entity, current: bool, storage: { enum: ['durable', 'session'] }, status: { enum: ['available', 'pending', 'session-only'] }, updatedAt: integer, baseVersion: entity, sourceCurrent: bool, composing: bool, reset: bool })
const nullableComponentReference: Schema = { oneOf: [componentDraftReference, { type: 'null' }] }
const nullableCommentReference: Schema = { oneOf: [draftReference, { type: 'null' }] }
const commentRestore = object({ composerId: id, expectedCurrent: nullableCommentReference })
const cursor = object({ after: entity, token: digest })
const productionMetadata = object({ draft: digest, kind: { enum: [...PRODUCTION_DRAFT_KINDS] }, stepId: entity, field: { enum: ['minimumHoldMs', 'trailingPauseMs'] }, assetId: entity, clipId: entity, targetAvailable: bool, requiresReview: bool, storage: { enum: ['tab', 'memory'] }, discardable: bool }, ['draft', 'kind', 'stepId', 'targetAvailable', 'requiresReview', 'storage', 'discardable'])
const excerpt: Schema = { type: 'string', maxLength: DOCUMENT_READ_MAX_TEXT }
const documentEntry = object({ kind: { enum: [...documentEntryKinds] }, section: integer, sectionId: entity, stepId: entity,
  blockId: entity, nodeId: entity, definitionId: entity, title: excerpt, text: excerpt, state: entity, visible: bool,
  path: { type: 'array', maxItems: DOCUMENT_PARAMETER_MAX_PATH_DEPTH - 1, items: entity },
  parameters: { type: 'object', maxProperties: 12, propertyNames: entity, additionalProperties: { anyOf: [excerpt, { type: ['number', 'boolean', 'null'] }] } },
}, ['kind'])
export const AUTHORING_CLIENT_ACTION_RESULT_SCHEMA: Schema = { oneOf: [
  object({ type: { const: 'document.read' }, family: { const: 'document' }, title: excerpt, sectionCount: integer, offset: integer,
    entries: { type: 'array', items: documentEntry, maxItems: DOCUMENT_READ_MAX_ENTRIES }, nextOffset: integer },
    ['type', 'family', 'title', 'sectionCount', 'offset', 'entries']),
  object({ type: { const: 'body-drafts.inspect' }, family: { const: 'body' }, coverage: { enum: ['stored-and-session', 'partial'] }, token: digest,
    drafts: { type: 'array', maxItems: 10, items: bodyMetadata }, next: cursor }, ['type', 'family', 'coverage', 'token', 'drafts']),
  object({ type: { const: 'body-drafts.read' }, family: { const: 'body' }, draft: bodyDraftReference, storage: { enum: ['durable', 'rescue', 'session'] }, format: { const: 'presmium-document-json-v1' }, offset: integer, endOffset: integer, totalUtf16: integer, totalUtf8: integer, sha256: digest, jsonText: { type: 'string', maxLength: 2048 } }),
  object({ type: { enum: ['body-drafts.restore', 'body-drafts.discard', 'body-drafts.retry'] }, family: { const: 'body' }, draft: bodyDraftReference,
    outcome: { enum: ['restored', 'already-saved', 'source-restored', 'backup-discarded', 'saved'] }, dirty: bool, conflicted: bool, backupPending: { const: true }, backupRetained: { const: true } }, ['type', 'family', 'draft', 'outcome', 'dirty', 'conflicted']),
  object({ type: { const: 'production-drafts.inspect' }, family: { const: 'production' }, coverage: { enum: ['tab-state', 'partial'] }, token: digest, drafts: { type: 'array', maxItems: 10, items: productionMetadata }, next: cursor }, ['type', 'family', 'coverage', 'token', 'drafts']),
  object({ type: { const: 'production-drafts.read' }, family: { const: 'production' }, draft: digest, format: { const: 'presmium-production-draft-json-v1' }, offset: integer, endOffset: integer, totalUtf16: integer, totalUtf8: integer, sha256: digest, jsonText: { type: 'string', maxLength: 2048 } }),
  object({ type: { const: 'production-drafts.discard' }, family: { const: 'production' }, draft: digest, discarded: { const: true } }),
  object({ type: { const: 'comment-drafts.inspect' }, family: { const: 'comment' }, coverage: { enum: ['stored-and-session', 'session-only'] }, skippedInvalid: integer,
    token: digest, drafts: { type: 'array', maxItems: 10, items: object({ draft: draftReference, kind: { enum: ['create', 'reply', 'edit'] }, storage: { enum: ['durable', 'session'] }, updatedAt: integer, baseVersion: entity, composing: bool, pendingSubmission: bool, ownersKnown: bool, active: bool, discardable: bool, restore: commentRestore, restorable: { const: true }, threadId: entity, commentId: entity }, ['draft', 'kind', 'storage', 'updatedAt', 'baseVersion', 'composing', 'pendingSubmission', 'ownersKnown', 'active', 'discardable']) }, next: cursor }, ['type', 'family', 'coverage', 'skippedInvalid', 'token', 'drafts']),
  object({ type: { const: 'comment-drafts.read' }, family: { const: 'comment' }, draft: draftReference, storage: { enum: ['durable', 'session'] }, format: { const: 'presmium-rich-text-json-v1' }, offset: integer, endOffset: integer, totalUtf16: integer, totalUtf8: integer, sha256: digest, jsonText: { type: 'string', maxLength: 2048 } }),
  object({ type: { const: 'comment-drafts.restore' }, family: { const: 'comment' }, draft: draftReference, composerId: id, restored: draftReference, preservedCurrent: nullableCommentReference, targetState: { enum: ['current', 'changed'] } }),
  object({ type: { const: 'comment-drafts.discard' }, family: { const: 'comment' }, draft: draftReference, discarded: { const: true } }),
  object({ type: { const: 'component-drafts.inspect' }, family: { const: 'component' }, coverage: { enum: ['stored-and-session', 'session-only'] }, skippedInvalid: integer,
    token: digest, drafts: { type: 'array', maxItems: 10, items: componentMetadata }, next: cursor }, ['type', 'family', 'coverage', 'skippedInvalid', 'token', 'drafts']),
  object({ type: { const: 'component-drafts.read' }, family: { const: 'component' }, draft: componentDraftReference, storage: { enum: ['durable', 'session'] }, format: { const: 'presmium-component-parameters-json-v1' }, offset: integer, endOffset: integer, totalUtf16: integer, totalUtf8: integer, sha256: digest, jsonText: { type: 'string', maxLength: 2048 } }),
  object({ type: { const: 'component-drafts.restore' }, family: { const: 'component' }, draft: componentDraftReference, restored: componentMetadata, preservedCurrent: nullableComponentReference }),
  object({ type: { const: 'component-drafts.discard' }, family: { const: 'component' }, draft: componentDraftReference, current: bool, discarded: { const: true } }),
] }
const source = DOCUMENT_PAGE_DUPLICATION_SCHEMA.properties.source as unknown as Schema
const binding = object({ source, irRevision: entity, planId: entity })
const position = object({ timeMs: number, stepTimeMs: number, sectionId: entity, stepId: entity, durationMs: number, playing: bool, rate: { type: 'number', exclusiveMinimum: 0, maximum: 16 }, trying: bool, waitingFor: entity }, ['timeMs', 'durationMs', 'playing', 'rate', 'trying'])
const playback = object({ binding, status: { enum: ['loading', 'ready', 'estimated', 'unavailable', 'failed'] }, position, error: { type: 'string', maxLength: 300 } }, ['binding', 'status'])
export const AUTHORING_CLIENT_SNAPSHOT_SCHEMA: Schema = object({
  revision: integer, source, view: { enum: ['document', 'scrolly', 'present'] }, editing: object({ dirty: bool, saving: bool, composing: bool, conflicted: bool, locked: bool, loading: bool }),
  mode: { enum: ['document', 'reading', 'presentation', 'production'] },
  recording: object({ phase: { enum: ['idle', 'requesting', 'recording', 'stopping', 'ready', 'failed'] }, elapsedMs: number,
    candidate: object({ byteLength: integer, mime: { type: 'string', maxLength: 200 }, assetId: entity }, ['byteLength', 'mime']),
    error: entity, audition: { enum: ['idle', 'loading', 'playing', 'failed'] } }, ['phase', 'elapsedMs']),
  interaction: { type: 'string', maxLength: 200 }, position: object({ sectionId: entity, stepId: entity }, ['sectionId']), binding, playback,
  preview: { oneOf: [object({ status: { enum: ['unprepared', 'preparing', 'unavailable'] } }), object({ status: { const: 'prepared' }, source, irRevision: entity, projectRevision: integer })] },
  actions: { type: 'array', items: { enum: [...AUTHORING_CLIENT_ACTIONS] }, maxItems: AUTHORING_CLIENT_ACTIONS.length, uniqueItems: true }, unsubmittedContent: { const: 'not-inspected' },
}, ['revision', 'source', 'view', 'editing', 'interaction', 'actions', 'unsubmittedContent'])
const action = (type: string, properties: Record<string, Schema> = {}): Schema => object({ type: { const: type }, ...properties })
const pageStream = { streamId: id, offset: integer, operations: PAGE_INSTRUCTIONS, done: bool }
export const PAGE_STREAM_INPUT_SCHEMA = object(pageStream)
export const EDITOR_DOCUMENT_QUERY = {
  section: { ...integer, minimum: 1, description: 'Page number, starting at 1.' }, sectionId: entity, stepId: entity, blockId: entity, offset: integer,
} satisfies Record<string, Schema>
/** The host checks continuation pins before dispatching the browser query. */
export const EDITOR_DOCUMENT_READ = { ...EDITOR_DOCUMENT_QUERY, revision: integer, connectionId: id }
export const AUTHORING_CLIENT_ACTION_SCHEMA: Schema = { oneOf: [
  object({ type: { const: 'document.read' }, ...EDITOR_DOCUMENT_QUERY }, ['type']),
  { ...action('pages.stream', pageStream),
    description: 'Edit pages in the open document. Start at offset 0 and follow acknowledged nextOffset values for the same streamId. Each batch edits the document and can autosave on interruption or inactivity. Set done:true to save the accumulated changes as one undoable edit.' },
  action('state.read'), action('source.flush'), action('preview.prepare'), action('playback.pause'), action('position.step', { sectionId: entity, stepId: entity }),
  action('view.set', { view: { enum: ['document', 'reading', 'presentation', 'production'] } }),
  ...['native-history.undo', 'native-history.redo', 'recording.start', 'recording.stop', 'recording.cancel', 'recording.save', 'recording.listen', 'recording.pause'].map(type => action(type)),
  action('recording.discard', { confirm: { const: true } }),
  object({ type: { const: 'production-drafts.inspect' }, cursor, limit: { type: 'integer', minimum: 1, maximum: 10 } }, ['type']),
  object({ type: { const: 'production-drafts.read' }, draft: digest, offset: integer, maxChars: { type: 'integer', minimum: 2, maximum: 2048 } }, ['type', 'draft', 'offset']),
  action('production-drafts.discard', { draft: digest, confirm: { const: true } }),
  object({ type: { const: 'comment-drafts.inspect' }, cursor, limit: { type: 'integer', minimum: 1, maximum: 10 }, details: bool }, ['type']),
  object({ type: { const: 'comment-drafts.read' }, draft: draftReference, offset: integer, maxChars: { type: 'integer', minimum: 2, maximum: 2048 } }, ['type', 'draft', 'offset']),
  { ...object({ type: { const: 'comment-drafts.restore' }, draft: draftReference,
    composerId: { ...id, description: 'Advanced: provide together with expectedCurrent; omit both to select the unique native recovery target.' },
    expectedCurrent: { ...nullableCommentReference, description: 'Advanced: provide together with composerId; null requires no current draft.' } }, ['type', 'draft']),
    oneOf: [{ required: ['composerId', 'expectedCurrent'] }, { not: { anyOf: [{ required: ['composerId'] }, { required: ['expectedCurrent'] }] } }] },
  action('comment-drafts.discard', { draft: draftReference }),
  object({ type: { const: 'body-drafts.inspect' }, cursor, limit: { type: 'integer', minimum: 1, maximum: 10 } }, ['type']),
  object({ type: { const: 'body-drafts.read' }, draft: bodyDraftReference, offset: integer, maxChars: { type: 'integer', minimum: 2, maximum: 2048 } }, ['type', 'draft', 'offset']),
  action('body-drafts.restore', { draft: bodyDraftReference }),
  action('body-drafts.discard', { draft: bodyDraftReference, confirm: { const: true } }),
  action('body-drafts.retry', { draft: bodyDraftReference }),
  object({ type: { const: 'component-drafts.inspect' }, cursor, limit: { type: 'integer', minimum: 1, maximum: 10 } }, ['type']),
  object({ type: { const: 'component-drafts.read' }, draft: componentDraftReference, offset: integer, maxChars: { type: 'integer', minimum: 2, maximum: 2048 } }, ['type', 'draft', 'offset']),
  action('component-drafts.restore', { draft: componentDraftReference, expectedCurrent: nullableComponentReference }),
  action('component-drafts.discard', { draft: componentDraftReference, current: bool }),
  action('playback.play', { binding }), action('playback.seek', { binding, timeMs: number }), action('playback.rate', { binding, rate: { enum: [...PRODUCTION_PLAYBACK_RATES] } }),
] }
export const AUTHORING_CLIENT_REQUEST_SCHEMA: Schema = object({ clientId: id, epoch: id, requestId: id, source, expectedClientState: object({ connectionId: id, revision: integer }), action: AUTHORING_CLIENT_ACTION_SCHEMA })
export const AUTHORING_CLIENT_QUERY_SCHEMA: Schema = object({ clientId: id, after: id }, [])
export const AUTHORING_CLIENT_REQUEST_QUERY_SCHEMA: Schema = object({ clientId: id, epoch: id, requestId: id })
export const AUTHORING_CLIENT_OPEN_SCHEMA: Schema = object({ clientId: id, epoch: id, snapshot: AUTHORING_CLIENT_SNAPSHOT_SCHEMA })
export const AUTHORING_CLIENT_REPORT_SCHEMA: Schema = object({ sequence: integer, snapshot: AUTHORING_CLIENT_SNAPSHOT_SCHEMA })
export const AUTHORING_CLIENT_ACK_SCHEMA: Schema = object({ sequence: integer, snapshot: AUTHORING_CLIENT_SNAPSHOT_SCHEMA, requestId: id, state: { enum: ['executing', 'done', 'refused', 'failed'] }, error: object({ code: { type: 'string', minLength: 1, maxLength: 160 } }), result: AUTHORING_CLIENT_ACTION_RESULT_SCHEMA }, ['sequence', 'snapshot', 'requestId', 'state'])
export const AUTHORING_CLIENT_CONNECTION_SCHEMA: Schema = object({ clientId: id, epoch: id, connectionId: id, credential: { type: 'string', minLength: 32, maxLength: 100 } })
