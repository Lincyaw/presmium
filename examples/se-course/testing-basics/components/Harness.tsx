import './Harness.css'
import { useState } from 'react'
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { usePrefersReducedMotion, usePresentationMode, useSharedState } from '@lincyaw/host'
import { ROLE, TYPE } from '../scenes/theme.ts'

const PHASES = ['uut', 'driver', 'stubs', 'break'] as const
type Phase = typeof PHASES[number]
const TABS: Record<Phase, string> = { uut: 'Unit', driver: 'Driver', stubs: 'Stubs', break: 'Break it' }

type Part = 'driver' | 'a' | 'b'
const PARTS: Part[] = ['driver', 'a', 'b']
const NAME: Record<Part, string> = { driver: 'test driver', a: 'test stub A', b: 'test stub B' }

const BOX = { driver: { x: 2, y: 20, w: 42, h: 36 }, uut: { x: 62, y: 24, w: 36, h: 28 }, a: { x: 118, y: 4, w: 40, h: 28 }, b: { x: 118, y: 44, w: 40, h: 28 } }
/** The calls: from, to, and where a broken one stops. */
const CALL = {
  driver: { from: [44, 38], to: [61, 38], mid: [52.5, 38] },
  a: { from: [98, 33], to: [117, 19], mid: [107.5, 26] },
  b: { from: [98, 43], to: [117, 57], mid: [107.5, 50] },
} as const
/** The harness is the driver and the stubs: a frame around both that leaves the unit outside. */
const FRAME = 'M2.6 0.8 H157.4 Q159.4 0.8 159.4 2.8 V73 Q159.4 75 157.4 75 H117.2 Q115.2 75 115.2 73 V15.4 Q115.2 13.4 113.2 13.4 H48.2 Q46.2 13.4 46.2 15.4 V58.4 Q46.2 60.4 44.2 60.4 H2.6 Q0.6 60.4 0.6 58.4 V2.8 Q0.6 0.8 2.6 0.8 Z'
/** The colours of this page are roles of the theme. */
const COLOURS = { '--hrn-failure': ROLE.failure, '--hrn-pass': ROLE.pass, '--hrn-chosen': ROLE.chosen, '--hrn-ink': ROLE.ink, '--hrn-outline': ROLE.outline, '--hrn-muted': ROLE.muted, '--hrn-surface': ROLE.surface, '--hrn-sunk': ROLE.sunk, '--hrn-line': ROLE.input } as React.CSSProperties
const KEYS = [' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']
const mid = (y: number, size: number) => y + size * 0.36

function Arrow({ part, state, delay }: { part: Part, state: 'none' | 'broken' | 'whole', delay: number }) {
  const { from, to, mid: m } = CALL[part]
  const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy), ux = dx / length, uy = dy / length
  const gap = 2.6
  const a = [m[0] - ux * gap, m[1] - uy * gap], b = [m[0] + ux * gap, m[1] + uy * gap]
  const angle = Math.atan2(dy, dx) * 180 / Math.PI
  return (
    <g className="hrn-call" data-state={state} data-call={part} style={{ '--hrn-delay': `${delay}ms` } as React.CSSProperties}>
      <line className="hrn-call__first" x1={from[0]} y1={from[1]} x2={a[0]} y2={a[1]} pathLength={1} />
      <line className="hrn-call__joint" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
      <line className="hrn-call__second" x1={b[0]} y1={b[1]} x2={to[0] - ux * 1.6} y2={to[1] - uy * 1.6} />
      <path className="hrn-call__head" d="M-2.6 -1.5 L0 0 L-2.6 1.5 Z" transform={`translate(${to[0]} ${to[1]}) rotate(${angle})`} />
      <g className="hrn-call__break" transform={`translate(${m[0]} ${m[1]})`}><path d="M-1.5 -1.5 L1.5 1.5 M1.5 -1.5 L-1.5 1.5" /></g>
      <text className="hrn-muted" x={part === 'driver' ? m[0] + 1 : m[0] - 2.6} y={part === 'driver' ? m[1] - 4 : part === 'a' ? m[1] + 7.4 : m[1] - 5.4} fontSize={TYPE.small} textAnchor={part === 'driver' ? 'middle' : 'start'}>uses</text>
    </g>
  )
}

function Switch({ live, part, on, x, y, onToggle }: { live: boolean, part: Part, on: boolean, x: number, y: number, onToggle(): void }) {
  return (
    <g className="hrn-switch" data-checked={on || undefined} {...(live
      ? {
          'role': 'switch',
          'tabIndex': 0,
          'aria-checked': on,
          'aria-label': NAME[part],
          'onMouseDown': (event: MouseEvent) => event.preventDefault(), // a click does not take the focus: the keyboard keeps moving the slide
          'onClick': (event: MouseEvent) => { event.stopPropagation(); onToggle() },
          'onKeyDown': (event: KeyboardEvent) => {
            if (event.altKey || event.ctrlKey || event.metaKey || !KEYS.includes(event.key)) return
            event.preventDefault(); event.stopPropagation()
            if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) onToggle()
          },
        }
      : {})}>
      <rect className="hrn-switch__hit" x={x - 1.5} y={y - 3.4} width={22} height={6.8} rx={1.4} />
      <rect className="hrn-switch__ring" x={x - 1.5} y={y - 3.4} width={22} height={6.8} rx={1.6} />
      <rect className="hrn-switch__track" x={x} y={y - 1.7} width={6.4} height={3.4} rx={1.7} />
      <circle className="hrn-switch__knob" cx={x + (on ? 4.7 : 1.7)} cy={y} r={1.2} />
      <text className="hrn-ink" x={x + 8.6} y={mid(y, TYPE.small)} fontSize={TYPE.small}>{on ? 'on' : 'off'}</text>
    </g>
  )
}

export default function Harness({ phase: given }: { phase?: string }) {
  const reading = usePresentationMode() === 'document'
  const reduced = usePrefersReducedMotion()
  const asked: Phase = PHASES.find(p => p === given) ?? 'uut'
  // A web page has no steps: the reader moves through the phases with the tabs.
  const [tab, setTab] = useState<Phase>('uut')
  const phase = reading ? tab : asked
  const n = PHASES.indexOf(phase)

  const [stored, setStored] = useSharedState<Part[]>('harness:off', [], { scope: 'local' })
  const kept = Array.isArray(stored) ? PARTS.filter(part => stored.includes(part)) : []
  const off = phase === 'break' ? kept : []
  const [trail, setTrail] = useState({ phase, played: phase === 'uut' ? phase as Phase | undefined : undefined })
  if (trail.phase !== phase) setTrail({ phase, played: n - PHASES.indexOf(trail.phase) === 1 ? phase : undefined })
  const played = reduced ? undefined : trail.played

  const there = (part: Part) => (part === 'driver' ? n >= 1 : n >= 2) && !off.includes(part)
  const state = (part: Part): 'none' | 'broken' | 'whole' => part === 'driver' && n < 1 ? 'none' : there(part) ? 'whole' : 'broken'
  const runs = kept.length === 0 // the status keeps its words while it leaves: it depends on the switches, not on the step
  const toggle = (part: Part) => setStored(list => { const now = Array.isArray(list) ? PARTS.filter(p => list.includes(p)) : [];
    return now.includes(part) ? now.filter(p => p !== part) : [...now, part] })
  const breaking = phase === 'break'

  const component = (part: 'a' | 'b') => {
    const box = BOX[part]
    const stub = there(part)
    return (
      <g className="hrn-part" data-part={part} data-state={stub ? 'there' : 'missing'}>
        <rect className="hrn-missing" x={box.x} y={box.y} width={box.w} height={box.h} rx={2} />
        <rect className="hrn-box" x={box.x} y={box.y} width={box.w} height={box.h} rx={2} />
        <g className="hrn-when-missing">
          <text className="hrn-gone hrn-semi" x={box.x + box.w / 2} y={box.y + 11.4} fontSize={TYPE.body} textAnchor="middle">component {part.toUpperCase()}</text>
          <text className="hrn-gone" x={box.x + box.w / 2} y={box.y + 16.2} fontSize={TYPE.small} textAnchor="middle">missing</text>
        </g>
        <g className="hrn-when-there">
          <text className="hrn-strong" x={box.x + 3} y={box.y + 6.4} fontSize={TYPE.lead}>Test stub {part.toUpperCase()}</text>
          <text className="hrn-ink" x={box.x + 3} y={box.y + 11.4} fontSize={TYPE.small}>partial, temporary</text>
          <text className="hrn-ink" x={box.x + 3} y={box.y + 15.4} fontSize={TYPE.small}>mocks component {part.toUpperCase()}</text>
          <text className="hrn-accent" x={box.x + 3} y={box.y + 19.4} fontSize={TYPE.small}>returns fake data</text>
        </g>
      </g>
    )
  }

  const driver = BOX.driver
  const svg: ReactNode = (
    <svg className="hrn-svg" viewBox="0 0 160 76">
      <g className="hrn-frame" data-on={n >= 2 || undefined}>
        <path className="hrn-frame__area" d={FRAME} />
        <path className="hrn-frame__line" d={FRAME} pathLength={1} />
        <text className="hrn-strong" x={80} y={8.8} fontSize={TYPE.lead} textAnchor="middle">test harness</text>
      </g>
      <g className="hrn-calls">
        <Arrow part="driver" state={state('driver')} delay={played === 'driver' ? 650 : 0} />
        <Arrow part="a" state={state('a')} delay={played === 'uut' ? 900 : played === 'stubs' ? 1000 : 0} />
        <Arrow part="b" state={state('b')} delay={played === 'uut' ? 1700 : played === 'stubs' ? 1800 : 0} />
      </g>
      <g className="hrn-uut">
        <rect className="hrn-uut__box" x={BOX.uut.x} y={BOX.uut.y} width={BOX.uut.w} height={BOX.uut.h} rx={2} />
        <text className="hrn-strong" x={80} y={37} fontSize={TYPE.lead} textAnchor="middle">Unit under test</text>
        <text className="hrn-ink" x={80} y={43} fontSize={TYPE.body} textAnchor="middle">UUT</text>
      </g>
      <g className="hrn-part hrn-driver" data-part="driver" data-state={n < 1 ? 'absent' : there('driver') ? 'there' : 'missing'}>
        <rect className="hrn-missing" x={driver.x} y={driver.y} width={driver.w} height={driver.h} rx={2} />
        <rect className="hrn-box" x={driver.x} y={driver.y} width={driver.w} height={driver.h} rx={2} />
        <g className="hrn-when-missing">
          <text className="hrn-gone hrn-semi" x={driver.x + driver.w / 2} y={driver.y + 15} fontSize={TYPE.body} textAnchor="middle">no test driver</text>
        </g>
        <g className="hrn-when-there">
          <text className="hrn-strong" x={driver.x + 3} y={driver.y + 6.6} fontSize={TYPE.lead}>Test driver</text>
          {['setup', 'apply the tests', 'clean-up'].map((text, i) => (
            <g key={text} className="hrn-task" style={{ '--hrn-i': i } as React.CSSProperties}>
              <circle className="hrn-dot" cx={driver.x + 4.2} cy={driver.y + 12.2 + i * 4.8} r={0.9} />
              <text className="hrn-ink" x={driver.x + 7} y={mid(driver.y + 12.2 + i * 4.8, TYPE.body)} fontSize={TYPE.body}>{text}</text>
            </g>
          ))}
        </g>
      </g>
      {component('a')}
      {component('b')}
      <g className="hrn-status" data-on={breaking || undefined} data-runs={runs || undefined}>
        <circle className="hrn-status__dot" cx={64} cy={65.5} r={2.6} />
        <path className="hrn-status__glyph" d={runs ? 'M62.75 65.6 L63.65 66.5 L65.3 64.6' : 'M63 64.5 L65 66.5 M65 64.5 L63 66.5'} />
        <text className="hrn-strong" x={68.4} y={67} fontSize={TYPE.lead}>{runs ? 'test runs' : 'test cannot run'}</text>
      </g>
      {(
        <g className="hrn-controls" data-on={breaking || undefined}>
          <Switch live={breaking} part="driver" on={!kept.includes('driver')} x={driver.x + 3} y={driver.y + driver.h - 4.6} onToggle={() => toggle('driver')} />
          <Switch live={breaking} part="a" on={!kept.includes('a')} x={BOX.a.x + 3} y={BOX.a.y + BOX.a.h - 4.2} onToggle={() => toggle('a')} />
          <Switch live={breaking} part="b" on={!kept.includes('b')} x={BOX.b.x + 3} y={BOX.b.y + BOX.b.h - 4.2} onToggle={() => toggle('b')} />
          <g className="hrn-reset" data-idle={kept.length === 0 || undefined} {...(breaking
            ? {
                'role': 'button',
                'tabIndex': 0,
                'aria-label': 'Switch every part on',
                'aria-disabled': kept.length === 0 || undefined,
                'onMouseDown': (event: MouseEvent) => event.preventDefault(),
                'onClick': (event: MouseEvent) => { event.stopPropagation(); setStored([]) },
                'onKeyDown': (event: KeyboardEvent) => { if (event.altKey || event.ctrlKey || event.metaKey || !KEYS.includes(event.key)) return; event.preventDefault(); event.stopPropagation(); if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) setStored([]) },
              }
            : {})}>
            <rect className="hrn-switch__ring" x={14.5} y={64.5} width={16} height={8} rx={2} />
            <rect className="hrn-reset__box" x={15} y={65} width={15} height={7} rx={1.6} />
            <text className="hrn-ink" x={22.5} y={mid(68.5, TYPE.small)} fontSize={TYPE.small} textAnchor="middle">Reset</text>
          </g>
        </g>
      )}
    </svg>
  )
  return (
    <div className={reading ? 'hrn hrn--document' : 'hrn'} style={COLOURS} data-phase={phase} data-play={played ?? undefined}>
      {reading && <div className="hrn-tabs" role="group" aria-label="Steps of the figure" onKeyDown={(event) => { if (KEYS.includes(event.key)) event.stopPropagation() }}>{PHASES.map((p, i) => <button key={p} type="button" aria-pressed={p === phase} onClick={() => setTab(p)}>{`${i + 1}. ${TABS[p]}`}</button>)}</div>}
      <div className="hrn-scroll"><div className="hrn-stage">{svg}</div></div>
      <p className="hrn-sr" aria-live="polite">{breaking ? (runs ? 'The test runs.' : `The test cannot run: ${off.map(part => NAME[part]).join(', ')} off.`) : ''}</p>
    </div>
  )
}
