import type { AgentActivity } from '@lincyaw/kernel'
import { PmAgentActivity, PmIcon, PmIconButton, PmTooltip } from './components.tsx'
import { useWorkbench, useWorkbenchState } from './context.tsx'
import { latestAgentActivity } from './agent-activity.ts'
import { AGENT_ACTIVITY_MESSAGES } from './agent-activity-messages.ts'

/**
 * A compact presence row, not a second activity log or an editor lock. With a host that runs the AI Assistant's turns,
 * the turn says whether the AI is working: a running tool call names what it does, otherwise it is thinking; after the
 * turn, its outcome. Tool calls outside any turn (another agent's, over MCP) still show while they run.
 */
export function AgentActivityBar({ compact = true }: { compact?: boolean } = {}) {
  const workbench = useWorkbench(), state = useWorkbenchState(value => value)
  const t = AGENT_ACTIVITY_MESSAGES[state.locale], turn = state.agentTurn
  const latest = latestAgentActivity(state.agentActivities), running = latest?.state === 'running' ? latest : undefined
  const shown: { state: AgentActivity['state'], key: AgentActivity['operation'] | 'thinking' | Exclude<AgentActivity['state'], 'running'>, activity?: AgentActivity } | undefined
    = turn === undefined ? latest && { state: latest.state, key: latest.state === 'running' ? latest.operation : latest.state, activity: latest }
      : running ? { state: 'running', key: running.operation, activity: running }
        : turn === 'running' ? { state: 'running', key: 'thinking' }
          : turn === 'idle' ? undefined : { state: turn, key: turn, activity: latest }
  if (!shown) return null
  const activity = shown.activity
  const title = activity && state.documents?.documents.find(doc => doc.dir === activity.document)?.title
  const content = activity && state.document === activity.document ? state.authoring?.content : undefined, target = activity?.targets[0]
  const section = target?.section ?? (target?.step ? content?.steps[target.step]?.sectionId : undefined)
  const page = section ? content?.sections[section]?.title : undefined
  const location = [title, page].filter(Boolean).join(' · ')
  const label = `${t[shown.key]}${location ? ` · ${location}` : ''}`
  const count = state.agentActivities?.filter(value => value.state === 'running').length ?? 0
  const detail = `${label}${count > 1 ? ` · ${t.concurrent(count)}` : ''}${!state.agentFollowing ? ` · ${t.paused}` : ''}`
  const short = t.compact[shown.key]
  return <span className="pmw-agent-activity" data-agent-activity-controls="">
    <PmTooltip label={detail}><span className="pmw-agent-activity__label"><PmAgentActivity compact={compact} state={shown.state} label={short} detail={detail} /></span></PmTooltip>
    <PmIconButton small icon={state.agentFollowing ? 'pause' : 'fit'} label={state.agentFollowing ? t.pauseLabel : t.followLabel}
      aria-pressed={Boolean(state.agentFollowing)} onClick={() => workbench.setAgentFollowing(!state.agentFollowing)} />
  </span>
}

const operationIcons = { read: 'document', edit: 'edit', navigate: 'search', draft: 'sparkle', preview: 'eye', build: 'export', voice: 'audio', workspace: 'folder' } as const

/** Show observed operations only. A turn need not run any tools or follow a fixed sequence. */
export function AgentProgress({ plan }: { plan?: { labels: string[], stage: number } } = {}) {
  const activities = useWorkbenchState(state => state.agentActivities)
  const document = useWorkbenchState(state => state.document)
  const locale = useWorkbenchState(state => state.locale)
  const t = AGENT_ACTIVITY_MESSAGES[locale]
  const rows = (activities ?? []).filter(row => row.document === undefined || row.document === document)
    .sort((a, b) => a.startedAt - b.startedAt).slice(-3)
  if (plan) return <ol className="pm-ui-agent-steps">
    {plan.labels.map((label, index) => <li key={index} aria-current={index === plan.stage ? 'step' : undefined}
      data-state={index < plan.stage ? 'done' : index === plan.stage ? 'running' : 'pending'}>
      <span><PmIcon name={index < plan.stage ? 'check' : index === 0 ? 'document' : index === 1 ? 'search' : 'edit'} /></span>
      {label}
    </li>)}
  </ol>
  if (!rows.length) return null
  return <ol className="pm-ui-agent-steps">
    {rows.map(row => <li key={row.id} data-state={row.state} title={t[row.operation]}>
      <span><PmIcon name={row.state === 'done' ? 'check' : row.state === 'failed' ? 'warning' : row.state === 'cancelled' ? 'stop' : operationIcons[row.operation]} /></span>
      {t.operations[row.operation]}
    </li>)}
  </ol>
}
