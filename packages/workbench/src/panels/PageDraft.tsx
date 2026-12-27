import { useCallback, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { PAGE_TRANSITION_MS, isFigureDefinition, readDocumentFigure, resolveBlockSteps, stepVisuals } from '@lincyaw/kernel'
import type { ComponentBlock, Definition, Section } from '@lincyaw/kernel'
import { FigureSvg } from '@lincyaw/viewer/figure'
import { PmButton, PmIconButton, PmNotice, PmRange, PmToolbarButton } from '../components.tsx'
import { useWorkbench, useWorkbenchState } from '../context.tsx'
import type { PageStream } from '../document-editing.ts'
import { isAgentChanging } from '../workbench-state.ts'
import { ReadOnlyBlock } from '../document-editor/references.tsx'
import { PAGE_STREAM_MESSAGES } from '../document-editor/page-stream-messages.ts'
import { ComponentRuntime } from '../document-editor/ComponentRuntime.tsx'

const BEAT = PAGE_TRANSITION_MS * 2

/** The preview occupies the editing canvas. The surrounding host, including the conversation, stays mounted. */
export function usePageDraft(active: boolean, identity: string | undefined, actionHost: HTMLElement | null | undefined) {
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
  const key = stream && JSON.stringify([stream.identity, stream.streamId, stream.turn?.offset])
  const open = key !== undefined && hidden !== key
  useEffect(() => {
    if (!active || !identity) return
    const stop = workbench.registerAuthoringClientControls({ identity,
      actions: () => {
        const state = workbench.getState()
        return state.authoring?.identity === identity && !state.isEditingPage && editing.canDraftPages() ? ['pages.append'] : []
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

  const button = stream && !open && <PmToolbarButton asChild>
    <PmIconButton small icon="arrange" label={t.draft} disabled={!active} onClick={() => setHidden(undefined)} />
  </PmToolbarButton>
  return { button, panel: open && stream && <DraftPanel key={key}
    stream={stream} actionHost={actionHost} editable={enabled} onBack={() => setHidden(key)} /> }
}

/** Waiting at a live edge costs no animation frames. An explicit seek stays paused across incoming batches. */
function usePlayback(stream: PageStream) {
  const { pages, turn } = stream
  const order = useMemo(() => pages.sectionOrder.flatMap(id => pages.sections[id]!.stepOrder), [pages])
  const [stop, setStop] = useState(() => turn?.stop ? order.indexOf(turn.stop) * BEAT + PAGE_TRANSITION_MS : undefined)
  const [time, setTime] = useState(() => turn ? turn.start === turn.stop ? stop! : order.indexOf(turn.start) * BEAT : 0)
  const [paused, setPaused] = useState(false)
  const index = Math.floor(time / BEAT)
  const step = pages.steps[order[index]!]!, page = pages.sections[step.sectionId]!
  const stepIndex = page.stepOrder.indexOf(step.id)
  const instances = useMemo(() => pageComponents(stream, page), [stream, page])
  const visible = useMemo(() => [...instances.values()].filter(instance => instance.states[stepIndex]?.visible), [instances, stepIndex])
  const [loaded, setLoaded] = useState<string[]>([])
  const ready = useCallback((id: string) => setLoaded(ids => ids.includes(id) ? ids : [...ids, id]), [])
  const pending = visible.some(({ definition, block }) => !isFigureDefinition(definition) && !loaded.includes(block.id))
  useEffect(() => {
    setLoaded(ids => ids.every(id => visible.some(entry => entry.block.id === id)) ? ids : ids.filter(id => visible.some(entry => entry.block.id === id)))
  }, [visible])
  const end = (order.length - 1) * BEAT + PAGE_TRANSITION_MS
  const until = stop ?? end
  const playing = !paused && time < until
  const advancing = playing && !pending
  useEffect(() => {
    if (!advancing) return
    let previous = performance.now()
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - previous)
      previous = now
      setTime(current => Math.min(until, current + elapsed))
      frame = requestAnimationFrame(tick)
    }
    let frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [advancing, until])
  const progress = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.min(1, (time - index * BEAT) / PAGE_TRANSITION_MS)
  const seek = (ms: number) => { setStop(undefined); setTime(ms); setPaused(true) }
  const toggle = () => { setStop(undefined); if (time === end) setTime(0); setPaused(playing) }
  const animated = order.length > 1 || visible.some(entry => !isFigureDefinition(entry.definition))
  return { time, end, animated, playing, progress, seek, toggle, ready, step, page, stepIndex, instances }
}

interface Instance {
  block: ComponentBlock
  definition: Definition
  states: ReturnType<typeof resolveBlockSteps>
}

function pageComponents(stream: PageStream, section: Section) {
  const { pages } = stream
  const visuals = stepVisuals(pages.steps), frames = section.stepOrder.map(id => visuals(id))
  const instances = new Map<string, Instance>()
  for (const frame of frames) for (const blockId of frame.keys()) {
    if (instances.has(blockId)) continue
    const block = pages.blocks[blockId]
    if (block?.type !== 'component') continue
    const definition = pages.definitions[block.definitionId] ?? stream.definitions[block.definitionId]!
    const states = resolveBlockSteps(block, definition, frames.map(frame => frame.get(blockId)))
    instances.set(blockId, { block, definition, states })
  }
  return instances
}

function figureAt({ definition, states }: Instance, index: number) {
  const state = states[index]
  return state?.visible && isFigureDefinition(definition) ? readDocumentFigure(state.parameters) : undefined
}

function ComponentPreview({ instance, section, index, progress, ready }: {
  instance: Instance, section: Section, index: number, progress: number, ready(blockId: string): void
}) {
  const { block, definition, states } = instance
  const figure = useMemo(() => figureAt(instance, index), [instance, index])
  const previous = useMemo(() => figureAt(instance, index - 1), [instance, index])
  if (!figure) return <ComponentRuntime block={block} definition={definition} section={section} states={states} step={index} progress={progress} onReady={ready} />
  return <div className="pmw-draft__figure"><FigureSvg figure={figure} from={previous} progress={progress} /></div>
}

function clock(ms: number) {
  const tenths = Math.round(ms / 100)
  return Math.floor(tenths / 600) + ':' + (tenths % 600 / 10).toFixed(1).padStart(4, '0')
}

function DraftPanel({ stream, actionHost, editable, onBack }: { stream: PageStream, actionHost?: HTMLElement | null, editable: boolean, onBack(): void }) {
  const workbench = useWorkbench(), { editing } = workbench
  const t = PAGE_STREAM_MESSAGES[useWorkbenchState(state => state.locale)]
  const busy = useWorkbenchState(state => Boolean(state.isEditingPage)), changing = useWorkbenchState(isAgentChanging)
  const failure = useWorkbenchState(state => state.pageEditFailure)
  const directory = useWorkbenchState(state => state.authoring!.directory)
  const [discard, setDiscard] = useState(false)
  const [partial, confirmPartial] = useState<PageStream>()
  const { pages, done } = stream
  const { time, end, animated, playing, progress, seek, toggle, ready, step, page, stepIndex, instances } = usePlayback(stream)
  const view = { blocks: pages.blocks, asset: (id: string) => workbench.client.documentAssetURL(directory, id), componentLabel: (title: string) => title }
  const caption = step.narrationIds.flatMap(id => pages.narrations[id]!.content.map(part => part.type === 'text' ? part.text : '')).join(' ').trim() || step.title?.trim()
  const blocked = !editable || changing || busy
  const bar = <header className="pmw-draft__bar">
    <PmIconButton icon="arrow-left" label={t.back} disabled={busy} onClick={onBack} />
    {pages.sectionOrder.length > 1 && <span>{t.page(pages.sectionOrder.indexOf(page.id) + 1, pages.sectionOrder.length)}</span>}
    {!done && <span role="status">{t.waiting}</span>}
    <span className="pmw-spacer" />
    <PmIconButton icon="trash" label={t.discard} disabled={busy} onClick={() => { confirmPartial(undefined); setDiscard(true) }} />
    <PmButton icon="save" variant="primary" disabled={blocked || discard || partial === stream} loading={busy}
      onClick={() => done ? void editing.insertPages(stream) : confirmPartial(stream)}>{t.save}</PmButton>
  </header>
  return <section className="pmw-draft" aria-label={t.draft}>
    {actionHost ? createPortal(bar, actionHost) : bar}
    {discard && <PmNotice tone="warn" action={<>
      <PmButton onClick={() => setDiscard(false)}>{t.cancel}</PmButton>
      <PmButton variant="danger" onClick={() => editing.discardPages(stream)}>{t.confirm}</PmButton>
    </>}>{t.discardHint}</PmNotice>}
    {partial === stream && <PmNotice tone="warn" action={<>
      <PmButton onClick={() => confirmPartial(undefined)}>{t.cancel}</PmButton>
      <PmButton disabled={blocked} onClick={() => { confirmPartial(undefined); void editing.insertPages(stream) }}>{t.savePartial}</PmButton>
    </>}>{t.partialHint}</PmNotice>}
    {failure ? <PmNotice tone="danger">{failure}</PmNotice> : !editable && !busy && <PmNotice tone="warn">{t.outdated}</PmNotice>}
    {done && changing && <PmNotice>{t.pending}</PmNotice>}
    <div className="pmw-draft__canvas" key={page.id}>
      <article className="pmw-draft__page">
        <h2>{page.title}</h2>
        <div className="pmw-draft__content" data-layout={page.layout?.type}>
          {step.visuals.filter(v => v.visible && pages.blocks[v.blockId]?.type !== 'container').map(({ blockId }) => {
            const instance = instances.get(blockId)
            return instance ? <ComponentPreview key={blockId} instance={instance} section={page} index={stepIndex}
              progress={progress} ready={ready} /> : <ReadOnlyBlock key={blockId} view={view} id={blockId} />
          })}
        </div>
        {caption && caption !== page.title.trim() && <p className="pmw-draft__caption">{caption}</p>}
      </article>
    </div>
    {animated && <div className="pmw-draft__player">
      <PmIconButton icon={playing ? 'pause' : time === end ? 'restore' : 'play'} label={playing ? t.pause : time === end ? t.replay : t.play} onClick={toggle} />
      <PmRange label={t.seek} value={Math.round(time)} max={end} onValueCommit={seek}
        valueText={clock} onPreviewChange={next => { if (next !== undefined) seek(next) }} />
      <span>{clock(time)} / {clock(end)}</span>
    </div>}
  </section>
}
