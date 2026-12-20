import { createDocumentParameterChanges, documentBlockSection, effectiveComponentParameters, isFigureDefinition, randomUUID, readDocumentFigure } from '@lincyaw/kernel'
import type { FigureParameters, JsonObject, PresmiumDocument } from '@lincyaw/kernel'
import type { Workbench } from '../workbench.ts'

export type FigureTarget = { identity: string, blockId: string, stepId: string }
type Picture = { id: string, index: number, title: string, figure: FigureParameters, undo: FigureParameters[], redo: FigureParameters[] }
type Revision = { identity: string, version: string, fingerprint: string }

function visiblePictures(document: PresmiumDocument, blockId: string, sectionId: string): Picture[] {
  const block = document.blocks[blockId]
  if (block?.type !== 'component' || !isFigureDefinition(document.definitions[block.definitionId])) return []
  return document.sections[sectionId]!.stepOrder.flatMap((id, index) => {
    const { parameters, visual } = effectiveComponentParameters(document, blockId, id)
    const figure = visual?.visible && readDocumentFigure(parameters)
    return figure ? [{ id, index, title: document.steps[id]!.title ?? '', figure, undo: [], redo: [] }] : []
  })
}

/**
 * A drag produces one change on release. Edits remain responsive while the previous change is in flight.
 * The next plan must use that exact receipt, never whatever version happens to be current when it starts.
 */
export class FigureSession {
  readonly pictures: Picture[]
  readonly sectionId: string
  readonly blockId: string
  current: Picture
  revision: Revision
  status: 'saved' | 'saving' | 'failure' | 'changed' = 'saved'
  #queue: { stepId: string, figure: FigureParameters }[] = []
  #flight?: Promise<void>
  private readonly workbench: Workbench
  private readonly changed: () => void
  private readonly signal: AbortSignal
  get pending() { return this.#queue.length > 0 }

  constructor(workbench: Workbench, target: FigureTarget, changed: () => void, signal: AbortSignal) {
    this.workbench = workbench
    this.changed = changed
    this.signal = signal
    const source = workbench.getState().authoring
    if (source?.identity !== target.identity || !source.content || !source.version || !source.fingerprint || source.loading || source.dirty || source.composing || source.saving || source.error || source.restored || source.recovering) throw Error('component-source-changed')
    this.revision = { identity: target.identity, version: source.version, fingerprint: source.fingerprint }
    this.blockId = target.blockId
    const section = documentBlockSection(source.content, target.blockId)
    if (!section) throw Error('component-block-owner-missing')
    this.sectionId = section
    this.pictures = visiblePictures(source.content, target.blockId, section)
    if (!this.pictures.length) throw Error('figure-missing')
    this.current = this.pictures.find(picture => picture.id === target.stepId) ?? this.pictures[0]!
    if (this.current.id !== target.stepId) this.select(this.current)
  }

  select(picture: Picture) {
    this.current = picture
    this.workbench.observeDocumentStep(this.sectionId, picture.id)
    this.changed()
  }

  edit(update: (figure: FigureParameters) => FigureParameters) {
    const picture = this.current
    const next = update(picture.figure)
    if (JSON.stringify(next) === JSON.stringify(picture.figure)) return
    picture.undo.push(picture.figure)
    if (picture.undo.length > 100) picture.undo.shift()
    picture.redo = []
    this.#enqueue(next)
  }

  history(direction: 'undo' | 'redo') {
    const picture = this.current
    const next = picture[direction].pop()
    if (!next) return
    picture[direction === 'undo' ? 'redo' : 'undo'].push(picture.figure)
    this.#enqueue(next)
  }

  #enqueue(figure: FigureParameters) {
    this.current.figure = figure
    // Holding an arrow key can run far ahead of disk writes. Keep the in-flight picture and
    // each undo entry intact, but send only the newest unsent picture for this step.
    const tail = this.#queue.at(-1)
    if (this.#queue.length > 1 && tail?.stepId === this.current.id) tail.figure = figure
    else this.#queue.push({ stepId: this.current.id, figure })
    this.changed()
    void this.save()
  }

  save() {
    return this.#flight ??= this.#drain().finally(() => { this.#flight = undefined })
  }

  async #drain() {
    this.status = 'saving'
    this.changed()
    try {
      while (this.#queue.length) {
        this.signal.throwIfAborted()
        const { stepId, figure } = this.#queue[0]!
        const source = this.workbench.production.source(this.revision)
        if (!source.content || source.fingerprint !== this.revision.fingerprint) throw Error('component-source-changed')
        const { parameters } = effectiveComponentParameters(source.content, this.blockId, stepId)
        const next: JsonObject = { ...parameters, nodes: figure.nodes, edges: figure.edges }
        const changes = createDocumentParameterChanges(parameters, next)
        if (changes.length) {
          const plan = await this.workbench.planDocumentComponentAction({ type: 'component.step-parameters.patch', blockId: this.blockId, stepId, changes }, randomUUID(), this.revision, this.signal)
          if (plan.effect.kind !== 'component' || plan.effect.value.affected.steps.some(id => id !== stepId)) throw Error('figure-step-scope')
          const { answer } = await this.workbench.applyDocumentComponentPlan(plan, this.revision, this.signal)
          this.revision = { ...this.revision, version: answer.version, fingerprint: answer.fingerprint }
        }
        this.#queue.shift()
      }
      this.status = 'saved'
    } catch (error) {
      const code = error instanceof Error ? error.message : ''
      this.status = /changed|conflict|stale/.test(code) ? 'changed' : 'failure'
    }
    if (!this.signal.aborted) this.changed()
  }
}
