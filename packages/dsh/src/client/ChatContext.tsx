import { useEffect, useRef, useState } from 'react'
import { PmButton, PmIcon, PmIconButton, PmSelect, useWorkbench, useWorkbenchState } from '@lincyaw/workbench'
import { useClientMessages } from './messages.ts'

type Group = 'contextPage' | 'contextFiles' | 'contextComments' | 'contextLinks'
type Item = { label: string, value: string }

function excerpt(node: unknown): string {
  if (Array.isArray(node)) return node.map(excerpt).join('')
  if (!node || typeof node !== 'object') return ''
  if ('text' in node && typeof node.text === 'string') return node.text
  return 'content' in node ? excerpt(node.content) : ''
}

/** Only visible references are appended to the editable question. No file bodies go into the prompt here. */
export function ChatContext({ close, apply }: { close(): void, apply(value: string): void }) {
  const workbench = useWorkbench(), t = useClientMessages(workbench)
  const { document, authoring, position } = useWorkbenchState(state => state)
  const content = authoring?.content
  const [group, setGroup] = useState<Group>('contextPage')
  const [chosen, setChosen] = useState<Partial<Record<Group, Item>>>({})
  const [page, setPage] = useState(position?.section ?? content?.sectionOrder[0] ?? '')
  const [files, setFiles] = useState<Item[]>([])
  const [references, setReferences] = useState<Item[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const [revision, refresh] = useState(0)
  const upload = useRef<HTMLInputElement>(null)
  const client = workbench.client
  useEffect(() => {
    setError(false)
    if (!content || document === undefined || (group !== 'contextFiles' && group !== 'contextLinks')) return
    const controller = new AbortController(), signal = controller.signal
    setBusy(true)
    const load = async () => {
      if (group === 'contextFiles') {
        const answer = await client.readDocumentMaterials?.(document, signal)
        if (!signal.aborted) setFiles((answer?.files ?? []).map(value => ({ label: value.split('/').at(-1)!, value })))
      } else {
        const links = await client.readDocumentLinks?.(content.id, signal)
        const items = new Map<string, Item>()
        for (const link of links?.outgoing ?? []) {
          if (!link.missing && !link.trashed) items.set(link.target.document, { label: link.title, value: link.target.document })
        }
        if (!signal.aborted) setReferences([...items.values()])
      }
    }
    void load().catch(() => { if (!signal.aborted) setError(true) }).finally(() => { if (!signal.aborted) setBusy(false) })
    return () => controller.abort()
  }, [document, content?.id, group, revision, client])
  const addFiles = async (uploads: File[]) => {
    if (!client.addDocumentMaterials || !uploads.length || document === undefined) return
    setBusy(true)
    try {
      const result = await client.addDocumentMaterials(document, uploads)
      const value = result.files[0]
      if (value) setChosen(previous => ({ ...previous, contextFiles: { value, label: value.split('/').at(-1)! } }))
      refresh(value => value + 1)
    } catch { setError(true) }
    finally { setBusy(false) }
  }
  const pages = (content?.sectionOrder ?? []).map((value, index) => ({ value, label: (index + 1) + ' · ' + (content?.sections[value]?.title || t.contextPage) }))
  const comments = Object.values(content?.comments ?? {}).filter(thread => !thread.deletedAt && !thread.resolved)
    .map(thread => ({ value: thread.id, label: excerpt(thread.comments.find(comment => !comment.deletedAt)?.content).slice(0, 60) || thread.id }))
  const items = { contextPage: pages, contextFiles: files, contextComments: comments, contextLinks: references }
  const selected = { ...chosen, contextPage: pages.find(item => item.value === page) }
  const groups = [['contextPage', 'document'], ['contextFiles', 'folder'], ['contextComments', 'comment'], ['contextLinks', 'reference']] as const
  const parts = groups.flatMap(([key]) => {
    const item = selected[key]
    if (!item) return []
    const value = key === 'contextFiles' && document ? `${document}/${item.value}` : item.value
    return [t[key] + ' · ' + item.label + ' (' + value + ')']
  })
  return <section className="pm-ui-float pmw-dock__card pmw-dock__context" aria-label={t.attachContext}>
    <div className="pmw-dock__line"><span>{t.attachContext}</span><PmIconButton small icon="close" label={t.close} onClick={close} /></div>
    <div className="pmw-dock__choices">{groups.map(([key, icon]) =>
      <PmButton key={key} small icon={icon} disabled={busy} aria-pressed={group === key} onClick={() => setGroup(key)}>
        {t[key]}{selected[key] && <PmIcon name="check" />}
      </PmButton>)}</div>
    {busy ? <span role="status">{t.contextLoading}</span> : error ? <div className="pmw-dock__line">
      <span role="alert">{t.contextIssue}</span><PmButton small onClick={() => refresh(value => value + 1)}>{t.contextRetry}</PmButton>
    </div> : !items[group].length ? <span>{t.contextEmpty}</span> : <PmSelect label={t[group]} labelHidden value={selected[group]?.value ?? ''} onChange={event => {
      const value = event.target.value
      if (group === 'contextPage') setPage(value)
      else setChosen({ ...chosen, [group]: items[group].find(item => item.value === value) })
    }}>
      <option value="">{t[group]}</option>
      {items[group].map(item => <option key={item.value} value={item.value}>{item.label}</option>)}
    </PmSelect>}
    <div className="pmw-dock__line">
      {group === 'contextFiles' && client.addDocumentMaterials && <>
        <input type="file" hidden multiple ref={upload} onChange={event => { void addFiles(Array.from(event.target.files ?? [])); event.target.value = '' }} />
        <PmButton small variant="text" icon="upload" disabled={busy} onClick={() => upload.current?.click()}>{t.contextAdd}</PmButton>
      </>}
      {group === 'contextPage' && content?.sections[page]?.stepOrder.some(id => content.steps[id]?.narrationIds.length) &&
        <PmButton small variant="text" icon="search" onClick={() => apply([t.checkRequest, ...parts].join('\n'))}>{t.scriptCheck}</PmButton>}
      <span>{t.contextEdited} {parts.length}</span>
      <PmButton small onClick={close}>{t.cancelChat}</PmButton>
      <PmButton small variant="primary" disabled={busy || !parts.length} onClick={() => apply(parts.join('\n'))}>{t.contextApply}</PmButton>
    </div>
  </section>
}
