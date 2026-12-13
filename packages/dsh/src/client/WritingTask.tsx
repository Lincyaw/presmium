import { useEffect, useRef, useState } from 'react'
import { stepCaptionText } from '@lincyaw/kernel'
import type { PresmiumDocument } from '@lincyaw/kernel'
import { PmButton, PmIcon, useWorkbench, useWorkbenchState } from '@lincyaw/workbench'
import type { Workbench, WorkbenchState } from '@lincyaw/workbench'
import { useClientMessages, type ClientMessages } from './messages.ts'

type Writing = NonNullable<WorkbenchState['materialWriting']>
type Check = { session: string, directory: string, section: string, stage: number }

/** A page picked in the context menu takes precedence over the current reading position. */
export function scriptPage(state: WorkbenchState, text: string, t: ClientMessages) {
  const doc = state.authoring?.content
  if (!doc || !(text.includes(t.checkRequest) || (/(讲稿|script)/i.test(text) && /(示例|例子|examples?)/i.test(text) && /(核对|检查|校对|check|compare|verify)/i.test(text)))) return
  const page = doc.sectionOrder.find(id => text.includes('(' + id + ')')) ?? state.position?.section ?? doc.sectionOrder[0]
  return page && doc.sections[page]?.stepOrder.some(id => doc.steps[id]?.narrationIds.length) ? page : undefined
}

const numbers = (text: string) => new Set(text.match(/-?\d+(?:\.\d+)?/g) ?? [])

/** Read the saved script, then compare its example values with the page excerpt. The model handles the semantic review. */
export function useScriptCheck(workbench: Workbench, session: string | undefined, directory: string | undefined) {
  const [check, setCheck] = useState<Check>()
  const controller = useRef<AbortController>()
  const t = useClientMessages(workbench)
  useEffect(() => {
    setCheck(undefined)
    return () => controller.current?.abort()
  }, [session, directory])
  const prepare = async (section: string) => {
    if (!session || directory === undefined) throw new Error()
    controller.current?.abort()
    const { signal } = controller.current = new AbortController()
    const task = { session, directory, section, stage: 0 }
    setCheck(task)
    await workbench.flushPendingEdits(signal)
    const { content, version } = await workbench.client.readDocument(directory, signal)
    signal.throwIfAborted()
    const page = content.sections[section]
    if (!page) throw new Error()
    const script = page.stepOrder.map(id => stepCaptionText(content, id)).join('\n')
    setCheck({ ...task, stage: 1 })
    const preview = await workbench.client.readDocumentPreview?.({ document: content.id, section }, signal)
    signal.throwIfAborted()
    const active = workbench.state.authoring
    if (active?.content?.id !== content.id || active.version !== version || active.dirty) throw new Error()
    const body = numbers(preview?.excerpt ?? '')
    const common = [...numbers(script)].filter(value => body.has(value)).slice(0, 20)
    setCheck({ ...task, stage: 2 })
    return t.exampleContext(page.title, page.stepOrder.join(', '), common.join(', '))
  }
  return { prepare, check: check?.session === session && check?.directory === directory ? check : undefined, reset: () => setCheck(undefined) }
}

/** Keep rapid consecutive milestones legible without delaying a request, cancellation or result. */
export function useVisibleStage(key: string | undefined, observed: number) {
  const [shown, setShown] = useState({ key, stage: 0 })
  useEffect(() => {
    if (key !== shown.key) { setShown({ key, stage: 0 }); return }
    if (!key || shown.stage >= observed) return
    const timer = setTimeout(() => setShown({ key, stage: shown.stage + 1 }), 900)
    return () => clearTimeout(timer)
  }, [key, observed, shown])
  return key === shown.key ? Math.min(shown.stage, observed) : 0
}

export function MaterialAudience({ task }: { task: Writing }) {
  const workbench = useWorkbench(), t = useClientMessages(workbench)
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  if (task.audience) return null
  const choose = async (label: string) => {
    setBusy(true)
    setFailed(false)
    try { setFailed(!await workbench.supplementMaterials(t.audienceNote(label))) }
    finally { setBusy(false) }
  }
  return open ? <div className="pmw-dock__supplement">
    <div className="pmw-dock__line"><span>{t.audienceQuestion}</span></div>
    <div className="pmw-dock__choices">
      {[t.beginner, t.experienced].map((label, index) => <PmButton small key={label} icon={index ? 'edit' : 'document'}
        disabled={busy || task.stage === 'write'} onClick={() => void choose(label)}>{label}</PmButton>)}
      <PmButton small variant="text" onClick={() => setOpen(false)}>{t.cancelChat}</PmButton>
    </div>
    {failed && <span role="alert">{t.notSent}</span>}
  </div> : <div className="pmw-dock__line">
    <PmIcon name="comment" /><span>{t.chooseDepth}</span>
    <PmButton small variant="text" onClick={() => setOpen(true)}>{t.supplement}</PmButton>
  </div>
}

function animatedPage(doc: PresmiumDocument) {
  return doc.sectionOrder.findIndex(id => doc.sections[id]?.stepOrder.some(step =>
    doc.steps[step]?.visuals.some(visual => {
      const block = doc.blocks[visual.blockId]
      if (!visual.visible || block?.type !== 'component') return false
      const definition = doc.definitions[block.definitionId]
      if (definition?.kind === 'scene') return true
      const implementation = definition?.implementation
      return implementation?.type === 'plugin' && implementation.plugin === 'presmium.motion'
    })))
}

export function DraftSummary({ revise, open }: { revise(): void, open(): void }) {
  const workbench = useWorkbench(), t = useClientMessages(workbench)
  const doc = useWorkbenchState(state => state.authoring?.content)
  if (!doc) return null
  const pages = doc.sectionOrder.map(id => doc.sections[id]!)
  const animation = animatedPage(doc)
  return <div className="pmw-dock__supplement">
    <div className="pmw-dock__line"><PmIcon name="check" /><span>{t.draftCount(pages.length, pages.reduce((sum, page) => sum + page.stepOrder.length, 0))}</span></div>
    <div className="pmw-dock__line"><PmIcon name="document" /><span>{pages.map(page => page.title).join(' → ')}</span></div>
    {animation >= 0 && <span className="pm-ui-card__hint">{t.draftAnimation(animation + 1)}</span>}
    <div className="pmw-dock__line">
      <span />
      <PmButton small onClick={revise}>{t.reviseDraft}</PmButton>
      <PmButton small variant="primary" onClick={open}>{t.openDraft}</PmButton>
    </div>
  </div>
}
