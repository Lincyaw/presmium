import { useEffect, useRef, useState } from 'react'
import { applyDocumentComponentAction, blockFirstText, blockSubtree, createDocumentParameterChanges, isRecord, randomUUID } from '@lincyaw/kernel'
import type { DocumentAnswer, DocumentBlock, EmbedBlock, JsonObject, PresmiumDocument, RichTextNode, TextBlock } from '@lincyaw/kernel'
import { PmButton, PmInput, PmNotice, PmSelect, PmSkeleton, PmTextarea } from '../components.tsx'
import { useMessages, useTreeMessages, useWorkbench, useWorkbenchState } from '../context.tsx'
import { effectiveOf } from '../effective-settings.ts'
import { PmSchemaForm } from '../schema-form/PmSchemaForm.tsx'
import type { Workbench } from '../workbench.ts'
import { WorkspaceServerError } from '../workspace-client.ts'
import { BlockNoteSurface } from './BlockNoteSurface.tsx'
import { componentDefinitionLabel } from './ComponentMaterials.tsx'
import { DOCUMENT_EDITOR_MESSAGES } from './messages.ts'
import { richNodeIds } from './projection.ts'
import { captureRichBaseline, createRichProjection, nativeRichTextToProduct, productRichTextToNative } from './rich-text.ts'
import { captureTableIdentities, seedTableIdentities } from './table-identities.ts'

type EditableBlock = Exclude<DocumentBlock, { type: 'embed' | 'container' }>
type Source = { answer: DocumentAnswer, blockId: string }
const same = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right)

async function readSource(workbench: Workbench, target: EmbedBlock['source'], signal?: AbortSignal): Promise<Source> {
  const visited = new Set<string>()
  for (let depth = 0; depth < 4; depth++) {
    const key = JSON.stringify([target.document, target.block]), directory = workbench.tree.dirOf(target.document)
    if (directory === undefined || visited.has(key)) break
    visited.add(key)
    const answer = await workbench.client.readDocument(directory, signal)
    const block = answer.content.blocks[target.block]
    if (answer.content.id !== target.document || !block) break
    if (block.type !== 'embed') return { answer, blockId: block.id }
    target = block.source
  }
  throw new Error('synced-source-changed')
}

function editable(block: DocumentBlock): block is EditableBlock {
  return block.type !== 'embed' && block.type !== 'container' && (block.type !== 'code' || block.value !== undefined)
}

function editValue(block: EditableBlock) {
  switch (block.type) {
    case 'text': return block.content
    case 'code': return block.value
    case 'image': return [block.assetId, block.alt]
    case 'component': return [block.definitionId, block.parameters]
  }
}

/** Transfer only the editable fields to the latest canonical source, preserving sibling edits. */
function editedSource(document: PresmiumDocument, original: EditableBlock, draft: EditableBlock): PresmiumDocument | undefined {
  const block = document.blocks[original.id]
  if (!block || !editable(block) || block.type !== original.type) throw new Error('synced-source-changed')
  if (same(editValue(block), editValue(draft))) return undefined
  if (!same(editValue(block), editValue(original))) throw new Error('synced-source-changed')
  if (block.type === 'component' && draft.type === 'component') {
    const changes = createDocumentParameterChanges(block.parameters, draft.parameters)
    return applyDocumentComponentAction(document, { type: 'component.parameters.patch', blockId: block.id, changes }).content
  }
  let edited: EditableBlock
  if (block.type === 'text' && draft.type === 'text') {
    const content = draft.content, reveal = block.reveal
    const ids = reveal && richNodeIds(content)
    edited = { ...block, content, ...reveal && ids ? { reveal: { ...reveal, order: reveal.order.filter(id => ids.has(id)) } } : {} }
  } else if (block.type === 'code' && draft.type === 'code') edited = { ...block, value: draft.value }
  else if (block.type === 'image' && draft.type === 'image') {
    if (draft.assetId && document.assets[draft.assetId]?.kind !== 'image') throw new Error('synced-source-changed')
    edited = { ...block, alt: draft.alt }
    if (draft.assetId) edited.assetId = draft.assetId
    else delete edited.assetId
  } else throw new Error('synced-source-changed')
  return { ...document, blocks: { ...document.blocks, [block.id]: edited } }
}

function SyncedTextEditor({ block, lang, disabled, onChange, onError, onComposition }: {
  block: TextBlock, lang?: string, disabled: boolean, onChange(content: RichTextNode[]): void, onError(): void, onComposition(value: boolean): void,
}) {
  const locale = useWorkbenchState(state => state.locale), workbench = useWorkbench()
  const [binding] = useState(() => {
    const projection = createRichProjection(), initial = productRichTextToNative(block.content, projection)
    return { projection, initial: initial.length ? initial : [{ type: 'paragraph' as const, content: [] }] }
  })
  return <BlockNoteSurface identity={block.id} initialContent={binding.initial} locale={locale} contentLang={lang} readOnly={disabled} richTextOnly
    nodeViews={{ mathEditor: workbench.client.mathEditor }} onComposition={onComposition}
    onReady={editor => {
      if (!editor) return
      seedTableIdentities(editor, binding.projection); captureRichBaseline(editor.document, binding.projection)
    }} onChange={(blocks, editor) => {
      try {
        captureTableIdentities(editor, binding.projection)
        onChange(nativeRichTextToProduct(blocks, binding.projection))
      } catch { onError() }
    }} />
}

export function SyncedBlockEditor({ target, disabled, onClose }: { target: EmbedBlock['source'], disabled: boolean, onClose(): void }) {
  const workbench = useWorkbench(), t = useTreeMessages(), labels = useMessages()
  const locale = useWorkbenchState(state => state.locale), text = DOCUMENT_EDITOR_MESSAGES[locale]
  const [source, setSource] = useState<Source>(), [picked, setPicked] = useState<string>()
  const [draft, setDraft] = useState<EditableBlock>(), [valid, setValid] = useState(true), [composing, setComposing] = useState(false)
  const [loading, setLoading] = useState(true), [saving, setSaving] = useState(false), [failure, setFailure] = useState<string>()
  const active = useRef(false), flight = useRef(false)
  const panel = useRef<HTMLElement>(null)
  useEffect(() => {
    active.current = true
    const controller = new AbortController()
    void readSource(workbench, target, controller.signal).then(value => {
      if (!controller.signal.aborted) { setSource(value); setLoading(false) }
    }, () => {
      if (!controller.signal.aborted) { setFailure(t.syncedFailed); setLoading(false) }
    })
    return () => { active.current = false; controller.abort() }
  }, [workbench, target.document, target.block])
  const options = source ? Object.values(blockSubtree(source.answer.content, source.blockId) ?? {}).filter(editable) : []
  const original = options.find(block => block.id === picked) ?? options[0], value = draft ?? original
  useEffect(() => {
    if (!source) return
    panel.current?.querySelector<HTMLElement>('[contenteditable="true"], input:not([disabled]), textarea:not([disabled]), select:not([disabled])')?.focus()
  }, [source])
  const dirty = Boolean(original && draft && !same(editValue(original), editValue(draft)))
  useEffect(() => {
    if (!dirty) return
    const prevent = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = '' }
    window.addEventListener('beforeunload', prevent)
    return () => window.removeEventListener('beforeunload', prevent)
  }, [dirty])
  const save = async () => {
    if (!source || !original || !draft || !dirty || composing || !valid || disabled || flight.current) return
    flight.current = true; setSaving(true); setFailure(undefined)
    try {
      if (workbench.getState().document === source.answer.document) await workbench.flushPendingEdits()
      const current = await readSource(workbench, target)
      if (current.answer.content.id !== source.answer.content.id || current.blockId !== source.blockId
        || !Object.hasOwn(blockSubtree(current.answer.content, current.blockId) ?? {}, original.id)) throw new Error('synced-source-changed')
      if (original.type === 'component' && !same(source.answer.content.definitions[original.definitionId], current.answer.content.definitions[original.definitionId])) throw new Error('synced-source-changed')
      const replacement = editedSource(current.answer.content, original, draft)
      if (replacement) {
        const id = randomUUID(), answer = await workbench.client.changeDocument(current.answer.document, { id, baseDocumentVersion: current.answer.version, replacement })
        if (answer.changeId !== id || answer.content.id !== current.answer.content.id) throw new Error('synced-save-unconfirmed')
      }
      workbench.tree.invalidateLinks()
      workbench.tree.toast(labels.saved)
      if (active.current) onClose()
    } catch (error) {
      if (active.current) setFailure(error instanceof WorkspaceServerError && error.status === 409 || error instanceof Error && error.message === 'synced-source-changed' ? t.syncedEditConflict : text.saveFailure)
    } finally { flight.current = false; if (active.current) setSaving(false) }
  }
  const blocked = disabled || saving
  const definition = source && original?.type === 'component' ? source.answer.content.definitions[original.definitionId] : undefined
  const change = (next: EditableBlock, checked = true) => { setDraft(next); setValid(checked); setFailure(undefined) }
  return <section ref={panel} className="pm-document-editor__synced-edit" aria-label={t.editSyncedBlock} aria-busy={loading || saving || undefined} onKeyDown={event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') { event.preventDefault(); event.stopPropagation(); void save() }
  }}>
    {loading && <PmSkeleton shape="list" label={t.syncedLoading} />}
    {failure && <PmNotice tone="danger">{failure}</PmNotice>}
    {source && !original && <PmNotice>{t.syncedEditUnavailable}</PmNotice>}
    {options.length > 1 && <PmSelect label={t.chooseBlock} value={original?.id ?? ''} disabled={blocked || dirty || composing} onChange={event => {
      setPicked(event.target.value); setDraft(undefined); setValid(true)
    }}>{options.map((block, index) => <option key={block.id} value={block.id}>{blockFirstText(source!.answer.content, block.id).slice(0, 64) || t.placeIndex(index + 1)}</option>)}</PmSelect>}
    {source && original?.type === 'text' && <SyncedTextEditor key={original.id} block={original} lang={effectiveOf(source.answer.content, source.answer.inherited).metadata.lang}
      disabled={blocked} onChange={content => change({ ...original, content })} onError={() => { setValid(false); setFailure(text.adapterError) }} onComposition={setComposing} />}
    {value?.type === 'code' && <PmTextarea label={t.syncedCode} value={value.value ?? ''} disabled={blocked} onChange={event => change({ ...value, value: event.target.value })} />}
    {source && value?.type === 'image' && <>
      <PmSelect label={t.syncedImage} value={value.assetId ?? ''} disabled={blocked} onChange={event => change({ ...value, assetId: event.target.value || undefined })}>
        <option value="">{t.syncedImageEmpty}</option>
        {Object.values(source.answer.content.assets).filter(asset => asset.kind === 'image').map(asset => <option key={asset.id} value={asset.id}>{asset.title ?? asset.location}</option>)}
      </PmSelect>
      <PmInput label={t.syncedImageDescription} value={value.alt} disabled={blocked} onChange={event => change({ ...value, alt: event.target.value })} />
    </>}
    {value?.type === 'component' && definition && <PmSchemaForm key={value.id} schema={definition.parameterSchema} value={value.parameters}
      label={componentDefinitionLabel(definition)} locale={locale} disabled={blocked} onComposition={setComposing}
      onValidationChange={checked => setValid(checked.valid)} onChange={(parameters, checked) => {
        if (isRecord(parameters)) change({ ...value, parameters: parameters as JsonObject }, checked.valid)
      }} />}
    <div className="pm-document-editor__synced-edit-actions">
      <PmButton small disabled={saving} onClick={onClose}>{labels.cancel}</PmButton>
      <PmButton small variant="primary" disabled={blocked || !dirty || composing || !valid} loading={saving} onClick={() => void save()}>{labels.save}</PmButton>
    </div>
  </section>
}
