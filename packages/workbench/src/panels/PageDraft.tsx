import { useCallback, useEffect, useMemo, useState } from 'react'
import { FIGURE_FONT, PAGE_TRANSITION_MS, isFigureDefinition, readDocumentFigure, resolveBlockSteps, stepVisuals } from '@lincyaw/kernel'
import type { ComponentBlock, Definition, DocumentParameterChange, Section } from '@lincyaw/kernel'
import { FigureSvg } from '@lincyaw/viewer/figure'
import { PmBadge, PmButton, PmIconButton, PmNotice, PmRange, PmSelect, PmTextarea, PmToolbarButton } from '../components.tsx'
import { useWorkbench, useWorkbenchState } from '../context.tsx'
import type { PageStream } from '../document-editing.ts'
import { isAgentChanging } from '../workbench-state.ts'
import { ColorField, NumberField } from '../document-editor/FigureInspector.tsx'
import { FIGURE_MESSAGES } from '../document-editor/figure-messages.ts'
import { ReadOnlyBlock } from '../document-editor/references.tsx'
import { PAGE_STREAM_MESSAGES } from '../document-editor/page-stream-messages.ts'
import { ComponentRuntime } from '../document-editor/ComponentRuntime.tsx'
import { DraftComponentDialog } from '../document-editor/DraftComponent.tsx'
import type { DraftEdit } from '../document-editor/DraftComponent.tsx'
import { componentDefinitionLabel } from '../document-editor/component-label.ts'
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
  const [choosing, choose] = useState<string>()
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
  const button = !workbench.client.capabilities?.readOnly && <>
    {!stream && <PmToolbarButton asChild>
      <PmIconButton small icon="shapes" label={t.pick} disabled={!active || !enabled} onClick={() => choose(identity)} />
    </PmToolbarButton>}
    <PmToolbarButton asChild>
      <PmIconButton small icon="arrange" label={stream ? t.draft : t.sample} hint={stream ? undefined : t.hint}
        disabled={!active || !stream && !enabled} aria-pressed={open} onClick={toggle} />
    </PmToolbarButton>
    {choosing && choosing === identity && !stream && <DraftComponentDialog onClose={() => choose(undefined)} />}
  </>
  return { button, panel: open && stream && <DraftPanel key={JSON.stringify([stream.identity, stream.streamId])} stream={stream} editable={enabled} onBack={toggle} /> }
}

/** Waiting at a live edge costs no animation frames. An explicit seek stays paused across incoming batches. */
function usePlayback(stream: PageStream) {
  const { pages, done } = stream
  const [time, setTime] = useState(0)
  const [paused, setPaused] = useState(false)
  const order = useMemo(() => pages.sectionOrder.flatMap(id => pages.sections[id]!.stepOrder), [pages])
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
  const playing = !paused && (!done || time < end)
  const advancing = playing && !pending && time < end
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
  const progress = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : Math.min(1, (time - index * BEAT) / PAGE_TRANSITION_MS)
  const seek = (step: number) => { setTime(step * BEAT + PAGE_TRANSITION_MS); setPaused(true) }
  const start = (step: number) => { setTime(step * BEAT); setPaused(false) }
  const toggle = () => { if (!playing && time === end && done) setTime(0); setPaused(playing) }
  return { index, playing, progress, seek, toggle, start, ready, order, step, page, stepIndex, instances, visible }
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

function ComponentPreview({ instance, section, index, progress, pick, ready }: {
  instance: Instance, section: Section, index: number, progress: number,
  pick(blockId: string, nodeId?: string): void
  ready(blockId: string): void
}) {
  const { block, definition, states } = instance
  const figure = useMemo(() => figureAt(instance, index), [instance, index])
  const previous = useMemo(() => figureAt(instance, index - 1), [instance, index])
  if (!figure) return <ComponentRuntime block={block} definition={definition} section={section} states={states} step={index} progress={progress} onReady={ready} />
  return <div className="pmw-draft__figure" onClick={event => {
    const id = event.target instanceof Element && event.target.closest('[data-object]')?.getAttribute('data-object')
    if (id) pick(block.id, id)
  }}>
    <FigureSvg figure={figure} from={previous} progress={progress} />
  </div>
}

function DraftPanel({ stream, editable, onBack }: { stream: PageStream, editable: boolean, onBack(): void }) {
  const workbench = useWorkbench(), { editing } = workbench
  const locale = useWorkbenchState(state => state.locale), t = PAGE_STREAM_MESSAGES[locale], f = FIGURE_MESSAGES[locale]
  const busy = useWorkbenchState(state => Boolean(state.isEditingPage)), changing = useWorkbenchState(isAgentChanging)
  const source = useWorkbenchState(state => state.authoring)!
  const [discard, setDiscard] = useState(false)
  const [selected, select] = useState<{ blockId: string, nodeId?: string }>()
  const [form, showForm] = useState<'add' | DraftEdit>()
  const [failed, setFailed] = useState(false)
  const { pages, done } = stream
  const { index, progress, playing, seek, toggle, start, ready, order, step, page, stepIndex, instances, visible } = usePlayback(stream)
  const current = visible.find(instance => instance.block.id === selected?.blockId) ?? visible[0]
  const figure = useMemo(() => current && figureAt(current, stepIndex), [current, stepIndex])
  const nodeId = current && selected?.blockId === current.block.id ? selected.nodeId : undefined
  const node = nodeId && figure?.nodes[nodeId]
  const view = { blocks: pages.blocks, asset: (id: string) => workbench.client.documentAssetURL(source.directory, id), componentLabel: () => t.component }
  const pick = (blockId: string, nodeId?: string) => { seek(index); select({ blockId, nodeId }); setFailed(false) }
  const edit = (instance: Instance) => {
    seek(index)
    const state = instance.states[stepIndex]!
    showForm({ blockId: instance.block.id, stepId: step.id, definition: instance.definition, parameters: state.parameters!, state: state.state })
  }
  const update = (change: DocumentParameterChange) => {
    if (!current) return
    try {
      editing.editDraft(stream, [{ op: 'component.update', blockId: current.block.id, changes: [change] }])
      setFailed(false)
    } catch { setFailed(true) }
  }
  const caption = step.narrationIds.flatMap(id => pages.narrations[id]!.content.map(part => part.type === 'text' ? part.text : '')).join(' ')
  const title = step.title || caption
  return <section className="pmw-draft" aria-label={t.draft}>
    <div className="pmw-draft__bar">
      <PmIconButton icon="arrow-left" label={t.back} disabled={busy} onClick={onBack} />
      <strong>{t.draft}</strong>
      <PmBadge tone={done ? 'ok' : 'accent'}>{done ? t.ready : t.waiting}</PmBadge>
      <span className="pmw-spacer" />
      {done && <PmIconButton icon="shapes" label={t.pick} disabled={!editable} onClick={() => { seek(index); showForm('add') }} />}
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
            const instance = instances.get(blockId)
            return instance ? <ComponentPreview key={blockId} instance={instance} section={page} index={stepIndex}
              progress={progress} pick={pick} ready={ready} /> : <ReadOnlyBlock key={blockId} view={view} id={blockId} />
          })}
        </div>
        {title && <p className="pmw-draft__caption">{title}</p>}
        {step.title && caption && <p>{caption}</p>}
      </article>
    </div>
    {form && <DraftComponentDialog stream={stream} target={form === 'add' ? undefined : form}
      onClose={() => showForm(undefined)} onAdded={() => { start(order.length); select(undefined) }} />}
    {failed && <PmNotice tone="danger">{t.cannotApply}</PmNotice>}
    {current && editable && <div className="pmw-draft__inspector">
      {visible.length > 1 && <PmSelect label={t.select} labelHidden value={current.block.id} onChange={event => pick(event.currentTarget.value)}>
        {visible.map(({ block, definition }, at) => <option key={block.id} value={block.id}>{at + 1} · {componentDefinitionLabel(definition)}</option>)}
      </PmSelect>}
      <PmButton small icon="sliders" onClick={() => edit(current)}>{t.edit}</PmButton>
      {figure && <PmSelect label={f.objects} labelHidden value={nodeId ?? ''} onChange={event => pick(current.block.id, event.currentTarget.value)}>
        <option value="">{f.select}</option>
        {Object.entries(figure.nodes).map(([key, shape]) => <option key={key} value={key}>{shape.label || f.shapes[shape.type]}</option>)}
      </PmSelect>}
      {node && nodeId ? <>
        <PmTextarea key={JSON.stringify([nodeId, node.label])} label={f.label} rows={1} defaultValue={node.label}
          onBlur={event => {
            const value = event.currentTarget.value
            if (value !== node.label) update({ op: 'set', path: ['nodes', nodeId, 'label'], value })
          }} />
        <ColorField t={f} value={node.color ?? 'accent'} onChange={color => update({ op: 'set', path: ['nodes', nodeId, 'color'], value: color })} />
        <div className="pmw-draft__font"><NumberField label={f.font} value={node.fontSize ?? FIGURE_FONT.initial} min={FIGURE_FONT.min} max={FIGURE_FONT.max}
          onChange={fontSize => update({ op: 'set', path: ['nodes', nodeId, 'fontSize'], value: fontSize })} /></div>
        <span>{t.global}</span>
      </> : <span>{figure ? t.editHint : componentDefinitionLabel(current.definition)}</span>}
    </div>}
    <div className="pmw-draft__bar">
      <PmIconButton icon="chevron-left" label={f.previous} disabled={!index} onClick={() => seek(index - 1)} />
      <PmIconButton icon={playing ? 'pause' : 'play'} label={playing ? t.pause : index + 1 === order.length && done ? t.replay : t.play} disabled={order.length === 1 && done && !visible.some(entry => !isFigureDefinition(entry.definition))} onClick={toggle} />
      <PmIconButton icon="chevron-right" label={f.next} disabled={index + 1 === order.length} onClick={() => seek(index + 1)} />
      <div className="pmw-draft__range"><PmRange label={t.seek} value={index} max={order.length - 1} onValueCommit={seek}
        valueText={next => f.place(next + 1, order.length)} onPreviewChange={next => { if (next !== undefined) seek(next) }} /></div>
      <span>{f.place(index + 1, order.length)}</span>
    </div>
  </section>
}
