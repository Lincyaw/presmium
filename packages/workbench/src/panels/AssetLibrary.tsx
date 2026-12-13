import { useEffect, useRef, useState } from 'react'
import { randomUUID } from '@lincyaw/kernel'
import type { Asset, PresmiumDocument } from '@lincyaw/kernel'
import { PmButton, PmDrawer, PmIcon, PmIconButton, PmNotice, PmSegmented } from '../components.tsx'
import { useMessages, useWorkbench } from '../context.tsx'
import type { DocumentEditorInput, NativeDocumentEditor } from '../document-editor/schema.tsx'

const formats = { image: 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml,image/bmp', audio: 'audio/*', video: 'video/mp4,video/webm' }
type Kind = keyof typeof formats
type MediaAsset = Asset & { kind: Kind }

function firstPage(doc: PresmiumDocument, asset: Asset) {
  const visit = (id: string): boolean => {
    const block = doc.blocks[id]
    if (block?.type === 'image') return block.assetId === asset.id
    if (block?.type === 'component' && block.parameters.src === asset.location) return true
    return (block?.type === 'container' || block?.type === 'component') && Boolean(block.children?.some(visit))
  }
  return 1 + doc.sectionOrder.findIndex(id => doc.sections[id]?.children.some(visit)
    || doc.production.mediaClips.some(clip => clip.assetId === asset.id && doc.steps[clip.attachment.stepId]?.sectionId === id))
}

function AssetDetails({ asset, url, page }: { asset: MediaAsset, url: string, page: number }) {
  const t = useMessages()
  const [details, setDetails] = useState('')
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const controller = new AbortController()
    const media = asset.kind === 'image' ? new Image() : document.createElement(asset.kind)
    let objectURL: string | undefined
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      const show = (src: string, bytes?: number) => {
        if (media instanceof HTMLImageElement) {
          media.onload = () => setDetails([`${media.naturalWidth} × ${media.naturalHeight}`, bytes && `${Math.ceil(bytes / 1024)} KiB`].filter(Boolean).join(' · '))
        } else {
          media.preload = 'metadata'
          media.onloadedmetadata = () => {
            const tenths = Math.round(media.duration * 10)
            const time = Number.isFinite(tenths) ? `${String(Math.floor(tenths / 600)).padStart(2, '0')}:${(tenths % 600 / 10).toFixed(1).padStart(4, '0')}` : ''
            setDetails([time, media instanceof HTMLVideoElement && `${media.videoWidth} × ${media.videoHeight}`].filter(Boolean).join(' · '))
          }
        }
        media.src = src
      }
      // A streamed WAV may have no seekable duration until the browser knows its length.
      if (asset.kind === 'video') show(url)
      else void fetch(url, { signal: controller.signal }).then(async response => {
        if (!response.ok) return
        const blob = await response.blob()
        if (controller.signal.aborted) return
        objectURL = URL.createObjectURL(blob)
        show(objectURL, blob.size)
      }).catch(() => {})
    })
    observer.observe(ref.current!)
    return () => {
      observer.disconnect()
      controller.abort()
      media.onload = media.onloadedmetadata = null
      media.removeAttribute('src')
      if (media instanceof HTMLMediaElement) media.load()
      if (objectURL) URL.revokeObjectURL(objectURL)
    }
  }, [url, asset.kind])
  return <span ref={ref} className="pm-ui-card__hint">{[details || t.assetKinds[asset.kind], page > 0 && t.assetUsed(page)].filter(Boolean).join(' · ')}</span>
}

export function AssetLibrary({ identity, directory, content, editor, anchor, onClose }: {
  identity: string, directory: string, content: PresmiumDocument, editor: NativeDocumentEditor, anchor: string, onClose(): void
}) {
  const t = useMessages(), workbench = useWorkbench()
  const [kind, setKind] = useState<Kind | 'all'>('all')
  const [selected, select] = useState<string>()
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)
  const file = useRef<HTMLInputElement>(null), upload = useRef<AbortController>()
  useEffect(() => () => upload.current?.abort(), [])
  const assets = Object.values(content.assets).filter((a): a is MediaAsset => a.kind !== 'file' && !/^(?:[a-z][a-z\d+.-]*:|\/)/i.test(a.location))
  const items = assets.filter(a => kind === 'all' || a.kind === kind)
  const choice = items.find(a => a.id === selected) ?? items[0]
  const importAsset = async (value: File) => {
    const controller = upload.current = new AbortController()
    setError(undefined)
    setBusy(true)
    try {
      let assetId: string | undefined
      if (value.type.startsWith('audio/')) {
        await workbench.flushPendingEdits(controller.signal)
        const version = workbench.getState().authoring?.version
        if (!version) throw new Error()
        assetId = (await workbench.production.ensureAudio(value, { identity, version }, controller.signal)).inspection.assetId
      } else {
        const location = await workbench.importDocumentImage(value, identity, controller.signal, value.type.startsWith('video/') ? 'video' : 'image')
        assetId = Object.values(workbench.getDocument(identity)?.assets ?? {}).find(a => a.location === location)?.id
      }
      controller.signal.throwIfAborted()
      const asset = assetId && workbench.getDocument(identity)?.assets[assetId]
      if (!asset) throw new Error()
      if (asset.kind !== kind) setKind('all')
      select(asset.id)
    } catch { if (!controller.signal.aborted) setError(t.assetFailure) }
    finally { if (!controller.signal.aborted) setBusy(false) }
  }
  const insert = () => {
    if (!choice) return
    try {
      if (!editor.isEditable || !editor.getBlock(anchor) || workbench.getDocument(identity)?.assets[choice.id]?.location !== choice.location) throw new Error()
      const id = randomUUID(), name = choice.title ?? choice.location.split('/').at(-1) ?? ''
      const block: DocumentEditorInput = choice.kind === 'image' ? { id, type: 'image', props: { url: choice.location, name } }
        : { id, type: 'presmiumAtom', props: { kind: 'component', entityId: id, label: name, mediaAsset: choice.id } }
      const current = editor.getBlock(anchor)!
      if (current.type === 'paragraph' && current.content.length === 0 && !current.children.length) editor.replaceBlocks([current], [block])
      else editor.insertBlocks([block], current, 'after')
      onClose()
      requestAnimationFrame(() => editor.focus())
    } catch { setError(t.assetInsertFailure) }
  }
  return <PmDrawer open label={t.assetLibrary} onClose={onClose}>
    <header className="pm-ui-drawer__header"><h2 className="pm-ui-drawer__title">{t.assetLibrary}</h2><PmIconButton icon="close" tooltip={false} label={t.close} onClick={onClose} /></header>
    <div className="pm-ui-drawer__body">
      <div className="pmw-asset-library">
        <span className="pm-ui-card__hint">{t.assetCount(assets.length)}</span>
        <PmSegmented label={t.assetLibrary} value={kind} options={(['all', 'image', 'audio', 'video'] as const).map(value => ({ value, label: t.assetKinds[value] }))} equal onChange={value => setKind(value as Kind | 'all')} disabled={busy} />
        <input hidden ref={file} type="file" accept={kind === 'all' ? Object.values(formats).join(',') : formats[kind]} onChange={event => {
          const value = event.target.files?.[0]
          event.target.value = ''
          if (value) void importAsset(value)
        }} />
        <button type="button" className="pm-ui-account-row" disabled={busy} onClick={() => file.current?.click()}>
          <span className="pm-ui-card__icon"><PmIcon name="upload" /></span>
          <span>{t.assetImport}<span className="pm-ui-card__hint">{t.assetChoose}</span></span><PmIcon name="chevron-right" />
        </button>
        {error && <PmNotice tone="danger">{error}</PmNotice>}
        {items.map(asset => <button key={asset.id} className="pm-ui-account-row" type="button" data-current={choice === asset || undefined} aria-pressed={choice === asset} onClick={() => select(asset.id)}>
          <span className="pm-ui-card__icon"><PmIcon name={asset.kind} /></span>
          <span>{asset.title || asset.location.split('/').at(-1)}<AssetDetails asset={asset} page={firstPage(content, asset)} url={workbench.client.documentAssetURL(directory, asset.id)} /></span>
          <PmIcon name={choice === asset ? 'check' : 'chevron-right'} />
        </button>)}
        <div><PmButton small variant="primary" loading={busy} disabled={!choice || busy} onClick={insert}>{t.assetInsert}</PmButton></div>
      </div>
    </div>
  </PmDrawer>
}
