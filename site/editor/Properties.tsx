import { useState } from 'react'
import { applyDocumentComponentAction, createDocumentParameterChanges, effectiveComponentParameters, isRecord } from '@lincyaw/kernel'
import type { JsonValue, PresmiumDocument } from '@lincyaw/kernel'
import { PmButton, PmDialog, PmNotice, PmSegmented } from '@lincyaw/workbench/components'
import { PmSchemaForm } from '../../packages/workbench/src/schema-form/PmSchemaForm.tsx'
import { messages } from './messages.ts'

interface Props {
  doc: PresmiumDocument
  blockId: string
  stepId?: string
  locale: keyof typeof messages
  close(): void
  apply(next: PresmiumDocument): void
}

export function Properties({ doc, blockId, stepId, locale, close, apply }: Props) {
  const t = messages[locale]
  const [local, setLocal] = useState(false)
  const [valid, setValid] = useState(false)
  const [failed, setFailed] = useState(false)
  const [edit, setEdit] = useState<JsonValue>()
  const block = doc.blocks[blockId]
  if (block?.type !== 'component') return null
  const definition = doc.definitions[block.definitionId]!
  const { parameters, ownParameters } = effectiveComponentParameters(doc, blockId, local ? stepId : undefined)
  const changes = isRecord(edit) ? createDocumentParameterChanges(parameters, edit) : []
  function update(reset = false) {
    try {
      const result = applyDocumentComponentAction(doc, stepId && local
        ? reset ? { type: 'component.step-parameters.reset', stepId, blockId }
          : { type: 'component.step-parameters.patch', stepId, blockId, changes }
        : { type: 'component.parameters.patch', blockId, changes })
      apply(result.content)
      close()
    } catch { setFailed(true) }
  }
  return <PmDialog open label={t.properties} closeLabel={t.close} onClose={close} footer={<div className="row">
    {local && ownParameters && <PmButton icon="restore" onClick={() => update(true)}>{t.reset}</PmButton>}
    <PmButton onClick={close}>{t.cancel}</PmButton>
    <PmButton variant="primary" disabled={!valid || !changes.length} onClick={() => update()}>{t.apply}</PmButton>
  </div>}>
    {stepId && <PmSegmented label={t.scope} value={local ? 'step' : 'all'}
      options={[{ value: 'all', label: t.all }, { value: 'step', label: t.current }]}
      onChange={value => { setLocal(value === 'step'); setEdit(undefined); setValid(false); setFailed(false) }} />}
    <PmSchemaForm key={String(local)} schema={definition.parameterSchema} locale={locale}
      value={edit ?? parameters} onChange={value => { setEdit(value); setFailed(false) }}
      onValidationChange={result => setValid(result.valid)} />
    {failed && <PmNotice tone="danger">{t.errors.invalid}</PmNotice>}
  </PmDialog>
}
