import { useEffect, useRef, useState } from 'react'
import { localeOf } from '@lincyaw/kernel'
import { PmButton, PmNotice } from '@lincyaw/workbench/components'
import { messages } from './messages.ts'
import type { Payload } from './project.ts'

export type Resources = Promise<Pick<Payload, 'modules' | 'assets'>>
export interface Place { section: string, step: number }
interface Props extends Omit<Payload, 'modules' | 'assets'> {
  resources: () => Resources
  exit?(): void
  move?(place: Place): void
  save(): void
}

export function Preview(props: Props) {
  const current = useRef(props)
  current.current = props
  const { dark, section, step, mode, block } = props
  const t = messages[localeOf(props.doc.metadata.lang) ?? 'zh-CN']
  const frame = useRef<HTMLIFrameElement>(null)
  const port = useRef<MessagePort>()
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')
  const [height, setHeight] = useState<number>()
  const [visible, setVisible] = useState(mode !== 'block')
  const container = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (mode !== 'block') return
    const observer = new IntersectionObserver(([entry]) => setVisible(!!entry?.isIntersecting), { rootMargin: '50% 0%' })
    observer.observe(container.current!)
    return () => observer.disconnect()
  }, [mode])
  useEffect(() => {
    if (!visible) return
    const target = frame.current!
    let closed = false
    const channel = new MessageChannel()
    port.current = channel.port1
    const timeout = setTimeout(() => setState('failed'), 30000)
    setState('loading')
    channel.port1.onmessage = ({ data }) => {
      if (!data || closed) return
      if (data.ready) {
        clearTimeout(timeout)
        setState('ready')
        if (mode === 'present') target.focus()
      }
      if (data.failed) setState('failed')
      if (data.exit) current.current.exit?.()
      if (data.draft) current.current.save()
      if (Number.isFinite(data.height)) setHeight(Math.max(1, Math.min(2400, data.height)))
      const place = data.position
      if (place && current.current.doc.sectionOrder.includes(place.section) &&
        Number.isInteger(place.step) && current.current.doc.sections[place.section]?.stepOrder[place.step])
        current.current.move?.({ section: place.section, step: place.step })
    }
    let started!: () => void
    const ready = new Promise<void>(resolve => { started = resolve })
    const handshake = (event: MessageEvent) => {
      if (event.source === target.contentWindow && event.origin === 'null' && event.data === 'presmium:viewer-ready') {
        window.removeEventListener('message', handshake)
        started()
      }
    }
    window.addEventListener('message', handshake)
    target.src = './preview.html'
    Promise.all([ready, current.current.resources()]).then(([, resources]) => {
      if (closed) return
      const { doc, section, step, dark } = current.current
      const payload: Payload = { doc, section, step, dark, mode, block, ...resources }
      target.contentWindow?.postMessage(payload, '*', [channel.port2])
    }).catch(() => { if (!closed) setState('failed') })
    return () => {
      window.removeEventListener('message', handshake)
      closed = true
      clearTimeout(timeout)
      channel.port1.close()
      port.current = undefined
    }
  }, [visible, mode, block, props.resources])
  useEffect(() => { port.current?.postMessage({ dark }) }, [dark])
  useEffect(() => {
    if (mode !== 'present') port.current?.postMessage({ position: { section, step } })
  }, [section, step, mode])
  return <div ref={container} className={'preview preview-' + mode} style={mode === 'block' ? { height } : undefined}>
    {visible && <iframe sandbox="allow-scripts" allowFullScreen title={mode === 'present' ? t.present : t.preview} ref={frame} />}
    {visible && state !== 'ready' && <div className="preview-status"><PmNotice action={props.exit && <PmButton onClick={props.exit}>{t.close}</PmButton>}>{state === 'loading' ? t.loading : t.errors.preview}</PmNotice></div>}
  </div>
}
