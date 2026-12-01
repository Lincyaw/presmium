import './Boundary.css'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, FormEvent, KeyboardEvent, ReactNode } from 'react'
import { usePrefersReducedMotion, usePresentationMode, useSharedState } from '@lincyaw/host'
import { LAYER } from '../scenes/space.ts'
import { ROLE, TYPE } from '../scenes/theme.ts'

const PHASES = ['values', 'abs', 'try', 'ring', 'edges'] as const
type Phase = typeof PHASES[number]
type Move = 'none' | 'forward' | 'back'
const TABS: Record<Phase, string> = { values: 'Values', abs: 'A program', ring: '32 bits', try: 'Try it', edges: 'Edges' }

// 32-bit integers. `| 0` keeps the low 32 bits and reads them as signed, as an int does. No value has a case of its own.
export const MAX_VALUE = ~0 >>> 1
export const MIN_VALUE = (MAX_VALUE + 1) | 0
export const negate = (x: number): number => -x | 0
/** The program of the slide, line by line: which return it takes, and what it returns. */
export function run(x: number): { line: 1 | 2, value: number } {
  if (0 <= x) return { line: 1, value: x | 0 }
  return { line: 2, value: negate(x) }
}
export const abs = (x: number): number => run(x).value

export type Reading = { x: number } | { problem: 'empty' | 'digits' | 'range' }
/** What was typed, as an int. Digits with an optional minus; a number that does not fit is rejected, not wrapped. */
export function readInt(entered: string): Reading {
  const text = entered.trim().replace(/^[−–]/, '-') // a minus or dash pasted from a text
  if (text === '' || text === '-') return { problem: 'empty' }
  if (!/^-?\d+$/.test(text)) return { problem: 'digits' }
  const exact = BigInt(text)
  return exact < BigInt(MIN_VALUE) || exact > BigInt(MAX_VALUE) ? { problem: 'range' } : { x: Number(exact) | 0 }
}
const LENGTH = 24

const POLE = 22
/** Where a value stands on the ring, in degrees clockwise from 0 at the top. A log scale from both ends of the ints. */
export function angle(x: number): number {
  const u = x >>> 0
  const right = u <= 2 ** 31
  const d = right ? u : 2 ** 32 - u
  const t = (Math.log2(d) - Math.log2(2 ** 31 - d)) / 31 * (90 - POLE) / 90
  return (right ? 1 : -1) * (90 + 90 * Math.max(-1, Math.min(1, t)))
}
const RING = { x: 112, y: 36, r: 24 }
const spot = (x: number) => { const a = angle(x) * Math.PI / 180; return { x: RING.x + RING.r * Math.sin(a), y: RING.y - RING.r * Math.cos(a) } }

interface Try { draft: string, x: number | null, note: '' | 'empty' | 'digits' | 'range', run: number }
const FRESH: Try = { draft: '', x: null, note: '', run: 0 }
function clean(value: unknown): Try {
  if (typeof value !== 'object' || value === null) return FRESH
  const { draft, x, note, run: times } = value as Record<string, unknown>
  return {
    draft: typeof draft === 'string' ? draft.slice(0, LENGTH) : '',
    x: typeof x === 'number' && (x | 0) === x ? x : null,
    note: note === 'empty' || note === 'digits' || note === 'range' ? note : '',
    run: typeof times === 'number' && Number.isInteger(times) ? times : 0,
  }
}
const PRESETS: [string, number][] = [['5', 5], ['-5', -5], ['0', 0], ['MAX_VALUE', MAX_VALUE], ['MIN_VALUE', MIN_VALUE]]
const NOTES = { empty: 'type an integer first', digits: 'digits and a minus only', range: 'does not fit in 32 bits' }

const EASE = 'cubic-bezier(0.45, 0, 0.2, 1)'
const SPRING = 'cubic-bezier(0.2, 0.9, 0.3, 1.25)'
/** A path drawn from nothing: the dash is a little longer than the path (its length is 1), so that it closes without a seam. */
const DASH = 1.04
const CARD = { w: 72, h: 46 }
const place = (x: number, y: number, s = 1) => `translate(${x}px, ${y}px) scale(${s})`
const EDGE = { w: 77.5, h: 36.5, at: [[0.5, 0.5], [82, 0.5], [0.5, 39], [82, 39]] as const }
/** A value that is its own mirror image: an arrow back to itself, under the ring for the minimum, above it for 0. */
const loop = (side: 1 | -1) => { const y = RING.y + side * RING.r; return `M${RING.x - 0.9} ${y + side * 1.3} C${RING.x - 6.5} ${y + side * 9} ${RING.x + 6.5} ${y + side * 9} ${RING.x + 0.9} ${y + side * 1.3}` }
const LOOP = loop(1)
const LOOP_0 = loop(-1)

const Mark = memo(function Mark({ fail }: { fail: boolean }) {
  return <>
    <circle r={1.7} className="bdy-halo" />
    <circle r={1.25} fill={fail ? ROLE.failure : ROLE.pass} />
    <path className="bdy-glyph" d={fail ? 'M-.48-.48 L.48 .48 M.48-.48 L-.48 .48' : 'M-.6 .05 L-.17 .48 L.62-.42'} />
  </>
})

interface TextProps { x: number, y: number, size?: number, color?: string, bold?: boolean, mono?: boolean, anchor?: 'start' | 'middle' | 'end', children: ReactNode }
function Text({ x, y, size = TYPE.body, color = ROLE.ink, bold, mono, anchor = 'start', children }: TextProps) {
  return <text x={x} y={y} fontSize={size} fill={color} fontWeight={bold ? 600 : 400} textAnchor={anchor} className={mono ? 'bdy-mono' : undefined}>{children}</text>
}
const Arrow = ({ x, y, turn }: { x: number, y: number, turn: number }) => <path className="bdy-head" d="M0 0 L-2.1 -1.1 L-2.1 1.1 Z" transform={`translate(${x} ${y}) rotate(${turn})`} />

const halt = (event: KeyboardEvent) => event.stopPropagation()
const OWN = [' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']
const ownKeys = (event: KeyboardEvent) => { if (OWN.includes(event.key)) halt(event) }

export default function Boundary({ phase: given }: { phase?: string }) {
  const asked: Phase = PHASES.find(p => p === given) ?? 'values'
  const reading = usePresentationMode() === 'document'
  const reduced = usePrefersReducedMotion()
  const [tab, setTab] = useState<Phase>('values')
  const before = useRef(asked)
  useEffect(() => { if (before.current !== asked) { before.current = asked; setTab(asked) } }, [asked])
  const phase = reading ? tab : asked
  const n = PHASES.indexOf(phase)

  const [shown, setShown] = useState<{ phase: Phase, move: Move, entering: boolean }>({ phase, move: 'none', entering: phase === 'values' && !reading })
  if (shown.phase !== phase) {
    const step = n - PHASES.indexOf(shown.phase)
    setShown({ phase, move: step === 1 ? 'forward' : step === -1 ? 'back' : 'none', entering: false })
  }
  const move: Move = reduced ? 'none' : shown.move
  const entering = shown.entering && !reduced
  const go = (property: string, ms: number, delay = 0, ease = EASE) => move === 'none' ? 'none' : move === 'back' ? `${property} 260ms ${EASE}` : `${property} ${ms}ms ${ease} ${delay}ms`
  const together = (...parts: string[]) => move === 'none' ? 'none' : parts.join(', ')
  /** What goes is gone before what comes is drawn. */
  const fade = (on: boolean, delay = 0, ms = 300) => move === 'back' ? (on ? 'opacity 180ms ease 110ms' : 'opacity 110ms ease') : on ? go('opacity', ms, delay) : go('opacity', 200)
  const seen = (on: boolean, delay = 0, ms = 300): CSSProperties => ({ opacity: on ? 1 : 0, transition: fade(on, delay, ms) })
  const layer = (on: boolean, delay = 0, ms = 300) => ({ 'style': seen(on, delay, ms), 'aria-hidden': !on })
  const draw = (on: boolean, delay = 0, ms = 500): CSSProperties => ({ strokeDashoffset: on ? 0 : DASH, opacity: on ? 1 : 0, transition: on ? together(go('opacity', 1, delay), go('stroke-dashoffset', ms, delay)) : fade(false) })

  const [raw, setRaw] = useSharedState<Try>('boundary:try', FRESH, { scope: 'local' })
  const state = useMemo(() => clean(raw), [raw])
  const trying = phase === 'try'
  // `run` is when the run started. It plays only in a window that sees it start: one that joins, jumps or comes back
  // later shows the result at rest.
  const [known, setKnown] = useState({ run: state.run, live: -1, phase })
  if (known.run !== state.run || known.phase !== phase) setKnown({ run: state.run, live: known.phase === phase && trying && state.run > known.run && Date.now() - state.run < 1500 ? state.run : -1, phase })
  const live = !reduced && known.live === state.run && state.x !== null

  const root = useRef<HTMLDivElement>(null)
  const field = useRef<HTMLInputElement>(null)
  const pressed = useRef(false)
  const byPointer = useRef(false)
  const started = () => Math.max(Date.now(), state.run + 1)
  const submit = (text: string) => {
    const read = readInt(text)
    setRaw('x' in read ? { draft: text, x: read.x, note: '', run: started() } : { draft: text, x: null, note: read.problem, run: started() })
    return 'x' in read
  }
  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!trying) return
    // With the mouse the keys go back to the slide after a run; a keyboard user stays in the field.
    if (submit(state.draft)) { if (byPointer.current) field.current?.blur(); else field.current?.select() }
  }
  // The field keeps what is typed: dropping a character would turn 12.5 into another number. What is wrong is said at once.
  const onType = (text: string) => {
    const read = readInt(text)
    setRaw({ ...state, draft: text, x: null, note: 'problem' in read && read.problem !== 'empty' ? read.problem : '' })
  }
  const onFieldKey = (event: KeyboardEvent) => {
    if (event.key === 'Tab') return
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      if (reading) return // a web page scrolls
      // The host leaves every key to a text field. A clicker must move the slide from here too.
      event.preventDefault()
      halt(event)
      field.current?.blur()
      root.current?.dispatchEvent(new globalThis.KeyboardEvent('keydown', { key: event.key, bubbles: true, cancelable: true }))
      return
    }
    halt(event)
    if (event.key === 'Escape') field.current?.blur()
    // An input method's Enter chooses a word.
    if (event.key === 'Enter' && event.nativeEvent.isComposing) event.preventDefault()
  }
  /** A pointer press on a button leaves the keyboard with the slide. */
  const keepFocus = (event: { preventDefault(): void }) => {
    event.preventDefault()
    const active = document.activeElement
    if (active instanceof HTMLElement && root.current?.contains(active)) active.blur()
  }

  const x = state.x
  const result = x === null ? null : run(x)
  const failing = result !== null && result.value < 0
  const from = x === null ? null : spot(x)
  const to = result === null ? null : spot(result.value)
  const mirrored = result?.line === 2
  const still = from && to ? Math.hypot(from.x - to.x, from.y - to.y) < 0.01 : true
  const arriveAt = mirrored ? 1620 : 900

  const cards = n >= 1 && n <= 3
  const spec = phase === 'abs' || phase === 'ring'
  const ring = n >= 2
  const ringAt = phase === 'edges' ? place(EDGE.at[0][0] + 58 - RING.x * 0.46, EDGE.at[0][1] + 18.2 - RING.y * 0.46, 0.46) : place(0, 0)
  const demo = phase === 'ring'
  const pair = (v: number) => { const a = spot(v), b = spot(negate(v)); return { a, b } }
  const CHORDS = [5, 2 ** 30, MAX_VALUE]
  const chordAt = (i: number) => 560 + i * 400
  const small = (i: number) => 600 + i * 120

  return (
    <div ref={root} className="bdy" data-phase={phase}>
      {reading
        ? (
            <div className="bdy-tabs" role="group" aria-label="Steps of the figure" onKeyDown={ownKeys}>
              {PHASES.map((p, i) => <button key={p} type="button" aria-pressed={p === phase} onClick={() => setTab(p)}>{`${i + 1}. ${TABS[p]}`}</button>)}
            </div>
          )
        : null}
      <div className="bdy-scroll">
        <div className={entering ? 'bdy-stage is-entering' : 'bdy-stage'}>
          <svg className="bdy-svg" viewBox={`0 0 ${LAYER.w} ${LAYER.h}`} role="group" aria-label="Boundary values">
            {/* values: a range, a discrete set, subclasses. */}
            <g {...layer(phase === 'values', 160)}>
              <Text x={1} y={6} size={TYPE.lead} bold>range</Text>
              <g className="bdy-in" style={{ '--bdy-i': 0 } as CSSProperties}><circle className="bdy-dot" cx={135} cy={4.9} r={1.5} /><Text x={159} y={6} anchor="end">a value to test</Text></g>
              <line className="bdy-line" x1={2} x2={158} y1={20} y2={20} />
              <rect className="bdy-zone" x={50} y={12.5} width={60} height={15} rx={1.4} />
              <line className="bdy-line" x1={50} x2={110} y1={20} y2={20} />
              {([['below', 26], ['within', 80], ['above', 134]] as const).map(([name, cx]) => (
                <g key={name}>
                  <Text x={cx} y={34} size={TYPE.lead} anchor="middle">{name}</Text>
                </g>
              ))}
              {/* Just under the minimum, at the minimum, at the maximum, just over the maximum. */}
              {[45, 50, 110, 115].map((cx, i) => <circle key={cx} className="bdy-dot bdy-drop" style={{ '--bdy-i': i } as CSSProperties} cx={cx} cy={20} r={2} />)}
              <line className="bdy-rule" x1={0.5} x2={159.5} y1={39.5} y2={39.5} />
              <line className="bdy-rule" x1={80} x2={80} y1={42.5} y2={75.5} />
              <Text x={1} y={47.2} size={TYPE.lead} bold>discrete set</Text>
              <rect className="bdy-zone" x={2} y={52} width={42} height={14} rx={1.4} />
              {[12, 23, 34].map((cx, i) => <circle key={cx} className="bdy-dot bdy-drop" style={{ '--bdy-i': 4 + i } as CSSProperties} cx={cx} cy={59} r={2.2} />)}
              {[54, 66].map((cx, i) => <circle key={cx} className="bdy-dot bdy-drop" style={{ '--bdy-i': 7 + i } as CSSProperties} cx={cx} cy={59} r={2.2} />)}
              <Text x={23} y={73} size={TYPE.lead} anchor="middle">valid</Text>
              <Text x={60} y={73} size={TYPE.lead} anchor="middle">invalid</Text>
              <Text x={84.5} y={47.2} size={TYPE.lead} bold>subclasses</Text>
              <path className="bdy-line" d="M122 57.5 V60.5 M97 63.5 V60.5 H147 V63.5 M122 60.5 V63.5" />
              <rect className="bdy-box" x={112} y={51} width={20} height={6.5} rx={1.4} />
              {[97, 122, 147].map((cx, i) => (
                <g key={cx}>
                  <rect className="bdy-box" x={cx - 10} y={63.5} width={20} height={11} rx={1.4} />
                  <circle className="bdy-dot bdy-drop" style={{ '--bdy-i': 9 + i } as CSSProperties} cx={cx} cy={69} r={2.2} />
                </g>
              ))}
              <Text x={159} y={55.4} color={ROLE.muted} anchor="end">one instance each</Text>
            </g>

            {/* The specification and the program keep their place in the story and move aside for the ring. */}
            <g style={{ opacity: spec ? 1 : 0, transform: n >= 2 ? place(0.5, 38.7, 0.8) : place(2, 15), transition: together(fade(spec, n === 1 ? 160 : 260), go('transform', n === 2 ? 0 : 640, n === 2 ? 220 : 120)) }} aria-hidden={!spec}>
              <rect className="bdy-card" width={CARD.w} height={CARD.h} rx={1.4} />
              <Text x={5} y={8.5} size={3.6} color={ROLE.muted} bold>specification</Text>
              {['Given an integer x,', 'determine the', 'absolute value of x'].map((line, i) => <Text key={line} x={5} y={20 + i * 8.2} size={5}>{line}</Text>)}
            </g>
            <g style={{ opacity: cards ? 1 : 0, transform: n <= 1 ? place(86, 15) : place(0.5, 0.5, 0.8), transition: together(fade(cards, n === 1 ? 500 : 0), go('transform', 640, 120)) }} aria-hidden={!cards}>
              <rect className="bdy-card" width={CARD.w} height={CARD.h} rx={1.4} />
              {trying && result
                ? <rect key={state.run} className={live ? 'bdy-branch is-live' : 'bdy-branch'} x={2.5} y={result.line === 1 ? 20.2 : 28.4} width={CARD.w - 5} height={7.2} rx={1} />
                : null}
              <Text x={5} y={8.5} size={3.6} color={ROLE.muted} bold>Java</Text>
              {['int abs(int x) {', '  if (0 <= x) return x;', '  return -x;', '}'].map((line, i) => <text key={line} className="bdy-mono" x={5} y={17.2 + i * 8.2} fontSize={4.4} fill={ROLE.ink} xmlSpace="preserve">{line}</text>)}
            </g>
            <g {...layer(phase === 'abs', 900)}>
              <text className="bdy-question" x={80} y={41.6} fontSize={10} textAnchor="middle">?</text>
            </g>

            {/* The ring of the 32-bit integers. It shrinks into the first card of `edges`. */}
            <g style={{ opacity: ring ? 1 : 0, transform: ringAt, transition: together(fade(ring, n === 2 ? 1000 : 0), go('transform', 700, phase === 'edges' ? 120 : 0)) }} aria-hidden={!ring}>
              <path className="bdy-arc" pathLength={1} d={`M${RING.x} ${RING.y - RING.r} A${RING.r} ${RING.r} 0 0 1 ${RING.x} ${RING.y + RING.r}`} style={draw(ring, 1000, 700)} />
              <path className="bdy-arc bdy-arc--negative" pathLength={1} d={`M${RING.x} ${RING.y - RING.r} A${RING.r} ${RING.r} 0 0 0 ${RING.x} ${RING.y + RING.r}`} style={draw(ring, 1000, 700)} />
              <path className="bdy-axis" d={`M${RING.x} ${RING.y - RING.r} V${RING.y + RING.r}`} style={seen(n === 2 || n === 3, 1750)} />
              {[0, MAX_VALUE, MIN_VALUE].map((v, i) => <circle key={v} className="bdy-value" cx={spot(v).x} cy={spot(v).y} r={1.1} style={seen(ring, 1550 + i * 120, 200)} />)}
              <g {...layer(n === 2 || n === 3, 1550)}>
                <Text x={RING.x - 6.2} y={9.4} size={TYPE.lead} bold anchor="middle">0</Text>
                <Text x={RING.x + RING.r + 3} y={RING.y + 1.1} bold>positive</Text>
                <Text x={RING.x - RING.r - 3} y={RING.y + 1.1} color={ROLE.muted} bold anchor="end">negative</Text>
              </g>
              <g {...layer(n === 2 || n === 3, 1670)}>
                <line className="bdy-line" x1={spot(MAX_VALUE).x + 1.4} y1={spot(MAX_VALUE).y + 0.5} x2={127} y2={60.6} />
                <Text x={128} y={61.2} size={TYPE.small} bold>MAX_VALUE</Text>
                <Text x={128} y={65.4}>{MAX_VALUE}</Text>
              </g>
              <g {...layer(n === 2 || n === 3, 1790)}>
                <Text x={RING.x} y={71} size={TYPE.small} bold anchor="middle">MIN_VALUE</Text>
                <Text x={RING.x} y={75.2} anchor="middle">{MIN_VALUE}</Text>
              </g>
              <g {...layer(n === 2 || n === 3, 1790)}><Text x={159.5} y={3.4} size={TYPE.small} color={ROLE.muted} anchor="end">not to scale</Text></g>

              {/* ring: negation mirrors a value across the axis; 0 and the minimum meet themselves. */}
              {CHORDS.map((v, i) => {
                const { a, b } = pair(v)
                return (
                  <g key={v} style={seen(demo, chordAt(i), 260)} aria-hidden={!demo}>
                    <line className="bdy-chord" x1={a.x - 3.4} x2={b.x + 3.4} y1={a.y} y2={b.y} />
                    <Arrow x={a.x - 1.4} y={a.y} turn={0} /><Arrow x={b.x + 1.4} y={b.y} turn={180} />
                    <circle className="bdy-value" cx={a.x} cy={a.y} r={1.1} /><circle className="bdy-value" cx={b.x} cy={b.y} r={1.1} />
                  </g>
                )
              })}
              <g {...layer(demo, chordAt(0))}><Text x={spot(5).x + 2.6} y={spot(5).y} anchor="start">5</Text><Text x={spot(-5).x - 2.6} y={spot(-5).y} anchor="end">{negate(5)}</Text></g>
              <g {...layer(demo, chordAt(1))}><Text x={RING.x + 2.4} y={RING.y - 2} bold>negation</Text></g>
              <g {...layer(demo, chordAt(2))}><Text x={spot(negate(MAX_VALUE)).x - 3} y={64} anchor="end">{negate(MAX_VALUE)}</Text></g>
              <g {...layer(demo, chordAt(4) + 440)}><line className="bdy-line" x1={123.6} x2={126.2} y1={74.1} y2={74.1} /><Text x={127} y={75.2} size={TYPE.small} color={ROLE.muted}>its own mirror image</Text></g>
              <path className="bdy-loop" d={LOOP_0} pathLength={1} style={draw(demo, chordAt(3), 400)} />
              <g style={seen(demo, chordAt(3) + 340, 120)}><Arrow x={RING.x + 0.75} y={RING.y - RING.r - 1.1} turn={128} /></g>
              <path className="bdy-loop" d={LOOP} pathLength={1} style={draw(demo, chordAt(4), 520)} />
              <g style={seen(demo, chordAt(4) + 440, 160)}><Arrow x={RING.x + 0.75} y={RING.y + RING.r + 1.1} turn={-128} /></g>

              <g style={{ transform: place(spot(MIN_VALUE).x, spot(MIN_VALUE).y, 2.6), ...seen(phase === 'edges', small(0) + 300) }} aria-hidden={phase !== 'edges'}><Mark fail /></g>

              {/* try: the run on the ring. */}
              {from && to && result && x !== null
                ? (
                    <g key={state.run} className={live ? 'bdy-run is-live' : 'bdy-run'} style={{ ...seen(trying), '--bdy-from': place(24, 44.4), '--bdy-x': place(from.x, from.y), '--bdy-arrive': `${arriveAt}ms` } as CSSProperties} aria-hidden="true">
                      {mirrored && !still ? <><line className="bdy-chord bdy-chord--run" pathLength={1} x1={from.x} y1={from.y} x2={to.x} y2={to.y} /></> : null}
                      <g style={{ transform: place(from.x, from.y) }}><circle className="bdy-x" r={1.5} /></g>
                      {live ? <g className="bdy-flight" style={{ transform: place(from.x, from.y) }}><circle className="bdy-dot" r={1.5} /></g> : null}
                      {live && mirrored ? <g className="bdy-cross" style={{ transform: place(to.x, to.y) }}><circle className="bdy-dot" r={1.5} /></g> : null}
                      <g style={{ transform: place(to.x, to.y, 1.35) }}><g className="bdy-verdict"><Mark fail={failing} /></g></g>
                    </g>
                  )
                : null}
            </g>
            {result
              ? (
                  <g key={`t${state.run}`} {...layer(trying)} >
                    <g className={live ? 'bdy-answer is-live' : 'bdy-answer'} style={{ '--bdy-arrive': `${arriveAt}ms` } as CSSProperties}>
                      <Text x={159.5} y={11} size={5} bold anchor="end" color={failing ? ROLE.failure : ROLE.pass}>{failing ? 'negative' : 'not negative'}</Text>
                    </g>
                  </g>
                )
              : null}

            {/* try: the call and its result. */}
            <g {...layer(trying, 700)}>
              <text className="bdy-mono" x={1} y={46.2} fontSize={TYPE.lead} fill={ROLE.ink}>x =</text>
              {state.note
                ? <><Text x={1} y={65.2} bold color={ROLE.failure}>{NOTES[state.note]}</Text>{state.note === 'range' ? <text className="bdy-mono" x={1} y={72.6} fontSize={TYPE.body} fill={ROLE.ink}>{`${MIN_VALUE} .. ${MAX_VALUE}`}</text> : null}</>
                : <text className="bdy-mono" x={1} y={65.2} fontSize={TYPE.body} fill={ROLE.ink}>{x === null ? 'abs(x) =' : `abs(${x}) =`}</text>}
              {x === null && !state.note ? <text className="bdy-mono" x={0.6} y={74} fontSize={TYPE.big} fontWeight={600} fill={ROLE.muted}>?</text> : null}
              {result && !state.note
                ? <g key={state.run} className={live ? 'bdy-answer is-live' : 'bdy-answer'} style={{ '--bdy-arrive': `${arriveAt}ms` } as CSSProperties}><text className="bdy-mono" x={0.6} y={74} fontSize={TYPE.big} fontWeight={600} fill={failing ? ROLE.failure : ROLE.pass}>{result.value}</text></g>
                : null}
            </g>

            {/* edges: where the errors sit. */}
            {EDGE.at.map(([ex, ey], i) => (
              <g key={i} {...layer(phase === 'edges', small(i))}>
                <rect className="bdy-card" x={ex} y={ey} width={EDGE.w} height={EDGE.h} rx={1.4} style={{ fill: 'none' }} />
                <g transform={`translate(${ex} ${ey})`}>
                  {i === 0
                    ? <><Text x={5} y={9} size={TYPE.lead} bold>overflows</Text><text className="bdy-mono" x={5} y={18} fontSize={TYPE.small} fill={ROLE.ink}>-MIN_VALUE ==</text><text className="bdy-mono" x={5} y={22.5} fontSize={TYPE.small} fill={ROLE.ink}>MIN_VALUE</text></>
                    : null}
                  {i === 1
                    ? (
                        <>
                          <Text x={5} y={9} size={TYPE.lead} bold>comparisons</Text>
                          <text className="bdy-mono" x={72.5} y={9} fontSize={TYPE.small} fill={ROLE.muted} textAnchor="end">'&lt;' instead of '&lt;='</text>
                          {(['<=', '<'] as const).map((op, k) => (
                            <g key={op} transform={`translate(0 ${19 + k * 10})`}>
                              <text className="bdy-mono" x={5} y={1.4} fontSize={TYPE.lead} fill={ROLE.ink}>{op}</text>
                              <line className="bdy-line" x1={18} x2={72} y1={0} y2={0} />
                              <line className="bdy-span" x1={18} x2={50} y1={0} y2={0} />
                              <circle className={k ? 'bdy-miss' : 'bdy-dot'} cx={50} cy={0} r={2} />
                            </g>
                          ))}
                        </>
                      )
                    : null}
                  {i === 2
                    ? (
                        <>
                          <Text x={5} y={9} size={TYPE.lead} bold>missing emptiness checks</Text>
                          <Text x={72.5} y={33} size={TYPE.small} color={ROLE.muted} anchor="end">e.g. collections</Text>
                          <rect className="bdy-box" x={5} y={15.5} width={28} height={11.5} rx={1.4} />
                          {[11, 19, 27].map(cx => <circle key={cx} className="bdy-dot" cx={cx} cy={21.2} r={2.2} />)}
                          <rect className="bdy-empty" x={44.5} y={15.5} width={28} height={11.5} rx={1.4} />
                        </>
                      )
                    : null}
                  {i === 3
                    ? (
                        <>
                          <Text x={5} y={9} size={TYPE.lead} bold>wrong number of iterations</Text>
                          {[0, 1, 2, 3, 4].map(k => <rect key={k} className={k === 4 ? 'bdy-empty' : 'bdy-box'} x={5 + k * 13.8} y={22.5} width={12.3} height={9} rx={1.4} />)}
                          {[0, 1, 2, 3].map(k => <g key={k}><path className={k === 3 ? 'bdy-hop bdy-hop--far' : 'bdy-hop'} d={`M${12 + k * 13.8} 21.5 C${14 + k * 13.8} 14.6 ${22 + k * 13.8} 14.6 ${23.6 + k * 13.8} 20`} /><g className={k === 3 ? 'bdy-far' : undefined}><Arrow x={24.1 + k * 13.8} y={21.9} turn={72} /></g></g>)}
                        </>
                      )
                    : null}
                </g>
              </g>
            ))}
          </svg>

          {/* try: what the teacher types and presses. */}
          <form className="bdy-form" style={{ opacity: trying ? 1 : 0, visibility: trying ? 'visible' : 'hidden', transition: move === 'none' ? 'none' : `${fade(trying, 700)}, visibility 0s linear ${trying ? 0 : 200}ms` }} onSubmit={onSubmit}>
            <input
              ref={field} className="bdy-field" type="text" maxLength={LENGTH} autoComplete="off" spellCheck={false} aria-label="x, an integer of 32 bits" aria-invalid={state.note !== '' || undefined}
              value={state.draft} onChange={event => onType(event.target.value)} onKeyDown={onFieldKey}
              onPointerDown={() => { pressed.current = true }} onFocus={() => { byPointer.current = pressed.current; pressed.current = false }} onBlur={() => { pressed.current = false }}
            />
            <button type="submit" className="bdy-go" onMouseDown={keepFocus} onKeyDown={ownKeys}>Run</button>
            <div className="bdy-presets" role="group" aria-label="Values to try" onMouseDown={keepFocus} onKeyDown={ownKeys}>
              {PRESETS.map(([name, v]) => <button key={name} type="button" aria-pressed={x === v} onClick={() => submit(String(v))}>{name}</button>)}
            </div>
            <button type="button" className="bdy-reset" aria-disabled={x === null && state.draft === '' && state.note === ''} onMouseDown={keepFocus} onKeyDown={ownKeys} onClick={() => setRaw({ ...FRESH, run: started() })}>Reset</button>
          </form>
        </div>
      </div>
      <span className="bdy-live" aria-live="polite">{trying ? state.note ? NOTES[state.note] : result ? `abs(${x}) is ${result.value}` : '' : ''}</span>
    </div>
  )
}
