import { FocusScope } from '@radix-ui/react-focus-scope'
import { PAGE_READINESS, PmApprovals, PmCaption, PmCaptionProvider, PmIcon, TIMED_CAPTIONS, useAudienceControl, useService, PLAYBACK_CONTROL, presmiumService } from '@lincyaw/host'
import { CAPTIONS_PARAM, notifyEmbedder, stepCaptionsVisible } from '@lincyaw/kernel'
import { useEffect, useRef, useState } from 'react'
import type { MouseEvent } from 'react'
import { useStore } from '@lincyaw/host'
import { h } from '../element.ts'
import { viewerMessages } from '../viewer-messages.ts'
import { useViewer, presentationConfirmed } from '../viewer-state.ts'
import type { Viewer } from '../viewer-state.ts'
import { overviewOpen, useActions } from './actions.ts'
import { button, layers, useCaptionScale, useCurrentSection, useModal, useOverlayBar } from './overlay.ts'
import { capturing, SlideFace, SlideFit, slideCaptioned, useSlides } from './slide.ts'
import { captionsControl, hasStepNarration } from './remote.ts'
import { useCaptionSettings } from './captions.ts'

function moveInOverview(root: HTMLElement | null | undefined, key: string): boolean {
  const items = [...root?.querySelectorAll<HTMLElement>('.pm-overview__item') ?? []]
  if (!items.length) return false
  const at = Math.max(items.indexOf(document.activeElement as HTMLElement), 0)
  const columns = items.filter(item => item.offsetTop === items[0]!.offsetTop).length
  const moves: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: columns, ArrowUp: -columns, Home: -at, End: items.length }
  if (!(key in moves)) return false
  items[Math.min(Math.max(at + moves[key]!, 0), items.length - 1)]!.focus()
  return true
}

/** The slides form's way out: a link to the same place on the document's page, when there is one. */
function pageLink(viewer: Viewer) {
  const link = viewer.options.pageLink?.(viewer.position.getSnapshot())
  return link ? h('a', { 'class': 'pm-ui-icon-button pm-ui-icon-button--small', 'href': link.href, 'aria-label': link.label, 'title': link.label }, [h(PmIcon, { name: 'document' })]) : null
}

export function PresentView() {
    const viewer = useViewer()
    const { section, step, position, frame } = useCurrentSection(viewer, capturing)
    const root = useRef<HTMLDivElement>(null)
    const bar = useRef<HTMLDivElement>(null)
    const [captionContainer, setCaptionContainer] = useState<HTMLDivElement | null>(null)
    const { shape } = useSlides()
    useOverlayBar(bar)
    const ownsFullscreen = useRef(false)
    const [pageFullscreen, setFullscreen] = useState(false)
    const windowFullscreen = useStore(viewer.options.windowFullscreen)
    const fullscreen = windowFullscreen ?? pageFullscreen
    useEffect(() => {
      if (windowFullscreen === undefined) return
      const frame = requestAnimationFrame(() => root.current?.focus({ preventScroll: true }))
      return () => cancelAnimationFrame(frame)
    }, [windowFullscreen])
    const [captions, setCaptions] = useState(() => typeof location === 'undefined' || new URLSearchParams(location.search).get(CAPTIONS_PARAM) !== 'off')
    const timedCaptionService = useService(TIMED_CAPTIONS)
    const timedCaptions = useStore(timedCaptionService?.active, false)
    const timedCaptionsShown = useStore(timedCaptionService?.shown, false)
    // The page that embeds the presentation learns when the current slide is drawn: no component still loading,
    // checked after the slide's components have mounted and taken their holds.
    const loading = useStore(useService(PAGE_READINESS)?.pending, 0)
    useEffect(() => {
      if (loading > 0) {
        notifyEmbedder({ drawn: false, section: section?.id, step })
        return
      }
      const frame = requestAnimationFrame(() => notifyEmbedder({ drawn: true, section: section?.id, step }))
      return () => cancelAnimationFrame(frame)
    }, [loading, section?.id, step])
    const overview = useStore(overviewOpen)
    const doc = useStore(viewer.doc)
    useCaptionScale(doc)
    useStore(viewer.options.confirmedRevision)
    const pending = !presentationConfirmed(viewer)
    const captionVisible = stepCaptionsVisible(doc.production, section?.id ?? '', section?.stepIds?.[step])
    useEffect(() => { if (pending) { overviewOpen.set(false); presmiumService(PLAYBACK_CONTROL)?.pause() } }, [pending])
    const hasNarration = hasStepNarration(doc)
    const settings = useCaptionSettings(doc, !capturing && !viewer.options.externalControls && !pending && (hasNarration || timedCaptions))
    // The presenter view shows the same captions control and drives this one.
    useAudienceControl(captionsControl(doc), hasNarration && !timedCaptions && !pending ? { on: captions } : undefined, command => { if (command === 'captions') setCaptions(value => !value) })
    const pageView = useStore(viewer.pageView)
    const syncFullscreen = () => { setFullscreen(Boolean(document.fullscreenElement)) }
    const enterFullscreen = () => {
      if (windowFullscreen !== undefined) return viewer.options.toggleWindowFullscreen?.()
      if (document.fullscreenElement) return void document.exitFullscreen().catch(() => {})
      void document.documentElement.requestFullscreen().then(() => {
        if (!root.current) return document.exitFullscreen()
        ownsFullscreen.current = true
      }).catch(() => {})
    }
    const closeOverview = () => {
      overviewOpen.set(false)
      root.current?.focus()
    }
    useActions(viewer, 'present', [
      { id: 'fullscreen', keys: ['F'], run: enterFullscreen },
      { id: 'exit-fullscreen', keys: ['Escape'], run: () => windowFullscreen ? enterFullscreen() : false },
    ])
    const onOverviewKey = (event: KeyboardEvent) => {
      if (pending || !overview || event.key === 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return
      event.stopImmediatePropagation()
      if (event.key === 'Escape' || event.key === 'o') closeOverview()
      else if (!moveInOverview(root.current, event.key)) return
      event.preventDefault()
    }
    useModal(root, viewer.options.embedded)
    useEffect(() => {
      window.addEventListener('keydown', onOverviewKey, { capture: true })
      document.addEventListener('fullscreenchange', syncFullscreen)
      return () => {
      window.removeEventListener('keydown', onOverviewKey, { capture: true })
      document.removeEventListener('fullscreenchange', syncFullscreen)
      }
    }, [overview])
    useEffect(() => () => { overviewOpen.set(false); if (ownsFullscreen.current && document.fullscreenElement === document.documentElement) void document.exitFullscreen().catch(() => {}) }, [])
    useEffect(() => { if (overview) root.current?.querySelector<HTMLElement>('.pm-overview__item[aria-current="true"]')?.focus() }, [overview])
    const advance = (event: MouseEvent<HTMLDivElement>) => {
      // Browser fullscreen (F11) can leave document.fullscreenElement unset.
      if (fullscreen || window.matchMedia('(display-mode: fullscreen)').matches) return
      if (pending || overview || settings.open || capturing || viewer.options.externalControls) return
      if (event.defaultPrevented || event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      const target = event.target
      if (!(target instanceof Element) || !event.currentTarget.contains(target) || window.getSelection()?.isCollapsed === false) return
      if (target.closest('a, button, input, textarea, select, label, summary, audio, video, [contenteditable="true"], [role="button"], [role="link"], [role="slider"], [role="dialog"], [tabindex]:not([tabindex="-1"])')) return
      viewer.next()
    }
    const jump = (id: string) => {
      viewer.go({ section: id, step: 0 })
      closeOverview()
    }

      const current = section
      if (!current) return null
      const t = viewerMessages()
      const { sections } = doc
      const stepId = current.stepIds?.[step]
      const narration = stepId ? current.stepNarrations?.[stepId] ?? [] : []
      return h(PmCaptionProvider, { container: captionContainer }, h(FocusScope, { trapped: !viewer.options.embedded, loop: !viewer.options.embedded, asChild: true,
        onMountAutoFocus: (event: Event) => { if (viewer.options.embedded) event.preventDefault() },
        onUnmountAutoFocus: (event: Event) => { if (viewer.options.embedded) event.preventDefault() },
      }, h('div', null, [h('div', {
        'ref': root,
        'class': 'pm-present',
        'role': 'region',
        'aria-label': t.present.region,
        'tabindex': -1,
        'data-section': current.id,
        'data-step': step,
        'data-pending-confirmation': pending || undefined,
      }, [
        h('div', { class: 'pm-present__slide', onClick: advance, inert: pending ? '' : undefined, 'aria-hidden': pending || undefined }, [
          h(SlideFit, { shape, overlay: h('div', {
            className: 'pm-present__captions', style: settings.style,
            hidden: !settings.open && !timedCaptions && (!captions || !captionVisible),
          }, h('div', { ref: setCaptionContainer, className: 'pm-present__caption-area', 'data-editing': settings.open || undefined })) },
          h(SlideFace, { key: current.id, section: current, step, captioned: !pending && (timedCaptions ? timedCaptionsShown : captions) && slideCaptioned(doc, current) })),
          overview
            ? h('div', { 'class': 'pm-overview', 'role': 'dialog', 'aria-label': t.present.overview }, h('ol', { class: 'pm-overview__grid' }, sections.map(s => h('li', { key: s.id }, h('button', {
                'type': 'button',
                'class': 'pm-overview__item',
                'data-section': s.id,
                'aria-current': s.id === current.id ? 'true' : undefined,
                'onClick': () => jump(s.id),
              }, [h('span', { class: 'pm-overview__index' }, String(s.index)), h('span', { class: 'pm-overview__title' }, s.title)])))))
            : null,
        ]),
        !pending && captions && captionVisible && !timedCaptions && narration.some(item => item.text.trim()) ? h(PmCaption, { overlay: true, label: t.present.captions, lines: narration.map(item => item.text).filter(text => text.trim()), lang: doc.meta.lang }) : null,
        h('div', { ref: bar, class: 'pm-present__bar', hidden: viewer.options.externalControls || undefined }, settings.controls,
        h('div', { className: 'pm-present__tools', hidden: settings.open }, [
          frame && !pending ? h('span', { class: 'pm-present__counter', 'aria-live': 'polite' }, t.present.counter(current.index, sections.length)) : null,
          button(t.present.prev, () => viewer.prev(), 'chevron-left', 'ArrowLeft', { className: 'pm-present__previous', disabled: pending }),
          button(t.present.next, () => viewer.next(), 'chevron-right', 'ArrowRight', { className: 'pm-present__next', disabled: pending }),
          ...pending ? [] : layers('present', 'bar'),
          hasNarration && !timedCaptions ? button(t.present.captions, () => setCaptions(value => !value), 'captions', undefined, { 'aria-pressed': captions, disabled: pending }) : null,
          settings.button,
          button(t.present.overview, () => overviewOpen.set(!overview), 'overview', 'o', { disabled: pending, 'aria-pressed': overview, className: 'pm-present__overview' }),
          viewer.options.openPresenter ? button(t.present.presenter, () => viewer.options.openPresenter!(position), 'slides', 'p', { className: 'pm-present__presenter', disabled: pending }) : null,
          viewer.options.refreshPresentation ? button(t.present.refresh, () => viewer.options.refreshPresentation!(), 'refresh') : null,
          button(fullscreen ? t.present.exitFullscreen : t.present.fullscreen, enterFullscreen, fullscreen ? 'exit-fullscreen' : 'fullscreen', 'Shift+F', { 'aria-pressed': fullscreen, disabled: pending }),
          viewer.options.slidesOnly ? pageLink(viewer) : button(t.present.exit, () => viewer.options.exitPresentation ? viewer.options.exitPresentation() : viewer.setView(pageView), 'close', 'Escape'),
          pending ? null : h(PmApprovals, { placement: 'above' }),
        ])),
        ...pending ? [] : layers('present', 'view'),
      ]), ...pending ? [] : layers('present', 'viewport')])))
}
