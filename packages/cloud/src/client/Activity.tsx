import { PmBadge, PmButton, PmEmpty, PmIcon, PmIconButton } from '@lincyaw/workbench/components'
import { dateLabel, type Locale } from './api.ts'
import { useResource } from './hooks.ts'
import { ResourceState, SectionHeading } from './components.tsx'
import { MESSAGES } from './messages.ts'

type Task = {
  key: string, title: string, kind: string, createdAt: string, url: string
  state: 'queued' | 'running' | 'done' | 'failed' | 'cancelled'
  done?: number, total?: number
}
type Usage = {
  budget: { storageGiB?: number, computeHours?: number }
  usage: { files: number, media: number, seconds: number, month: string } | null
}

export function Tasks({ locale, onStart }: { locale: Locale, onStart(): void }) {
  const t = MESSAGES[locale]
  const resource = useResource<{ tasks: Task[] | null }>('/api/tasks', 10000)
  const rows = resource.data?.tasks
  return <ResourceState resource={resource} t={t}>
    {rows === null && <div className="pmc-actions">{t.needsRuntime}<PmButton onClick={onStart}>{t.environments}</PmButton></div>}
    {rows?.length === 0 && <PmEmpty icon="tasks">{t.noTasks}</PmEmpty>}
    {rows?.map(row => {
      const progress = row.state === 'running' && row.total && row.total > 0 && row.done !== undefined
        ? Math.min(100, Math.max(0, Math.round(100 * row.done / row.total))) : undefined
      const label = row.kind === 'video' ? t.videoExport : row.kind === 'web' ? t.webExport : row.kind === 'notebook' ? t.notebookExport : row.kind === 'slides' ? t.slidesExport : t.otherExport
      return <div className="pmc-form" key={row.key}>
        <a className="pm-ui-account-row" href={row.url} data-current={row.state === 'running' || undefined}>
          <span className="pm-ui-card__icon"><PmIcon name={row.kind === 'video' ? 'video' : row.kind === 'notebook' ? 'notebook' : 'export'} /></span>
          <span><strong>{label} · {row.title}</strong><span className="pm-ui-card__hint">{row.state === 'failed' ? t.taskFailed : t[row.state]} · {dateLabel(row.createdAt, locale)}</span></span>
          {progress === undefined ? <PmIcon name="chevron-right" /> : progress + '%'}
        </a>
        {progress !== undefined && <progress className="pm-ui-progress" aria-label={label} value={progress} max={100} />}
      </div>
    })}
  </ResourceState>
}

function Meter({ label, amount, budget, display }: { label: string, amount: number, budget?: number, display(value: number): string }) {
  return <div className="pmc-form">
    <strong>{label} · {display(amount)}{budget && ' / ' + display(budget)}</strong>
    {budget && <progress className="pm-ui-progress" aria-label={label} value={amount} max={budget} />}
  </div>
}

export function Plan({ locale, billing, go }: { locale: Locale, billing: boolean, go(value: 'usage' | 'billing' | 'studio' | 'tasks'): void }) {
  const t = MESSAGES[locale]
  const resource = useResource<Usage>(billing ? undefined : '/api/usage')
  const data = resource.data?.usage
  const budget = resource.data?.budget
  const number = new Intl.NumberFormat(locale, { maximumFractionDigits: 2 })
  const bytes = (value: number) => number.format(value / (value >= 2 ** 30 ? 2 ** 30 : 2 ** 20)) + (value >= 2 ** 30 ? ' GiB' : ' MiB')
  const hours = (value: number) => number.format(value) + ' h'
  if (billing) return <>
    <SectionHeading title={t.billing} />
    <div className="pm-ui-account-row"><span className="pm-ui-card__icon"><PmIcon name="resolved" /></span>
      <span><strong>{t.free}</strong><span className="pm-ui-card__hint">{t.freeHint}</span></span><PmBadge tone="ok">{t.active}</PmBadge>
    </div>
    <div className="pmc-actions"><PmButton onClick={() => go('usage')}>{t.viewUsage}</PmButton></div>
    <strong>{t.bills}</strong>
    <PmEmpty icon="document">{t.noBills}</PmEmpty>
  </>
  return <>
    <SectionHeading title={t.usage} description={data?.month}>
      <PmIconButton icon="refresh" label={t.refresh} onClick={resource.refresh} />
    </SectionHeading>
    <ResourceState resource={resource} t={t}>
      {data ? <>
        <Meter label={t.storage} amount={data.media + data.files} budget={budget?.storageGiB && budget.storageGiB * 2 ** 30} display={bytes} />
        <div className="pm-ui-account-row"><PmIcon name="video" /><strong>{t.media}</strong>{bytes(data.media)}</div>
        <div className="pm-ui-account-row"><PmIcon name="document" /><strong>{t.sourceFiles}</strong>{bytes(data.files)}</div>
        <Meter label={t.compute} amount={data.seconds / 3600} budget={budget?.computeHours} display={hours} />
      </> : <div className="pmc-actions">{t.needsRuntime}<PmButton onClick={() => go('studio')}>{t.environments}</PmButton></div>}
    </ResourceState>
    <div className="pmc-actions pmc-end">
      <PmButton onClick={() => go('tasks')}>{t.viewTasks}</PmButton>
      <PmButton variant="primary" onClick={() => go('billing')}>{t.managePlan}</PmButton>
    </div>
  </>
}
