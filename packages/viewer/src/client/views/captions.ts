import { PmIconButton } from '@lincyaw/host'
import { CAPTION_SCALE_MAX, CAPTION_SCALE_MIN, captionScale } from '@lincyaw/kernel'
import type { IRDocument } from '@lincyaw/kernel'
import { createElement as h, useEffect, useRef, useState } from 'react'
import type { ChangeEvent, CSSProperties, KeyboardEvent } from 'react'
import { viewerMessages } from '../viewer-messages.ts'

const limits = {
  size: [CAPTION_SCALE_MIN * 100, CAPTION_SCALE_MAX * 100],
  width: [40, 100],
  height: [5, 10],
} as const

type Setting = keyof typeof limits
type Overrides = Partial<Record<Setting, number>>

function readSettings(key: string): Overrides {
  const settings: Overrides = {}
  if (!key) return settings
  try {
    const stored = JSON.parse(sessionStorage.getItem(key) ?? '{}')
    for (const name of Object.keys(limits) as Setting[]) {
      const [min, max] = limits[name], value = stored?.[name]
      if (Number.isFinite(value) && value >= min && value <= max) settings[name] = value
    }
  } catch { /* Storage can be disabled in an embedded presentation. */ }
  return settings
}

/** Overrides belong to this presentation tab. Leave the document, video and Studio preview alone. */
export function useCaptionSettings(doc: IRDocument, enabled: boolean) {
  const key = enabled ? 'presmium.viewer.captionStyle:' + (doc.source?.documentId ?? doc.meta.entry) : ''
  const [saved, setSaved] = useState(() => ({ key, values: readSettings(key) }))
  const [editing, setEditing] = useState(false)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    if (key !== saved.key) {
      setEditing(false)
      setSaved({ key, values: readSettings(key) })
    }
  }, [key, saved.key])
  const values = saved.key === key ? saved.values : {}
  const update = (next: Overrides) => {
    setSaved({ key, values: next })
    try {
      if (Object.keys(next).length) sessionStorage.setItem(key, JSON.stringify(next))
      else sessionStorage.removeItem(key)
    } catch { /* The in-memory controls still work. */ }
  }
  const { size = captionScale(doc.production) * 100, width = 89, height = limits.height[1] } = values
  const style = {
    '--pm-caption-width': width + 'cqw',
    '--pm-caption-height': height + 'cqh',
    '--pm-caption-scale': size / 100,
  } as CSSProperties

  const t = viewerMessages().present
  const open = editing && enabled
  const finish = () => {
    setEditing(false)
    requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }))
  }
  const slider = (name: Setting, label: string, value: number) => {
    const [min, max] = limits[name]
    return h('label', { className: 'pm-caption-settings__field' }, label,
      h('input', {
        type: 'range', className: 'pm-ui-range', min, max, value, autoFocus: name === 'size',
        'aria-label': label, 'aria-valuetext': value + '%',
        style: { '--pm-range-progress': (value - min) / (max - min) * 100 + '%' } as CSSProperties,
        onChange: (event: ChangeEvent<HTMLInputElement>) => update({ ...values, [name]: event.currentTarget.valueAsNumber }),
      }), h('output', null, value + '%'))
  }
  return {
    open, style,
    button: enabled && h(PmIconButton, { ref: trigger, label: t.captionSettings, small: true, icon: 'sliders', onClick: () => setEditing(true) }),
    controls: open && h('div', {
      className: 'pm-caption-settings', role: 'group', 'aria-label': t.captionSettings,
      onKeyDown: (event: KeyboardEvent) => {
        event.stopPropagation()
        if (event.key === 'Escape') finish()
      },
    },
    slider('size', t.captionSize, Math.round(size)),
    slider('width', t.captionWidth, width),
    slider('height', t.captionHeight, height),
    h('div', { className: 'pm-caption-settings__actions' },
      h(PmIconButton, { label: t.captionReset, small: true, icon: 'restore', onClick: () => update({}) }),
      h(PmIconButton, { label: t.captionDone, small: true, icon: 'check', onClick: finish }))),
  }
}
