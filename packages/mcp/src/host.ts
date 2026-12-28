import type { DocumentTreeService, ProjectAuthoring, AuthoringClients, AuthoringWindows, DocumentCapture, DocumentHistory, SpeechSettings, WorkspaceReview, WorkspaceSource, WorkspaceChanges } from '@lincyaw/kernel'
import type {
  AgentMode,
  AgentTool,
  ApprovalKind,
  ApprovalRequest,
  DiagnosticSnapshot,
  DocumentAuthoring,
  DocumentMediaUploads,
  DocumentAudioAuthoring,
  DocumentImageAuthoring,
  DocumentVoiceAuthoring,
  DocumentTranscriptions,
  DocumentTranscriptionAdoption,
  DocumentSummary,
  Finding,
  Focus,
  IRDocument,
  Member,
  OutputJobs,
  RunResult,
  ServiceToken,
} from '@lincyaw/kernel'

export interface McpCaller {
  member: Member
  mode: AgentMode
  confirmed?: boolean
  /** The workspace owner's credential authorizes document edits; execution and paid tools keep their policy. */
  authoringConfirmed?: boolean
  document?: string
  /** Trusted transport address for links; never a model argument. */
  endpoint?: string
}

export interface McpFocus {
  document: string
  focus: Focus[]
  at: number
}

export interface McpPosition {
  document: string
  member: string
  slide: number
  section?: string
  step: number
  trail?: string[]
  view?: string
  role?: string
  at: number
}

export interface McpPluginTools {
  tools: AgentTool[]
  service<T>(token: ServiceToken<T>): T | undefined
}

export interface McpProcess {
  command: 'dev' | 'serve' | 'presmium-mcp'
}

export interface McpRuntimeWindow {
  window: string
  role?: string
  position?: { slide: number, section?: string, step: number, view?: string }
  reported: string
  status: Record<string, unknown>
}

export interface McpHost {
  /** A business operation joins the host's admission barrier until its returned release is called. */
  beginOperation?(): (() => void) | undefined
  agentActivity?: import('@lincyaw/kernel').AgentActivityObserver
  projectAuthoring?: ProjectAuthoring
  documentTree?: DocumentTreeService
  authoring?: DocumentAuthoring
  documentHistory?: DocumentHistory
  authoringClients?: AuthoringClients
  authoringWindows?: AuthoringWindows
  mediaUploads?: DocumentMediaUploads
  audioAuthoring?: DocumentAudioAuthoring
  imageAuthoring?: DocumentImageAuthoring
  voiceAuthoring?: DocumentVoiceAuthoring
  speechSettings?: SpeechSettings
  workspaceReview?: WorkspaceReview
  workspaceSource?: WorkspaceSource
  workspaceChanges?: WorkspaceChanges
  transcriptions?: DocumentTranscriptions
  transcriptionAdoption?: DocumentTranscriptionAdoption
  capture?: DocumentCapture
  process?: McpProcess
  documents(): Promise<DocumentSummary[]>
  compile(document: string): Promise<{ doc: IRDocument, diagnostics: Finding[] }>
  diagnostics?(document: string): Promise<DiagnosticSnapshot>
  watchDiagnostics?(listener: (document: string) => void): () => void
  check(document: string): Promise<Finding[]>
  build(document: string, options: { to?: string[] }): Promise<{ outputs: { renderer: string, outDir: string }[], findings: Finding[] }>
  /** The builds and exports as jobs the workbench shows, where the host runs them so (the workspace service). */
  jobs?: OutputJobs
  run(document: string, target: { section: string, block: string }, signal?: AbortSignal): Promise<RunResult>
  approve(request: ApprovalRequest, signal?: AbortSignal): Promise<boolean | 'expired' | 'busy'>
  approvalStatus?(request: ApprovalRequest): { answerable: boolean, pending: boolean, timeoutMs: number }
  /** Whether `approve` can get an answer now; when not, asking would only wait for its timeout. */
  answerable?(request: ApprovalRequest): boolean
  offers(kind: ApprovalKind): boolean
  approval?(kind: ApprovalKind): 'off' | 'ask' | 'allow'
  tools?(document?: string): Promise<McpPluginTools>
  readyTools?(document?: string): McpPluginTools
  watchTools?(listener: (document: string) => void): () => void
  positions?(document: string | undefined, member: Member): McpPosition[]
  watchPositions?(listener: () => void): () => void
  focus?(document?: string): McpFocus | undefined
  watchFocus?(listener: () => void): () => void
  classroomStatus?(document: string): Record<string, unknown>
  runtime?(document: string): McpRuntimeWindow[]
  navigate?(document: string, position: { slide: number, step: number, view?: string, section?: string, trail?: string[] }, member: Member): number
  setClassroom?(document: string, action: 'start' | 'end', name: string | undefined, member: Member): number
}
