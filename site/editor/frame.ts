import { PREVIEW_PARAM, PREVIEW_SLIDE_FIT_PARAM, previewEnvelope, toBlockPreviewPlaybackCancelled, toBlockPreviewPlaybackRequest, toBlockPreviewPosition, toPreviewReport, toSlideFitAnswer } from '@lincyaw/kernel'
import type { Payload } from './project.ts'
import './frame.css'

declare global {
  interface Window {
    pagesPreview?(revision: string): Promise<Payload>
  }
}

// Studio checks the origin of its preview. Only this relay shares it. Project code
// gets a snapshot in an opaque origin and can report playback, never author edits.
const frame = document.querySelector('iframe')!
const params = new URLSearchParams(location.search)
const revision = params.get('revision')!
const nonce = params.get(PREVIEW_PARAM)
const fit = params.get(PREVIEW_SLIDE_FIT_PARAM)
const block = params.get('presmium-block')
const send = (data: unknown) => parent.postMessage(data, location.origin)
if (nonce) addEventListener('focus', () => requestAnimationFrame(() => {
  if (document.hasFocus()) frame.contentWindow?.focus()
}))
let connected = false
addEventListener('message', async ({ source, data, origin }) => {
  if (source === parent && origin === location.origin) {
    frame.contentWindow?.postMessage(data, '*')
    return
  }
  if (source !== frame.contentWindow || origin !== 'null') return
  if (!connected && data === 'presmium:viewer-ready') {
    connected = true
    const channel = new MessageChannel()
    frame.contentWindow!.postMessage('snapshot', '*', [channel.port2])
    try { channel.port1.postMessage(await parent.pagesPreview!(revision)) }
    catch {
      // A newer edit can retire this revision while the frame is loading.
      if (block) send({ type: 'presmium:block-preview', blockId: block, revision, document: params.get('directory'), status: 'failed' })
    } finally { channel.port1.close() }
    return
  }
  if (fit) {
    const answer = toSlideFitAnswer(data, fit)
    if (answer) send(answer)
  } else if (block && data?.blockId === block && data.revision === revision) {
    if (data.type === 'presmium:block-preview') send({ type: data.type, blockId: block, revision, document: data.document, height: data.height, status: data.status })
    else {
      const report = toBlockPreviewPosition(data) ?? toBlockPreviewPlaybackRequest(data) ?? toBlockPreviewPlaybackCancelled(data)
      if (report) send(report)
    }
  } else if (nonce) {
    const report = toPreviewReport(data, nonce)
    if (report?.type === 'ready' && document.hasFocus()) frame.contentWindow?.focus()
    if (report && ['ready', 'position', 'presentation-action', 'playback-paused', 'playback-request', 'flushed', 'activity', 'picked', 'selection', 'rect'].includes(report.type))
      send(previewEnvelope(nonce, report))
  }
})
frame.src = './preview.html' + location.search
