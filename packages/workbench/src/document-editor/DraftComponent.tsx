import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { componentBinding, createDocumentParameterChanges, figureDefinition, isFigureDefinition, randomUUID, resolveBlockStep, stepVisuals } from '@lincyaw/kernel'
import type { Definition, DocumentParameterValidation, JsonObject, PageInstruction, PresmiumDocument } from '@lincyaw/kernel'
import { PmButton, PmDialog, PmInput, PmNotice, PmSegmented, PmSelect } from '../components.tsx'
import { useWorkbench, useWorkbenchState } from '../context.tsx'
import { COMPONENT_PROPERTY_MESSAGES } from '../component-property-messages.ts'
import type { PageStream } from '../document-editing.ts'
import { componentDefinitionLabel } from './component-label.ts'
import { ComponentParameterFields } from './ComponentParameterFields.tsx'
import { initialPicture } from './figure-insertion.ts'
import { FIGURE_MESSAGES } from './figure-messages.ts'
import { PAGE_STREAM_MESSAGES } from './page-stream-messages.ts'

type ComponentValue = { parameters: JsonObject, state?: string }
type Template = ComponentValue & { label: string, blockId: string, stepId: string }
export type DraftEdit = ComponentValue & { blockId: string, stepId: string, definition: Definition }

/** Reuse the first authored appearance of each instance, including inherited step parameters. */
function templates(pages: PresmiumDocument, definition: Definition): Template[] {
  const seen = new Set<string>(), visuals = stepVisuals(pages.steps)
  const entries: Template[] = []
  for (const pageId of pages.sectionOrder) {
    const page = pages.sections[pageId]!
    for (const [index, stepId] of page.stepOrder.entries()) {
      for (const [blockId, visual] of visuals(stepId)) {
        const block = pages.blocks[blockId]
        if (!visual.visible || seen.has(blockId) || block?.type !== 'component' || block.definitionId !== definition.id) continue
        seen.add(blockId)
        const { parameters, state } = resolveBlockStep(block, definition, visual, index)
        entries.push({ blockId, stepId, parameters, state, label: page.title })
      }
    }
  }
  return entries
}

type Props = { stream?: PageStream, onClose(): void, onAdded?(): void, target?: DraftEdit }

/** Component selection creates a page in the same draft. The author still decides when to insert it. */
export function DraftComponentDialog({ stream, target, onClose, onAdded }: Props) {
  const source = useWorkbenchState(state => state.authoring?.content)
  if (!source) return null
  if (target) return <ComponentForm definition={target.definition} initial={target} stream={stream} target={target} onClose={onClose} />
  return <ComponentPicker source={source} stream={stream} onClose={onClose} onAdded={onAdded} />
}

function ComponentPicker({ source, ...props }: Props & { source: PresmiumDocument }) {
  const locale = useWorkbenchState(state => state.locale), t = PAGE_STREAM_MESSAGES[locale], f = FIGURE_MESSAGES[locale]
  const options = useMemo(() => {
    const definitions = { ...source.definitions, ...props.stream?.pages.definitions }
    if (!Object.values(definitions).some(isFigureDefinition)) definitions['presmium.figure'] = figureDefinition('presmium.figure')
    return Object.values(definitions).filter(definition => componentBinding(source.id, definition)).map(definition => ({ definition, name: isFigureDefinition(definition) ? f.name : componentDefinitionLabel(definition) }))
  }, [source, props.stream?.pages.definitions, f])
  const [selected, choose] = useState<string>()
  const { definition, name } = options.find(entry => entry.definition.id === selected) ?? options[0]!
  const examples = useMemo(() => templates(source, definition), [source, definition])
  const [template, pick] = useState<string>()
  const preset = examples.find(entry => entry.blockId === template) ?? (template !== '' ? examples[0] : undefined)
  const seed = useMemo<ComponentValue>(() => {
    const parameters = preset?.parameters ?? (isFigureDefinition(definition) ? {
      name: randomUUID(), title: name, ...initialPicture(source, '', undefined, 0),
    } : {})
    return { parameters, state: preset?.state }
  }, [source, definition, preset, name])
  return <ComponentForm key={JSON.stringify([definition.id, preset?.blockId])} {...props} definition={definition} initial={seed} template={preset} title={preset?.label ?? name}>
    <PmSelect label={t.select} value={definition.id} onChange={event => { choose(event.currentTarget.value); pick(undefined) }}>
      {options.map(({ definition: value, name: text }, index) => <option key={value.id} value={value.id}>{index + 1} · {text}</option>)}
    </PmSelect>
    {examples.length > 0 && <PmSelect label={t.template} value={preset?.blockId ?? ''} onChange={event => pick(event.currentTarget.value)}>
      <option value="">{t.blank}</option>
      {examples.map((entry, index) => <option key={entry.blockId} value={entry.blockId}>{index + 1} · {entry.label}</option>)}
    </PmSelect>}
  </ComponentForm>
}

function ComponentForm({ stream, definition, initial, target, template, title, children, onClose, onAdded }: Props & {
  definition: Definition, initial: ComponentValue, template?: Template, title?: string, children?: ReactNode
}) {
  const workbench = useWorkbench(), { editing } = workbench
  const locale = useWorkbenchState(state => state.locale), t = PAGE_STREAM_MESSAGES[locale], fields = COMPONENT_PROPERTY_MESSAGES[locale]
  const [value, setValue] = useState(initial.parameters), [state, setState] = useState(initial.state)
  const [sequence, setSequence] = useState(true)
  const remaining = definition.states.slice(Math.max(0, definition.states.findIndex(entry => entry.id === state)) + 1)
  const [all, setAll] = useState(false), [pageTitle, setTitle] = useState(title)
  const [validation, validate] = useState<DocumentParameterValidation>(), [composing, compose] = useState(false)
  const [failure, setFailure] = useState(false)
  const [basis] = useState(() => workbench.getState().authoring)
  const changed = useMemo(() => {
    if (!target || !stream) return false
    const { blockId, stepId } = target, block = stream.pages.blocks[blockId]
    const visual = stream.pages.steps[stepId]?.visuals.find(entry => entry.blockId === blockId)
    if (block?.type !== 'component' || !visual) return true
    const current = resolveBlockStep(block, definition, visual, 0)
    return current.state !== initial.state || JSON.stringify(current.parameters) !== JSON.stringify(initial.parameters)
  }, [stream, target, definition, initial])
  const stale = useWorkbenchState(current => !editing.canDraftPages() || current.isEditingPage || basis?.identity !== current.authoring?.identity
    || basis?.version !== current.authoring?.version || current.pageStreams?.get(basis?.identity ?? '') !== stream) || changed
  const stateSchema = definition.states.find(option => option.id === state)?.parameterSchema
  const disabled = stale || composing || !validation?.valid || (target
    ? state === initial.state && JSON.stringify(value) === JSON.stringify(initial.parameters)
    : !pageTitle?.trim() || Boolean(stream && !stream.done))
  const submit = () => {
    try {
      if (target && stream) {
        const changes = createDocumentParameterChanges(initial.parameters, value)
        editing.editDraft(stream, [{ op: 'component.update', blockId: target.blockId, ...all ? {} : { stepId: target.stepId },
          ...changes.length ? { changes } : {}, ...state !== initial.state ? { state: state ?? null } : {} }])
      } else {
        const blockId = randomUUID()
        const operations: PageInstruction[] = [
          { op: 'page', id: randomUUID(), title: pageTitle!.trim() },
          { op: 'component', id: blockId, definitionId: definition.id, state: state ?? null, parameters: template ? {} : value,
            ...template ? { fromBlockId: template.blockId, fromStepId: template.stepId } : {} },
        ]
        if (template) {
          const changes = createDocumentParameterChanges(initial.parameters, value)
          if (changes.length) operations.push({ op: 'component.update', blockId, changes })
        }
        if (sequence) for (const next of remaining) operations.push({ op: 'step', id: randomUUID(), title: next.title || next.id, states: { [blockId]: next.id } })
        editing.editDraft(stream, operations)
        onAdded?.()
      }
    } catch { setFailure(true); return }
    onClose()
  }
  return <PmDialog open label={target ? t.edit : t.pick} closeLabel={fields.cancel} onClose={onClose}
    footer={<><PmButton onClick={onClose}>{fields.cancel}</PmButton>
      <PmButton variant="primary" disabled={disabled} onClick={submit}>{target ? fields.apply : t.add}</PmButton></>}>
    <div className="component-properties__content">
      {children}
      {target ? <PmSelect label={fields.scope} value={all ? 'all' : 'step'} onChange={event => setAll(event.currentTarget.value === 'all')}>
        <option value="step">{fields.step}</option><option value="all">{t.global}</option>
      </PmSelect> : <PmInput label={t.pageTitle} maxLength={200} value={pageTitle} onChange={event => setTitle(event.currentTarget.value)} />}
      {definition.states.length > 0 && <PmSelect label={t.state} value={state ?? ''} onChange={event => setState(event.currentTarget.value || undefined)}>
        <option value="">{t.initial}</option>
        {definition.states.map(option => <option key={option.id} value={option.id}>{option.title || option.id}</option>)}
      </PmSelect>}
      {!target && remaining.length > 0 && <PmSegmented label={t.steps} equal value={sequence ? 'sequence' : 'single'}
        options={[{ value: 'single', label: t.single }, { value: 'sequence', label: t.sequence(1 + remaining.length) }]}
        onChange={choice => setSequence(choice === 'sequence')} />}
      <ComponentParameterFields key={state} definition={definition} stateSchema={stateSchema} value={value} locale={locale}
        disabled={stale} onChange={setValue} onComposition={compose} onValidationChange={validate} />
      {stale ? <PmNotice tone="warn">{fields.changed}</PmNotice> : failure && <PmNotice tone="danger">{t.cannotApply}</PmNotice>}
    </div>
  </PmDialog>
}
