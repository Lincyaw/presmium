import { useEffect, useMemo, useState } from 'react'
import { FIGURE_FONT, PAGE_TRANSITION_MS, isFigureDefinition, readDocumentFigure } from '@lincyaw/kernel'
import type { FigureParameters, PageDraft, PresmiumDocument, Step } from '@lincyaw/kernel'
import { FigureSvg } from '@lincyaw/viewer/figure'
import { PmBadge, PmButton, PmIconButton, PmNotice, PmRange, PmSelect, PmToolbarButton } from '../components.tsx'
import { useWorkbench, useWorkbenchState } from '../context.tsx'
import type { PageStream } from '../document-editing.ts'
import { isAgentChanging } from '../workbench-state.ts'
import { ColorField, NumberField } from '../document-editor/FigureInspector.tsx'
import { FIGURE_MESSAGES } from '../document-editor/figure-messages.ts'
import { ReadOnlyBlock } from '../document-editor/references.tsx'
import { PAGE_STREAM_MESSAGES } from '../document-editor/page-stream-messages.ts'
import { pageSample } from '../document-editor/page-sample.ts'

const BEAT = PAGE_TRANSITION_MS * 2

/** The preview occupies the editing canvas. The surrounding host, including the conversation, stays mounted. */
export function usePageDraft(active: boolean, identity: string | undefined) {
  const workbench = useWorkbench(), { editing } = workbench
  const t = PAGE_STREAM_MESSAGES[useWorkbenchState(state => state.locale)]
  const stream = useWorkbenchState(state => identity ? state.pageStreams?.get(identity) : undefined)
  const enabled = useWorkbenchState(state => editing.canDraftPages() && !state.isEditingPage)
  const unsaved = useWorkbenchState(state => Boolean(state.pageStreams?.size))
  useEffect(() => {
    if (!unsaved) return
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = true }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [unsaved])
  const [hidden, setHidden] = useState<string>()
  const open = Boolean(stream && hidden !== stream.streamId)
  useEffect(() => {
    if (!active || !identity) return
    const stop = workbench.registerAuthoringClientControls({ identity,
      actions: () => {
        const state = workbench.getState()
        return state.authoring?.identity === identity && !state.isEditingPage && !state.pageStreams?.get(identity)?.sealed && editing.canDraftPages() ? ['pages.append'] : []
      },
      execute: async (action, _source, signal) => {
        signal.throwIfAborted()
        if (action.type !== 'pages.append') throw new Error('client-action-unavailable')
        editing.appendPages(action)
      },
    })
    const guard = workbench.registerNavigationGuard(() => workbench.getState().pageStreams?.has(identity) ?? false)
    return () => { stop(); guard() }
  }, [workbench, editing, identity, active])

  useEffect(() => {
    const next = stream?.sample?.[0]
    if (!active || !enabled || !next) return
    const timer = setTimeout(() => {
      if (workbench.getState().pageStreams?.get(stream.identity) === stream && !workbench.getState().isEditingPage && editing.canDraftPages()) editing.appendPages(next, stream.sample?.slice(1))
    }, BEAT)
    return () => clearTimeout(timer)
  }, [workbench, editing, active, enabled, stream])

  const toggle = () => {
    setHidden(open ? stream?.streamId : undefined)
    if (stream) return
    const [first, ...rest] = pageSample(workbench.getState().locale)
    editing.appendPages(first!, rest)
  }
  const button = !workbench.client.capabilities?.readOnly && <PmToolbarButton asChild>
    <PmIconButton small icon="arrange" label={stream ? t.draft : t.sample} hint={stream ? undefined : t.hint}
      disabled={!active || !stream && !enabled} aria-pressed={open} onClick={toggle} />
  </PmToolbarButton>
  return { button, panel: open && stream && <DraftPanel key={JSON.stringify([stream.identity, stream.streamId])} stream={stream} editable={enabled} onBack={toggle} /> }
}

/** Waiting at a live edge costs no animation frames. An explicit seek stays paused across incoming batches. */
function usePlayback(length: number, done: boolean) {
  const [time, setTime] = useState(0)
  const [paused, setPaused] = useState(false)
  const end = (length - 1) * BEAT
  const playing = !paused && (!done || time < end)
  const advancing = playing && time < end
  useEffect(() => {
    if (!advancing) return
    let previous = performance.now()
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - previous)
      previous = now
      setTime(current => Math.min(end, current + elapsed))
      frame = requestAnimationFrame(tick)
    }
    let frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [advancing, end])
  const index = Math.floor((time + PAGE_TRANSITION_MS) / BEAT)
  const progress = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.min(1, 1 + (time - index * BEAT) / PAGE_TRANSITION_MS)
  const seek = (step: number) => { setTime(step * BEAT); setPaused(true) }
  const toggle = () => { if (!playing && time === end && done) setTime(0); setPaused(playing) }
  return { index, playing, progress, seek, toggle }
}

function pictures(pages: PageDraft, definitions: PresmiumDocument['definitions'] | undefined, step?: Step) {
  const figures = new Map<string, FigureParameters>()
  for (const visual of step?.visuals ?? []) {
    const block = pages.blocks[visual.blockId]
    if (!visual.visible || block?.type !== 'component' || !isFigureDefinition(pages.definitions[block.definitionId] ?? definitions?.[block.definitionId])) continue
    const figure = readDocumentFigure({ ...block.parameters, ...visual.parameters })
    if (figure) figures.set(block.id, figure)
  }
  return figures
}

function DraftPanel({ stream, editable, onBack }: { stream: PageStream, editable: boolean, onBack(): void }) {
  const workbench = useWorkbench(), { editing } = workbench
  const locale = useWorkbenchState(state => state.locale), t = PAGE_STREAM_MESSAGES[locale], f = FIGURE_MESSAGES[locale]
  const busy = useWorkbenchState(state => Boolean(state.isEditingPage)), changing = useWorkbenchState(isAgentChanging)
  const source = useWorkbenchState(state => state.authoring)!
  const [discard, setDiscard] = useState(false)
  const [selected, select] = useState<{ blockId: string, nodeId: string }>()
  const { pages, done } = stream
  const order = useMemo(() => pages.sectionOrder.flatMap(id => pages.sections[id]!.stepOrder), [pages])
  const { index, progress, playing, seek, toggle } = usePlayback(order.length, done)
  const step = pages.steps[order[index]!]!, page = pages.sections[step.sectionId]!
  const definitions = source.content?.definitions
  const current = useMemo(() => pictures(pages, definitions, step), [pages, definitions, step])
  const previous = useMemo(() => pictures(pages, definitions, pages.steps[order[index - 1]!]), [pages, definitions, order, index])
  const node = selected && current.get(selected.blockId)?.nodes[selected.nodeId]
  const view = { blocks: pages.blocks, asset: (id: string) => workbench.client.documentAssetURL(source.directory, id), componentLabel: t.component }
  const pick = (blockId: string, nodeId: string) => { seek(index); select({ blockId, nodeId }) }
  const caption = step.narrationIds.flatMap(id => pages.narrations[id]!.content.map(part => part.type === 'text' ? part.text : '')).join(' ')
  const title = step.title || caption
  return <section className="pmw-draft" aria-label={t.draft}>
    <div className="pmw-draft__bar">
      <PmIconButton icon="arrow-left" label={t.back} disabled={busy} onClick={onBack} />
      <strong>{t.draft}</strong>
      <PmBadge tone={done ? 'ok' : 'accent'}>{done ? t.ready : t.waiting}</PmBadge>
      <span className="pmw-spacer" />
      {!done && <PmIconButton icon="stop" label={t.finish} hint={t.finishHint} disabled={busy} onClick={() => editing.finishPages(stream)} />}
      <PmIconButton icon="trash" label={t.discard} disabled={busy} onClick={() => setDiscard(true)} />
      <PmButton icon="plus" variant="primary" disabled={!done || !editable || changing || discard} loading={busy} onClick={() => void editing.insertPages(stream)}>{t.insert}</PmButton>
    </div>
    {discard && <PmNotice tone="warn" action={<>
      <PmButton onClick={() => setDiscard(false)}>{t.cancel}</PmButton>
      <PmButton variant="danger" onClick={() => editing.discardPages(stream)}>{t.confirm}</PmButton>
    </>}>{t.discardHint}</PmNotice>}
    {!editable && !busy && <PmNotice tone="warn">{t.outdated}</PmNotice>}
    {done && changing && <PmNotice>{t.pending}</PmNotice>}
    <div className="pmw-draft__canvas" key={page.id}>
      <article className="pmw-draft__page">
        <div className="pmw-draft__number">{t.page(pages.sectionOrder.indexOf(page.id) + 1, pages.sectionOrder.length)}</div>
        <h2>{page.title}</h2>
        <div className="pmw-draft__content" data-layout={page.layout?.type}>
          {step.visuals.filter(v => v.visible && pages.blocks[v.blockId]?.type !== 'container').map(({ blockId }) => {
            const figure = current.get(blockId)
            if (!figure) return <ReadOnlyBlock key={blockId} view={view} id={blockId} />
            return <div className="pmw-draft__figure" key={blockId} onClick={event => {
              const id = event.target instanceof Element && event.target.closest('[data-object]')?.getAttribute('data-object')
              if (id) pick(blockId, id)
            }}>
              <FigureSvg figure={figure} from={previous.get(blockId)} progress={progress} />
            </div>
          })}
        </div>
        {title && <p className="pmw-draft__caption">{title}</p>}
        {step.title && caption && <p>{caption}</p>}
      </article>
    </div>
    {current.size > 0 && editable && <div className="pmw-draft__inspector">
      <PmSelect label={f.objects} labelHidden value={node ? JSON.stringify([selected!.blockId, selected!.nodeId]) : ''} onChange={event => {
        if (!event.target.value) return select(undefined)
        const [blockId, nodeId] = JSON.parse(event.target.value)
        pick(blockId, nodeId)
      }}>
        <option value="">{f.select}</option>
        {[...current].map(([id, figure]) => <optgroup key={id} label={figure.title}>
          {Object.entries(figure.nodes).map(([key, shape]) => <option key={key} value={JSON.stringify([id, key])}>{shape.label || f.shapes[shape.type]}</option>)}
        </optgroup>)}
      </PmSelect>
      {node && selected ? <>
        <ColorField t={f} value={node.color ?? 'accent'} onChange={color => editing.editPageNode(stream, { op: 'node.update', ...selected, changes: { color } })} />
        <div className="pmw-draft__font"><NumberField label={f.font} value={node.fontSize ?? FIGURE_FONT.initial} min={FIGURE_FONT.min} max={FIGURE_FONT.max}
          onChange={fontSize => editing.editPageNode(stream, { op: 'node.update', ...selected, changes: { fontSize } })} /></div>
        <span>{t.global}</span>
      </> : <span>{t.editHint}</span>}
    </div>}
    <div className="pmw-draft__bar">
      <PmIconButton icon="chevron-left" label={f.previous} disabled={!index} onClick={() => seek(index - 1)} />
      <PmIconButton icon={playing ? 'pause' : 'play'} label={playing ? t.pause : index + 1 === order.length && done ? t.replay : t.play} disabled={order.length === 1 && done} onClick={toggle} />
      <PmIconButton icon="chevron-right" label={f.next} disabled={index + 1 === order.length} onClick={() => seek(index + 1)} />
      <div className="pmw-draft__range"><PmRange label={t.seek} value={index} max={order.length - 1} onValueCommit={seek}
        valueText={next => f.place(next + 1, order.length)} onPreviewChange={next => { if (next !== undefined) seek(next) }} /></div>
      <span>{f.place(index + 1, order.length)}</span>
    </div>
  </section>
}
