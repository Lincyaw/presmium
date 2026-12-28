import type { CanonicalSource, DiagnosticSnapshot, DocumentsAnswer, FocusReport, IrAnswer, JobsAnswer, PreviewAnchor, PreviewAnswer, PreviewCommand, PreviewPoint, PreviewPosition, PreviewRect, PreviewRenderer, ProductionPlan, ProductionPlaybackState, ReviewSnapshot, RevisionsAnswer, UncommittedFile, VoiceoverJob } from '@lincyaw/kernel'
import type { PageStream } from './document-editing.ts'
import type { DocumentSessionState } from './document-session.ts'
import type { Locale } from './messages.ts'

export interface CommentRequestContext { author: string, section: string, text: string }
export interface ReviewScripts { documentId: string, version: string, scripts: Map<string, string> }

/** `editing`: the canonical document is edited in the parent; `viewing`: a derived snapshot is presented. */
export type WorkbenchMode = 'editing' | 'viewing'

/**
 * How the web form is shown: as a page or as its presentation, whose controls can play a configured lecture.
 * Both share one preview page and switch in place with `go.view`.
 */
export type WebView = 'document' | 'scrolly' | 'present'

/** A playback key pressed in a preview that the workbench plays: Space, and the left and right arrows. */
export type PlaybackKey = 'play-pause' | 'previous' | 'next'

/** What the author points at in the document: a block (or a section), or a passage selected in it. */
export interface Pointer {
  target: PreviewAnchor
  step?: number
  /** The selected passage. */
  quote?: string
  /** Its box in the preview's viewport; none while it is out of sight. */
  rect?: PreviewRect
  obstacles?: PreviewRect[]
  point?: PreviewPoint
  /** Its text can be edited in place. */
  isEditable: boolean
}

export type SaveState =
  | { kind: 'idle' }
  | { kind: 'saving' }
  | { kind: 'saved', at: string }
  | { kind: 'locked' }
  | { kind: 'failed', message: string }

/** A request for the agent of the conversation: its text and what it is about. */
export interface AgentRequest {
  text: string
  focus: FocusReport[]
}

/** A request for the author to finish and send in the conversation, and what it is about: the host only shows it. */
export interface AgentDraft {
  text: string
  focus: FocusReport[]
}

/** Where the host put a request: the conversation's session and the request's id, which its user message carries. */
export interface AgentAnswer {
  session: string
  request: string
}

/**
 * The AI Assistant's request as its host sees it: idle before any request and after a finished one has been shown,
 * running from the request to the end of its turn, then how the turn ended.
 */
export type AgentTurnState = 'idle' | 'running' | 'done' | 'failed' | 'cancelled'

export interface MaterialWriting {
  id: string
  directory: string
  stage: 'read' | 'organize' | 'write' | 'sent' | 'accepted'
  version?: string
  session?: string
  audience?: string
}

export interface WorkbenchState {
  materialWriting?: MaterialWriting
  agentActivities?: import('@lincyaw/kernel').AgentActivity[]
  /** Set by a host that runs the AI Assistant's turns; without it, the activity chip shows the tool calls alone. */
  agentTurn?: AgentTurnState
  agentFollowing?: boolean
  locale: Locale
  authoring?: DocumentSessionState
  pageStreams?: ReadonlyMap<string, PageStream>
  pageStreamRevision?: number
  /** Unaccepted numeric form input is retained separately from saved canonical timing. */
  hasDocumentTimingDrafts?: boolean
  documentTimingDraftStorageFailure?: boolean
  captionTimingDraftSteps?: string[]
  captionTimingDraftStorageFailure?: boolean
  isDark: boolean
  /** The active desktop profile, shared by the document tree and its sidebar preferences. */
  workspaceId?: string
  documents?: DocumentsAnswer
  documentsFailure?: string
  /** The workspace's document tree and trash; `documentTreeFailure` is `tree-unavailable` when the host has none. */
  documentTree?: import('@lincyaw/kernel/contracts').DocumentTree
  documentTreeFailure?: string
  isDocumentTreeLoading?: boolean
  isDocumentTreeBusy?: boolean
  /** The document whose title is being edited in the tree (a new one starts so). */
  renamingDocument?: string
  /** Documents opened recently in this browser, the latest first. */
  recentDocuments?: import('./document-tree.ts').RecentDocument[]
  /** What needs attention across the workspace: references and synced blocks whose target is gone or in the trash. */
  workspaceAttention?: import('@lincyaw/kernel/contracts').WorkspaceAttention
  /** Changes when cached reference previews and synced block sources are forgotten. */
  documentLinksGeneration?: number
  /** The document (and its page or block) shown read-only in the right pane beside the open one. */
  documentPeek?: import('./document-tree.ts').DocumentPlace
  /** The one message at the bottom that says what an operation did. */
  toast?: import('./knowledge-components.tsx').ToastMessage
  /** The workspace's routes answer 404: `@lincyaw/dsh` is turned off on the plugins page. */
  isBundleDisabled?: boolean
  document?: string
  ir?: IrAnswer
  mode: WorkbenchMode
  previewRenderer: PreviewRenderer
  /** In the web form: the page or the presentation, both in the same page, switched without loading it again. */
  webView: WebView
  previewReload: number
  preview?: PreviewAnswer
  previewFailure?: string
  /** The IR revision the preview shows. */
  previewIrRevision?: string
  isPreparingPresentation?: boolean
  presentationFailure?: string
  presentationSnapshot?: { version: string, fingerprint: string, revision: string, project: number }
  productionPlan?: ProductionPlan
  productionPlayback?: ProductionPlaybackState
  productionFailure?: string
  voiceoverJobs?: VoiceoverJob[]
  voiceoverJobsFailure?: string
  /** A cache refresh that actually changed the current production binding; it never starts playback. */
  voiceoverCacheRefresh?: { source: CanonicalSource, revision: string, sequence: number }
  /** Changes when an acknowledged preview connection is attached or detached, including same-revision reloads. */
  previewConnection: number
  /** Where the preview is: the section the author reads, or the slide and its step. */
  position?: PreviewPosition
  /** Changes on every position intent, including A → B → A, without changing the source. */
  documentPositionToken: string
  /** Explicit author navigation, distinct from the player's passive cursor and frame reload reports. */
  productionNavigationVersion: number
  documentPositionIntent: 'seek' | 'pause'
  /** An explicit source navigation request; scrolling updates position without issuing another request. */
  documentNavigation?: { section: string, block?: string, query?: string, anchor?: string, request: string }
  documentPositionFailure?: 'removed'
  isCreatingPage?: boolean
  isEditingPage?: boolean
  editorHistory?: EditorHistoryState
  isHistoryPreparing?: boolean
  pageEditFailure?: string
  diagnostics?: DiagnosticSnapshot
  isDiagnosticsUnavailable: boolean
  canRepairDiagnostics: boolean
  isRepairingDiagnostics: boolean
  diagnosticsRepairFailure?: string
  pointer?: Pointer
  save: SaveState
  /** What the conversation's agent is told the author points at. */
  focus: FocusReport[]
  isFocusPending: boolean
  focusFailure?: string
  review?: ReviewSnapshot
  reviewComment?: CommentRequestContext & { session: string }
  acceptedScriptBase?: ReviewScripts
  history?: RevisionsAnswer
  /** Files changed elsewhere and not yet in the history. */
  outside?: UncommittedFile[]
  historyFailure?: string
  isHistoryBusy: boolean
  isAsking: boolean
  askFailure?: string
  /** A conversation's agent takes requests (`onAgentRequest`). */
  canAskAgent?: boolean
  /** Whether the agent has a model to run with, as the host says (`setAgentReadiness`); unknown until it does. */
  agentReadiness?: 'ready' | 'missing' | 'unknown'
  /** What the document can be made into, and its builds and exports (the author's and the AI's). */
  jobs?: JobsAnswer
  jobsFailure?: string
  voiceServiceVersion?: number
  jobPreparing?: { target: string, canCancel: boolean }
}

export interface PreviewSink {
  readonly generation?: number
  readonly capabilities?: readonly PreviewCommand['type'][]
  send(command: PreviewCommand): void
}

export interface EditorHistoryState { section: string, undo: boolean, redo: boolean, field?: boolean }


/** The workbench's state as its parts read and change it. */
export interface WorkbenchStore {
  readonly state: WorkbenchState
  set(patch: Partial<WorkbenchState>): void
}

/** The document the conversation works on: none when no document is open. */
export function selectedDocument(state: WorkbenchState): string | null {
  return state.document ?? null
}

/** Whether the AI is changing the workspace now, or its change waits for the author. */
export function isAgentChanging(state: WorkbenchState): boolean {
  return Boolean(state.review?.engine === 'git' && (state.review.running || state.review.changes.length > 0))
}

