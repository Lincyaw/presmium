import { useEffect, useRef, useState } from 'react'
import { DOCUMENT_IMPORT_MAX_BYTES, DOCUMENT_IMPORT_MAX_FILES } from '@lincyaw/kernel'
import type { DocumentImportAnswer } from '@lincyaw/kernel'
import { PmButton, PmDialog, PmIcon, PmNotice } from '../components.tsx'
import { useMessages, useWorkbench, useWorkbenchState } from '../context.tsx'
import { previewImport } from '../import-preview.ts'
import { IMPORT_MESSAGES } from '../import-messages.ts'
import { WorkspaceServerError } from '../workspace-client.ts'

/** File objects stay local to the dialog until the author submits one import. */
export function DocumentImportDialog({ onClose, onImported }: { onClose(): void, onImported(answer: DocumentImportAnswer): void }) {
  const t = useMessages()
  const m = IMPORT_MESSAGES[useWorkbenchState(state => state.locale)]
  const workbench = useWorkbench()
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof previewImport>>>()
  const [reading, setReading] = useState(false)
  const files = preview?.files ?? []
  const count = preview?.rows.filter(row => !row.issue).length ?? 0
  const [working, setWorking] = useState(false)
  const [failure, setFailure] = useState<string>()
  const input = useRef<HTMLInputElement>(null), directory = useRef<HTMLInputElement | null>(null)
  const controller = useRef<AbortController>()
  const legacy = files.filter(file => /\.(?:doc|ppt|pps)$/i.test(file.name)).length
  const onlyLegacy = legacy > 0 && legacy === files.length
  useEffect(() => () => controller.current?.abort(), [])
  const select = async (list: FileList | null) => {
    const selected = [...list ?? []].filter(file => !(file.webkitRelativePath || file.name).split('/').some(part => ['.git', '.presmium', 'node_modules', 'dist'].includes(part)))
    if (!selected.length) return
    setPreview(undefined)
    if (selected.length > DOCUMENT_IMPORT_MAX_FILES || selected.reduce((sum, file) => sum + file.size, 0) > DOCUMENT_IMPORT_MAX_BYTES) {
      setFailure(m.errors['document-import-limit'])
      return
    }
    setReading(true)
    setFailure(undefined)
    try {
      const result = await previewImport(selected)
      if (result.rows.length) setPreview(result)
      else setFailure(m.errors[selected.some(file => /\.(doc|ppt|pps)$/i.test(file.name)) ? 'document-import-legacy' : 'document-import-empty'])
    } catch { setFailure(m.failed) }
    finally { setReading(false) }
  }
  const submit = async () => {
    if (working || !files.length) return
    const pending = controller.current = new AbortController()
    setWorking(true); setFailure(undefined)
    try {
      const answer = await workbench.importDocuments(files, pending.signal)
      onImported(answer)
    } catch (error) {
      if (!pending.signal.aborted) {
        const code = error instanceof WorkspaceServerError ? error.answer.error : error instanceof Error ? error.message : undefined
        setFailure(code ? (m.errors as Record<string, string>)[code] ?? m.failed : m.failed)
      }
    } finally { if (!pending.signal.aborted) setWorking(false) }
  }
  return (
    <PmDialog open compact label={preview ? m.review : m.title} closeLabel={t.close} name="pmw-operation" busy={working} onClose={onClose}>
      <form className="pmw-operation" onSubmit={event => { event.preventDefault(); void submit() }}>
        {!preview && <><p>{m.description}</p><p className="pmw-muted">{m.images} {m.limits}</p></>}
        <input ref={input} type="file" multiple hidden accept=".pptx,.docx,.md,.markdown,.ppt,.doc,image/*" onChange={event => { select(event.currentTarget.files); event.currentTarget.value = '' }} />
        <input ref={element => { directory.current = element; element?.setAttribute('webkitdirectory', '') }} type="file" multiple hidden onChange={event => { select(event.currentTarget.files); event.currentTarget.value = '' }} />
        {preview ? <>
          <p role="status">{preview.native ? m.summary(preview.rows.length, count) : m.selected(files.length)}</p>
          <ul className="pmw-materials__files">{preview.rows.map((row, index) => (
            <li className="pm-ui-account-row" key={index}>
              <PmIcon name={row.issue ? 'warning' : 'document'} />
              <span>{row.title}<span className="pm-ui-card__hint">{row.issue ? m[row.issue] : row.detail && m.detail(...row.detail)}</span></span>
              {!row.issue && <span>{m.ready}</span>}
            </li>
          ))}</ul>
        </> : <div className="pmw-operation__actions">
          <PmButton icon="folder" loading={reading} onClick={() => directory.current?.click()}>{m.folder}</PmButton>
          <PmButton icon="upload" disabled={reading} onClick={() => input.current?.click()}>{m.files}</PmButton>
        </div>}
        {legacy > 0 && !failure && <PmNotice tone="warn">{onlyLegacy ? m.errors['document-import-legacy'] : m.legacySelected(legacy)}</PmNotice>}
        {failure && <PmNotice tone="danger">{failure}</PmNotice>}
        <div className="pmw-operation__actions">
          {preview && <PmButton disabled={working} onClick={() => { setPreview(undefined); setFailure(undefined) }}>{m.reselect}</PmButton>}
          <PmButton disabled={working} onClick={onClose}>{t.cancel}</PmButton>
          {preview && <PmButton type="submit" variant="primary" loading={working} disabled={!files.length || onlyLegacy}>{m.confirm(count)}</PmButton>}
        </div>
      </form>
    </PmDialog>
  )
}
