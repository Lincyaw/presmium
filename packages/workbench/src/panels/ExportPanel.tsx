import { useEffect, useState } from 'react'
import type { CompileJob, OutputTarget } from '@lincyaw/kernel'
import type { IconName } from '@lincyaw/design'
import { PmBadge, PmButton, PmDialog, PmEmpty, PmIcon, PmOptionCards, PmNotice, PmSkeleton } from '../components.tsx'
import { useMessages, useWorkbench, useWorkbenchState } from '../context.tsx'
import { VoiceoverDialog } from './VoiceoverDialog.tsx'
import { downloadUrl } from '../jobs.ts'
import { failureReason, jobFailure, outputLabel, timeAgo } from '../messages.ts'

// The media types a browser shows by itself; a file of another type is downloaded.
const SHOWN = new Set(['text/html', 'application/pdf'])
const isVideo = (type: string | undefined) => type?.startsWith('video/') === true

// What most authors export, in this order; every other form is under More Formats with a line on what it is.
const PRIMARY = ['pdf', 'video', 'web', 'notebook', 'pptx']

const TONES: Record<CompileJob['state'], 'neutral' | 'accent' | 'ok' | 'warn' | 'danger'> = { queued: 'neutral', running: 'accent', done: 'ok', failed: 'danger', cancelled: 'warn' }

function iconOf(target: string): IconName {
  if (target === 'web') return 'website'
  if (target === 'slides' || target === 'pdf' || target === 'pptx') return 'slides'
  if (target === 'notebook') return 'notebook'
  if (target === 'video' || target === 'lecture') return 'video'
  return 'export'
}

/** The editor and the production workspace use the same export dialog and job history. */
export function ExportPanel({ initial = 'pdf', onClose }: { initial?: string, onClose(): void }) {
  const [target, setTarget] = useState(initial)
  const [history, setHistory] = useState(false)
  const t = useMessages()
  const workbench = useWorkbench()
  const document = useWorkbenchState(state => state.document)
  useEffect(() => workbench.observeJobs(), [workbench, document])
  const answer = useWorkbenchState(state => state.jobs)
  const failure = useWorkbenchState(state => state.jobsFailure)
  const source = useWorkbenchState(state => state.authoring)
  const preparing = useWorkbenchState(state => state.jobPreparing)
  const locale = useWorkbenchState(state => state.locale)
  const [playing, setPlaying] = useState<CompileJob>()
  const [review, setReview] = useState<string>()
  const submit = (id: string) => {
    setReview(undefined)
    setHistory(true)
    void workbench.startJob(id)
  }
  const start = (id: string) => {
    const content = source?.content
    const step = content?.sectionOrder.flatMap(page => content.sections[page]?.stepOrder ?? [])[0]
    if (id === 'video' && step) setReview(step)
    else submit(id)
  }
  const labelOf = (target: Pick<OutputTarget, 'id' | 'label'>) => outputLabel(t, locale, target)
  const targets = answer?.targets ?? []
  const jobs = answer?.jobs ?? []
  const label = (id: string) => labelOf(targets.find(target => target.id === id) ?? { id, label: {} })
  const busy = (id: string) => jobs.some(job => job.target === id && (job.state === 'queued' || job.state === 'running'))
  const primary = PRIMARY.flatMap(id => targets.filter(target => target.id === id))
  const more = targets.filter(target => !PRIMARY.includes(target.id))
  const choices = [...primary, ...more]
  const selected = choices.find(item => item.id === target) ?? choices[0]
  const card = (item: OutputTarget) => ({ value: item.id, label: labelOf(item), icon: iconOf(item.id), description: t.outputHints[item.id], disabled: busy(item.id) })
  const title = source?.content?.metadata.title
  return (
    <PmDialog open compact label={history ? t.outputsList : title ? t.exportTitle(title) : t.exportPane} closeLabel={t.close} onClose={onClose}
      description={history ? title : t.backgroundExport}
      footer={<>
        <PmButton small icon={history ? 'plus' : 'history'} disabled={Boolean(preparing)} onClick={() => setHistory(!history)}>{history ? t.newExport : t.outputsList}</PmButton>
        <PmButton small onClick={onClose}>{history ? t.close : t.cancel}</PmButton>
        {!history && selected && <PmButton small icon="export" variant="primary" disabled={busy(selected.id) || Boolean(preparing)} onClick={() => start(selected.id)}>{t.makeOutput(labelOf(selected))}</PmButton>}
      </>}>
      <div className="pmw-operation">
      {failure && <PmNotice tone="danger">{t.outputFailed(t.jobFailureReasons[failure] ?? failureReason(t, failure))}</PmNotice>}
      {preparing && <PmNotice>{preparing.canCancel ? t.outputConfirmingSave : t.outputStarting} {preparing.canCancel && <PmButton small onClick={() => workbench.cancelJobPreparation()}>{t.cancelOutput}</PmButton>}</PmNotice>}
      {!answer && !failure && <PmSkeleton shape="list" label={t.exportLoading} />}
      {!history && selected && <>
        <PmOptionCards label={t.makeLabel} items={primary.map(card)} value={selected.id} onChange={setTarget} disabled={Boolean(preparing)} />
        {more.length > 0 && <details open={!primary.length || !PRIMARY.includes(selected.id) || undefined}>
          <summary>{t.moreFormats}</summary>
          <PmOptionCards label={t.moreFormats} items={more.map(card)} value={selected.id} onChange={setTarget} disabled={Boolean(preparing)} />
        </details>}
      </>}
      {history && answer && (jobs.length === 0
        ? <PmEmpty icon="export">{t.noOutputs}</PmEmpty>
        : (
            <ol className="pmw-jobs">
              {jobs.map(job => <JobItem key={job.id} job={job} retry={!busy(job.target) && !preparing && targets.some(target => target.id === job.target) ? () => start(job.target) : undefined} label={label(job.target)} current={Boolean(!source?.error && !source?.loading && !source?.dirty && !source?.saving && !source?.composing && !source?.restored && job.source && job.source.version === source?.version && job.source.fingerprint === source?.fingerprint)} onPlay={() => setPlaying(job)} />)}
            </ol>
          ))}
      {review && <VoiceoverDialog stepId={review} onClose={() => setReview(undefined)} onExport={() => submit('video')} />}
      <VideoDialog job={playing} label={playing ? label(playing.target) : ''} onClose={() => setPlaying(undefined)} />
      </div>
    </PmDialog>
  )
}

/** A video a job made, played in a dialog with its captions (those in the workbench's language shown). */
export function VideoDialog({ job, label, onClose }: { job: CompileJob | undefined, label: string, onClose(): void }) {
  const t = useMessages()
  const locale = useWorkbenchState(state => state.locale)
  return (
    <PmDialog open={job !== undefined} label={label} closeLabel={t.close} onClose={onClose}>
      {job?.main && (
        <video className="pmw-export__video" controls autoPlay src={`${job.url}${job.main}`} crossOrigin="anonymous">
          {Object.entries(job.captions ?? {}).map(([lang, path]) => <track key={lang} kind="subtitles" srcLang={lang} label={lang} src={`${job.url}${path}`} default={lang === locale} />)}
        </video>
      )}
    </PmDialog>
  )
}

function JobItem({ job, label, current, onPlay, retry }: { retry?: () => void, job: CompileJob, label: string, current: boolean, onPlay(): void }) {
  const t = useMessages()
  const workbench = useWorkbench()
  const locale = useWorkbenchState(state => state.locale)
  const main = job.main && `${job.url}${job.main}`
  const name = workbench.tree.title(workbench.tree.idOf(job.document) ?? '')
  const [confirm, setConfirm] = useState(false)
  const file = job.files.find(file => file.path === job.main)
  const type = file?.type
  const progress = job.progress
  return (
    <li className="pmw-job" data-state={job.state}>
      <span className="pmw-job__icon" aria-hidden="true"><PmIcon name={iconOf(job.target)} size={16} /></span>
      <div className="pmw-job__body">
        <p className="pmw-job__title">{label}</p>
        <p className="pmw-job__meta">
          <PmBadge tone={TONES[job.state]}>{t.jobStates[job.state]}</PmBadge>
          <time dateTime={job.createdAt} title={new Date(job.createdAt).toLocaleString(locale)}>{timeAgo(job.createdAt, locale)}</time>
          {job.state === 'done' && <span>· {!job.source ? t.outputVersionUnknown : current ? t.currentContent : t.olderContent}</span>}
          {job.state === 'done' && file && <span>· {file.size >= 1048576 ? (file.size / 1048576).toFixed(1) + ' MiB' : Math.ceil(file.size / 1024) + ' KiB'}</span>}
          {job.state === 'done' && job.files.length > 1 && <span>· {t.outputFiles(job.files.length)}</span>}
        </p>
        {job.state === 'running' && progress && (
          <div className="pmw-job__progress">
            <progress max={progress.total ?? 1} value={progress.total ? progress.done ?? 0 : undefined} aria-label={label} />
            <span>{t.jobProgress(t.jobPhases[progress.phase] ?? t.outputLabels[progress.phase] ?? progress.phase, progress.done, progress.total)}</span>
          </div>
        )}
        {job.error && <p className="pmw-job__error">{jobFailure(t, job)}</p>}
        {job.log.length > 0 && (
          <details className="pmw-job__log">
            <summary>{t.outputLog}</summary>
            {/* Scrolled to its end, the latest lines in sight. */}
            <div className="pmw-job__log-lines"><pre>{job.log.join('\n')}</pre></div>
          </details>
        )}
        <div className="pmw-job__actions">
          {job.state === 'done' && main && isVideo(type) && <PmButton small icon="play" onClick={onPlay}>{t.playOutput}</PmButton>}
          {job.state === 'done' && main && type && SHOWN.has(type) && <a className="pm-ui-button pm-ui-button--small" href={main} target="_blank" rel="noopener"><PmIcon name="external" size={14} />{t.openOutput}</a>}
          {job.state === 'done' && main && type !== 'text/html' && <a className="pm-ui-button pm-ui-button--small" href={downloadUrl(job, job.main!, name)}><PmIcon name="download" size={14} />{t.downloadOutput}</a>}
          {job.state === 'done' && job.archive && <a className="pm-ui-button pm-ui-button--small" href={downloadUrl(job, job.archive, name)}><PmIcon name="download" size={14} />{t.downloadArchive}</a>}
          {retry && (job.state === 'failed' || job.state === 'cancelled') && <PmButton small onClick={retry}>{t.retry}</PmButton>}
          {job.canCancel !== false && (job.state === 'queued' || job.state === 'running') && <>
            <PmButton small onClick={() => setConfirm(true)}>{t.stopOutput}</PmButton>
            {confirm && <PmDialog open label={t.stopTitle} description={t.stopHint} closeLabel={t.close} onClose={() => setConfirm(false)} footer={<>
              <PmButton onClick={() => setConfirm(false)}>{t.keepOutput}</PmButton>
              <PmButton variant="danger" onClick={() => { setConfirm(false); void workbench.cancelJob(job.id) }}>{t.stopOutput}</PmButton>
            </>} />}
          </>}
        </div>
      </div>
    </li>
  )
}
