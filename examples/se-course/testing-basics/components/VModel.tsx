import './VModel.css'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react'
import { usePrefersReducedMotion, usePresentationMode, useSharedState } from '@lincyaw/host'
import { TYPE } from '../scenes/theme.ts'

// The V is drawn once, in layer units. A zoom is a move of the V itself to a small map in the corner while the test
// node grows out of its box to its place; a closed detail lies exactly on its nodes, wherever the V is. What shows is
// a function of the phase and the teacher's choice; `move` only says how it gets there.

const PHASES = ['down', 'up', 'links', 'unit', 'integration', 'system', 'stages'] as const
type Phase = typeof PHASES[number]
type TestId = 'unit' | 'integration' | 'system'
type View = 'v' | TestId | 'stages'
const TESTS: TestId[] = ['unit', 'integration', 'system']
const isPhase = (value: unknown): value is Phase => PHASES.includes(value as Phase)
const isView = (value: unknown): value is View => value === 'v' || value === 'stages' || TESTS.includes(value as TestId)
/** The view a step shows when nothing was clicked. */
const homeOf = (phase: Phase): View => PHASES.indexOf(phase) < 3 ? 'v' : phase as View
const nodeOf = (view: View): TestId | undefined => view === 'v' ? undefined : view === 'stages' ? 'system' : view
type Kind = 'none' | 'same' | 'back' | 'open' | 'close' | 'switch' | 'inside' | 'outside'

/** The steps left behind whose choices are about to be dropped; coming back to one keeps it. */
const leaving = new Map<Phase, ReturnType<typeof setTimeout>>()

interface Box { x: number, y: number, w: number, h: number }
const SIZE = { w: 40, h: 12 }
const NODES = {
  requirements: { x: 2, y: 3, label: ['Requirements', 'Elicitation'] },
  design: { x: 18, y: 22.3, label: ['System Design'] },
  detail: { x: 34, y: 41.6, label: ['Detailed Design'] },
  implementation: { x: 60, y: 61, label: ['Implementation'] },
  unit: { x: 86, y: 41.6, label: ['Unit Test'] },
  integration: { x: 102, y: 22.3, label: ['Integration Test'] },
  system: { x: 118, y: 3, label: ['System Test'] },
}
type NodeId = keyof typeof NODES
const LEFT: NodeId[] = ['requirements', 'design', 'detail', 'implementation']
const NAME: Record<TestId, string> = { unit: 'Unit Test', integration: 'Integration Test', system: 'System Test' }
const PAIR: Record<TestId, 'requirements' | 'design' | 'detail'> = { unit: 'detail', integration: 'design', system: 'requirements' }
/** The arrows between the nodes of the V, each with the point its head ends on. */
const ARMS = [
  { d: 'M22 15 V18.65 H38 V20.5', tip: [38, 22.3], dir: 90 },
  { d: 'M38 34.3 V38 H54 V39.8', tip: [54, 41.6], dir: 90 },
  { d: 'M54 53.6 V67 H58.2', tip: [60, 67], dir: 0 },
  { d: 'M100 67 H106 V55.4', tip: [106, 53.6], dir: -90 },
  { d: 'M106 41.6 V38 H122 V36.1', tip: [122, 34.3], dir: -90 },
  { d: 'M122 22.3 V18.65 H138 V16.8', tip: [138, 15], dir: -90 },
] as const
/** The dashed links, in design order: where they run. */
const LINKS: { test: TestId, y: number, x: [number, number] }[] = [
  { test: 'system', y: 9, x: [42, 118] },
  { test: 'integration', y: 28.3, x: [58, 102] },
  { test: 'unit', y: 47.6, x: [74, 86] },
]
interface Place { x: number, y: number, s: number }
const FULL: Place = { x: 0, y: 0, s: 1 }
const MAP: Place = { x: 1, y: 1, s: 0.28 }

// The detail: the code on the left, what the code is tested against above, the test in the middle, its goal below.
const TEST: Box = { x: 72, y: 33.9, w: 64, h: 19.2 }
const BASIS: Box = { x: 76, y: 2, w: 56, h: 16.8 }
const CODE = { x: 2, w: 40, h: 11 }
const MIDDLE = TEST.y + TEST.h / 2
const FRAME: Box = { x: 50, y: 1, w: 108, h: 74 }
interface Detail { code: string, basis: string[], goal: string[], at: number[] }
const DETAILS: Record<TestId, Detail> = {
  unit: { code: 'Subsystem Code', basis: ['Detailed Design', 'Model'], goal: ['confirm units are correct', 'and meet intended functionalities'], at: [MIDDLE] },
  integration: { code: 'Subsystem Code', basis: ['Software', 'Architecture'], goal: ['test interfaces', 'between subsystems'], at: [30, MIDDLE, 57] },
  system: { code: 'Entire System', basis: ['Requirements', 'Specification'], goal: ['determine if the system', 'meets the requirements,', 'functional and non-functional'], at: [MIDDLE] },
}
const CODE_ARROW_Y: Record<number, number[]> = { 1: [MIDDLE], 3: [MIDDLE - 5, MIDDLE, MIDDLE + 5] }
const STAGES = [
  { test: 'Functional Test', basis: ['Functional', 'requirements'] },
  { test: 'Performance Test', basis: ['Non-functional', 'requirements'] },
  { test: 'Acceptance Test', basis: ['Client view of', 'requirements'] },
  { test: 'Installation Test', basis: ['User', 'environment'] },
]
const ROW = { y: 18, dy: 15.6, h: 10.6, testX: 57, testW: 46, basisX: 115, basisW: 40 }

const EASE = 'cubic-bezier(0.45, 0, 0.2, 1)'
const DASH = 1.04
const place = (x: number, y: number, s = 1) => `translate(${x.toFixed(3)}px, ${y.toFixed(3)}px) scale(${s.toFixed(4)})`
/** The transform that lays a box of the detail on its node in the V, wherever the V is. */
const onto = (node: NodeId, box: Box, at: Place) => {
  const { x, y } = NODES[node]
  const s = at.s * SIZE.w / box.w
  return place(at.x + at.s * x - s * box.x, at.y + at.s * y - s * box.y, s)
}
const mid = (y: number, size: number) => y + size * 0.36

const halt = (event: KeyboardEvent) => { event.preventDefault(); event.stopPropagation() }
const ownKeys = (event: KeyboardEvent) => { if ([' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) event.stopPropagation() }

function Lines({ x, y, size, lines, pitch = size * 1.22, className = 'vmd-text' }: { x: number, y: number, size: number, lines: string[], pitch?: number, className?: string }) {
  const top = mid(y, size) - (lines.length - 1) * pitch / 2
  return <text className={className} fontSize={size} textAnchor="middle">{lines.map((line, i) => <tspan key={line} x={x} y={top + i * pitch}>{line}</tspan>)}</text>
}

function Head({ tip, dir, className }: { tip: readonly [number, number], dir: number, className?: string }) {
  return <polygon className={className ?? 'vmd-head'} points="0,0 -2.3,1.25 -2.3,-1.25" transform={`translate(${tip[0]} ${tip[1]}) rotate(${dir})`} />
}

export default function VModel({ phase: given }: { phase?: string }) {
  const reading = usePresentationMode() === 'document'
  const reduced = usePrefersReducedMotion()
  const phase: Phase = isPhase(given) ? given : 'down'
  const n = reading ? 6 : PHASES.indexOf(phase)
  const home: View = reading ? 'v' : homeOf(phase)
  const interactive = reading || n >= 3

  // The teacher's choice holds for the step it was made in. A web page has no steps: its reader's choice is its own.
  const [stored, setStored] = useSharedState<{ phase: Phase, view: View } | null>('v-model:view', null, { scope: 'local' })
  const [tab, setTab] = useState<View>('v')
  const mine = stored && stored.phase === phase && isView(stored.view) ? stored.view : undefined
  const view: View = reading ? tab : interactive && mine ? mine : home
  // Every choice is a new object: a store that returns to a value the component has rendered before is not seen as a change.
  const go = (next: View) => reading ? setTab(next) : setStored({ phase, view: next })
  // Leaving the step drops the choice, a moment later, when the other window has left it too.
  const store = useRef(setStored)
  store.current = setStored
  useEffect(() => {
    clearTimeout(leaving.get(phase))
    if (reading) return
    return () => {
      clearTimeout(leaving.get(phase))
      leaving.set(phase, setTimeout(() => store.current(now => now && now.phase === phase ? { phase, view: homeOf(phase) } : now), 400))
    }
  }, [phase, reading])

  const [shown, setShown] = useState<{ phase: Phase, view: View, from: View, move: 'none' | 'forward' | 'back' | 'click', entering: boolean }>(
    { phase, view, from: view, move: 'none', entering: phase === 'down' })
  if (shown.phase !== phase || shown.view !== view) {
    const step = PHASES.indexOf(phase) - PHASES.indexOf(shown.phase)
    setShown({ phase, view, from: shown.view, move: step === 0 ? 'click' : step === 1 ? 'forward' : step === -1 ? 'back' : 'none', entering: false })
  }
  const { from } = shown
  const kind: Kind = reduced || shown.move === 'none' ? 'none'
    : shown.move === 'back' ? 'back'
      : from === view ? 'same'
        : from === 'v' ? 'open'
          : view === 'v' ? 'close'
            : nodeOf(from) !== nodeOf(view) ? 'switch' : view === 'stages' ? 'inside' : 'outside'
  const entering = shown.entering && !reduced && !reading
  const still = kind === 'none'
  const current = nodeOf(view)
  const at = view === 'v' ? FULL : MAP

  /** One property's transition in this move. A step back takes everything home at once. */
  const go1 = (property: string, ms: number, delay = 0, ease = EASE) => still ? '' : kind === 'back' ? `${property} 380ms ${EASE}` : `${property} ${ms}ms ${ease} ${delay}ms`
  const all = (...parts: string[]) => still ? 'none' : parts.filter(Boolean).join(', ')
  const fade = (on: boolean, delay = 0, ms = 260) => still ? 'none' : kind === 'back' ? (on ? 'opacity 200ms ease 200ms' : 'opacity 120ms ease') : on ? `opacity ${ms}ms ease ${delay}ms` : 'opacity 140ms ease'
  const seen = (on: boolean, delay = 0, ms = 260): CSSProperties => ({ opacity: on ? 1 : 0, transition: fade(on, delay, ms) })
  // Hidden: on once it has come, gone once it has left.
  const visible = (on: boolean, on0: number, off0: number): string => still ? '' : `visibility 0s linear ${kind === 'back' ? (on ? 0 : 380) : on ? on0 : off0}ms`
  const layer = (on: boolean) => ({ 'aria-hidden': on ? undefined : true })

  // The clock of the move, in milliseconds. `open`: the camera pulls back while the node grows out; `switch`: the old
  // detail returns to its node, the mark moves, the new one grows out.
  const CAM = 760
  const cam: [number, number] = kind === 'close' ? [340, 700] : [0, CAM]
  const leave: [number, number] = kind === 'close' ? [340, 700] : [100, 340]
  const enter: [number, number] = kind === 'switch' ? [660, 600] : [0, CAM]
  const ready = enter[0] + enter[1]
  const basisAt = kind === 'outside' ? 760 : kind === 'inside' ? 0 : ready + 50
  const basisArrowAt = basisAt + 430
  const codeAt = (stages: boolean) => (stages ? ready + 60 : basisArrowAt + 270)
  const codesDone = (count: number, stages: boolean) => codeAt(stages) + (count - 1) * 120 + 300
  const arrowsDone = (count: number, stages: boolean) => codesDone(count, stages) + 260

  /** A line with its head, drawn from its start. */
  const arrow = ({ key, d, tip, dir, on, delay = 0, ms = 280, className, enterAt }: { key: string | number, d: string, tip: readonly [number, number], dir: number, on: boolean, delay?: number, ms?: number, className?: string, enterAt?: number }) => (
    <g key={key} className={className} style={{ opacity: on ? 1 : 0, transition: still ? 'none' : kind === 'back' ? fade(on) : on ? `opacity 1ms linear ${delay}ms` : 'opacity 140ms ease' }}>
      <path className={enterAt === undefined ? 'vmd-line' : 'vmd-line vmd-enter-line'} d={d} pathLength={1}
        style={{ strokeDashoffset: on ? 0 : DASH, transition: all(kind === 'back' ? '' : on ? go1('stroke-dashoffset', ms, delay) : 'stroke-dashoffset 1ms linear 160ms', className === 'vmd-arm' ? go1('stroke-width', cam[1], cam[0]) : ''), animationDelay: enterAt === undefined ? undefined : `${enterAt}ms` }} />
      <g className={enterAt === undefined ? undefined : 'vmd-enter'} style={{ ...seen(on, delay + ms - 60, 100), animationDelay: enterAt === undefined ? undefined : `${enterAt + 320}ms` }}><Head tip={tip} dir={dir} /></g>
    </g>
  )

  const root = useRef<HTMLDivElement>(null)
  // A pointer press leaves the focus where it was, so the keys and the clicker still move the slide after a click.
  const keepFocus = (event: MouseEvent) => {
    event.preventDefault()
    const active = document.activeElement
    if (active instanceof Element && root.current?.contains(active)) (active as HTMLElement).blur?.()
  }
  const button = (label: string, run: () => void, pressed?: boolean) => ({
    'role': 'button',
    'tabIndex': 0,
    'aria-label': label,
    'aria-pressed': pressed,
    'onMouseDown': keepFocus,
    'onClick': (event: MouseEvent) => { event.stopPropagation(); run() },
    'onKeyDown': (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      if (event.key === ' ' || event.key === 'Enter') { halt(event); if (!event.repeat) run() }
      else ownKeys(event)
    },
  })
  const toggle = (id: TestId) => go(current === id ? 'v' : id === 'system' && !reading && phase === 'stages' ? 'stages' : id)

  const nodeBox = (id: NodeId, i: number) => {
    const { x, y, label } = NODES[id]
    const test = TESTS.includes(id as TestId)
    const left = LEFT.includes(id)
    const on = left || n >= 1
    const order = TESTS.indexOf(id as TestId)
    const zoomed = view !== 'v'
    const control = test && interactive ? button(current === id ? `${NAME[id as TestId]}: back to the V` : `Zoom to ${NAME[id as TestId]}`, () => toggle(id as TestId), current === id) : {}
    return (
      <g key={id} className={['vmd-node', test ? 'is-test' : 'is-design', entering && left && 'vmd-enter-rise'].filter(Boolean).join(' ')} data-node={id} {...control}
        style={{ ...seen(on, n === 1 ? order * 600 + 360 : 0, 240), animationDelay: entering && left ? `${i * 620}ms` : undefined }}>
        <rect className="vmd-box" x={x} y={y} width={SIZE.w} height={SIZE.h} rx={1.8} />
        <g className="vmd-name" style={{ opacity: zoomed ? 0 : 1, transition: still ? 'none' : kind === 'back' ? 'opacity 300ms ease' : zoomed ? 'opacity 240ms ease' : `opacity 240ms ease ${cam[0] + cam[1] - 240}ms` }}>
          <Lines x={x + SIZE.w / 2} y={y + SIZE.h / 2} size={TYPE.lead} lines={label} />
        </g>
        {test ? <rect className="vmd-ring" x={x - 1} y={y - 1} width={SIZE.w + 2} height={SIZE.h + 2} rx={2.4} /> : null}
        {test && interactive ? <rect className="vmd-hit" x={x - (zoomed ? 3 : 0)} y={zoomed ? y - 3.2 : y} width={SIZE.w + (zoomed ? 6 : 0)} height={zoomed ? 18.4 : SIZE.h} /> : null}
      </g>
    )
  }

  const detail = (k: TestId) => {
    const { code, basis, goal, at: codes } = DETAILS[k]
    const open = current === k
    const stages = k === 'system' && view === 'stages'
    const plain = open && !stages
    const node = k
    const centre = TEST.x + TEST.w / 2
    const size = TYPE.lead * TEST.w / SIZE.w
    const box = stages ? FRAME : TEST
    // Where the rectangle goes while it opens, closes or becomes the frame.
    const [morphAt, morphFor] = kind === 'inside' ? [220, 660] : kind === 'outside' ? [140, 600] : open ? enter : leave
    const [twinAt, twinFor] = open ? enter : leave
    const twin = {
      transform: open ? place(0, 0) : onto(node, TEST, at),
      visibility: (open ? 'visible' : 'hidden') as 'visible' | 'hidden',
      transition: all(go1('transform', twinFor, twinAt), visible(open, twinAt, leave[0] + leave[1])),
    }
    const geometry = { x: `${box.x}px`, y: `${box.y}px`, width: `${box.w}px`, height: `${box.h}px` } as CSSProperties
    const morph = ['x', 'y', 'width', 'height'].map(p => go1(p, morphFor, morphAt)).filter(Boolean)
    const labelTo = stages ? place(FRAME.x + 4 + 13.2, FRAME.y + 5.4, 0.7) : place(centre, MIDDLE)
    const basisMove = {
      transform: plain ? place(0, 0) : onto(PAIR[k], BASIS, MAP),
      opacity: plain ? 1 : 0,
      visibility: (plain ? 'visible' : 'hidden') as 'visible' | 'hidden',
      transition: all(
        go1('transform', plain ? 430 : kind === 'close' ? 280 : leave[1], plain ? basisAt : kind === 'inside' ? 0 : kind === 'close' ? 60 : leave[0]),
        visible(plain, basisAt, kind === 'inside' ? 340 : kind === 'close' ? 340 : leave[0] + leave[1]),
        kind === 'back' ? (plain ? 'opacity 200ms ease 180ms' : 'opacity 120ms ease') : plain ? `opacity 1ms linear ${basisAt}ms` : `opacity 1ms linear ${kind === 'inside' || kind === 'close' ? 340 : leave[0] + leave[1]}ms`,
      ),
    }
    const goalAt = arrowsDone(codes.length, stages) + 40
    // The stages, row by row, after the frame has grown and (from the V or another node) the system has come.
    const start = kind === 'inside' ? 900 : codeAt(true) + 360
    const rowAt = (i: number) => start + 380 + i * 460
    const rowY = (i: number) => ROW.y + i * ROW.dy
    return (
      <g key={k} className="vmd-detail" {...layer(open)}>
        <g className="vmd-twin is-test" style={twin}
          {...(plain && interactive ? button(`${NAME[k]}: back to the V`, () => go('v')) : {})}>
          <rect className={stages ? 'vmd-box vmd-frame' : 'vmd-box'} rx={1.8 * TEST.w / SIZE.w} style={{ ...geometry, transition: still ? 'none' : morph.join(', ') }} />
          <g style={{ transform: labelTo, transition: all(go1('transform', morphFor, morphAt)) }}>
            <text className="vmd-text vmd-strong" fontSize={size} textAnchor="middle" y={size * 0.36}>{NAME[k]}</text>
          </g>
          <rect className="vmd-ring" x={TEST.x - 1.2} y={TEST.y - 1.2} width={TEST.w + 2.4} height={TEST.h + 2.4} rx={3.6} />
        </g>
        <g className="vmd-basis is-design" style={basisMove} {...layer(plain)}>
          <rect className="vmd-box" x={BASIS.x} y={BASIS.y} width={BASIS.w} height={BASIS.h} rx={2.5} />
          <Lines x={BASIS.x + BASIS.w / 2} y={BASIS.y + BASIS.h / 2} size={5.2} lines={basis} />
        </g>
        {arrow({ key: 'basis', d: `M${centre} ${BASIS.y + BASIS.h} V${TEST.y - 1.8}`, tip: [centre, TEST.y], dir: 90, on: plain, delay: basisArrowAt, className: 'vmd-thick' })}
        {codes.map((y, i) => {
          const dy = CODE_ARROW_Y[codes.length]![i]! - y
          const angle = Math.atan2(dy, TEST.x - (CODE.x + CODE.w)) * 180 / Math.PI
          const run = TEST.x - (CODE.x + CODE.w)
          const long = Math.hypot(run, dy)
          const endX = TEST.x - 1.8 * run / long
          const endY = y + dy - 1.8 * dy / long
          return (
            <g key={i}>
              <g className="vmd-code" {...layer(open)} style={{ ...seen(open, kind === 'outside' ? 0 : codeAt(stages) + i * 120, 320), transform: open ? place(0, 0) : place(-2, 0), transition: all(fade(open, kind === 'outside' ? 0 : codeAt(stages) + i * 120, 320), go1('transform', 320, open ? codeAt(stages) + i * 120 : 160)) }}>
                <rect className="vmd-box vmd-box--code" x={CODE.x} y={y - CODE.h / 2} width={CODE.w} height={CODE.h} rx={1.2} />
                <Lines x={CODE.x + CODE.w / 2} y={y} size={TYPE.lead} lines={[code]} />
              </g>
              {arrow({ key: 'code', d: `M${CODE.x + CODE.w} ${y} L${endX} ${endY}`, tip: [TEST.x, y + dy], dir: angle, on: plain, delay: kind === 'outside' ? basisArrowAt + 300 : codesDone(codes.length, false), className: 'vmd-thick' })}
            </g>
          )
        })}
        <g {...layer(plain)} style={seen(plain, kind === 'outside' ? basisArrowAt + 620 : goalAt, 300)}>
          <text className="vmd-text vmd-goal" x={TEST.x - 4} y={62.4} fontSize={TYPE.lead} textAnchor="end">Goal</text>
          {goal.map((line, i) => <text key={line} className="vmd-text vmd-strong" x={TEST.x} y={62.4 + i * 6} fontSize={4.8}>{line}</text>)}
        </g>
        {k === 'system'
          ? (
              <g {...layer(stages)}>
                {arrow({ key: 'in', d: `M${CODE.x + CODE.w} ${MIDDLE} H47.6 V${ROW.y} H${ROW.testX - 1.8}`, tip: [ROW.testX, ROW.y], dir: 0, on: stages, delay: start, ms: 380, className: 'vmd-thick' })}
                {STAGES.map((stage, i) => {
                  const y = rowY(i)
                  const t = rowAt(i)
                  return (
                    <g key={stage.test}>
                      <g style={seen(stages, t, 220)}>
                        <rect className="vmd-box vmd-box--stage" x={ROW.testX} y={y - ROW.h / 2} width={ROW.testW} height={ROW.h} rx={1.6} />
                        <Lines x={ROW.testX + ROW.testW / 2} y={y} size={TYPE.lead} lines={[stage.test]} />
                      </g>
                      <g className="is-design" style={seen(stages, t + 200, 220)}>
                        <rect className="vmd-box" x={ROW.basisX} y={y - ROW.h / 2} width={ROW.basisW} height={ROW.h} rx={1.6} />
                        <Lines x={ROW.basisX + ROW.basisW / 2} y={y} size={3.8} lines={stage.basis} />
                      </g>
                      {arrow({ key: 'basis', d: `M${ROW.basisX} ${y} H${ROW.testX + ROW.testW + 1.8}`, tip: [ROW.testX + ROW.testW, y], dir: 180, on: stages, delay: t + 320, ms: 160 })}
                      {i < STAGES.length - 1 ? arrow({ key: 'next', d: `M${ROW.testX + ROW.testW / 2} ${y + ROW.h / 2} V${y + ROW.dy - ROW.h / 2 - 1.8}`, tip: [ROW.testX + ROW.testW / 2, y + ROW.dy - ROW.h / 2], dir: 90, on: stages, delay: t + 380, ms: 120, className: 'vmd-thick' }) : null}
                    </g>
                  )
                })}
              </g>
            )
          : null}
      </g>
    )
  }

  const zoomed = view !== 'v'
  const mark = current ?? nodeOf(from) ?? 'unit'
  const links = reading || n >= 2
  const status = view === 'v' ? 'The V' : view === 'stages' ? `Stages of the system test: ${STAGES.map(s => `${s.test}, against ${s.basis.join(' ').toLowerCase()}`).join('; ')}` : `${NAME[view]}: ${DETAILS[view].code} and ${DETAILS[view].basis.join(' ')}. Goal: ${DETAILS[view].goal.join(' ')}`
  const tabs: { view: View, label: string }[] = [{ view: 'v', label: 'The V' }, ...TESTS.map(t => ({ view: t as View, label: NAME[t] })), { view: 'stages', label: 'System test stages' }]

  return (
    <div ref={root} className="vmd" data-phase={phase} data-view={view}>
      {reading
        ? (
            <div className="vmd-tabs" role="group" aria-label="Views of the V model" onKeyDown={ownKeys}>
              {tabs.map((t, i) => <button key={t.view} type="button" aria-pressed={t.view === view} onClick={() => setTab(t.view)}>{`${i + 1}. ${t.label}`}</button>)}
            </div>
          )
        : null}
      <div className="vmd-scroll">
        <div className="vmd-stage" style={{ '--vmd-cam': still ? '0ms' : kind === 'back' ? '380ms' : `${CAM}ms`, '--vmd-cam-delay': still || kind === 'back' ? '0ms' : `${cam[0]}ms` } as CSSProperties}>
          <svg className="vmd-svg" viewBox="0 0 160 76" role="group" aria-label="The V model">
            <g className="vmd-v" data-map={zoomed || undefined} style={{ transform: place(at.x, at.y, at.s), transition: all(go1('transform', cam[1], cam[0])) }}>
              <rect className="vmd-panel" x={0} y={0} width={160} height={76} rx={4} style={seen(zoomed, CAM - 240, 240)} />
              {ARMS.map((a, i) => arrow({ key: `arm${i}`, ...a, on: i < 3 || n >= 1, delay: n === 1 ? (i - 3) * 600 : 0, ms: 360, className: 'vmd-arm', enterAt: entering && i < 3 ? i * 620 + 280 : undefined }))}
              {LINKS.map(({ test, y, x }, i) => {
                const on = links
                return (
                  <g key={test} className="vmd-link" data-link={test} style={{ clipPath: on ? 'inset(0 0% 0 0)' : 'inset(0 100% 0 0)', opacity: on ? 1 : 0, transition: still ? 'none' : kind === 'back' ? 'opacity 200ms ease' : on ? `clip-path 440ms ${EASE} ${n === 2 ? i * 540 : 0}ms, opacity 1ms linear ${n === 2 ? i * 540 : 0}ms` : 'opacity 140ms ease, clip-path 1ms linear 160ms' }}>
                    <rect x={x[0]} y={y - 3} width={x[1] - x[0]} height={6} fill="none" />
                    <path className="vmd-dash" d={`M${x[0] + 2} ${y} H${x[1] - 2}`} style={{ transition: all(go1('stroke-width', cam[1], cam[0])) }} />
                    <Head tip={[x[0], y]} dir={180} className="vmd-head" />
                    <Head tip={[x[1], y]} dir={0} className="vmd-head" />
                  </g>
                )
              })}
              {(Object.keys(NODES) as NodeId[]).map((id, i) => nodeBox(id, i))}
              {/* The link of the level that is open, and the design level it comes from. */}
              {LINKS.map(({ test, y, x }) => {
                const on = zoomed && current === test
                const pair = NODES[PAIR[test]]
                return (
                  <g key={test} className="vmd-marklink" style={seen(on, enter[0] + CAM - 200, 200)} aria-hidden="true">
                    <path d={`M${x[0]} ${y} H${x[1]}`} />
                    <rect x={pair.x} y={pair.y} width={SIZE.w} height={SIZE.h} rx={1.8} />
                  </g>
                )
              })}
              {/* The node whose detail is open. */}
              <g style={{ transform: place(NODES[mark].x, NODES[mark].y), transition: all(kind === 'switch' ? go1('transform', 260, 420) : kind === 'back' ? go1('transform', 380) : '', fade(zoomed, kind === 'open' ? CAM - 200 : 0, 200)), opacity: zoomed ? 1 : 0 }} className="vmd-mark" aria-hidden="true">
                <rect width={SIZE.w} height={SIZE.h} rx={1.8} />
              </g>
            </g>
            {TESTS.map(detail)}
          </svg>
          <div className="vmd-buttons" data-on={interactive || undefined} aria-hidden={interactive ? undefined : true} onKeyDown={ownKeys} onMouseDown={keepFocus}>
            <button type="button" aria-disabled={!zoomed || undefined} tabIndex={interactive ? 0 : -1} onClick={(event) => { event.stopPropagation(); if (zoomed) go('v') }}>Back to V</button>
            {reading ? null : <button type="button" aria-disabled={view === home || undefined} tabIndex={interactive ? 0 : -1} onClick={(event) => { event.stopPropagation(); if (view !== home) go(home) }}>Reset</button>}
          </div>
        </div>
      </div>
      <span className="vmd-live" aria-live="polite">{status}</span>
    </div>
  )
}
