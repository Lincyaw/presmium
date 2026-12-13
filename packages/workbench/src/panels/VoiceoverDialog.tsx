import { useEffect, useMemo, useRef, useState } from 'react'
import { speechEngineId } from '@lincyaw/kernel'
import type { PresmiumDocument, VoiceoverJob, VoiceoverSnapshot, VoiceScope } from '@lincyaw/kernel'
import { PmButton, PmDialog, PmField, PmNotice } from '../components.tsx'
import { useWorkbench, useWorkbenchState } from '../context.tsx'
import { documentVoiceStepIds, resolveDocumentStepVoice } from '../document-voices.ts'
import type { DocumentVoiceScope } from '../document-voices.ts'
import { VOICE_MESSAGES, voiceFailure } from '../voice-messages.ts'
import { useVoiceNames } from '../voice-catalog.ts'
import { voiceTitle } from '../voice-names.ts'
import { prepareVoiceSnapshot, runtimeVoiceScope, voiceSnapshotCurrent } from '../voice-snapshot.ts'
import type { VoiceSnapshot } from '../voice-snapshot.ts'
import { isAgentChanging } from '../workbench-state.ts'
import { VoiceScopeField } from './VoiceScopeField.tsx'
import { effectiveOf } from '../effective-settings.ts'

interface CheckedVoice { snapshot: VoiceSnapshot, document: PresmiumDocument }
interface OwnedJob { directory: string }
const NO_JOBS: VoiceoverJob[] = []
const active = (job: VoiceoverJob) => ['queued', 'running', 'cancelling'].includes(job.state)
const sameSource = (a: VoiceoverSnapshot['source'], b: VoiceoverSnapshot['source']) => a.documentId === b.documentId && a.version === b.version && a.fingerprint === b.fingerprint
const jobStamp = (jobs: VoiceoverJob[]) => jobs.map(job => `${job.id}:${job.sequence}`).join(',')
function coversScope(job: VoiceScope, selected: VoiceScope): boolean {
  if (job.kind === 'document') return true
  if (selected.kind === 'document') return false
  if (selected.kind === 'page') return job.kind === 'page' && job.section === selected.section
  const targets = selected.kind === 'step' ? [selected.target] : selected.targets
  if (job.kind === 'page') return targets.every(target => target.section === job.section)
  const generated = job.kind === 'step' ? [job.target] : job.targets
  return targets.every(target => generated.some(value => value.section === target.section && value.step === target.step && value.binding === target.binding))
}

/**
 * Visible author jobs use acknowledged source versions; polling never starts generation. It opens on the whole
 * document, the scope of the voice chosen for it; a narrower scope is a choice in the dialog.
 */
export function VoiceoverDialog({ stepId, onClose, onExport, initialScope }: { stepId: string, initialScope?: DocumentVoiceScope, onClose(): void, onExport?(): void }) {
  const workbench = useWorkbench(), locale = useWorkbenchState(state => state.locale), t = VOICE_MESSAGES[locale]
  const source = useWorkbenchState(state => state.authoring)
  const serviceVersion = useWorkbenchState(state => state.voiceServiceVersion)
  const jobs = useWorkbenchState(state => state.voiceoverJobs) ?? NO_JOBS
  const jobsFailure = useWorkbenchState(state => state.voiceoverJobsFailure)
  const readOnly = useWorkbenchState(state => Boolean(state.authoring?.loading || state.authoring?.composing) || isAgentChanging(state))
  const [scope, setScope] = useState<DocumentVoiceScope>(initialScope ?? { kind: 'document' })
  const [checked, setChecked] = useState<CheckedVoice>(), [status, setStatus] = useState<VoiceoverSnapshot>(), [statusStamp, setStatusStamp] = useState('')
  const [loading, setLoading] = useState(true), [submitting, setSubmitting] = useState(false), [cancelling, setCancelling] = useState<string>()
  const [changed, setChanged] = useState(false), [error, setError] = useState<string>(), [attempt, setAttempt] = useState(0)
  const life = useRef<AbortController>(), read = useRef<AbortController>(), mutation = useRef<AbortController>(), generation = useRef(0), starting = useRef(false)
  const checkedRef = useRef<CheckedVoice>(), statusJobs = useRef(''), owned = useRef(new Map<string, OwnedJob>()), closing = useRef(false), directoryRef = useRef(workbench.getState().document)

  const pendingExport = useRef<string>()
  const cancelOwned = () => {
    for (const [id, { directory }] of owned.current) {
      const job = workbench.getState().voiceoverJobs?.find(value => value.id === id)
      if (!job || active(job)) void workbench.client.cancelVoiceover(directory, id, AbortSignal.timeout(5000)).catch(() => {})
    }
    pendingExport.current = undefined
    owned.current.clear()
  }
  useEffect(() => {
    life.current = new AbortController(); closing.current = false
    directoryRef.current = workbench.getState().document
    setScope(initialScope ?? { kind: 'document' })
    return () => { closing.current = true; generation.current++; life.current?.abort(); read.current?.abort(); mutation.current?.abort(); cancelOwned() }
  }, [workbench, stepId, source?.identity])
  useEffect(() => workbench.observeVoiceoverJobs(), [workbench, source?.identity])

  useEffect(() => {
    const controller = new AbortController(), version = ++generation.current
    read.current?.abort(); read.current = controller
    const signal = AbortSignal.any([controller.signal, life.current!.signal])
    checkedRef.current = undefined; setChecked(undefined); setStatus(undefined); setLoading(true); setError(undefined)
    void (async () => {
      try {
        workbench.stopAuditions()
        const snapshot = await prepareVoiceSnapshot(workbench, stepId, signal)
        const document = workbench.getDocument(snapshot.identity)
        if (!document) throw new Error('voice-context-changed')
        const answer = await workbench.client.readVoiceover(snapshot.directory, signal)
        signal.throwIfAborted()
        if (generation.current !== version || closing.current) return
        if (!voiceSnapshotCurrent(workbench, snapshot) || answer.revision !== snapshot.revision || !sameSource(answer.source, snapshot.source)) throw new Error('voice-context-changed')
        const value = { snapshot, document }
        checkedRef.current = value; statusJobs.current = jobStamp(answer.jobs)
        setChecked(value); setStatus(answer); setStatusStamp(statusJobs.current); setChanged(false)
      } catch (failure) {
        if (generation.current === version && !signal.aborted && !closing.current) setError(voiceFailure(failure, locale))
      } finally { if (generation.current === version && !signal.aborted && !closing.current) setLoading(false) }
    })()
    return () => controller.abort()
  }, [workbench, stepId, attempt, source?.identity, serviceVersion])

  useEffect(() => workbench.subscribe(() => {
    const value = checkedRef.current
    if (!value || voiceSnapshotCurrent(workbench, value.snapshot)) return
    mutation.current?.abort(); starting.current = false; setSubmitting(false); setChanged(true)
  }), [workbench])

  const hasActive = jobs.some(active)
  // While a job runs its progress is the count; after it, the counts wait for the cache read that follows, not to show
  // those of before.
  const statusBehind = hasActive || Boolean(status) && jobStamp(jobs) !== statusStamp
  useEffect(() => {
    const value = checkedRef.current, stamp = jobStamp(jobs)
    if (!value || !voiceSnapshotCurrent(workbench, value.snapshot) || stamp === statusJobs.current) return
    const controller = new AbortController(), signal = AbortSignal.any([controller.signal, life.current!.signal])
    void (async () => {
      try {
        const answer = await workbench.client.readVoiceover(value.snapshot.directory, signal)
        signal.throwIfAborted()
        if (closing.current || checkedRef.current !== value) return
        if (voiceSnapshotCurrent(workbench, value.snapshot) && answer.revision === value.snapshot.revision && sameSource(answer.source, value.snapshot.source)) {
          statusJobs.current = stamp; setStatus(answer); setStatusStamp(stamp)
        }
        else setChanged(true)
      } catch (failure) { if (!signal.aborted && !closing.current) setError(voiceFailure(failure, locale)) }
    })()
    return () => controller.abort()
  }, [workbench, jobs, checked])

  const selection = useMemo(() => {
    if (!checked || !status) return undefined
    try {
      const ids = documentVoiceStepIds(checked.document, scope), wanted = new Set(ids), effective = effectiveOf(checked.document, source?.inherited)
      const steps = status.steps.filter(value => {
        const page = checked.snapshot.ir.sections.find(page => page.id === value.target.section)
        return page?.stepIds?.[value.target.step] !== undefined && wanted.has(page.stepIds[value.target.step]!)
      })
      const pages = new Set(ids.map(id => checked.document.steps[id]!.sectionId))
      const unbound = scope.kind === 'page' || scope.kind === 'document' ? (status.unboundByPage ?? []).filter(value => pages.has(value.section)) : []
      const units = [...steps, ...unbound]
      const cached = units.reduce((sum, value) => sum + value.cached, 0)
      const missing = units.filter(value => value.state === 'missing').reduce((sum, value) => sum + value.utterances - value.cached, 0)
      const blocked = units.filter(value => {
        if (value.state !== 'blocked') return false
        if ('target' in value && value.reason === 'voice-unset') {
          const step = checked.snapshot.ir.sections.find(page => page.id === value.target.section)?.stepIds?.[value.target.step]
          if (step && resolveDocumentStepVoice(effective, step).value?.type === 'none') return false
        }
        return true
      }).reduce((sum, value) => sum + value.utterances - value.cached, 0)
      const providers = status.capability.providers.filter(provider => ids.some(id => {
        const value = resolveDocumentStepVoice(effective, id).value
        return value?.type === 'tts' && provider.id === speechEngineId(value.voice.engine ?? status.capability.defaultEngine ?? '')
      }))
      const text = ids.flatMap(id => checked.document.steps[id]!.narrationIds.map(narrationId => checked.document.narrations[narrationId]!.content.map(node => node.type === 'text' ? node.text : node.type === 'pronunciation' ? node.spoken : '').join(''))).join('\n\n')
      const voices = [...new Map(ids.flatMap(id => { const value = resolveDocumentStepVoice(effective, id).value; return value?.type === 'tts' ? [[JSON.stringify(value.voice), value.voice] as const] : [] })).values()]
      const silent = ids.filter(id => resolveDocumentStepVoice(effective, id).value?.type === 'none').length
      const unset = ids.some(id => resolveDocumentStepVoice(effective, id).value === undefined)
      const reasons = [...new Set(units.filter(value => value.state === 'blocked').flatMap(value => value.reason && !(value.reason === 'voice-unset' && silent && !unset) ? [value.reason] : []))]
      return { cached, missing, blocked, providers, voices, silent, reasons, text, hasUnbound: !unbound.length && (status.unboundByPage ?? []).some(value => pages.has(value.section) && value.utterances > 0) }
    } catch { return undefined }
  }, [checked, status, scope, source?.inherited])
  const engines = [...new Set(selection?.voices.map(voice => voice.engine) ?? [])]
  const voiceNames = useVoiceNames(checked?.snapshot.directory, engines, effectiveOf(checked?.document, source?.inherited)?.metadata.lang ?? 'zh-CN')
  const hasScopeJob = useMemo(() => {
    if (!checked) return false
    try {
      const selected = runtimeVoiceScope(checked.snapshot, scope)
      return jobs.some(job => (active(job) || job.state === 'done' && job.completed > 0)
        && sameSource(job.source, checked.snapshot.source) && job.revision === checked.snapshot.revision && coversScope(job.scope, selected))
    } catch { return false }
  }, [checked, jobs, scope])
  const chooseScope = (value: DocumentVoiceScope) => { mutation.current?.abort(); starting.current = false; setSubmitting(false); setScope(value); setError(undefined) }
  const close = () => {
    if (closing.current) return
    closing.current = true; generation.current++; life.current?.abort(); read.current?.abort(); mutation.current?.abort(); cancelOwned(); onClose()
  }
  const start = async () => {
    const value = checkedRef.current
    if (!value || !selection?.missing || !selection.providers.length || starting.current || changed || readOnly || closing.current || !voiceSnapshotCurrent(workbench, value.snapshot)) return
    const controller = new AbortController(), version = generation.current
    mutation.current?.abort(); mutation.current = controller
    const signal = AbortSignal.any([controller.signal, life.current!.signal])
    starting.current = true; setSubmitting(true); setError(undefined)
    try {
      workbench.stopAuditions()
      await workbench.pausePlayback(); signal.throwIfAborted()
      if (!voiceSnapshotCurrent(workbench, value.snapshot)) throw new Error('voice-context-changed')
      const runtimeScope = runtimeVoiceScope(value.snapshot, scope)
      const job = await workbench.client.startVoiceover(value.snapshot.directory, { revision: value.snapshot.revision, source: value.snapshot.source, scope: runtimeScope, confirmed: true }, signal)
      if (closing.current || signal.aborted || generation.current !== version) { if (active(job)) void workbench.client.cancelVoiceover(value.snapshot.directory, job.id, AbortSignal.timeout(5000)).catch(() => {}); return }
      if (!sameSource(job.source, value.snapshot.source) || job.revision !== value.snapshot.revision || !voiceSnapshotCurrent(workbench, value.snapshot)) throw new Error('voice-context-changed')
      if (onExport) pendingExport.current = job.id
      owned.current.set(job.id, { directory: value.snapshot.directory })
      workbench.rememberVoiceoverJob(value.snapshot.directory, job)
    } catch (failure) { if (!signal.aborted && !closing.current && generation.current === version) setError(voiceFailure(failure, locale)) }
    finally { if (mutation.current === controller) { starting.current = false; if (!closing.current) setSubmitting(false) } }
  }
  const cancel = async (job: VoiceoverJob) => {
    const directory = owned.current.get(job.id)?.directory ?? checkedRef.current?.snapshot.directory ?? directoryRef.current
    if (directory === undefined || cancelling || closing.current) return
    const signal = life.current!.signal
    setCancelling(job.id); setError(undefined)
    try {
      const answer = await workbench.client.cancelVoiceover(directory, job.id, signal)
      signal.throwIfAborted()
      if (closing.current) return
      workbench.rememberVoiceoverJob(directory, answer)
    } catch (failure) { if (!signal.aborted && !closing.current) setError(voiceFailure(failure, locale)) }
    finally { if (!signal.aborted && !closing.current) setCancelling(undefined) }
  }
  const unavailable = !status?.capability.available && (!selection?.cached || Boolean(selection.missing || selection.blocked))
  const failure = error ?? (jobsFailure ? voiceFailure(new Error(jobsFailure), locale) : undefined)
  const capabilityFailure = unavailable && selection?.voices.length && status ? voiceFailure(new Error(status.capability.reason), locale) : undefined
  const warnings = [...new Set([...(capabilityFailure ? [capabilityFailure] : []), ...(selection?.reasons ?? []).map(reason => voiceFailure(new Error(reason), locale))])].filter(message => message !== failure)
  const cancelOnClose = submitting || [...owned.current.keys()].some(id => { const job = jobs.find(value => value.id === id); return !job || active(job) })
  useEffect(() => {
    const job = jobs.find(item => item.id === pendingExport.current)
    if (!onExport || !job || active(job) || statusBehind || loading || submitting || closing.current) return
    pendingExport.current = undefined
    if (job.state === 'done' && !job.failed && checked && !changed && selection && !selection.missing && !selection.blocked
      && voiceSnapshotCurrent(workbench, checked.snapshot) && sameSource(job.source, checked.snapshot.source)) onExport()
  }, [onExport, jobs, statusBehind, loading, submitting, checked, changed, selection, workbench])
  const skip = !selection || Boolean(selection.missing || selection.blocked)
  const closeLabel = cancelOnClose ? t.cancelAndClose : t.close
  return <PmDialog open compact={Boolean(onExport || initialScope)} label={onExport ? t.beforeExport : scope.kind === 'document' ? t.generationAll : t.generation} closeLabel={closeLabel} onClose={close} footer={<>
    <PmButton small onClick={close}>{closeLabel}</PmButton>
    <PmButton small loading={loading} disabled={submitting} onClick={() => setAttempt(value => value + 1)}>{changed ? t.recheck : t.refresh}</PmButton>
    {onExport && <PmButton small variant={skip ? 'ghost' : 'primary'} disabled={loading || submitting || changed || readOnly || hasActive || statusBehind} onClick={onExport}>{skip ? t.skipGeneration : t.exportNow}</PmButton>}
    {(!onExport || Boolean(selection?.missing && selection.providers.length && status?.capability.available)) && <PmButton small variant="primary" loading={submitting} disabled={loading || changed || readOnly || hasActive || statusBehind || !selection?.missing || !selection.providers.length || !status?.capability.available} onClick={() => void start()}>{onExport ? t.generateExport : t.confirmGenerate}</PmButton>}
  </>}>
    <div className="pmw-operation">
    {onExport && source?.content && <p>{source.content.metadata.title} · {t.exportSummary(source.content.sectionOrder.length, Object.keys(source.content.steps).length)}</p>}
    {onExport && !loading && selection && selection.missing > 0 && <PmNotice tone="warn">{t.missingAudio}</PmNotice>}
    {!onExport && (source?.content || checked?.document) && <VoiceScopeField document={checked?.document ?? source!.content!} stepId={stepId} value={scope} disabled={loading || submitting || readOnly} onChange={chooseScope} />}
    {loading && <PmNotice>{t.refreshing}</PmNotice>}
    {changed && <PmNotice tone="warn">{t.changed}</PmNotice>}
    {failure && <PmNotice tone="danger">{failure}</PmNotice>}
    {status && selection && <>
      {!statusBehind && (selection.missing > 0 || selection.blocked > 0) && <PmNotice>{t.generationSummary(selection.missing, selection.blocked)}</PmNotice>}
      {!changed && !statusBehind && !hasScopeJob && !selection.missing && !selection.blocked && selection.cached > 0 && <PmNotice tone="ok">{t.cacheReady}</PmNotice>}
      {!selection.missing && !selection.cached && !selection.blocked && !selection.silent && <PmNotice>{t.noScript}</PmNotice>}
      {selection.hasUnbound && <PmNotice tone="warn">{t.unboundScript}</PmNotice>}
      {selection.silent > 0 && <PmNotice>{t.silentScope(selection.silent)}</PmNotice>}
      {warnings.map(message => <PmNotice tone="warn" key={message}>{message}</PmNotice>)}
      {selection.voices.map(voice => <PmField key={JSON.stringify(voice)} label={t.currentVoice}><span>{voiceTitle(voice.voice, voiceNames.find(info => info.id === voice.voice), locale)}{voice.rate !== undefined ? ` · ${t.rate}: ${voice.rate}` : ''}{voice.style ? ` · ${t.style}: ${voice.style}` : ''}</span></PmField>)}
      {selection.missing > 0 && selection.providers.map(provider => <PmNotice key={provider.id}>{t.disclosure(provider.provider, provider.local)}</PmNotice>)}
      {selection.text && scope.kind !== 'document' && <PmField label={t.generationScript}><p className="pmw-voice__sample">{selection.text}</p></PmField>}
    </>}
    {jobs.map(job => <div className="pmw-voice__status" key={job.id}>
      <div className="pmw-job__progress">
        {active(job) && <progress max={job.total || 1} value={job.completed} aria-label={t.jobs[job.state]} />}
        <span role="status">{t.scopes[job.scope.kind]} · {t.jobs[job.state]} · {t.progress(job.completed, job.total, job.failed)}{source?.version !== job.source.version || source?.fingerprint !== job.source.fingerprint ? ` · ${t.oldVersion}` : ''}</span>
      </div>
      {active(job) && <PmButton small loading={cancelling === job.id} disabled={job.state === 'cancelling'} onClick={() => void cancel(job)}>{t.cancelJob}</PmButton>}
      {job.error && <span>{voiceFailure(new Error(job.error), locale)}</span>}
    </div>)}
    </div>
  </PmDialog>
}
