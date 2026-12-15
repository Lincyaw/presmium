import type { ExecuteConfig } from './execution.ts'
import type { SpeechVoice } from './speech.ts'

export const DOCUMENT_SCHEMA_VERSION = 2 as const
/** The file that holds one document (JSON); translations sit at `locales/<lang>/index.pmd` beside it. */
export const DOCUMENT_ENTRY = 'index.pmd'
export const ASSET_TITLE_MAX_LENGTH = 200

export type JsonValue = null | boolean | number | string | JsonValue[] | JsonObject
export interface JsonObject { [key: string]: JsonValue }
export type JsonSchema = JsonObject | boolean
export type DocumentId = string
export type SectionId = string
export type BlockId = string
export type StepId = string
export type NarrationId = string
export type AssetId = string
export type DefinitionId = string
export type ClipId = string

export interface DocumentMetadata {
  title: string
  /** Inherited when absent (see `DocumentDefaults`); the effective default is `zh-CN`. */
  lang?: string
  description?: string
  tags?: string[]
  /** An image asset (`assets`) that stands for the document where it is listed, such as a site's document cards. */
  cover?: AssetId
  plugins?: string[]
  presmium?: Record<string, JsonObject>
  renderers?: Record<string, JsonObject>
  execute?: ExecuteConfig
  checks?: JsonObject
  translations?: Record<string, string>
  translationOf?: { entry: string, digest: string }
}

/** Where a document sits in the workspace tree: under `parent` (null = top level), ordered among siblings by `rank`. */
export interface DocumentPlacement {
  parent: DocumentId | null
  /** A fractional index; siblings sort ascending by it, equal ranks by document ID. */
  rank: string
}

/**
 * The document settings a child inherits from its ancestors, rooted at the workspace `defaults`.
 * `lang` and `plugins` take the nearest value; the records and `execute`/`checks` merge deeply, nearest leaf wins.
 */
export interface DocumentDefaults {
  lang?: string
  plugins?: string[]
  presmium?: Record<string, JsonObject>
  renderers?: Record<string, JsonObject>
  execute?: ExecuteConfig
  checks?: JsonObject
  production?: { defaults?: ProductionDefaults, captions?: CaptionStyle }
}

/**
 * Where each inherited setting comes from: the ID of the nearest ancestor that sets it, or null for the workspace
 * defaults. Keys: `lang`, `plugins`, `presmium.<plugin>`, `renderers.<renderer>`, `execute`, `checks`,
 * `production.defaults.<field>` and `production.captions`; a setting nothing above the document sets has no key.
 */
export type SettingOrigins = Record<string, DocumentId | null>

/** The settings a document decides with: its own, filled in from its ancestors and the workspace defaults. */
export interface EffectiveSettings extends DocumentDefaults {
  lang: string
}

/** Canonical authoring data. Runtime positions, resolved assets and playback plans are derived. */
export interface PresmiumDocument {
  schemaVersion: typeof DOCUMENT_SCHEMA_VERSION
  id: DocumentId
  placement: DocumentPlacement
  metadata: DocumentMetadata
  sectionOrder: SectionId[]
  sections: Record<SectionId, Section>
  blocks: Record<BlockId, DocumentBlock>
  steps: Record<StepId, Step>
  narrations: Record<NarrationId, Narration>
  assets: Record<AssetId, Asset>
  definitions: Record<DefinitionId, Definition>
  production: Production
  comments?: Record<string, DocumentThread>
}

export interface Layout {
  type: 'stack' | 'columns' | 'canvas' | 'scrolly'
  properties?: JsonObject
  renderers?: Record<string, JsonObject>
}
export interface Section {
  id: SectionId
  title: string
  level?: 1 | 2 | 3 | 4 | 5 | 6
  children: BlockId[]
  stepOrder: StepId[]
  layout: Layout
  audience?: string[]
  config?: Record<string, JsonObject>
}

export type TextAlignment = 'left' | 'center' | 'right' | 'justify'
export interface TextStyle { alignment?: TextAlignment, color?: string, background?: string }
export type TextMark =
  | { type: 'bold' | 'italic' | 'underline' | 'strike' | 'code' }
  | { type: 'color' | 'background', value: string }
export type InlineNode =
  | { type: 'text', text: string, marks?: TextMark[] }
  | { type: 'link', href: string, children: InlineNode[] }
  | { type: 'math', value: string }
  | { type: 'break' }
  | ReferenceNode
  | InlineExtensionNode

/** A reference to a document, one of its pages or one of its blocks, by ID; `target.document` may be this document. */
export interface ReferenceTarget { document: DocumentId, section?: SectionId, block?: BlockId }
/** Shows `label`, otherwise the target's current title; `fallback` is the last known title, shown when the target is gone. */
export interface ReferenceNode { type: 'reference', target: ReferenceTarget, label?: string, fallback: string }

/** A registered extension retains its own versioned semantics and an explicit readable fallback. */
export interface InlineExtensionNode { type: 'extension', kind: string, schemaVersion: number, data: JsonObject, fallback: string }
export interface RichTextExtensionNode { id: string, type: 'extension', kind: string, schemaVersion: number, data: JsonObject, fallback: RichTextNode[] }

export interface ParagraphNode { id: string, type: 'paragraph', children: InlineNode[], style?: TextStyle }
export interface HeadingNode { id: string, type: 'heading', level: 1 | 2 | 3 | 4 | 5 | 6, children: InlineNode[], style?: TextStyle }
export interface ListItemNode { id: string, type: 'listItem', children: RichTextNode[], checked?: boolean }
export interface ListNode { id: string, type: 'list', ordered: boolean, start?: number, children: ListItemNode[] }
export interface QuoteNode { id: string, type: 'blockquote', children: RichTextNode[] }
export interface CodeTextNode { id: string, type: 'code', language: string, value: string }
export interface MathTextNode { id: string, type: 'math', value: string }
export interface TableCellNode { id: string, type: 'tableCell', children: InlineNode[], style?: TextStyle, colspan?: number, rowspan?: number }
export interface TableRowNode { id: string, type: 'tableRow', children: TableCellNode[] }
export interface TableNode { id: string, type: 'table', children: TableRowNode[], headerRows?: number, headerColumns?: number, columnWidths?: number[] }
export type RichTextNode = ParagraphNode | HeadingNode | ListNode | QuoteNode | CodeTextNode | MathTextNode | TableNode | RichTextExtensionNode

export interface BlockScope { only?: string[], audience?: string[] }
export interface TextBlock extends BlockScope { id: BlockId, type: 'text', content: RichTextNode[], reveal?: { type: 'items', order: string[] } }
export interface ContainerProperties { title?: string, defaultOpen?: boolean, columnWidths?: number[], tabTitles?: string[] }
export interface ContainerBlock extends BlockScope { id: BlockId, type: 'container', layout: 'stack' | 'columns' | 'tabs', children: BlockId[], properties: ContainerProperties }
/** An image without an asset is an authored placeholder, not an asset with an empty location. */
export interface ImageBlock extends BlockScope { id: BlockId, type: 'image', assetId?: AssetId, alt: string, caption?: InlineNode[], width?: number, alignment?: TextAlignment }
export interface CodeReference { anchor: string, pin?: string, repo?: string, highlightRegions?: Record<StepId, string> }
export interface CodeExecution { args?: Record<string, string>, stdin?: string, timeoutMs?: number, executor?: string, when: 'compile' | 'live' | 'both', session?: string }
export interface CodeVariantSource { id: string, title: string, value?: string, origin?: Omit<CodeReference, 'highlightRegions'> }
export interface CodeBlock extends BlockScope {
  id: BlockId
  type: 'code'
  language: string
  value?: string
  origin?: CodeReference
  title?: string
  execution?: CodeExecution
  highlight?: Record<StepId, number[]>
  variants?: CodeVariantSource[]
  echo?: boolean
}
export interface ComponentBlock extends BlockScope { id: BlockId, type: 'component', definitionId: DefinitionId, parameters: JsonObject, children?: BlockId[] }
/** A synced block: shows the source block and its content as they are in the source document now; it has no content of its own. */
export interface EmbedBlock extends BlockScope { id: BlockId, type: 'embed', source: { document: DocumentId, block: BlockId } }
export type DocumentBlock = TextBlock | ContainerBlock | ImageBlock | CodeBlock | ComponentBlock | EmbedBlock

/** State is independent from ordering and production timing. Omitted blocks are invisible. */
export interface Step {
  id: StepId
  sectionId: SectionId
  title?: string
  visuals: VisualState[]
  narrationIds: NarrationId[]
  inherits?: StepId
}
export interface VisualState { blockId: BlockId, visible: boolean, state?: string, parameters?: JsonObject }
export type NarrationNode =
  | { type: 'text', text: string }
  | { type: 'pronunciation', display: string, spoken: string }
  | { id: string, type: 'cue', action: string, target?: { blockId: BlockId, element?: string }, parameters?: JsonObject }
export interface Narration {
  id: NarrationId
  content: NarrationNode[]
  /** Attribution of an explicit adoption; never a second caption or spoken-text source. */
  provenance?: { type: 'transcription', transcriptionId: string, revision: string, assetId: AssetId, audioSha256: string, segmentIds: string[] }
}

export interface Asset { id: AssetId, kind: 'image' | 'audio' | 'video' | 'file', location: string, title?: string, fingerprint?: string, mediaType?: string }
export type ImplementationRef =
  | { type: 'file', path: string, exportName?: string, fingerprint?: string }
  | { type: 'module', specifier: string, exportName?: string }
  | { type: 'plugin', plugin: string, name: string }
export interface StateDescriptor {
  id: string
  title?: string
  parameterSchema?: JsonSchema
  /** A migration must retain numerical implementation bindings explicitly, never invent semantic names. */
  legacyIndex?: number
}
export interface Definition {
  id: DefinitionId
  kind: string
  schemaVersion: number
  implementation: ImplementationRef
  parameterSchema: JsonSchema
  states: StateDescriptor[]
  data?: JsonObject
}

export type VoiceSource = { type: 'none' } | { type: 'tts', voice: SpeechVoice } | { type: 'recording', assetId: AssetId, sourceRange?: TimeRange }
export interface StepProduction {
  narrationStart?: 'with-animation' | 'after-animation'
  minimumHoldMs?: number
  trailingPauseMs?: number
  /** Show captions without changing the narration, voiceover or timing; inherited, default true. */
  captionVisible?: boolean
  voiceSource?: VoiceSource
}
export interface ProductionDefaults extends StepProduction {}
export interface TimeRange { startMs: number, endMs: number }
/** Explicit author times; offsets partition the original ordered step narration display in UTF16. */
export interface CaptionTiming {
  narrationIds: NarrationId[]
  sourceFingerprint: string
  playbackFingerprint: string
  durationMs: number
  segments: { id: string, from: number, to: number, startMs: number, endMs: number }[]
}
export interface MediaClip {
  id: ClipId
  assetId: AssetId
  sourceRange: TimeRange
  attachment: { stepId: StepId, offsetMs: number }
  /** Output gain, from zero to one; muting does not replace this value. */
  volume: number
  muted?: boolean
}
export interface Production {
  defaults: ProductionDefaults
  sectionOverrides?: Record<SectionId, StepProduction>
  stepOverrides: Record<StepId, StepProduction>
  /** Migrated narration defaults: after page settings, before an explicit step override; shared narrations retain this source. */
  narrationOverrides?: Record<NarrationId, { narrationStart: 'with-animation' | 'after-animation' }>
  /** Cue placement is authored in narration; its delay is owned only here. */
  cueTimings?: Record<string, { pauseMs: number }>
  /** Stale mappings remain inspectable but never retime audio or replace changed narration. */
  captionTimings?: Record<StepId, CaptionTiming>
  /** How large the captions are, in the presentation and burned into a lecture video; absent is the default size. */
  captions?: CaptionStyle
  mediaClips: MediaClip[]
}
/** `scale` multiplies the captions' default size, from `CAPTION_SCALE_MIN` to `CAPTION_SCALE_MAX` (Studio offers tenths). */
export interface CaptionStyle { scale: number }
export const CAPTION_SCALE_MIN = 0.7
export const CAPTION_SCALE_MAX = 1.6

/** A stable rich-text/code ID, or `page:${sectionId}` reserved for an existing section title. */
export interface DocumentTextPoint { blockId: string, offset: number }
export interface DocumentTextAnchor { from: DocumentTextPoint, to: DocumentTextPoint }
/** A stable block, optionally at one step that renders it; the step belongs to the block's section. */
export interface DocumentPlaceAnchor { blockId: BlockId, stepId?: StepId }
export type DocumentThreadAnchor = DocumentTextAnchor | DocumentPlaceAnchor
/** A text range and a place are disjoint shapes; read the shape instead of guessing from offsets. */
export const isDocumentTextAnchor = (anchor: DocumentThreadAnchor | undefined): anchor is DocumentTextAnchor => Boolean(anchor && 'from' in anchor && 'to' in anchor)
export const isDocumentPlaceAnchor = (anchor: DocumentThreadAnchor | undefined): anchor is DocumentPlaceAnchor => Boolean(anchor && 'blockId' in anchor && !('from' in anchor))
/** The author of the comments an import leaves on the pages where it could not convert something. */
export const IMPORT_COMMENT_AUTHOR = 'presmium-import'
export interface DocumentComment {
  id: string
  type: 'comment'
  userId: string
  createdAt: string
  updatedAt: string
  deletedAt?: string
  content?: RichTextNode[]
  metadata?: JsonObject
  reactions: { emoji: string, createdAt: string, userIds: string[] }[]
}
export interface DocumentThread {
  id: string
  type: 'thread'
  createdAt: string
  updatedAt: string
  resolved: boolean
  resolvedUpdatedAt?: string
  resolvedBy?: string
  metadata?: JsonObject
  deletedAt?: string
  anchor?: DocumentThreadAnchor
  comments: DocumentComment[]
}

export interface DocumentIssue { path: string, code: string, message: string, severity: 'error' | 'warning' }
export interface DocumentValidation { document?: PresmiumDocument, issues: DocumentIssue[] }

/** A source-document transaction. Its CAS version is unrelated to a compiled snapshot ID. */
export type DocumentEditOperation =
  | { type: 'insertBlock', sectionId: SectionId, parentId?: BlockId, index: number, block: DocumentBlock }
  | { type: 'moveBlock', blockId: BlockId, sectionId: SectionId, parentId?: BlockId, index: number }
  | { type: 'deleteBlock', blockId: BlockId }
  | { type: 'updateText', blockId: BlockId, content: RichTextNode[] }
  | { type: 'setTitle', target: { kind: 'document' } | { kind: 'page', id: SectionId } | { kind: 'step', id: StepId }, title: string }
  | { type: 'updateSection', sectionId: SectionId, title?: string, layout?: Layout }
  | { type: 'setStepState', stepId: StepId, visuals: VisualState[], inherits?: StepId }
  | { type: 'setNarration', narration: Narration, stepId?: StepId, index?: number }
  | { type: 'removeNarration', stepId: StepId, narrationId: NarrationId }
  | { type: 'setStepNarrations', stepId: StepId, narrationIds: NarrationId[] }
  | { type: 'setTiming', stepId?: StepId, sectionId?: SectionId, value: StepProduction }
  | { type: 'replaceAsset', asset: Asset }
