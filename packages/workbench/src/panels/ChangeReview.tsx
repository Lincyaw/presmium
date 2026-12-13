import type { ReviewChange, ReviewSnapshot } from '@lincyaw/kernel'
import { useMemo, useState } from 'react'
import { PmBadge, PmButton, PmIcon, PmIconButton } from '../components.tsx'
import { useMessages, useWorkbench, useWorkbenchState } from '../context.tsx'

/** The first changed passage, with the original patch available for inspection. */
function excerpt(change: ReviewChange) {
  if (!change.diff) return
  const lines = change.diff.split('\n')
  const start = lines.findIndex(line => line.startsWith('@@ '))
  if (start < 0) return
  const before: string[] = [], after: string[] = []
  for (const line of lines.slice(start + 1)) {
    if (line.startsWith('@@ ') || line.startsWith(' ')) {
      if (before.length || after.length) break
      continue
    }
    if (!line.startsWith('+') && !line.startsWith('-')) continue
    const raw = line.slice(1).trim()
    if (!raw || /^[{}[\],]+$/.test(raw)) continue
    let text = raw
    if (change.path.endsWith('.pmd')) {
      const field = /^"(?:text|title|description|script)":\s*(".*"),?$/.exec(raw)
      if (field?.[1]) {
        try { text = JSON.parse(field[1]) } catch { /* Show the source line. */ }
      }
    }
    const group = line.startsWith('+') ? after : before
    if (group.length < 3) group.push(text)
  }
  return { before: before.join(' '), after: after.join(' ') }
}

/** A short numeric example can show its intermediate states. Only follow explicitly named swaps. */
function swaps(sentence: string) {
  const list = /(?:^|[^\d.−-])(\d+(?:\s*[,，、]\s*\d+){2,4})(?!\d|\s*[,，、]\s*\d)/.exec(sentence)
  if (!list?.[1]) return
  const values = list[1].split(/\s*[,，、]\s*/)
  if (new Set(values).size !== values.length) return
  const rest = sentence.slice(list.index + list[0].length)
  const actions = [...rest.matchAll(/(?:(\d+)\s*(?:先|再)?\s*)?(?:与|和)\s*(\d+)\s*交换|(?:(\d+)\s+)?swaps?\s+with\s+(\d+)/gi)]
  if (!actions.length || actions.length > 3) return
  const frames = [values.slice()]
  const moving = actions[0]![1] ?? actions[0]![3]
  if (!moving || !values.includes(moving)) return
  for (const [_, subject, other, english, target] of actions) {
    const next = other ?? target
    if (!next || (subject ?? english ?? moving) !== moving) return
    const a = values.indexOf(moving), b = values.indexOf(next)
    if (b < 0 || Math.abs(b - a) !== 1) return
    values[b] = moving
    values[a] = next
    frames.push(values.slice())
  }
  return { frames, moving }
}

function SwapPreview({ sentence }: { sentence: string }) {
  const t = useMessages()
  const example = useMemo(() => swaps(sentence), [sentence])
  const [play, replay] = useState(0)
  if (!example) return null
  return <div className="pmw-review__demo">
    <ol key={play}>
      {example.frames.map((values, index) => <li key={index}>
        {index > 0 && <PmIcon name="chevron-right" />}
        {values.map(value => <span key={value} data-moving={value === example.moving || undefined}>{value}</span>)}
      </li>)}
    </ol>
    <PmIconButton small icon="refresh" label={t.replayExample} onClick={() => replay(n => n + 1)} />
  </div>
}

function FileChange({ change, comment }: { change: ReviewChange, comment?: boolean }) {
  const t = useMessages()
  const passage = useMemo(() => excerpt(change), [change])
  const script = useWorkbenchState(state => {
    const doc = state.authoring?.content
    if (!doc || !passage?.before || change.path !== (state.document ? state.document + '/' : '') + 'index.pmd') return
    const matches = Object.values(doc.narrations).filter(item => item.content.some(node => node.type === 'text' && node.text === passage.before))
    if (matches.length !== 1) return
    const steps = doc.sectionOrder.flatMap(section => doc.sections[section]?.stepOrder ?? [])
    const index = steps.findIndex(step => doc.steps[step]?.narrationIds.includes(matches[0]!.id))
    return index < 0 ? undefined : t.reviewScript(index + 1)
  })
  const compact = comment && !!passage?.after
  const stats = change.binary ? <PmBadge>{t.reviewBinary}</PmBadge> : <>
    {change.removed > 0 && <PmBadge tone="danger">−{change.removed}</PmBadge>}
    {change.added > 0 && <PmBadge tone="ok">+{change.added}</PmBadge>}
  </>
  const before = passage?.before && <del>{passage.before}</del>
  return <li>
    <div className="pmw-review__row">
      <PmIcon name={script || compact ? 'edit' : 'document'} /><strong title={change.path}>{compact ? t.reviewReplacement : script ?? change.path}</strong>
      {!compact && stats}
    </div>
    {!compact && before}
    {passage?.after && <ins>{passage.after}</ins>}
    {passage?.after && <SwapPreview sentence={passage.after} />}
    {change.diff ? <details>
      <summary>{t.reviewDiff}</summary>
      {compact && <><div className="pmw-review__row"><strong>{change.path}</strong>{stats}</div>{before}</>}
      <pre>{change.diff}</pre>
    </details> : !change.binary && <span className="pm-ui-card__hint">{t.reviewUnavailable}</span>}
  </li>
}

export function ChangeReview({ review }: { review: ReviewSnapshot }) {
  const t = useMessages(), workbench = useWorkbench()
  const busy = useWorkbenchState(state => state.isHistoryBusy)
  const comment = useWorkbenchState(state => state.reviewComment?.session === review.session ? state.reviewComment : undefined)
  const [folded, fold] = useState(false)
  return <section className="pm-ui-float pmw-review" aria-label={comment ? t.reviewCommentTitle : t.reviewTitle}>
    <div className="pmw-review__row">
      <PmIcon name="sparkle" /><strong>{comment ? t.reviewCommentTitle : t.agentWaiting(review.changes.length)}</strong>
      <PmIconButton small icon={folded ? 'plus' : 'minus'} aria-expanded={!folded} label={folded ? t.expandReview : t.foldReview} onClick={() => fold(!folded)} />
    </div>
    {!folded && <>
      <ul>
        {comment && <li><div className="pmw-review__row"><PmIcon name="comment" /><strong>{comment.author} · {comment.section}</strong></div><span className="pm-ui-card__hint">{comment.text}</span></li>}
        {review.changes.map(change => <FileChange key={change.path} change={change} comment={!!comment && review.changes.length === 1} />)}
      </ul>
      <div className="pmw-review__row">
        <PmButton small disabled={busy} onClick={() => void workbench.rejectReview()}>{t.rejectChanges}</PmButton>
        <PmButton small disabled={busy} variant="primary" onClick={() => void workbench.acceptReview()}>{t.applyChanges}</PmButton>
      </div>
    </>}
  </section>
}
