import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import type { FocusEvent, ReactNode } from 'react'
import { documentBlockSection, IMPORT_COMMENT_AUTHOR, LOCAL_AUTHOR, documentAnchorOrder, isDocumentPlaceAnchor, randomUUID } from '@lincyaw/kernel'
import type { DocumentPlaceAnchor, PresmiumDocument } from '@lincyaw/kernel'
import { CommentEditorSubmitExtension, CommentsExtension } from '@blocknote/core/comments'
import { components } from '@blocknote/mantine'
import { FloatingThreadController, getReferenceText, Thread, useBlockNoteEditor, useCreateBlockNote, useEditorState, useExtension, useExtensionState, useThreads } from '@blocknote/react'
import type { ComponentProps, ThreadProps } from '@blocknote/react'
import type { Locale } from '../messages.ts'
import { PmButton, PmEmpty, PmNotice, PmSelect } from '../components.tsx'
import { isApprovalTarget } from '../approvals.tsx'
import { useMessages, useWindowHost, useWorkbench, useWorkbenchState } from '../context.tsx'
import { IMPORT_MESSAGES } from '../import-messages.ts'
import { displayName, enterSubmits } from './comments.ts'
import type { DocumentCommentEditorHandle, DocumentThreadStore } from './comments.ts'
import type { CommentDrafts, CommentDraftCandidate, CommentDraftRecord, CommentDraftReference, CommentDraftOperation } from './comment-drafts.ts'
import { commentDraftBaseline, isNewCommentDraft, sameCommentDraftTarget } from './comment-drafts.ts'
import { discardNativeCommentDraft } from './comment-draft-actions.ts'
import { waitForDraft } from '../document-draft-store.ts'
import { createRichProjection, fallbackText, nativeRichTextToProduct, productRichTextToNative } from './rich-text.ts'
import { commentEditorSchema } from './schema.tsx'
import type { DocumentEditorBlock } from './schema.tsx'
import { DOCUMENT_EDITOR_MESSAGES } from './messages.ts'
import { componentDefinitionLabel } from './component-label.ts'
import { commentFloating } from './popover.tsx'

export const COMMENT_EDITOR_CONTEXT = createContext<{ store: DocumentThreadStore, locale: Locale, sidebar: boolean, readOnly?: boolean, getPositionToken?(): string | undefined, onDraftRestore?(): void, openComments?(): void } | undefined>(undefined)
const THREAD_CONTEXT = createContext<string | undefined>(undefined)
const emptySubscribe = () => () => {}
const emptyState = { candidates: [], pending: false, failed: false, reading: false } as const
const referenceKey = (value: CommentDraftReference) => JSON.stringify([value.id, value.revision, value.token])
const MantineCommentEditor = components.Comments.Editor
// A native Thread retains its reply editor while another thread is selected.
const composerDrafts = new WeakMap<object, { owner: CommentDrafts | undefined, current?: CommentDraftRecord, rich: ReturnType<typeof createRichProjection> }>()

/** The public Thread boundary supplies identity; an editor never guesses the selected thread. */
export function DocumentCommentThread(props: ThreadProps) {
  return <THREAD_CONTEXT.Provider value={props.thread.id}><Thread {...props} />
    {!props.thread.resolved && !props.thread.deletedAt && !props.orphaned && <CommentRequest id={props.thread.id} quote={props.referenceText} />}
  </THREAD_CONTEXT.Provider>
}

function CommentRequest({ id, quote }: { id: string, quote?: string }) {
  const context = useContext(COMMENT_EDITOR_CONTEXT), workbench = useWorkbench(), t = useMessages()
  const assistant = useWindowHost()?.assistant
  const enabled = useWorkbenchState(state => (assistant || state.canAskAgent) && !state.review && state.agentTurn !== 'running')
  const busy = useWorkbenchState(state => state.isAsking)
  if (!context || context.readOnly || !enabled) return null
  const thread = context.store.threadSnapshot(id), anchor = thread?.anchor
  const comment = thread?.comments.findLast(item => !item.deletedAt && item.content?.length)
  const text = fallbackText(comment?.content).trim()
  if (!anchor || !comment || !text) return null
  const doc = context.store.document, block = isDocumentPlaceAnchor(anchor) ? anchor.blockId : anchor.from.blockId
  const section = documentBlockSection(doc, block)
  if (!section || !doc.sections[section]) return null
  if (assistant) return <PmButton small variant="text" icon="sparkle" onClick={() => assistant.open(section)}>{assistant.label}</PmButton>
  const stepId = isDocumentPlaceAnchor(anchor) ? anchor.stepId : undefined
  const step = stepId ? doc.sections[section].stepOrder.indexOf(stepId) : -1
  const author = comment.userId === IMPORT_COMMENT_AUTHOR ? IMPORT_MESSAGES[context.locale].commentAuthor
    : comment.userId === context.store.member?.id || comment.userId === LOCAL_AUTHOR.id || comment.userId === 'local-author'
      ? (comment.userId === context.store.member?.id && displayName(context.store.member)) || DOCUMENT_EDITOR_MESSAGES[context.locale].author : comment.userId
  return <PmButton small variant="text" icon="sparkle" disabled={busy} onClick={() => void workbench.askAboutComment(
    { author, section: doc.sections[section]!.title, text },
    { id: comment.id, from: 'source', section, block, ...step >= 0 ? { step } : {}, ...quote ? { quote: quote.slice(0, 2000) } : {} },
  )}>{t.askAboutComment}</PmButton>
}

/** Keep the native controller and reply editor while body selection owns the pointer. */
export function DocumentFloatingThreadController() {
  const editor = useBlockNoteEditor(), { selectedThreadId, threadPositions } = useExtensionState(CommentsExtension)
  const positioning = useMemo(() => ({ active: true }), [editor])
  useLayoutEffect(() => {
    positioning.active = true
    return () => { positioning.active = false }
  }, [positioning])
  const empty = useEditorState({ editor, on: 'selection', selector: ({ editor }) => editor.prosemirrorState.selection.empty })
  const [selecting, setSelecting] = useState(false)
  const blocked = selecting || !empty
  // A place thread has no text mark; it belongs to the sidebar only and must not open a floating card.
  const positioned = Boolean(selectedThreadId && threadPositions.has(selectedThreadId))
  const shown = useRef(false), thread = useRef(selectedThreadId)
  shown.current = positioned && !blocked
  thread.current = selectedThreadId
  // The pointer that last pressed commented text, and the line of the thread chosen from it (the first line without one).
  const point = useRef<{ x: number, y: number }>(), line = useRef<{ thread: string, index: number }>()
  useEffect(() => {
    // The view is read at event time: the one present when this effect runs can be replaced when the editor mounts.
    const view = () => editor.prosemirrorView
    let pressed = false
    const down = (event: PointerEvent) => {
      const current = view()
      if (event.target instanceof Element && current?.dom.contains(event.target) && event.target.closest('[data-bn-thread-id]')) {
        point.current = { x: event.clientX, y: event.clientY }; line.current = undefined
      }
      if (event.button !== 0 || event.isPrimary === false || !current?.editable || current.composing
        || !(event.target instanceof Element) || !current.dom.contains(event.target) || event.target.closest('[contenteditable="false"]')) return
      pressed = true
      // A card already on screen stays through a plain click; a card the press would open waits for the click.
      if (!shown.current) setSelecting(true)
    }
    const move = (event: PointerEvent) => {
      // Only the native collapse flag gates a popover; ranges and content stay editor-owned.
      if (pressed && event.buttons & 1 && document.getSelection()?.isCollapsed === false) setSelecting(true)
    }
    const click = () => {
      if (!pressed) return
      pressed = false
      // PM may still report the previous caret at the end of a fast pointer selection.
      setSelecting(document.getSelection()?.isCollapsed === false)
    }
    const key = (event: KeyboardEvent) => {
      if (!(event.target instanceof Node) || !view()?.dom.contains(event.target)) return
      pressed = false; setSelecting(false)
      point.current = undefined; line.current = undefined
    }
    const cancel = () => { if (pressed) { pressed = false; setSelecting(true) } }
    document.addEventListener('pointerdown', down, true)
    document.addEventListener('pointermove', move, true)
    document.addEventListener('keydown', key, true)
    document.addEventListener('click', click)
    document.addEventListener('pointercancel', cancel, true)
    window.addEventListener('blur', cancel)
    return () => {
      pressed = false
      document.removeEventListener('pointerdown', down, true)
      document.removeEventListener('pointermove', move, true)
      document.removeEventListener('keydown', key, true)
      document.removeEventListener('click', click)
      document.removeEventListener('pointercancel', cancel, true)
      window.removeEventListener('blur', cancel)
    }
  }, [editor])
  const floating = useMemo(() => commentFloating(() => {
    // Floating UI can finish queued measurements after this editor has unmounted.
    const id = thread.current
    if (!id || !positioning.active) return
    const body = editor.prosemirrorView?.dom
    if (!body) return
    const rects = [...body.querySelectorAll(`[data-bn-thread-id="${CSS.escape(id)}"]:not([data-orphan="true"])`)]
      .flatMap(mark => [...mark.getClientRects()]).filter(rect => rect.width > 0 && rect.height > 0)
    if (!rects.length) return
    if (line.current?.thread !== id) {
      const at = point.current, distance = (rect: DOMRect) => at ? Math.hypot(Math.max(rect.left - at.x, 0, at.x - rect.right), Math.max(rect.top - at.y, 0, at.y - rect.bottom)) : 0
      line.current = { thread: id, index: rects.reduce((best, rect, index) => distance(rect) < distance(rects[best]!) ? index : best, 0) }
    }
    return rects[Math.min(line.current.index, rects.length - 1)]
  }), [editor, positioning])
  return <FloatingThreadController floatingThread={DocumentCommentThread} floatingUIOptions={{
    useFloatingOptions: { ...floating, open: positioned && !blocked },
    elementProps: { className: blocked ? 'pm-ui-comment-hidden' : undefined },
  }} />
}

export function placeReference(document: PresmiumDocument | undefined, anchor: DocumentPlaceAnchor, t: typeof DOCUMENT_EDITOR_MESSAGES['zh-CN']): string {
  if (!document) return ''
  const block = document.blocks[anchor.blockId]
  let label: string
  if (block?.type === 'component') {
    const definition = document.definitions[block.definitionId]
    const author = typeof block.parameters.title === 'string' ? block.parameters.title.trim() : ''
    const data = definition?.data && typeof definition.data.title === 'string' ? definition.data.title.trim() : ''
    const schema = definition && typeof definition.parameterSchema === 'object' && typeof definition.parameterSchema.title === 'string' ? definition.parameterSchema.title.trim() : ''
    const name = author || data || schema || (definition ? componentDefinitionLabel(definition) : block.definitionId)
    label = definition?.kind === 'scene' ? t.animation(name) : t.component(name)
  } else if (block?.type === 'code') label = t.codeReference(block.title ?? block.origin?.anchor ?? block.language)
  else if (block?.type === 'image') label = block.alt || t.block
  else if (block?.type === 'text') label = (block.content[0] ? Array.from(fallbackText(block.content[0]).replace(/\s+/g, ' ').trim()).slice(0, 40).join('') : '') || t.block
  else if (block?.type === 'container') label = block.properties.title || t.block
  else label = t.block
  if (anchor.stepId === undefined) return t.placeCommentReference(label)
  const step = document.steps[anchor.stepId], section = step ? document.sections[step.sectionId] : undefined
  return t.placeCommentReference(label, step && section ? section.stepOrder.indexOf(step.id) + 1 : 0)
}

/** Native Thread composition, with the same public focus/blur and position ordering as the sidebar. */
export function DocumentThreadsSidebar({ children }: { children?: ReactNode }) {
  const editor = useBlockNoteEditor(), comments = useExtension(CommentsExtension), threads = useThreads()
  const { selectedThreadId, threadPositions } = useExtensionState(CommentsExtension)
  const context = useContext(COMMENT_EDITOR_CONTEXT), t = DOCUMENT_EDITOR_MESSAGES[context?.locale ?? 'en']
  const document = useWorkbenchState(state => state.authoring?.content) ?? context?.store.document
  const places = useMemo(() => document ? documentAnchorOrder(document) : new Map<string, number>(), [document])
  const place = (threadId: string): number => {
    const anchor = context?.store.anchorOf(threadId)
    if (!anchor) return Number.MAX_VALUE
    if (isDocumentPlaceAnchor(anchor)) {
      const order = places.get(anchor.blockId)
      const step = anchor.stepId === undefined ? undefined : document?.steps[anchor.stepId]
      const section = step && document ? document.sections[step.sectionId] : undefined
      return order === undefined ? Number.MAX_VALUE : order * 1_000_000 + (step && section ? section.stepOrder.indexOf(step.id) : 0)
    }
    const order = places.get(anchor.from.blockId)
    return order === undefined ? Number.MAX_VALUE : order * 1_000_000 + Math.min(999_999, anchor.from.offset)
  }
  const reference = (threadId: string): string | undefined => {
    const anchor = context?.store.anchorOf(threadId)
    return anchor && isDocumentPlaceAnchor(anchor) ? placeReference(document, anchor, t) : getReferenceText(editor, threadPositions.get(threadId))
  }
  const orphaned = (threadId: string): boolean => {
    const anchor = context?.store.anchorOf(threadId)
    return !(anchor && isDocumentPlaceAnchor(anchor)) && !threadPositions.has(threadId)
  }
  const ordered = [...threads.values()].sort((a, b) => place(a.id) - place(b.id) || a.createdAt.getTime() - b.createdAt.getTime())
  const focus = (id: string, event: FocusEvent) => { if (!(event.target as HTMLElement).closest('.bn-action-toolbar')) comments.selectThread(id) }
  const blur = (event: FocusEvent) => {
    const next = event.relatedTarget
    if (!next || isApprovalTarget(next) || next.closest('.bn-action-toolbar')) return
    const parent = next.closest('.bn-thread')
    if (!parent || !(event.target instanceof Node) || !parent.contains(event.target)) comments.selectThread(undefined)
  }
  return <div className="bn-threads-sidebar">{children}<CommentDraftRetrieval />{!ordered.length && <PmEmpty icon="comment">{t.commentsEmpty}</PmEmpty>}{ordered.map(thread => <DocumentCommentThread key={thread.id} thread={thread}
    selected={selectedThreadId === thread.id} orphaned={orphaned(thread.id)} referenceText={reference(thread.id)}
    onFocus={event => focus(thread.id, event)} onBlur={blur} tabIndex={0} />)}</div>
}

function DraftPreview({ candidate }: { candidate: CommentDraftCandidate }) {
  const projection = useRef(createRichProjection())
  const editor = useCreateBlockNote({ schema: commentEditorSchema, trailingBlock: false, initialContent: productRichTextToNative(candidate.content, projection.current) }, [candidate.id, candidate.revision, candidate.token])
  return <MantineCommentEditor editor={editor} editable={false} autoFocus={false} />
}

export function DraftChoices({ candidates, disabled, onRecover, onDiscard, preview = false, canRecover, unavailableMessage }: {
  candidates: readonly CommentDraftCandidate[], disabled?: boolean, onRecover?(candidate: CommentDraftCandidate): Promise<void>,
  onDiscard(candidate: CommentDraftCandidate): Promise<void>, preview?: boolean, canRecover?(candidate: CommentDraftCandidate): boolean, unavailableMessage?: string,
}) {
  const context = useContext(COMMENT_EDITOR_CONTEXT), t = DOCUMENT_EDITOR_MESSAGES[context?.locale ?? 'en']
  const [selected, setSelected] = useState(''), [busy, setBusy] = useState(false)
  const candidate = candidates.find(value => referenceKey(value) === selected)
  const act = async (action: (candidate: CommentDraftCandidate) => Promise<void>) => {
    if (!candidate || busy || disabled) return
    setBusy(true)
    try { await action(candidate) } finally { setBusy(false) }
  }
  if (!candidates.length) return null
  return <PmNotice tone="accent" action={<>{onRecover && <PmButton small variant="primary" disabled={!candidate || disabled || busy || candidate.storage === 'session' || canRecover && !canRecover(candidate)} loading={busy} onClick={() => void act(onRecover)}>{t.commentRecover}</PmButton>}
    <PmButton small disabled={!candidate || disabled || busy} onClick={() => void act(onDiscard)}>{t.commentDiscard}</PmButton></>}><PmSelect label={t.commentDrafts} value={candidate ? selected : ''} disabled={disabled || busy} onChange={event => setSelected(event.target.value)}>
    <option value="">{t.commentChooseDraft}</option>{candidates.map(value => <option key={referenceKey(value)} value={referenceKey(value)}>{new Date(value.updatedAt).toLocaleString(context?.locale)} · {isNewCommentDraft(value.target) ? t.commentNewDraft : value.target.commentId ? t.commentEditDraft : t.commentReplyDraft}{value.storage === 'session' ? ` · ${t.commentSessionOnly}` : ''}</option>)}
  </PmSelect>{candidate && preview && <DraftPreview candidate={candidate} />}
    {candidate && unavailableMessage && canRecover && !canRecover(candidate) && <PmNotice tone="warn">{unavailableMessage}</PmNotice>}
  </PmNotice>
}

function CommentDraftRetrieval() {
  const context = useContext(COMMENT_EDITOR_CONTEXT), drafts = context?.store.drafts
  const state = useSyncExternalStore(drafts?.subscribe ?? emptySubscribe, drafts?.snapshot ?? (() => emptyState))
  const candidates = state.candidates.filter(value => !isNewCommentDraft(value.target) && (value.storage === 'session' || context?.store.draftTargetState(value.target) === 'unavailable'))
  if (!drafts) return null
  return <>{state.failed && <PmNotice tone="warn">{DOCUMENT_EDITOR_MESSAGES[context?.locale ?? 'en'].commentBackupFailed}</PmNotice>}<DraftChoices candidates={candidates} preview onDiscard={async candidate => { await drafts.discard(candidate) }} /></>
}

export function DocumentCommentEditor(props: ComponentProps['Comments']['Editor']) {
  const context = useContext(COMMENT_EDITOR_CONTEXT), threadId = useContext(THREAD_CONTEXT)
  const [handle, setHandle] = useState<DocumentCommentEditorHandle>(), [, setRevision] = useState(0), [recoveryFailure, setRecoveryFailure] = useState(false)
  const currentHandle = useRef(handle), recoveryOwner = useRef(0)
  currentHandle.current = handle
  const current = useRef(props), active = useRef(true), input = useRef(0), composing = useRef(false), submitting = useRef(false), suppress = useRef(false)
  current.current = props
  const drafts = context?.store.drafts
  const record = useMemo(() => {
    let value = composerDrafts.get(props.editor)
    if (!value || value.owner !== drafts) { value = { owner: drafts, rich: createRichProjection() }; composerDrafts.set(props.editor, value) }
    return value
  }, [props.editor, drafts])
  const rich = useMemo(() => ({ current: record.rich }), [record])
  const composerId = useRef(randomUUID())
  const state = useSyncExternalStore(drafts?.subscribe ?? emptySubscribe, drafts?.snapshot ?? (() => emptyState))
  useLayoutEffect(() => {
    if (!context || !threadId) return
    active.current = true; ++input.current
    if (record.current && drafts && !drafts.owns(record.current)) record.current = undefined
    const value = context.store.bindEditor(props.editor, props.editable, threadId)
    setHandle(value)
    const original = props.editor.getExtension(CommentEditorSubmitExtension)
    let guarded: typeof original, stopEnter = () => {}
    if (original && value.target && drafts) {
      props.editor.replaceExtension(original, CommentEditorSubmitExtension({ onSubmit: async () => {
        if (composing.current || !active.current) return
        const target = value.target!, before = context.store.threadSnapshot(target.threadId), ids = new Set(before?.comments.map(comment => comment.id))
        const own = record.current
        submitting.current = true
        try {
          const result = original.submit(), thread = context.store.threadSnapshot(target.threadId)
          const comment = target.commentId ? thread?.comments.find(comment => comment.id === target.commentId) : thread?.comments.find(comment => !ids.has(comment.id))
          if (comment && thread !== before) { drafts.submitted(own, comment); record.current = undefined; setRevision(value => value + 1) }
          await result
        } finally { submitting.current = false }
      } }))
      guarded = props.editor.getExtension(CommentEditorSubmitExtension)
      const extension = guarded
      stopEnter = enterSubmits(props.editor, () => extension?.submit())
      context.store.refreshEditorCallbacks()
    }
    const stop = props.editor.onChange(() => {
      if (!active.current || !current.current.editable || suppress.current || submitting.current) return
      ++input.current; setRecoveryFailure(false)
      const version = context.store.version
      if (!value.target || !drafts || !version) return
      // Empty reply and native Cancel are not new unpublished content.
      if (props.editor.isEmpty && !value.target.commentId) { if (record.current) { void drafts.clearOwn(record.current); record.current = undefined }; return }
      const content = nativeRichTextToProduct(props.editor.document as DocumentEditorBlock[], rich.current)
      record.current = drafts.write(record.current?.target ?? value.target, record.current?.version ?? version, content, composing.current, record.current) ?? record.current
      setRevision(value => value + 1)
    })
    return () => {
      active.current = false; ++input.current; stop(); stopEnter()
      if (original && guarded && !props.editor.prosemirrorView.isDestroyed && props.editor.getExtension(CommentEditorSubmitExtension) === guarded) props.editor.replaceExtension(guarded, original)
      value.close()
    }
  }, [context?.store, props.editor, threadId])
  const editable = useRef(props.editable)
  useLayoutEffect(() => {
    handle?.setEditable(props.editable)
    if (editable.current && !props.editable && record.current && drafts) { const value = record.current; record.current = undefined; void drafts.clearOwn(value) }
    editable.current = props.editable
  }, [handle, props.editable, drafts])
  useLayoutEffect(() => { recoveryOwner.current++; setRecoveryFailure(false) }, [handle, props.editable])
  const failure = useSyncExternalStore(handle?.subscribe ?? emptySubscribe, handle?.failure ?? (() => undefined))
  const target = handle?.target, t = DOCUMENT_EDITOR_MESSAGES[context?.locale ?? 'en']
  const candidates = target ? state.candidates.filter(value => sameCommentDraftTarget(value.target, target) && value.id !== record.current?.id) : []
  const recover = async (candidate: CommentDraftCandidate, operation?: CommentDraftOperation): Promise<CommentDraftRecord | undefined> => {
    if (!drafts || !target || !context?.store.version || !props.editable || composing.current || submitting.current || props.editor.prosemirrorView.composing) return
    context.store.beforeAction?.()
    const before = input.current, version = context.store.version, native = props.editor.prosemirrorState, position = context.getPositionToken?.()
    const own = record.current
    const owns = () => {
      operation?.signal?.throwIfAborted(); operation?.guard?.()
      context.store.beforeAction?.()
      if (!active.current || input.current !== before || context.store.version !== version || composing.current || submitting.current || !current.current.editable
        || props.editor.prosemirrorView.isDestroyed || props.editor.prosemirrorView.composing || props.editor.prosemirrorState.doc !== native.doc
        || props.editor.prosemirrorState.selection !== native.selection || context.getPositionToken?.() !== position || record.current !== own
        || context.store.draftTargetState(target) === 'unavailable') throw new Error('client-comment-composer-changed')
    }
    if (own && !await waitForDraft(drafts.confirm(own), operation?.signal)) return
    owns()
    const value = await drafts.recover(candidate, target, version, { signal: operation?.signal, guard: owns })
    if (!value) return
    owns()
    suppress.current = true
    try {
      props.editor.replaceBlocks(props.editor.document, productRichTextToNative(value.content, rich.current))
      const actual = nativeRichTextToProduct(props.editor.document as DocumentEditorBlock[], rich.current)
      if (JSON.stringify(actual) !== JSON.stringify(value.content)) throw new Error('client-comment-native-unverified')
      record.current = value; handle?.restoreBaseline(!isNewCommentDraft(candidate.target) ? candidate.target.baseline : undefined)
      ++input.current; setRevision(value => value + 1)
    } finally { suppress.current = false }
    if (!operation) await drafts.discard(candidate)
    return value
  }
  const discardActive = async (candidate: CommentDraftCandidate, operation?: CommentDraftOperation): Promise<boolean> => {
    const own = record.current, version = context?.store.version, before = input.current, native = props.editor.prosemirrorState, position = context?.getPositionToken?.()
    if (!drafts || !context || !target || !version || !own || own.id !== candidate.id || own.revision !== candidate.revision) return false
    const guard = () => {
      context.store.beforeAction?.()
      if (!active.current || !current.current.editable || context.store.version !== version || composing.current || submitting.current || input.current !== before || record.current !== own
        || props.editor.prosemirrorView.isDestroyed || props.editor.prosemirrorView.composing || props.editor.prosemirrorState.doc !== native.doc
        || props.editor.prosemirrorState.selection !== native.selection || context.getPositionToken?.() !== position) throw new Error('client-comment-composer-changed')
    }
    const saved = target.commentId ? context.store.threadSnapshot(target.threadId)?.comments.find(value => value.id === target.commentId && !value.deletedAt) : undefined
    if (target.commentId && !saved?.content) return false
    return discardNativeCommentDraft(drafts, candidate, operation, guard, () => {
      suppress.current = true
      try {
        props.editor.replaceBlocks(props.editor.document, saved?.content ? productRichTextToNative(saved.content, rich.current) : [{ type: 'paragraph', content: [] }])
        record.current = undefined; input.current++; handle?.restoreBaseline(saved ? commentDraftBaseline(saved) : undefined); setRevision(value => value + 1)
      } finally { suppress.current = false }
    })
  }
  useLayoutEffect(() => {
    if (!drafts || !target || !props.editable) return
    return drafts.registerComposer({ id: composerId.current, target,
      snapshot: () => { const available = active.current && current.current.editable && !submitting.current && !props.editor.prosemirrorView.isDestroyed; return { record: record.current, composing: composing.current || available && props.editor.prosemirrorView.composing, available } },
      targetState: () => context?.store.draftTargetState(target) ?? 'unavailable', restore: recover, discard: discardActive })
  }, [drafts, handle, props.editor, props.editable])
  const composition = (value: boolean) => {
    composing.current = value
    if (record.current && target && drafts && context?.store.version) {
      record.current = drafts.write(record.current.target, record.current.version, nativeRichTextToProduct(props.editor.document as DocumentEditorBlock[], rich.current), value, record.current) ?? record.current
      setRevision(value => value + 1)
    }
  }
  return <div data-comment-draft-editor={target ? JSON.stringify([target.threadId, target.commentId ?? null]) : undefined} aria-busy={state.pending || undefined}
    onCompositionStart={() => composition(true)} onCompositionEnd={() => composition(false)}>
    <MantineCommentEditor {...props} />
    {recoveryFailure && <PmNotice tone="warn">{t.commentRecoveryChanged}</PmNotice>}
    {failure && <PmNotice tone="danger">{failure === 'changed' ? t.commentChanged : t.commentUnavailable}</PmNotice>}
    {drafts && props.editable && <DraftChoices candidates={candidates} disabled={composing.current || submitting.current} onRecover={async candidate => { const captured = handle, owner = recoveryOwner.current; setRecoveryFailure(false); try { await recover(candidate) } catch { if (active.current && current.current.editable && currentHandle.current === captured && recoveryOwner.current === owner) setRecoveryFailure(true) } }} onDiscard={async candidate => { await drafts.discardProposal(candidate) }} />}
    {drafts && props.editable && state.failed && !context?.sidebar && <PmNotice tone="warn">{t.commentBackupFailed}</PmNotice>}
  </div>
}
