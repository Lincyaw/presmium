import { useEffect, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import type { BlockPreviewCommand, ComponentBlock, ComponentPreview, Definition, ResolvedBlockStep, Section } from '@lincyaw/kernel'
import { PmButton, PmSkeleton } from '../components.tsx'
import { useWorkbench, useWorkbenchState } from '../context.tsx'
import { prepareDocumentPreview } from '../document-preview.ts'
import { DOCUMENT_EDITOR_MESSAGES } from './messages.ts'

interface Instance {
  block: ComponentBlock
  definition: Definition
  section: Section
  states: ResolvedBlockStep[]
  step: number
  progress: number
  onReady?(blockId: string): void
}

/** Keep the document runtime mounted while the author edits an unplaced instance or changes its step. */
export function ComponentRuntime(props: Instance) {
  const { client } = useWorkbench()
  const source = useWorkbenchState(state => state.authoring)
  const directory = useWorkbenchState(state => state.document)
  const dark = useWorkbenchState(state => state.isDark)
  const t = DOCUMENT_EDITOR_MESSAGES[useWorkbenchState(state => state.locale)]
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)
  const [snapshot, setSnapshot] = useState<{ src: string, origin: string, revision: string }>()
  const { version, fingerprint, projectRevision } = source ?? {}
  const blockId = props.block.id, definitionId = props.definition.id
  useEffect(() => {
    setSnapshot(undefined)
    setFailed(false)
    if (directory === undefined || !version || !fingerprint) { setFailed(true); return }
    let active = true
    void prepareDocumentPreview(client, { directory, version, fingerprint, project: projectRevision ?? 0 }, attempt > 0).then(({ address, revision }) => {
      if (!active) return
      const url = new URL(address)
      url.searchParams.set('presmium-block', blockId)
      url.searchParams.set('presmium-definition', definitionId)
      url.searchParams.set('presmium-appearance', dark ? 'dark' : 'light')
      url.searchParams.set('presmium-block-refresh', `${version}:${projectRevision ?? 0}:${attempt}`)
      setSnapshot({ src: url.href, origin: url.origin, revision })
    }, () => { if (active) setFailed(true) })
    return () => { active = false }
  }, [client, directory, version, fingerprint, projectRevision, blockId, definitionId, dark, attempt])

  useEffect(() => { if (failed) props.onReady?.(blockId) }, [failed, props.onReady, blockId])
  if (failed) return <p role="alert">{t.previewFailure} <PmButton small icon="refresh" onClick={() => setAttempt(value => value + 1)}>{t.previewRetry}</PmButton></p>
  if (!snapshot || directory === undefined) return <PmSkeleton shape="preview" label={t.previewLoading} />
  return <ComponentFrame key={snapshot.src} {...props} {...snapshot} directory={directory} title={t.previewTitle} fail={setFailed} />
}

function ComponentFrame({ block, definition, section, states, step, progress, onReady, directory, src, origin, revision, title, fail }: Instance & {
  directory: string, src: string, origin: string, revision: string, title: string, fail(value: boolean): void
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [connected, setConnected] = useState(false)
  const [ready, setReady] = useState(false)
  const [height, setHeight] = useState<number>()
  const blockId = block.id
  useEffect(() => {
    const timeout = setTimeout(() => fail(true), 30_000)
    const report = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.origin !== origin) return
      const value = event.data
      if (value?.type !== 'presmium:block-preview' || value.document !== directory || value.blockId !== blockId) return
      if (value.revision !== revision || value.status === 'failed') { fail(true); return }
      if (Number.isFinite(value.height)) setHeight(Math.max(1, Math.min(value.height, 4096)))
      if (value.status === 'ready') {
        setConnected(true)
        if (value.rendered) { clearTimeout(timeout); setReady(true) }
      }
    }
    window.addEventListener('message', report)
    return () => { clearTimeout(timeout); window.removeEventListener('message', report) }
  }, [directory, blockId, revision, origin, fail])
  useEffect(() => { if (ready) onReady?.(blockId) }, [ready, onReady, blockId])
  useEffect(() => {
    if (!connected) return
    const update: ComponentPreview = { type: 'presmium:component-preview', document: directory, blockId, revision, definitionId: definition.id,
      sectionId: section.id, title: section.title, stepIds: section.stepOrder, states, parameters: block.parameters }
    frame.current?.contentWindow?.postMessage(update, origin)
  }, [connected, directory, blockId, revision, definition.id, section, states, block.parameters, origin])
  useEffect(() => {
    if (!connected || !section.stepOrder[step]) return
    const command: BlockPreviewCommand = { type: 'presmium:block-preview-command', action: 'seek', document: directory, blockId, revision,
      sectionId: section.id, stepId: section.stepOrder[step]!, navigation: String(step), progress }
    frame.current?.contentWindow?.postMessage(command, origin)
  }, [connected, directory, blockId, revision, section, step, progress, origin])
  return <section className="pm-ui-block-preview" data-inline="" data-block-preview={blockId} data-status={ready ? 'ready' : 'loading'}>
    <div className="pm-ui-block-preview__viewport" style={height === undefined ? undefined : { '--pm-block-content-height': `${height}px` } as CSSProperties}>
      <iframe ref={frame} className="pm-ui-block-preview__frame" src={src} title={title} sandbox="allow-scripts allow-same-origin" />
    </div>
  </section>
}
