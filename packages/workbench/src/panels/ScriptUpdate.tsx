import { useEffect, useMemo, useState } from 'react'
import { PmButton, PmIcon, PmIconButton } from '../components.tsx'
import { useMessages, useWorkbench, useWorkbenchState } from '../context.tsx'
import { effectiveOf } from '../effective-settings.ts'
import { resolveDocumentStepVoice } from '../document-voices.ts'
import type { ReviewScripts } from '../workbench-state.ts'
import { stepScript } from '../history.ts'
import { VoiceoverDialog } from './VoiceoverDialog.tsx'

/** Compare the accepted document to the original step bindings, never to the assistant's reply. */
export function ScriptUpdate({ base, showScript }: { base: ReviewScripts, showScript(): void }) {
  const workbench = useWorkbench(), t = useMessages()
  const source = useWorkbenchState(state => state.authoring)
  const [missing, setMissing] = useState<string[]>([])
  const [blocked, setBlocked] = useState(false)
  const [generate, setGenerate] = useState(false)
  const service = useWorkbenchState(state => state.voiceServiceVersion)
  const doc = source?.content
  const changed = useMemo(() => doc?.id === base.documentId && source?.version !== base.version && !source?.dirty
    ? doc.sectionOrder.flatMap(section => doc.sections[section]!.stepOrder.filter(id => base.scripts.has(id) && stepScript(doc, id) !== base.scripts.get(id)))
    : [], [base, doc, source?.version, source?.dirty])
  const step = doc?.steps[changed[0] ?? '']
  useEffect(() => {
    if (!source || !doc || source.loading || source.version === base.version) return
    if (source.dirty || !changed.length) { workbench.dismissScriptUpdate(); return }
    setMissing([]); setBlocked(false)
    const effective = effectiveOf(doc, source.inherited)
    if (!effective.metadata.plugins?.includes('@lincyaw/addon-speech') || !changed.some(id => resolveDocumentStepVoice(effective, id).value?.type === 'tts')) return
    const controller = new AbortController()
    void workbench.client.readVoiceover(source.directory, controller.signal).then(status => {
      if (controller.signal.aborted || status.source.version !== source.version || status.source.documentId !== doc.id) return
      setBlocked(status.steps.some(row => row.stepId && changed.includes(row.stepId) && row.state === 'blocked'))
      setMissing(changed.filter(id => status.steps.some(row => row.stepId === id && row.state === 'missing')))
    }).catch(() => {})
    return () => controller.abort()
  }, [base, service, changed, doc, source?.loading, source?.version, source?.dirty, source?.directory, source?.inherited, workbench])
  if (!step || !doc || source?.loading) return null
  const close = () => workbench.dismissScriptUpdate()
  if (generate && missing[0]) return <VoiceoverDialog stepId={missing[0]} initialScope={missing.length === 1 ? { kind: 'step', stepId: missing[0] } : { kind: 'steps', stepIds: missing }} onClose={close} />
  return <section className="pm-ui-float pmw-review" role="status">
    <div className="pmw-review__row">
      <PmIcon name="check" /><strong>{t.scriptUpdated(doc.sectionOrder.indexOf(step.sectionId) + 1)}</strong>
      <PmButton small variant="text" onClick={() => {
        workbench.goToSection(step.sectionId)
        workbench.pauseDocumentStep(step.sectionId, step.id)
        showScript()
        close()
      }}>{t.viewScript}</PmButton>
      <PmIconButton small icon="close" label={t.close} onClick={close} />
    </div>
    {blocked && <div className="pmw-review__row">
      <PmIcon name="warning" /><strong>{t.scriptVoiceBlocked}</strong>
      {workbench.client.openSpeechSettings && <PmButton small variant="text" onClick={() => workbench.client.openSpeechSettings?.()}>{t.scriptVoiceSettings}</PmButton>}
    </div>}
    {missing.length > 0 && <div className="pmw-review__row">
      <PmIcon name="audio" /><strong>{t.scriptNeedsVoice}</strong>
      <PmButton small variant="text" onClick={() => setGenerate(true)}>{t.generateScriptVoice}</PmButton>
    </div>}
  </section>
}
