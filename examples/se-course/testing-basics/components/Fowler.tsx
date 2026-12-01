import './Fowler.css'
import { useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react'
import { usePrefersReducedMotion, usePresentationMode, useSharedState } from '@lincyaw/host'

const PHASES = ['first', 'all'] as const
type Phase = typeof PHASES[number]

/** The eight rules of M. Fowler; the rule texts are the slide's own. */
const RULES: [keyword: string, rule: string][] = [
  ['Fully automatic', 'make all tests fully automatic and check their own results'],
  ['Bug detector', 'a test suite is a powerful bug detector that reduces the time to find bugs'],
  ['Run frequently', 'run tests frequently, every test at least once a day'],
  ['Bug report? Unit\u00a0test', 'when you get a bug report, start by writing a unit test to expose the bug'],
  ['Incomplete tests', 'better to write and run incomplete tests than not run complete tests'],
  ['Boundary conditions', 'concentrate your tests on boundary conditions'],
  ['Raised exceptions', "don't forget to test raised exceptions when things are expected to go wrong"],
  ['Most bugs, not\u00a0all', "do not let the fear that testing can't catch all bugs stop you from writing tests that will catch most bugs"],
]
const FIRST = 4
const COLUMNS = 4
const CARD = { w: 38, dx: 40.4, h: 32.6, dy: 35 }

const vars = (values: Record<string, string | number>) => values as CSSProperties
const u = (n: number) => `calc(${n} * var(--fwl-u))`
/** Where card i lies on the slide. */
const slot = (i: number): CSSProperties => ({ left: u(0.4 + (i % COLUMNS) * CARD.dx), top: u(Math.floor(i / COLUMNS) * CARD.dy), width: u(CARD.w), height: u(CARD.h) })
/** A click does not move the focus: Space and the arrows afterwards still belong to the slide. */
const keepFocus = (event: MouseEvent) => event.preventDefault()
const clean = (value: unknown): number[] => Array.isArray(value) ? [...new Set(value.filter((i): i is number => Number.isInteger(i) && i >= 0 && i < RULES.length))] : []
const ownKeys = (event: KeyboardEvent) => { if ([' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) event.stopPropagation() }

export default function Fowler({ phase: given }: { phase?: string }) {
  const phase: Phase = PHASES.find(p => p === given) ?? 'first'
  const reading = usePresentationMode() === 'document'
  const reduced = usePrefersReducedMotion()
  const [raw, setRaw] = useSharedState<number[]>('fowler:open', [], { scope: 'local' })
  const open = clean(raw)
  // The cards 5 to 8 come in only when the step before was `first`; a step back or a jump shows the rest frame.
  const [trail, setTrail] = useState({ phase, plays: phase === 'first' })
  if (trail.phase !== phase) setTrail({ phase, plays: PHASES.indexOf(phase) - PHASES.indexOf(trail.phase) === 1 })
  const shown = reading ? RULES.length : phase === 'all' ? RULES.length : FIRST
  const buttons = useRef<(HTMLButtonElement | null)[]>([])
  const toggle = (i: number) => setRaw(list => { const now = clean(list); return now.includes(i) ? now.filter(one => one !== i) : [...now, i] })
  const closeAll = () => { if (open.length) setRaw([]) }

  const onKey = (event: KeyboardEvent, i: number) => {
    ownKeys(event)
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const to: Record<string, number> = { ArrowLeft: i - 1, ArrowRight: i + 1, ArrowUp: i - COLUMNS, ArrowDown: i + COLUMNS, Home: 0, End: shown - 1 }
    const next = to[event.key]
    if (next === undefined) return
    event.preventDefault()
    if (next >= 0 && next < shown) buttons.current[next]?.focus()
  }

  return (
    <div className={`fwl${reading ? ' fwl--document' : ''}`} data-phase={phase} data-entering={(trail.plays && !reduced && !reading) || undefined}>
      <div className="fwl-stage">
        <div className="fwl-board">
          {/* The slots of the cards that are still to come: they stay under the cards. */}
          {reading ? null : RULES.slice(FIRST).map(([keyword], k) => <div key={keyword} className="fwl-card fwl-ghost" style={slot(k + FIRST)} aria-hidden="true"><span className="fwl-num">{k + FIRST + 1}</span></div>)}
          {RULES.map(([keyword, rule], i) => {
            if (i >= shown) return null
            const isOpen = open.includes(i)
            const isNew = i >= (phase === 'all' ? FIRST : 0)
            return (
              <button
                key={keyword} ref={(element) => { buttons.current[i] = element }} type="button" className={`fwl-card${isOpen ? ' is-open' : ''}${isNew ? ' is-new' : ''}`}
                style={{ ...(reading ? {} : slot(i)), ...vars({ '--fwl-d': i % COLUMNS }) }} aria-expanded={isOpen}
                onMouseDown={keepFocus} onClick={(event) => { event.stopPropagation(); toggle(i) }} onKeyDown={event => onKey(event, i)}
              >
                <span className="fwl-num">{i + 1}</span>
                <span className="fwl-key">{keyword}</span>
                <span className="fwl-sign" aria-hidden="true" />
                <span className="fwl-rule" aria-hidden={!isOpen || undefined}><span>{rule}</span></span>
              </button>
            )
          })}
        </div>
        <div className="fwl-bar">
          <span className="fwl-credit">M. Fowler</span>
          <button type="button" className="fwl-close" aria-disabled={open.length === 0 || undefined} onMouseDown={keepFocus} onClick={(event) => { event.stopPropagation(); closeAll() }} onKeyDown={ownKeys}>Close all</button>
        </div>
      </div>
    </div>
  )
}
