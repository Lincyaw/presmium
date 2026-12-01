import './EquivalenceGrid.css'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import { usePrefersReducedMotion, usePresentationMode, useSharedState } from '@lincyaw/host'
import { CLASSES, CLASS_NOTE, COLS, FAILURES, GRID, LAYER, PANEL, REPRESENTATIVES, ROWS, TOTAL, classBox, cx, cy, gridBox, isFailure } from '../scenes/space.ts'
import type { InputClass } from '../scenes/space.ts'
import { ROLE, TYPE } from '../scenes/theme.ts'

// One input is its index r * COLS + c. The picture is a function of the phase and the picks; `move` only says how it
// gets there: the choreography of a step forward, a short glide for a step back, nothing for a jump or a first render.

const PHASES = ['guess', 'reveal', 'partition', 'pick', 'why'] as const
type Phase = typeof PHASES[number]
type Move = 'none' | 'forward' | 'back'
const TABS: Record<Phase, string> = { guess: 'Guess', reveal: 'Failures', partition: 'Classes', pick: 'Representatives', why: 'Why' }
const LIMIT = 10
const FAILS = FAILURES.size

const rc = (i: number): [number, number] => [Math.floor(i / COLS), i % COLS]
const fails = (i: number) => isFailure(...rc(i))
const at = (i: number) => { const [r, c] = rc(i); return { x: cx(c), y: cy(r) } }
const inClass = (k: InputClass, r: number, c: number) => r >= k.rows[0] && r <= k.rows[1] && c >= k.cols[0] && c <= k.cols[1]
const classIndex = Array.from({ length: TOTAL }, (_, i) => { const [r, c] = rc(i); return CLASSES.findIndex(k => inClass(k, r, c)) })
const members = CLASSES.map((_, k) => classIndex.flatMap((of, i) => of === k ? [i] : []))
const FAIL_LIST = classIndex.flatMap((_, i) => fails(i) ? [i] : [])
const REPS = REPRESENTATIVES.map(([r, c]) => r * COLS + c)
const REPS_FAIL = REPS.filter(fails).length
/** Failures found on average: by one random pick in each class, and by as many uniform random inputs. */
const PER_CLASS = CLASSES.reduce((sum, k) => sum + k.fails / k.size, 0).toFixed(2)
const UNIFORM = (REPS.length * FAILS / TOTAL).toFixed(2)

const choose = (n: number, k: number) => { let v = 1; for (let i = 0; i < k; i++) v = v * (n - i) / (i + 1); return v }
/** The chance that LIMIT uniform random picks without replacement find exactly k failures. */
const CHANCE = Array.from({ length: LIMIT + 1 }, (_, k) => choose(FAILS, k) * choose(TOTAL - FAILS, LIMIT - k) / choose(TOTAL, LIMIT))
const MEAN = (LIMIT * FAILS / TOTAL).toFixed(1)
const percent = (p: number) => `${Math.round(p * 100)}%`

function clean(value: unknown): number[] {
  if (!Array.isArray(value)) return []
  return [...new Set(value)].filter((i): i is number => Number.isInteger(i) && i >= 0 && i < TOTAL).slice(0, LIMIT)
}

const X = PANEL.x
const END = PANEL.x + PANEL.w
const SLOT = { x: X + 4, dx: (PANEL.w - 8) / (LIMIT - 1), y: 13, scale: 1.95 }
const CHART = { x: X + 4, dx: 9.1, y: 69.8, w: 6.6, tall: 16 }
const ROW = { y: 22.6, dy: 8 }
const TRACK = { x: X + 20, w: 52 }
/** Where the class rows stand when only the annotated classes are left, and the way from a class to its note. */
const NOTES: Record<string, { head: number, line: string, start: [number, number] }> = {
  c: { head: 10, start: [9, 26.1], line: 'M9 26.1 V11.2 Q9 10 10.2 10 H59.2' },
  e: { head: 34, start: [40.9, 34], line: 'M40.9 34 H59.2' },
  g: { head: 58, start: [40.9, 58], line: 'M40.9 58 H59.2' },
}
const NOTED = Object.keys(NOTES)
/** A path drawn from nothing: the dash is a little longer than the path (its length is 1), so that it closes without a seam. */
const DASH = 1.04
const SPRING = 'cubic-bezier(0.2, 0.9, 0.3, 1.25)'
const EASE = 'cubic-bezier(0.45, 0, 0.2, 1)'
const place = (x: number, y: number, s = 1) => `translate(${x}px, ${y}px) scale(${s})`

/** A pointer that lies still while the picture changes under it points at nothing. */
const moved = (event: PointerEvent) => event.pointerType !== 'touch' && (event.movementX !== 0 || event.movementY !== 0)

/** A test and its result: a ring in the colour of a chosen input around a tick or a cross. */
const Mark = memo(function Mark({ fail, ring = true }: { fail: boolean, ring?: boolean }) {
  return <>
    {ring ? <circle r={1.7} className="eqg-ring" /> : null}
    <circle r={ring ? 1.25 : 1.5} fill={fail ? ROLE.failure : ROLE.pass} />
    <path className="eqg-glyph" d={fail ? 'M-.48-.48 L.48 .48 M.48-.48 L-.48 .48' : 'M-.6 .05 L-.17 .48 L.62-.42'} />
  </>
})

function Text({ x, y, size = TYPE.body, color = ROLE.ink, bold, end, middle, children }: { x: number, y: number, size?: number, color?: string, bold?: boolean, end?: boolean, middle?: boolean, children: ReactNode }) {
  return <text x={x} y={y} fontSize={size} fill={color} fontWeight={bold ? 600 : 400} textAnchor={middle ? 'middle' : end ? 'end' : 'start'}>{children}</text>
}

/** What the last flight has delivered: the counters follow the tokens that have reached the tray. */
function useLanded(picks: number[], live: boolean): number[] {
  const [landed, setLanded] = useState(picks)
  const timers = useRef<ReturnType<typeof setTimeout>[]>([])
  useEffect(() => {
    if (!live || picks.length <= landed.length) {
      timers.current.forEach(clearTimeout)
      timers.current = []
      setLanded(picks)
      return
    }
    timers.current.push(setTimeout(() => setLanded(picks), 620))
  }, [picks, live])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  return live ? landed : picks
}

export default function EquivalenceGrid({ phase: given }: { phase?: string }) {
  const asked: Phase = PHASES.find(p => p === given) ?? 'guess'
  const reading = usePresentationMode() === 'document'
  const reduced = usePrefersReducedMotion()
  const [raw, setRaw] = useSharedState<number[]>('equivalence-class:picks', [], { scope: 'local' })
  const [pickedAt, setPickedAt] = useSharedState<number>('equivalence-class:picked-at', 0, { scope: 'local' })
  const picks = useMemo(() => clean(raw), [raw])
  // A web page has no steps: the reader moves through the phases with the tabs, and starts where the class starts.
  const [tab, setTab] = useState<Phase>('guess')
  const before = useRef(asked)
  useEffect(() => { if (before.current !== asked) { before.current = asked; setTab(asked) } }, [asked])
  const phase = reading ? tab : asked
  const n = PHASES.indexOf(phase)

  const [shown, setShown] = useState<{ phase: Phase, move: Move }>({ phase, move: 'none' })
  if (shown.phase !== phase) {
    const step = n - PHASES.indexOf(shown.phase)
    setShown({ phase, move: step === 1 ? 'forward' : step === -1 ? 'back' : 'none' })
  }
  const move: Move = reduced ? 'none' : shown.move
  /** The transition of a property in this move; a step back takes every property home at once. */
  const go = (property: string, ms: number, delay = 0, ease = EASE) => move === 'none' ? 'none' : move === 'back' ? `${property} 260ms ${EASE}` : `${property} ${ms}ms ${ease} ${delay}ms`
  const together = (...parts: string[]) => move === 'none' ? 'none' : parts.join(', ')
  /** Hidden elements go home once they are invisible. */
  const later = 'transform 0ms linear 260ms'
  /** What goes is gone before what comes is drawn, also in a step back. */
  const fade = (on: boolean, delay = 0, ms = 300) => move === 'back' ? (on ? 'opacity 180ms ease 110ms' : 'opacity 110ms ease') : on ? go('opacity', ms, delay) : go('opacity', 200)
  const seen = (on: boolean, delay = 0, ms = 300, level = 1): CSSProperties => ({ opacity: on ? level : 0, transition: fade(on, delay, ms) })
  const layer = (on: boolean, delay = 0, ms = 300) => ({ 'style': seen(on, delay, ms), 'aria-hidden': !on })

  // A token flies only for a pick made just now, here or in another window: not for those a window finds on joining.
  const [known, setKnown] = useState({ picks, fresh: [] as number[] })
  if (known.picks !== picks) {
    const added = picks.filter(i => !known.picks.includes(i))
    setKnown({ picks, fresh: phase === 'guess' && added.length === 1 && Date.now() - pickedAt < 1500 ? [...known.fresh.filter(i => picks.includes(i)), ...added] : [] })
  }
  const fresh = reduced ? [] : known.fresh
  const landed = useLanded(picks, phase === 'guess' && fresh.length > 0)

  const guessing = phase === 'guess'
  const left = LIMIT - picks.length
  const open = guessing && left > 0
  const found = landed.filter(fails).length
  const total = picks.filter(fails).length
  const any = picks.length > 0

  const root = useRef<HTMLDivElement>(null)
  const refusal = useRef<SVGGElement>(null)
  const [cursor, setCursor] = useState(0)
  const [aim, setAim] = useState<number | undefined>()
  const [hot, setHot] = useState<string | undefined>()
  useEffect(() => { setAim(undefined); setHot(undefined) }, [phase])
  const pick = (i: number) => {
    if (!guessing || picks.includes(i)) return
    if (picks.length >= LIMIT) {
      if (!reduced) refusal.current?.animate([{ opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }, { opacity: 0.25 }, { opacity: 1 }], 700)
      return
    }
    setPickedAt(Date.now())
    setRaw([...picks, i])
  }
  const undo = () => { if (any) setRaw(picks.slice(0, -1)) }
  const reset = () => { if (any) setRaw([]) }
  /** A pointer press leaves the focus where it was, so the keys and the clicker still move the slide after a click. */
  const keepFocus = (event: { preventDefault(): void }) => {
    event.preventDefault()
    const active = document.activeElement
    if (active instanceof Element && root.current?.contains(active)) (active as HTMLElement).blur?.()
  }
  // Keys on a control the keyboard moved to are the control's; PageUp and PageDown, what a clicker sends, stay the slide's.
  const ownKeys = (event: KeyboardEvent) => { if ([' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) event.stopPropagation() }
  const gridKeys = (event: KeyboardEvent) => {
    ownKeys(event)
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const [r, c] = rc(cursor)
    const to: Record<string, [number, number]> = {
      ArrowLeft: [r, Math.max(0, c - 1)], ArrowRight: [r, Math.min(COLS - 1, c + 1)],
      ArrowUp: [Math.max(0, r - 1), c], ArrowDown: [Math.min(ROWS - 1, r + 1), c],
      Home: [r, 0], End: [r, COLS - 1],
    }
    const goal = to[event.key]
    if (goal) {
      event.preventDefault()
      const next = goal[0] * COLS + goal[1]
      setCursor(next)
      root.current?.querySelector<SVGElement>(`[data-cell="${next}"]`)?.focus()
    } else if (event.key === ' ' || event.key === 'Enter') {
      event.preventDefault()
      pick(cursor)
    }
  }

  // Forward choreography, in milliseconds from the step.
  const outlineAt = (i: number) => 260 + i * 150
  const classesDone = outlineAt(6) + 420
  const termAt = classesDone + (any ? (picks.length - 1) * 30 + 520 : 60)
  const repAt = (i: number) => 320 + i * 210
  const repsDone = repAt(6) + 260 + 520
  const noteAt = (id: string) => 760 + NOTED.indexOf(id) * 620
  const noted = (k: InputClass) => k.id in NOTES

  // What marks the aim stays in the document: a focus scope takes the focus when nodes go while it moves.
  const aimed = guessing && aim !== undefined ? rc(aim) : undefined
  const target = aimed ?? [0, 0]
  const rowY = (k: InputClass, i: number) => phase === 'why' && noted(k) ? NOTES[k.id]!.head + 8.6 : ROW.y + i * ROW.dy
  const rowShown = (k: InputClass) => n >= 2 && (phase !== 'why' || noted(k))
  const token = (i: number) => {
    const k = classIndex[picks[i]!]!
    if (n < 2) return place(SLOT.x + i * SLOT.dx, SLOT.y, SLOT.scale)
    const inRow = picks.slice(0, i).filter(p => classIndex[p] === k).length
    return place(X + 30.5 + inRow * 4.8, ROW.y + k * ROW.dy - 1.35, 1)
  }

  return (
    <div ref={root} className="eqg" data-phase={phase} data-open={open || undefined}>
      {reading
        ? (
            <div className="eqg-tabs" role="group" aria-label="Steps of the figure" onKeyDown={ownKeys}>
              {PHASES.map((p, i) => <button key={p} type="button" aria-pressed={p === phase} onClick={() => setTab(p)}>{`${i + 1}. ${TABS[p]}`}</button>)}
            </div>
          )
        : null}
      <div className="eqg-scroll">
        <div className="eqg-stage">
          <svg className="eqg-svg" viewBox={`0 0 ${LAYER.w} ${LAYER.h}`} role="group" aria-label="The input space: 18 rows and 11 columns of inputs">
            {/* Where the pointer or the keyboard is: the row and the column students call out. */}
            <g className="eqg-aim" aria-hidden="true" opacity={aimed ? 1 : 0}>
              <rect x={0.6} y={cy(target[0]) - 1.9} width={gridBox.x + gridBox.w - 0.6} height={3.8} rx={0.8} />
              <rect x={cx(target[1]) - 1.9} y={-0.4} width={3.8} height={gridBox.y + gridBox.h + 0.4} rx={0.8} />
            </g>
            <g className="eqg-axis" {...layer(n < 2)}>
              {Array.from({ length: COLS }, (_, c) => <text key={c} x={cx(c)} y={1.92} fontSize={TYPE.small} textAnchor="middle" data-on={aimed?.[1] === c || undefined}>{c}</text>)}
              {Array.from({ length: ROWS }, (_, r) => <text key={r} x={4.3} y={cy(r) + 0.93} fontSize={TYPE.small} textAnchor="end" data-on={aimed?.[0] === r || undefined}>{r}</text>)}
              <text x={50.6} y={1.92} fontSize={TYPE.small} fontStyle="italic">c</text>
              <text x={4.3} y={75.2} fontSize={TYPE.small} fontStyle="italic" textAnchor="end">r</text>
            </g>

            {CLASSES.map((k, i) => {
              const box = classBox(k)
              const dim = phase === 'why' && !noted(k)
              return (
                <g key={k.id} style={{ opacity: dim ? 0.24 : 1, transition: go('opacity', 400, phase === 'why' ? 100 : 0) }}>
                  <rect className="eqg-hot" x={box.x} y={box.y} width={box.w} height={box.h} rx={1} opacity={hot === k.id ? 1 : 0} />
                  {noted(k) ? <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={1} fill={k.fails ? 'var(--pm-color-danger-soft)' : 'var(--pm-color-ok-soft)'} style={seen(phase === 'why', noteAt(k.id), 400)} /> : null}
                  <g className="eqg-dots">{members[i]!.map(m => <circle key={m} cx={at(m).x} cy={at(m).y} r={GRID.r} />)}</g>
                  <g style={{ opacity: phase === 'pick' ? 0.38 : 1, transition: go('opacity', 300) }}>
                    {members[i]!.filter(fails).map(m => {
                      const delay = 220 + FAIL_LIST.indexOf(m) * 40
                      return <g key={m} transform={`translate(${at(m).x} ${at(m).y})`}><g style={{ opacity: n >= 1 ? 1 : 0, transform: `scale(${n >= 1 ? 1 : 0.2})`, transition: n === 1 ? together(go('opacity', 120, delay), go('transform', 300, delay, SPRING)) : together(go('opacity', 200), later) }}><Mark fail ring={false} /></g></g>
                    })}
                  </g>
                </g>
              )
            })}

            <circle className="eqg-target" cx={cx(target[1])} cy={cy(target[0])} r={GRID.r} opacity={aimed && open && !picks.includes(aim!) ? 1 : 0} />
            {/* The teacher's picks in the grid. */}
            <g style={seen(n < 3)} aria-hidden="true">
              {picks.map(i => <g key={i} transform={`translate(${at(i).x} ${at(i).y})`}><g className={fresh.includes(i) ? 'eqg-pop' : undefined}><Mark fail={fails(i)} /></g></g>)}
            </g>

            {/* The outlines, the letters and the representatives of the classes. */}
            {CLASSES.map((k, i) => {
              const box = classBox(k)
              const on = n >= 2
              const dim = phase === 'why' && !noted(k)
              return (
                <g key={k.id} style={{ opacity: dim ? 0.24 : 1, transition: go('opacity', 400, phase === 'why' ? 100 : 0) }}>
                  <rect className="eqg-outline" x={box.x} y={box.y} width={box.w} height={box.h} rx={1.4} pathLength={1} style={{ opacity: on ? 1 : 0, strokeDashoffset: on ? 0 : DASH, transition: n === 2 ? together(go('opacity', 1, outlineAt(i)), go('stroke-dashoffset', 480, outlineAt(i))) : go('opacity', 200) }} />
                  <text className="eqg-letter" x={cx(k.cols[0]) + 2} y={cy(k.rows[0]) + 2.95} fontSize={TYPE.small} textAnchor="middle" style={seen(on, outlineAt(i) + 320, 200)}>{k.label}</text>
                </g>
              )
            })}
            {REPS.map((rep, i) => {
              const k = CLASSES[i]!
              const on = n >= 3
              return (
                <g key={rep} transform={`translate(${at(rep).x} ${at(rep).y})`}>
                  <g style={{ opacity: on ? (phase === 'why' && !noted(k) ? 0.24 : 1) : 0, transform: `scale(${on ? 1 : 0.2})`, transition: phase === 'pick' ? together(go('opacity', 120, repAt(i)), go('transform', 320, repAt(i), SPRING)) : together(go('opacity', phase === 'why' ? 400 : 200), later) }}><Mark fail={fails(rep)} /></g>
                </g>
              )
            })}

            {/* From a class to its note. */}
            <g aria-hidden="true">
              {NOTED.map(id => (
                <g key={id} style={{ opacity: phase === 'why' ? 1 : 0, transition: phase === 'why' ? go('opacity', 1, noteAt(id)) : go('opacity', 200) }}>
                  <path className="eqg-lead eqg-lead--halo" d={NOTES[id]!.line} pathLength={1} style={{ strokeDashoffset: phase === 'why' ? 0 : DASH, transition: phase === 'why' ? go('stroke-dashoffset', 460, noteAt(id)) : 'none' }} />
                  <path className="eqg-lead" d={NOTES[id]!.line} pathLength={1} style={{ strokeDashoffset: phase === 'why' ? 0 : DASH, transition: phase === 'why' ? go('stroke-dashoffset', 460, noteAt(id)) : 'none' }} />
                  <circle cx={NOTES[id]!.start[0]} cy={NOTES[id]!.start[1]} r={0.75} fill={ROLE.ink} />
                </g>
              ))}
            </g>

            {/* guess and reveal: the tray of the picks and the score. */}
            <g {...layer(guessing || (phase === 'reveal' && any))}>
              <Text x={X} y={5.4} color={ROLE.muted} bold>{!guessing && any ? `Your ${picks.length === 1 ? 'pick' : `${picks.length} picks`}` : 'Your picks'}</Text>
              {Array.from({ length: LIMIT }, (_, i) => (
                <g key={i} transform={`translate(${SLOT.x + i * SLOT.dx} ${SLOT.y})`} className="eqg-slot" data-next={guessing && i === picks.length || undefined}>
                  <circle r={3.4} />
                  <text y={1.12} fontSize={TYPE.body} textAnchor="middle">{i + 1}</text>
                </g>
              ))}
            </g>
            <g {...layer(guessing || (phase === 'reveal' && any))}>
              <Text x={X - 0.6} y={33.5} size={13} color={found ? ROLE.failure : ROLE.ink} bold>{guessing ? found : total}</Text>
            </g>
            <g {...layer(guessing)}>
              <Text x={X} y={39.4} color={ROLE.muted}>{found === 1 ? 'failure found' : 'failures found'}</Text>
            </g>
            <g ref={refusal}>
              <g {...layer(guessing)}>
                <Text x={X + 51.4} y={33.5} size={13} bold>{LIMIT - landed.length}</Text>
                <Text x={X + 52} y={39.4} color={ROLE.muted}>{LIMIT - landed.length === 1 ? 'pick left' : 'picks left'}</Text>
              </g>
            </g>
            <g {...layer(guessing)}>
              <line className="eqg-rule" x1={X} x2={END} y1={45} y2={45} />
              <g transform={`translate(${X + 3.2} 50.6) scale(1.6)`}><Mark fail={false} /></g>
              <Text x={X + 9} y={51.7}>pass</Text>
              <g transform={`translate(${X + 3.2} 59.2) scale(1.6)`}><Mark fail /></g>
              <Text x={X + 9} y={58.6} bold>failure</Text>
              <Text x={X + 9} y={62.6} size={2.9} color={ROLE.muted}>an input on which the program gives a wrong result</Text>
            </g>

            {/* reveal: the score against uniform random picks. */}
            <g {...layer(phase === 'reveal' && any, 1250)}>
              <Text x={X + (total > 9 ? 17.4 : 9.4)} y={33.5} size={TYPE.big}>{`of ${FAILS} failures`}</Text>
            </g>
            <g {...layer(phase === 'reveal' && !any, 1250)}>
              <Text x={X} y={5.4} color={ROLE.muted} bold>All {TOTAL} inputs</Text>
              <rect x={X} y={9.8} width={PANEL.w} height={6} rx={0.8} className="eqg-track" />
              <rect x={X} y={9.8} width={PANEL.w * FAILS / TOTAL} height={6} rx={0.8} fill={ROLE.failure} />
              <Text x={X - 0.6} y={33.5} size={13} color={ROLE.failure} bold>{FAILS}</Text>
              <Text x={X + 17.4} y={33.5} size={TYPE.big}>{`of ${TOTAL} fail`}</Text>
            </g>
            <g {...layer(phase === 'reveal', 1500)}>
              <line className="eqg-rule" x1={X} x2={END} y1={38.6} y2={38.6} />
              <Text x={X} y={43.8} color={ROLE.muted} bold>{LIMIT} uniform random picks</Text>
              <text x={X} y={51.6} fill={ROLE.ink}><tspan fontSize={TYPE.big} fontWeight={600}>{MEAN}</tspan><tspan fontSize={TYPE.body} dx={1.6}>failures on average</tspan></text>
              <text x={X + 45} y={51.6} fill={ROLE.ink}><tspan fontSize={TYPE.big} fontWeight={600}>{percent(CHANCE[0]!)}</tspan><tspan fontSize={TYPE.body} dx={1.6}>chance of finding none</tspan></text>
              <line className="eqg-base" x1={X} x2={END} y1={CHART.y} y2={CHART.y} />
              {CHANCE.map((p, k) => {
                const x = CHART.x + k * CHART.dx
                const h = p / Math.max(...CHANCE) * (CHART.tall - 3)
                const mine = picks.length === LIMIT && total === k
                return (
                  <g key={k}>
                    <rect x={x - CHART.w / 2} y={CHART.y - h} width={CHART.w} height={h} fill={k === 0 ? ROLE.ink : ROLE.input} style={{ transformOrigin: `0 ${CHART.y}px`, transform: `scaleY(${phase === 'reveal' ? 1 : 0})`, transition: go('transform', 480, 1650) }} />
                    {p >= 0.005 ? <text x={x} y={CHART.y - h - 0.8} fontSize={TYPE.small} fill={k === 0 ? ROLE.ink : ROLE.muted} fontWeight={k === 0 ? 600 : 400} textAnchor="middle" style={seen(phase === 'reveal', 2060, 220)}>{percent(p)}</text> : null}
                    <text x={x} y={CHART.y + 4.4} fontSize={TYPE.small} fill={ROLE.muted} textAnchor="middle">{k}</text>
                    {mine
                      ? (
                          <g style={seen(phase === 'reveal', 2400, 220)}>
                            <rect x={x - 4.4} y={CHART.y + 1.2} width={8.8} height={4.5} rx={2.2} fill={ROLE.chosen} />
                            <text x={x} y={CHART.y + 4.4} fontSize={TYPE.small} fill="var(--pm-color-on-accent)" fontWeight={600} textAnchor="middle">{`you ${k}`}</text>
                          </g>
                        )
                      : null}
                  </g>
                )
              })}
              <Text x={END} y={CHART.y - 2} size={TYPE.small} color={ROLE.muted} end>failures found</Text>
            </g>

            {/* partition: the term. */}
            <g {...layer(phase === 'partition', termAt)}>
              <Text x={X} y={7} size={5.8} bold>equivalence class</Text>
              <Text x={X} y={13}>inputs expected to behave alike</Text>
              <Text x={END} y={13} size={TYPE.small} color={ROLE.muted} end>lines from the requirements</Text>
              {any ? <Text x={END} y={7} size={TYPE.small} color={ROLE.chosen} bold end>{picks.length === 1 ? 'your pick' : `your ${picks.length} picks`}</Text> : null}
            </g>
            <g {...layer(phase === 'pick', repsDone + 650)}>
              <text x={X} y={6.4} fontSize={5.8} fontWeight={600}><tspan fill={ROLE.chosen}>{REPS.length} tests</tspan><tspan fill={ROLE.ink}>, </tspan><tspan fill={ROLE.failure}>{REPS_FAIL} find failures</tspan></text>
            </g>
            <g {...layer(phase === 'pick', repsDone + 900)}>
              <text x={X} y={11.6} fontSize={TYPE.small} fill={ROLE.ink}>Average failures: <tspan fontWeight={600}>{PER_CLASS}</tspan> (one random pick per class), <tspan fontWeight={600}>{UNIFORM}</tspan> ({REPS.length} random inputs)</text>
            </g>
            <g {...layer(phase === 'pick', 200)}>
              <text x={X} y={16.8} fontSize={TYPE.body} fill={ROLE.ink}><tspan fontWeight={600}>representative</tspan><tspan fill={ROLE.muted}>: the input chosen to stand for its class</tspan></text>
            </g>

            {/* partition, pick and why: a row for each class. */}
            {CLASSES.map((k, i) => {
              const on = rowShown(k)
              const note = NOTES[k.id]
              const y = rowY(k, i)
              const bars = n >= 3
              return (
                <g key={k.id} style={{ ...seen(on, n === 2 ? outlineAt(i) + 320 : 0), transform: `translate(0px, ${y}px)`, transition: together(fade(on, n === 2 ? outlineAt(i) + 320 : 0), go('transform', 560, 160)) }} aria-hidden={!on}>
                  <rect className="eqg-hot" x={X - 1} y={-3.8} width={PANEL.w + 2} height={7.6} rx={1} opacity={hot === k.id ? 1 : 0} />
                  <g style={{ transform: `translate(0px, ${phase === 'why' ? -8.6 : 0}px)`, transition: go('transform', 560, 160) }}>
                    <rect className="eqg-badge" x={X} y={-2.7} width={5.4} height={5.4} rx={1} />
                    <text className="eqg-badge-text" x={X + 2.7} y={1.2} fontSize={3.4} textAnchor="middle">{k.label}</text>
                  </g>
                  <g {...layer(phase === 'partition', outlineAt(i) + 320)}>
                    <text x={X + 9} y={-0.1} fontSize={TYPE.body} fill={ROLE.ink}><tspan fontWeight={600}>{k.size}</tspan><tspan fill={ROLE.muted}> inputs</tspan></text>
                    <rect x={X + 9} y={1.7} width={k.size * 1.41} height={1} rx={0.3} fill={ROLE.input} />
                  </g>
                  <g {...layer(bars, n === 3 ? repsDone : 0)}>
                    <rect className="eqg-track" x={TRACK.x} y={-1.8} width={TRACK.w} height={3.6} rx={0.5} />
                    <rect x={TRACK.x} y={-1.8} width={TRACK.w * k.fails / k.size} height={3.6} rx={0.5} fill={ROLE.failure} style={{ transformOrigin: `${TRACK.x}px 0`, transform: `scaleX(${bars ? 1 : 0})`, transition: n === 3 ? go('transform', 600, repsDone + 60) : 'none' }} />
                    <Text x={END} y={1.1} color={k.fails ? ROLE.ink : ROLE.muted} bold={k.fails > 0} end>{`${k.fails} of ${k.size} fail`}</Text>
                  </g>
                  {note ? <g {...layer(phase === 'why', noteAt(k.id) + 380, 260)}><Text x={X + 8.6} y={-7.1} size={4.4} bold>{CLASS_NOTE[k.id]}</Text></g> : null}
                </g>
              )
            })}
            {/* The result of each representative goes from its place in the grid to the row of its class. */}
            {REPS.map((rep, i) => {
              const k = CLASSES[i]!
              const on = n >= 3 && rowShown(k)
              const from = at(rep)
              return (
                <g key={rep} aria-hidden="true" style={{ opacity: on ? 1 : 0, transform: n >= 3 ? place(X + 13, rowY(k, i), 1.45) : place(from.x, from.y), transition: phase === 'pick' ? together(go('opacity', 1, repAt(i) + 260), go('transform', 520, repAt(i) + 260)) : together(go('opacity', 200), phase === 'why' ? go('transform', 560, 160) : later) }}><Mark fail={fails(rep)} /></g>
              )
            })}
            {/* The teacher's picks as tokens: in the tray, then in the rows of their classes. */}
            <g style={seen(n < 3)} aria-hidden="true">
              {picks.map((p, i) => (
                <g key={p} className={fresh.includes(p) ? 'eqg-fly' : undefined} style={{ '--eqg-from': place(at(p).x, at(p).y), 'transform': token(i), 'transition': n === 1 || n === 2 ? go('transform', 560, n === 2 ? classesDone + i * 30 : 0) : 'none' } as CSSProperties}><Mark fail={fails(p)} /></g>
              ))}
            </g>

            {/* What the pointer and the keyboard reach. */}
            {guessing
              ? (
                  <g role="group" aria-label={`Inputs, row r and column c. ${picks.length} of ${LIMIT} picked.`} onKeyDown={gridKeys} onMouseDown={keepFocus} onPointerLeave={() => setAim(undefined)}>
                    {Array.from({ length: TOTAL }, (_, i) => {
                      const [r, c] = rc(i)
                      const done = picks.includes(i)
                      return (
                        <rect
                          key={i} className="eqg-cell" data-cell={i} x={cx(c) - GRID.dx / 2} y={cy(r) - GRID.dy / 2} width={GRID.dx} height={GRID.dy}
                          role="button" tabIndex={i === cursor ? 0 : -1} aria-pressed={done} aria-disabled={!done && !open || undefined}
                          aria-label={`r ${r}, c ${c}${done ? (fails(i) ? ': failure' : ': pass') : ''}`}
                          data-done={done || undefined}
                          onClick={() => { setCursor(i); pick(i) }} onPointerMove={event => { if (moved(event)) setAim(i) }} onFocus={() => { setCursor(i); setAim(i) }} onBlur={() => setAim(undefined)}
                        />
                      )
                    })}
                  </g>
                )
              : null}
            {phase === 'partition' || phase === 'pick'
              ? (
                  <g onPointerLeave={() => setHot(undefined)} aria-hidden="true">
                    {CLASSES.map((k, i) => {
                      const box = classBox(k)
                      const over = (event: PointerEvent) => { if (moved(event)) setHot(k.id) }
                      return <g key={k.id} className="eqg-over" onPointerMove={over}><rect x={box.x} y={box.y} width={box.w} height={box.h} /><rect x={X - 1} y={ROW.y + i * ROW.dy - ROW.dy / 2} width={PANEL.w + 2} height={ROW.dy} /></g>
                    })}
                  </g>
                )
              : null}
          </svg>
          <div className="eqg-buttons" style={{ opacity: guessing ? 1 : 0, visibility: guessing ? 'visible' : 'hidden', transition: move === 'none' ? 'none' : `${go('opacity', 200)}, visibility 0s ${guessing ? 0 : 200}ms` }} onKeyDown={ownKeys} onMouseDown={keepFocus}>
            <button type="button" aria-disabled={!any} onClick={undo}>Undo</button>
            <button type="button" aria-disabled={!any} onClick={reset}>Reset</button>
          </div>
        </div>
      </div>
      <span className="eqg-live" aria-live="polite">{guessing && any ? `r ${rc(picks.at(-1)!)[0]}, c ${rc(picks.at(-1)!)[1]}: ${fails(picks.at(-1)!) ? 'failure' : 'pass'}. ${total} ${total === 1 ? 'failure' : 'failures'} found, ${left} ${left === 1 ? 'pick' : 'picks'} left.` : ''}</span>
    </div>
  )
}
