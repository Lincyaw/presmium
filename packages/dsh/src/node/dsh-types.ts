import type { Presmium } from './service.ts'

export interface DshLogger {
  info(format: string, ...args: unknown[]): void
  warn(format: string, ...args: unknown[]): void
  debug(format: string, ...args: unknown[]): void
}

export interface DshSession {
  readonly id: string
  readonly header?: { cwd?: string }
  /** The route the session's latest model request resolved to (its latest `request/context`). */
  requestContext(): { provider: string, model: string } | undefined
}

export interface DshAgent {
  readonly session: DshSession
  readonly ctx: DshContext
  readonly status: 'idle' | 'running'
  whenIdle(): Promise<void>
}

export interface DshToolExecution {
  readonly callId: string
  /** The registry's identity of the call, the same in `execute` and `projectContent`. */
  readonly token: symbol
  readonly name: string
  readonly arguments: unknown
  readonly agent?: DshAgent
  readonly signal: AbortSignal
}

export type DshPreDecision =
  | { kind: 'allow' }
  | { kind: 'deny', reason: string }
  | { kind: 'ask', reason?: string, displayReason?: { en: string, [locale: string]: string } }

export type DshImageMediaType = 'image/png' | 'image/jpeg' | 'image/webp' | 'image/gif'

/** A durable image of dsh's attachment store (`ImageAttachmentRef`). */
export interface DshImageRef {
  attachmentId: string
  mediaType: DshImageMediaType
  bytes: number
  width: number
  height: number
  name?: string
}

export type DshContentBlock = { type: 'text', text: string } | { type: 'image', attachment: DshImageRef }

export interface DshToolDefinition {
  name: string
  description: string
  parameters: Record<string, unknown>
  output: { schema: Record<string, unknown>, render(args: unknown, value: unknown): DshContentBlock[] }
  execute(args: unknown, exec: DshToolExecution): Promise<unknown>
  /** Content prepared during `execute` that replaces `output.render`'s, installed before `tools/post-execute`. */
  projectContent?(exec: Readonly<DshToolExecution>, result: { readonly isError: boolean }): DshContentBlock[] | undefined
  /** Runs for every outcome, including failures outside the tool body. */
  finalizeContent?(exec: Readonly<DshToolExecution>, result: { readonly isError: boolean }): DshContentBlock[] | undefined
}

/** dsh's `attachments` service (`@deepseek-ai/dsh-attachment`), as far as tool results with images use it. */
export interface DshAttachments {
  saveImages(inputs: readonly { data: Uint8Array, mediaType: DshImageMediaType, name?: string }[]): Promise<readonly DshImageRef[]>
}

/** dsh's `llm` service, as far as the input a model takes is concerned. */
export interface DshLlm {
  resolveModelInfo(provider: string, model: string, signal?: AbortSignal): Promise<{ inputModalities?: readonly string[] }>
}

export interface DshTools {
  register(definition: DshToolDefinition): () => void
  restrict(filter: { allow: string[] }): () => void
  guard(guard: (exec: Readonly<DshToolExecution>) => string | undefined): () => void
}

export interface DshPromptPart {
  name: string
  order: number
  text: string | (() => string)
  interpolate?: boolean
  required?: boolean
}

export interface DshSystemPrompt {
  section(section: DshPromptPart): () => void
  context(context: DshPromptPart): () => void
}

export interface DshSkill {
  name: string
  description: string
  content: string
  path: string
  source: 'bundled'
  resourceBase: { kind: 'opaque', description: string }
}

export interface DshFetchRoute {
  path: string
  methods: ('GET' | 'HEAD' | 'POST')[]
  requestBody: 'buffered' | 'streaming'
  fetch(request: Request): Promise<Response>
}

export interface DshWorkspaces {
  create(path: string, title?: string): Promise<{ id: string, path: string, title: string, setTitle(title: string): Promise<void> }>
  list(): { id: string, path: string, title: string, setTitle(title: string): Promise<void> }[]
  delete(id: string): Promise<boolean>
}

/** The OTLP channels of dsh's `otel` service (`@deepseek-ai/dsh-otel`): each with its own exporter and queue. */
export interface DshOtelChannelOptions {
  exporter: { url: string, headers?: Record<string, string> }
  scope: { name: string, version?: string }
  resourceAttributes: Record<string, string>
  onFailure(message: string, error?: Error): void
}

export type DshOtelScalar = string | number | boolean

export interface DshOtel {
  createEventReporter(options: DshOtelChannelOptions & { processor: { scheduledDelayMillis?: number, maxExportBatchSize?: number, maxQueueSize?: number } }): {
    emit(record: { eventName: string, body: string, timestamp: number, attributes?: Record<string, DshOtelScalar> }): void
    shutdown(signal?: AbortSignal): Promise<void>
  }
  createSessionLogReporter(options: DshOtelChannelOptions & { processor?: { scheduledDelayMillis?: number, maxExportBatchSize?: number, maxQueueSize?: number } }): {
    reportSessionLog(record: { sessionId: string, event: DshSessionEvent, attributes?: Record<string, DshOtelScalar> }): void
    stopPending(): void
    shutdown(): Promise<void>
  }
}

/** One event of a session's log, as dsh records it. */
export interface DshSessionEvent {
  type: string
  seq: number
  time: number
  data: unknown
}

export interface DshContext {
  get(name: string): unknown
  provide(name: string, value: unknown): void
  on(event: string, listener: (...args: any[]) => unknown): () => void
  effect(effect: () => () => void): void
  logger?: (name: string) => DshLogger
  tools: DshTools
  systemPrompt: DshSystemPrompt
  skills: { register(skill: DshSkill): () => void }
  connection: { fetch: { register(route: DshFetchRoute): () => Promise<void> } }
  workspaceRegistry: DshWorkspaces
  presmium: Presmium
}
