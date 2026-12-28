import { useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { diffChars } from 'diff'
import { DOCUMENT_ENTRY } from '@lincyaw/kernel'
import type { DocumentHistoryPreview, HistoryRevision, PresmiumDocument } from '@lincyaw/kernel'
import { FigureSvg } from '@lincyaw/viewer/figure'
import { PmButton, PmEmpty, PmIcon, PmIconButton, PmNotice, PmTabs, PmMenu, PmSkeleton } from '../components.tsx'
import { useMessages, useWorkbench, useWorkbenchState } from '../context.tsx'
import { ReadOnlyBlock } from '../document-editor/references.tsx'
import { compareLines, documentLines, sourceLines, versionDocument } from '../version-diff.ts'
import type { VersionLine } from '../version-diff.ts'
import { failureReason } from '../messages.ts'
import type { HistoryRevisionAction } from './HistoryPanel.tsx'

type Remember = (id: string, text: string) => void
type Side = 'before' | 'after'
interface Snapshot { directory: string, revision: string, side: Side, doc?: PresmiumDocument }

/** Keep asset reads on the same revision. Never resolve a historical link against today's workspace. */
function SavedImage({ snapshot, location, alt }: { snapshot: Snapshot, location: string, alt: string }) {
  const { directory, revision, side } = snapshot
  const client = useWorkbench().client
  const [image, setImage] = useState<string>()
  useEffect(() => {
    if (/^(?:[a-z][a-z\d+.-]*:|\/)/i.test(location)) return
    let file: string
    try { file = decodeURI(location.split(/[?#]/)[0]!).replace(/^\.\//, '') } catch { return }
    const path = directory ? directory + '/' + file : file
    const controller = new AbortController()
    void client.readHistoryPreview(directory, revision, path, controller.signal).then(result => {
      if (!controller.signal.aborted && result.image) setImage(result[side])
    }, () => { /* A missing historical image keeps its saved description. */ })
    return () => controller.abort()
  }, [client, directory, revision, side, location])
  return image ? <img src={image} alt={alt} /> : <span className="pmw-muted">{alt || location}</span>
}

function savedLine(line: VersionLine, snapshot: Snapshot, marked?: ReactNode) {
  const { doc } = snapshot
  const text = marked ?? line.text
  if (line.kind === 'title' || line.kind === 'page') return <h3>{text}</h3>
  if (line.kind === 'script') return <blockquote>{text}</blockquote>
  if (line.kind === 'source') {
    const field = !marked && /^(\s*"[^"]+":)(.*)$/.exec(line.text)
    return <code>{field ? <><span className="pmw-comparison__key">{field[1]}</span>{field[2]}</> : text}</code>
  }
  if (line.figure) return <FigureSvg figure={line.figure} />
  const id = line.id, block = id && doc?.blocks[id]
  if (!doc || !id || !block) return text
  if (block.type === 'image' && block.assetId) {
    const asset = doc.assets[block.assetId]
    if (asset) return <SavedImage snapshot={snapshot} location={asset.location} alt={block.alt} />
  }
  if (marked && block.type === 'text') return <p>{marked}</p>
  const blocks = block.type === 'text' && line.node ? { [id]: { ...block, content: [line.node] } } : doc.blocks
  if (marked && block.type === 'code') return <pre>{marked}</pre>
  return <ReadOnlyBlock id={id} view={{ blocks, asset: () => undefined, componentLabel: title => title || line.text, embed: block => block.source.document }} />
}

function Comparison({ left, right, before, after, source, remember }: { remember?: Remember, left: Snapshot, right: Snapshot, before: VersionLine[], after: VersionLine[], source: boolean }) {
  const t = useMessages()
  const diff = useMemo(() => compareLines(before, after), [before, after])
  const [expanded, expand] = useState<Set<number>>(new Set())
  const container = useRef<HTMLDivElement>(null)
  const [current, setCurrent] = useState<number>()
  const starts = useMemo(() => diff?.rows.flatMap((row, i) => row.changed && !diff.rows[i - 1]?.changed ? [i] : []) ?? [], [diff])
  useEffect(() => {
    if (!remember || !diff) return
    const first = diff.rows.find(row => row.changed && (row.after !== undefined && after[row.after]?.text || row.before !== undefined && before[row.before]?.text))
    if (!first) return
    const excerpt = (first.after !== undefined && after[first.after]?.text) || (first.before !== undefined && before[first.before]?.text)
    if (excerpt) remember(right.revision, [...excerpt.trim()].slice(0, 72).join(''))
  }, [remember, diff, right.revision, before, after])
  const jump = (delta: number) => {
    const at = ((current ?? (delta > 0 ? -1 : 0)) + delta + starts.length) % starts.length
    setCurrent(at)
    container.current?.querySelectorAll('[data-start]')[at]?.scrollIntoView({ block: 'start' })
  }
  if (!diff) return <PmNotice>{t.historyLargeDiff}</PmNotice>
  const { rows, added, removed } = diff
  if (!added && !removed) return <PmEmpty icon="versions">{source ? t.historySameFile : t.historyNoDiff}</PmEmpty>
  // Fold long unchanged runs, keeping two lines of context at each changed edge.
  const gaps = new Map<number, number>()
  for (let i = 0; i < rows.length;) {
    if (rows[i]!.changed) { i++; continue }
    const start = i
    while (i < rows.length && !rows[i]!.changed) i++
    const from = start ? start + 2 : start
    const count = i - from - (i < rows.length ? 2 : 0)
    if (count >= 4 && !expanded.has(from)) gaps.set(from, count)
  }
  let skip = 0
  return <div ref={container} className="pmw-comparison" data-source={source || undefined}>
    <div className="pmw-comparison__head">
      <span>{t.historyBefore} <b>−{removed}</b></span>
      <span>{t.historyAfter} <b>+{added}</b>
        {starts.length > 1 && <span className="pmw-comparison__jump">
          {current !== undefined && <span>{current + 1} / {starts.length}</span>}
          <PmIconButton small icon="chevron-down" label={t.historyPrevChange} onClick={() => jump(-1)} />
          <PmIconButton small icon="chevron-down" label={t.historyNextChange} onClick={() => jump(1)} />
        </span>}
      </span>
    </div>
    {rows.map((row, i) => {
      if (i < skip) return null
      const count = gaps.get(i)
      if (count) {
        skip = i + count
        return <button key={i} className="pmw-comparison__gap" type="button" onClick={() => expand(new Set(expanded).add(i))}>
          <PmIcon name="chevron-down" />{t.historyExpand(count)}
        </button>
      }
      const a = row.before === undefined ? undefined : before[row.before]
      const b = row.after === undefined ? undefined : after[row.after]
      const chars = row.changed && a && b && a.text !== b.text && a.text.length + b.text.length < 6000
        ? diffChars(a.text, b.text, { maxEditLength: 500, timeout: 8 }) : undefined
      function cell(side: Side, line: VersionLine | undefined, snapshot: Snapshot) {
        const old = side === 'before'
        const marked = chars?.map((part, j) => part.removed || part.added
          ? (old ? part.removed : part.added) ? <mark key={j}>{part.value}</mark> : null : part.value)
        return <div className="pmw-comparison__cell" data-side={side} data-change={line && row.changed || undefined} data-blank={!line || undefined}>
          {line && <>
            <span className="pmw-comparison__number">{row[side]! + 1}</span>
            <span className="pmw-comparison__sign" aria-hidden="true">{row.changed ? old ? '−' : '+' : ''}</span>
            <div className="pmw-version-content">{savedLine(line, snapshot, marked)}</div>
          </>}
        </div>
      }
      return <div key={i} className="pmw-comparison__row" data-change={row.changed || undefined}
        data-start={row.changed && !rows[i - 1]?.changed || undefined} data-current={current !== undefined && starts[current] === i || undefined}>
        {cell('before', a, left)}{cell('after', b, right)}
      </div>
    })}
  </div>
}

function VersionContent({ result, directory, revision, mode, entry, remember }: { remember: Remember, result: DocumentHistoryPreview, directory: string, revision: string, mode: string, entry: string }) {
  const t = useMessages()
  const documents = useMemo(() => {
    const read = (side: Side) => {
      const doc = result.path === entry && versionDocument(result[side]) || undefined
      return { directory, revision, side, doc, lines: doc ? documentLines(doc) : [] }
    }
    return { left: read('before'), right: read('after') }
  }, [result, directory, revision, entry])
  const { left, right } = documents
  const raw = useMemo(() => mode === 'source' && !result.image
    ? { before: sourceLines(result.before), after: sourceLines(result.after) } : undefined, [mode, result])
  if (mode === 'preview') return <article className="pmw-version-page">
    {right.doc ? right.lines.map(line => <div key={line.key} className="pmw-version-content">{savedLine(line, right)}</div>)
      : <PmNotice>{t.historyNoDocument}</PmNotice>}
  </article>
  if (result.image) return <div className="pmw-comparison"><div className="pmw-comparison__head"><span>{t.historyBefore}</span><span>{t.historyAfter}</span></div>
    <div className="pmw-comparison__row">{(['before', 'after'] as const).map(side =>
      <div className="pmw-version-content" key={side}>{result[side] && <img src={result[side]} alt={result.path} />}</div>)}</div></div>
  if (raw) return <Comparison key="source" left={left} right={right} before={raw.before} after={raw.after} source />
  if (!right.doc || result.before !== undefined && !left.doc) return <PmNotice>{t.historyNoDocument}</PmNotice>
  return <Comparison key="content" remember={remember} left={left} right={right} before={left.lines} after={right.lines} source={false} />
}

export function VersionPreview({ directory, revision, mode, changeMode, file, showFile, remember, onClose, exit, disabled, revisionAction }: {
  remember: Remember, exit: ReactNode, changeMode(mode: string): void, file?: string, showFile(path: string): void
  directory: string, revision: HistoryRevision, mode: string, onClose(): void,
  disabled: boolean, revisionAction?: HistoryRevisionAction
}) {
  const t = useMessages()
  const workbench = useWorkbench()
  const locale = useWorkbenchState(state => state.locale)
  const failure = useWorkbenchState(state => state.historyFailure)
  const title = useWorkbenchState(state => state.authoring?.content?.metadata.title)
  const entry = directory ? directory + '/' + DOCUMENT_ENTRY : DOCUMENT_ENTRY
  const path = mode === 'source' ? (file ?? revision.files[0] ?? entry) : entry
  const [read, setRead] = useState<{ result?: DocumentHistoryPreview, error?: string }>()
  const [attempt, retry] = useState(0)
  const [refused, setRefused] = useState(false)
  useEffect(() => {
    const controller = new AbortController()
    setRead(undefined)
    void workbench.client.readHistoryPreview(directory, revision.id, path, controller.signal).then(result => {
      if (!controller.signal.aborted) setRead({ result })
    }, error => {
      if (!controller.signal.aborted) setRead({ error: error.message })
    })
    return () => controller.abort()
  }, [workbench, directory, revision.id, path, attempt])
  const result = read?.result?.path === path ? read.result : undefined
  const hostDisabled = typeof revisionAction?.disabled === 'function' ? revisionAction.disabled(revision) : revisionAction?.disabled
  return <div className="pmw-version-preview__main">
    <div className="pmw-version-preview__bar">
      <PmTabs variant="editor" idPrefix="pmw-history" label={t.versionHistory} value={mode} onValueChange={changeMode} tabs={[
        { value: 'changes', label: t.historyCompare }, { value: 'preview', label: t.historyPreview }, { value: 'source', label: t.historySource },
      ]} />
      {mode === 'source' && revision.files.length > 1 && <span className="pmw-timeline__picker">
        <PmMenu icon="document" label={t.historyFiles} items={revision.files.map(id => ({
          id, label: directory ? id.slice(directory.length + 1) : id, checked: path === id,
        }))} onSelect={showFile} />
      </span>}
      <span className="pmw-version-preview__name"><PmIcon name={mode === 'source' ? 'code' : 'document'} />
        <span>{mode === 'source' ? path : title}</span>
      </span>
      <span className="pmw-spacer" />
      <time dateTime={revision.date}>{new Date(revision.date).toLocaleString(locale)}</time>
      {!revision.operation && revision.revertible !== false && <PmButton variant="ghost" small icon={revision.undone ? 'redo' : 'undo'}
        disabled={disabled || !result || result.path === entry && result.before === undefined && !revision.undone}
        onClick={async () => {
          setRefused(false)
          if (await workbench.revertRevision(revision.revertTarget ?? revision.id)) onClose()
          else setRefused(true)
        }}>{revision.undone ? t.redoChange : t.undoChange}</PmButton>}
      {revisionAction && <PmButton variant="ghost" small icon={revisionAction.icon} disabled={disabled || !result || hostDisabled} loading={revisionAction.pendingRevision === revision.id} onClick={() => revisionAction.onSelect(revision)}>{revisionAction.label}</PmButton>}
      {exit}
    </div>
    {refused && <PmNotice tone="danger">{t.historyFailed(t.historyFailureReasons[failure ?? ''] ?? failureReason(t, failure))}</PmNotice>}
    <div className="pmw-version-preview__scroll" key={mode + path} role="tabpanel" id={`pmw-history-${mode}-panel`} aria-labelledby={`pmw-history-${mode}-tab`} tabIndex={0}>
      {read?.error ? <PmNotice tone="warn" action={<PmButton small onClick={() => retry(attempt + 1)}>{t.retry}</PmButton>}>
        {t.historyFailureReasons[read.error] ?? t.historyReadFailed}
      </PmNotice> : result ? <VersionContent remember={remember} result={result} directory={directory} revision={revision.id} mode={mode} entry={entry} /> : <PmSkeleton label={t.historyPreview} />}
    </div>
  </div>
}
