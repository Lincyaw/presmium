import { createContext, createElement as h, useContext, useLayoutEffect, useRef } from 'react'
import type { HTMLAttributes, KeyboardEvent, ReactNode } from 'react'
import { createPortal } from 'react-dom'

const CaptionContainer = createContext<HTMLElement | null>(null)

/** The viewer supplies a stable caption surface on its scaled slide canvas. */
export function PmCaptionProvider({ container, children }: { container: HTMLElement | null, children?: ReactNode }) {
  return h(CaptionContainer.Provider, { value: container }, children)
}

export interface CaptionProps extends HTMLAttributes<HTMLElement> {
  label: string
  lines: readonly string[]
  hint?: string
  overlay?: boolean
}

// A phone may show a single line. The browser's default arrow increment can skip several.
function lineHeight(element: HTMLElement) {
  return parseFloat(getComputedStyle(element).lineHeight)
}

/** Read-only caption text; its caller owns the source and playback position. */
export function PmCaption({ label, lines, hint, overlay = false, className, onKeyDown, ...props }: CaptionProps) {
  const container = useContext(CaptionContainer)
  const surface = useRef<HTMLElement>(null)
  // Player updates may supply a fresh array every frame. Restart reading only when the cue changes.
  const cue = overlay ? lines.join('\n') : undefined
  useLayoutEffect(() => {
    const element = surface.current
    if (!overlay || !element) return
    element.scrollTop = 0
    // Let wheel and touch scrolling finish before aligning the first visible line.
    const align = () => {
      const height = lineHeight(element)
      if (height > 0) element.scrollTop = Math.round(element.scrollTop / height) * height
    }
    element.addEventListener('scrollend', align)
    return () => element.removeEventListener('scrollend', align)
  }, [overlay, cue, hint, container])
  const keyDown = (event: KeyboardEvent<HTMLElement>) => {
    onKeyDown?.(event)
    if (!overlay || event.defaultPrevented || event.nativeEvent.isComposing || event.altKey || event.ctrlKey || event.metaKey) return
    if (!['Home', 'End', 'PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', ' '].includes(event.key)) return
    event.stopPropagation()
    if (event.key === 'Home' || event.key === 'End') return
    const element = event.currentTarget, height = lineHeight(element)
    if (!(height > 0)) return
    event.preventDefault()
    const rows = event.key.startsWith('Arrow') ? 1 : Math.max(1, Math.floor(element.clientHeight / height))
    const up = event.key.endsWith('Up') || (event.key === ' ' && event.shiftKey)
    element.scrollTop = (Math.round(element.scrollTop / height) + (up ? -rows : rows)) * height
  }
  const caption = h('section', { ...props, ref: surface, onKeyDown: keyDown, className: ['pm-ui-caption', className].filter(Boolean).join(' '), 'data-overlay': overlay || undefined, 'aria-label': label, 'aria-live': 'polite', 'aria-atomic': true, tabIndex: overlay ? 0 : props.tabIndex },
    hint ? h('p', { className: 'pm-ui-caption__hint' }, hint) : null,
    lines.map((text, index) => h('p', { key: index, className: 'pm-ui-caption__line' }, text)))
  return overlay ? container && createPortal(caption, container) : caption
}
