import './PairwisePicker.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react'
import { usePrefersReducedMotion, usePresentationMode, useSharedState } from '@lincyaw/host'
import { TYPE } from '../scenes/theme.ts'

type Phase = 'explode' | 'pairs' | 'try' | 'five' | 'grow'
const PHASES: Phase[] = ['explode', 'pairs', 'try', 'five', 'grow']

const PARAMS = ['A', 'B', 'C', 'D']
const VALUES = ['TT', 'TF', 'FT', 'FF']
/** The 16 tests in binary order, T first: TTTT, TTTF, ... FFFF. */
const ROWS = Array.from({ length: 16 }, (_, i) => [8, 4, 2, 1].map(bit => (i & bit ? 'F' : 'T')))
/** The six pairs of parameters, one board column each. */
const PAIRS: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]
/** The board cell (column * 4 + row) a test covers in each column. */
const CELLS = ROWS.map(row => PAIRS.map(([a, b], c) => c * 4 + VALUES.indexOf(row[a]! + row[b]!)))
const rowOf = (text: string) => ROWS.findIndex(row => row.join('') === text)
const EXAMPLE = rowOf('TFTF')
const FIVE = ['TTTT', 'TFFF', 'FTFF', 'FFTF', 'FFFT'].map(rowOf)
const GROWTH = [{ n: 4, all: 16, pairwise: 5 }, { n: 10, all: 1024, pairwise: 6 }, { n: 20, all: 1048576, pairwise: 8 }]

const GROWTH_LABEL = `Tests needed for n Boolean parameters. ${GROWTH.map(({ n, all, pairwise }) => `${n}: ${all.toLocaleString('en-US')} combinations, pairwise ${pairwise}`).join('. ')}.`

const coverage = (rows: number[]) => {
  const count = new Array<number>(24).fill(0)
  for (const row of rows) for (const cell of CELLS[row]!) count[cell]!++
  return count
}

// Layout, in units of the 160 x 76 layer.
const LIST = { x: [1, 31], y: 9.5, w: 28.5, h: 7.3, dy: 8.1, value: 8.5, dx: 5.4 }
const BOARD = { x: 66, y: 9.5, w: 14, h: 10.4, dx: 15.4, dy: 11.6, letter: 3.2 }
const rowAt = (i: number) => ({ x: LIST.x[i >> 3]!, y: LIST.y + (i % 8) * LIST.dy })
const valueX = (x: number, p: number) => x + LIST.value + p * LIST.dx
const cellAt = (c: number, v: number) => ({ x: BOARD.x + c * BOARD.dx, y: BOARD.y + v * BOARD.dy })
const letterX = (c: number, side: 0 | 1) => BOARD.x + c * BOARD.dx + BOARD.w / 2 + (side ? BOARD.letter : -BOARD.letter)
/** The text's baseline for a centre line, for this font. */
const mid = (y: number, size: number) => y + size * 0.36

const vars = (values: Record<string, string | number>) => values as CSSProperties
const valid = (rows: unknown): number[] => Array.isArray(rows) ? [...new Set(rows.filter(row => Number.isInteger(row) && row >= 0 && row < 16))] as number[] : []

const halt = (event: KeyboardEvent) => { event.preventDefault(); event.stopPropagation() }
// A click does not move the focus: Space and the arrows afterwards still belong to the slide.
const keepFocus = (event: MouseEvent) => event.preventDefault()

/** A part that leaves keeps what it showed until it is gone. */
function useHeld<T>(value: T, shown: boolean): T {
  const held = useRef(value)
  if (shown) held.current = value
  return held.current
}

interface ListProps { phase: Phase, chosen: Set<number>, entering: boolean, marking: boolean, interactive: boolean, onToggle(row: number): void, onHot(row: number | undefined): void }

function TestList({ phase, chosen, entering, marking, interactive, onToggle, onHot }: ListProps) {
  const [active, setActive] = useState(0)
  const rows = useRef<(SVGGElement | null)[]>([])
  const onKey = (event: KeyboardEvent, i: number) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === ' ' || event.key === 'Enter') {
      halt(event)
      if (!event.repeat) onToggle(i)
      return
    }
    const moves: Record<string, number> = { ArrowDown: i + 1, ArrowUp: i - 1, ArrowRight: i + 8, ArrowLeft: i - 8, Home: 0, End: 15 }
    const to = moves[event.key]
    if (to === undefined) return
    halt(event)
    rows.current[to]?.focus()
  }
  return (
    <g className="pwp-list" role={interactive ? 'group' : undefined} aria-label="The 16 tests">
      {LIST.x.map(x => PARAMS.map((name, p) => (
        <text key={`${x}${name}`} className="pwp-param" x={valueX(x, p)} y={6.6} fontSize={TYPE.body} textAnchor="middle">{name}</text>
      )))}
      {ROWS.map((row, i) => {
        const { x, y } = rowAt(i)
        const on = chosen.has(i)
        const state = ['pwp-row', on && 'is-on', entering && 'is-entering', phase === 'pairs' && i === EXAMPLE && 'is-example', marking && 'is-marking'].filter(Boolean).join(' ')
        const control = interactive
          ? {
              'role': 'button',
              'tabIndex': i === active ? 0 : -1,
              'aria-pressed': on,
              'aria-label': `Test ${i + 1}: ${row.map((value, p) => `${PARAMS[p]} ${value === 'T' ? 'true' : 'false'}`).join(', ')}`,
              'onMouseDown': keepFocus,
              'onClick': (event: MouseEvent) => { event.stopPropagation(); onToggle(i) },
              'onKeyDown': (event: KeyboardEvent) => onKey(event, i),
              'onFocus': () => { setActive(i); onHot(i) },
              'onBlur': () => onHot(undefined),
              'onPointerEnter': (event: { pointerType: string }) => { if (event.pointerType === 'mouse') onHot(i) },
              'onPointerLeave': () => onHot(undefined),
            }
          : {}
        return (
          <g key={i} ref={(element) => { rows.current[i] = element }} className={state} data-row={row.join('')} style={vars({ '--pwp-i': i })} {...control}>
            <rect className="pwp-row__box" x={x} y={y} width={LIST.w} height={LIST.h} rx={1.4} />
            <text className="pwp-row__number" x={x + 4.2} y={mid(y + LIST.h / 2, TYPE.small)} fontSize={TYPE.small} textAnchor="end">{i + 1}</text>
            {row.map((value, p) => (
              <text key={p} className={`pwp-value is-${value}`} x={valueX(x, p)} y={mid(y + LIST.h / 2, TYPE.lead)} fontSize={TYPE.lead} textAnchor="middle">{value}</text>
            ))}
            <rect className="pwp-row__ring" x={x - 0.5} y={y - 0.5} width={LIST.w + 1} height={LIST.h + 1} rx={1.9} />
          </g>
        )
      })}
    </g>
  )
}

interface BoardProps { covered: number[], hot: number | undefined, flying: boolean, aloft: boolean, pulse: { row: number, seq: number } | undefined }

function PairBoard({ covered, hot, flying, aloft, pulse }: BoardProps) {
  const hotCells = hot === undefined ? [] : CELLS[hot]!
  const pulsed = pulse ? CELLS[pulse.row]! : []
  const from = rowAt(EXAMPLE)
  return (
    <g className="pwp-board">
      {PAIRS.map(([a, b], c) => (
        <g key={c} className={flying ? 'is-header-in' : undefined} style={vars({ '--pwp-i': c })}>
          <text className="pwp-param" x={letterX(c, 0)} y={6.6} fontSize={TYPE.body} textAnchor="middle">{PARAMS[a]}</text>
          <text className="pwp-param" x={letterX(c, 1)} y={6.6} fontSize={TYPE.body} textAnchor="middle">{PARAMS[b]}</text>
        </g>
      ))}
      {PAIRS.map(([a, b], c) => VALUES.map((value, v) => {
        const id = c * 4 + v
        const { x, y } = cellAt(c, v)
        const lit = covered[id]! > 0
        const example = CELLS[EXAMPLE]!.includes(id)
        const state = ['pwp-cell', lit && 'is-lit', hotCells.includes(id) && 'is-hot', flying && (example ? 'is-flying' : 'is-late'), pulsed.includes(id) && `is-pulse-${pulse!.seq % 2}`].filter(Boolean).join(' ')
        return (
          <g key={id} className={state} data-cell={`${PARAMS[a]}${PARAMS[b]}=${value}`} data-covered={covered[id]} style={vars({ '--pwp-i': c })}>
            <rect className="pwp-cell__box" x={x} y={y} width={BOARD.w} height={BOARD.h} rx={1.6} />
            {[0, 1].map((side) => {
              const lx = letterX(c, side as 0 | 1)
              const ly = y + BOARD.h / 2
              const dx = valueX(from.x, side ? b : a) - lx
              const dy = from.y + LIST.h / 2 - ly
              return <text key={side} className={`pwp-cell__letter is-${value[side]}`} x={lx} y={mid(ly, TYPE.lead)} fontSize={TYPE.lead} textAnchor="middle" data-behind={(aloft && example) || undefined} style={vars({ '--pwp-dx': `${dx}px`, '--pwp-dy': `${dy}px` })}>{value[side]}</text>
            })}
          </g>
        )
      }))}
    </g>
  )
}

function Explode({ animate }: { animate: boolean }) {
  return (
    <g className={`pwp-explode${animate ? ' is-entering' : ''}`}>
      {PARAMS.map((name, i) => {
        const x = 69 + i * 23
        return (
          <g key={name} className="pwp-chip" style={vars({ '--pwp-i': i })}>
            <rect className="pwp-chip__box" x={x} y={12} width={16} height={14} rx={2} />
            <text className="pwp-strong" x={x + 8} y={mid(19, TYPE.big)} fontSize={TYPE.big} textAnchor="middle">{name}</text>
            <text className="pwp-muted" x={x + 8} y={32} fontSize={TYPE.body} textAnchor="middle">T or F</text>
            <text className="pwp-strong" x={x + 8} y={46} fontSize={TYPE.big} textAnchor="middle">2</text>
            {i > 0 && <text className="pwp-muted" x={x - 3.5} y={46} fontSize={TYPE.lead} textAnchor="middle">{'×'}</text>}
          </g>
        )
      })}
      <g className="pwp-total">
        <text className="pwp-strong" x={69} y={64} fontSize={TYPE.big}>
          <tspan className="pwp-accent">16</tspan> = 2<tspan dy={-3.2} fontSize={TYPE.lead}>4</tspan>
          <tspan dy={3.2} dx={1.5} fontSize={TYPE.lead} className="pwp-muted-text">combinations</tspan>
        </text>
        <text className="pwp-muted" x={69} y={73} fontSize={TYPE.body}>test: one row of values</text>
      </g>
    </g>
  )
}

interface GrowProps { animate: boolean }

function Growth({ animate }: GrowProps) {
  const x0 = 32
  const decade = 16.5
  const at = (value: number) => Math.log10(value) * decade
  const ticks = ['1', '10', '100', '1,000', '10,000', '100,000', '1M']
  return (
    <g className={`pwp-growth${animate ? ' is-entering' : ''}`}>
      <text className="pwp-strong" x={2} y={6.2} fontSize={TYPE.body}>n Boolean parameters</text>
      <rect x={60} y={3.2} width={3.6} height={3.6} rx={0.6} className="pwp-swatch-all" />
      <text className="pwp-ink" x={65.5} y={6.2} fontSize={TYPE.body}>all combinations, 2<tspan dy={-1.4} fontSize={TYPE.small}>n</tspan></text>
      <rect x={103} y={3.2} width={3.6} height={3.6} rx={0.6} className="pwp-swatch-pair" />
      <text className="pwp-ink" x={108.5} y={6.2} fontSize={TYPE.body}>pairwise minimum</text>
      {ticks.map((label, k) => (
        <g key={label}>
          <line className="pwp-tick" x1={x0 + k * decade} x2={x0 + k * decade} y1={10} y2={68.5} />
          <text className="pwp-muted" x={x0 + k * decade} y={73} fontSize={TYPE.small} textAnchor="middle">{label}</text>
        </g>
      ))}
      <text className="pwp-muted" x={158} y={73} fontSize={TYPE.small} textAnchor="end">log scale</text>
      {GROWTH.map(({ n, all, pairwise }, k) => {
        const top = 12 + k * 19.5
        return (
          <g key={n}>
            <text className="pwp-strong" x={2} y={mid(top + 6.5, TYPE.lead)} fontSize={TYPE.lead}>n = {n}</text>
            <g style={vars({ '--pwp-i': k * 2 })}>
              <rect className="pwp-bar pwp-bar--all" x={x0} y={top} width={at(all)} height={6} rx={0.8} />
              <text className="pwp-bar-label pwp-ink" x={x0 + at(all) + 1.8} y={mid(top + 3, TYPE.lead)} fontSize={TYPE.lead}>{all.toLocaleString('en-US')}</text>
            </g>
            <g style={vars({ '--pwp-i': k * 2 + 1 })}>
              <rect className="pwp-bar pwp-bar--pair" x={x0} y={top + 7.5} width={at(pairwise)} height={6} rx={0.8} />
              <text className="pwp-bar-label pwp-accent" x={x0 + at(pairwise) + 1.8} y={mid(top + 10.5, TYPE.lead)} fontSize={TYPE.lead}>{pairwise} tests</text>
            </g>
          </g>
        )
      })}
    </g>
  )
}

/** The growth chart for a narrow web page: the same data in 64 units, so that its labels stay at 12 px or more. */
function NarrowGrowth() {
  const x0 = 2
  const decade = 7
  const at = (value: number) => Math.log10(value) * decade
  return (
    <g>
      <text className="pwp-strong" x={2} y={4} fontSize={TYPE.body}>n Boolean parameters</text>
      <rect x={2} y={7} width={3} height={3} rx={0.6} className="pwp-swatch-all" />
      <text className="pwp-ink" x={6.5} y={9.8} fontSize={TYPE.body}>all combinations, 2<tspan dy={-1.4} fontSize={TYPE.small}>n</tspan></text>
      <rect x={2} y={12} width={3} height={3} rx={0.6} className="pwp-swatch-pair" />
      <text className="pwp-ink" x={6.5} y={14.8} fontSize={TYPE.body}>pairwise minimum</text>
      {[['1', 0], ['1,000', 3], ['1M', 6]].map(([label, k]) => (
        <g key={label}>
          <line className="pwp-tick" x1={x0 + Number(k) * decade} x2={x0 + Number(k) * decade} y1={18} y2={77} />
          <text className="pwp-muted" x={x0 + Number(k) * decade} y={81} fontSize={TYPE.small} textAnchor="middle">{label}</text>
        </g>
      ))}
      <text className="pwp-muted" x={63} y={81} fontSize={TYPE.small} textAnchor="end">log scale</text>
      {GROWTH.map(({ n, all, pairwise }, k) => {
        const top = 18 + k * 20
        return (
          <g key={n}>
            <text className="pwp-strong" x={x0 + 0.8} y={top + 4} fontSize={TYPE.body}>n = {n}</text>
            <rect className="pwp-bar pwp-bar--all" x={x0} y={top + 5.5} width={at(all)} height={5} rx={0.6} />
            <text className="pwp-ink" x={x0 + at(all) + 1.2} y={mid(top + 8, TYPE.body)} fontSize={TYPE.body}>{all.toLocaleString('en-US')}</text>
            <rect className="pwp-bar pwp-bar--pair" x={x0} y={top + 11.5} width={at(pairwise)} height={5} rx={0.6} />
            <text className="pwp-accent" x={x0 + at(pairwise) + 1.2} y={mid(top + 14, TYPE.body)} fontSize={TYPE.body}>{pairwise} tests</text>
          </g>
        )
      })}
    </g>
  )
}

export default function PairwisePicker({ phase }: { phase?: string }) {
  const inDocument = usePresentationMode() === 'document'
  const reduced = usePrefersReducedMotion()
  const current: Phase = inDocument ? 'try' : PHASES.includes(phase as Phase) ? phase as Phase : 'explode'
  const [stored, setStored] = useSharedState<number[]>('pairwise:rows', [], { scope: 'local' })
  const rows = useMemo(() => valid(stored), [stored])

  // What the step before was: only an arrival from the step before (or the page's first step) plays the step's
  // animation. Going back or jumping shows the rest frame.
  const [trail, setTrail] = useState({ phase: current, played: current === 'explode' ? 'explode' as Phase | undefined : undefined, count: 0 })
  const [fiveShown, setFiveShown] = useState(0)
  const [pulse, setPulse] = useState<{ row: number, seq: number }>()
  if (trail.phase !== current) {
    const next = PHASES.indexOf(current) - PHASES.indexOf(trail.phase)
    setTrail({ phase: current, played: next === 1 ? current : undefined, count: trail.count + 1 })
    setFiveShown(0)
    setPulse(undefined) // coming back to `try` must not replay the last click
  }
  const animate = reduced || inDocument ? undefined : trail.played
  const playsFive = animate === 'five'
  useEffect(() => {
    if (!playsFive) return
    const timers = FIVE.map((_, k) => setTimeout(() => setFiveShown(k + 1), 500 + k * 550))
    return () => timers.forEach(clearTimeout)
  }, [playsFive, trail.count])
  const five = playsFive ? fiveShown : FIVE.length

  const chosen = current === 'pairs' ? [EXAMPLE] : current === 'five' ? FIVE.slice(0, five) : current === 'try' ? rows : []
  const covered = coverage(chosen)
  const pairs = covered.filter(count => count > 0).length
  // What leaves keeps its last values: the rows and the board in `grow`, the counters wherever they are not shown.
  // In `grow` the parts stay as they were and only the layer around them fades: fades inside fades would multiply.
  const shownRows = useHeld(chosen, current !== 'grow')
  const shownCells = useHeld(covered, current !== 'grow' && current !== 'explode')
  const counters = useHeld({ tests: chosen.length, pairs }, current === 'try' || current === 'five')
  // The letters that fly from the row to the board cross other text on purpose, until they have landed.
  const [landed, setLanded] = useState(0)
  const aloft = animate === 'pairs' && landed !== trail.count + 1
  useEffect(() => {
    if (animate !== 'pairs') return
    const timer = setTimeout(() => setLanded(trail.count + 1), 3400)
    return () => clearTimeout(timer)
  }, [animate, trail.count])

  // The test just chosen, in this window or another: its cells pulse. Several at once (a window that joins) do not.
  const before = useRef(rows)
  useEffect(() => {
    const added = rows.filter(row => !before.current.includes(row))
    before.current = rows
    if (added.length === 1) setPulse(last => ({ row: added[0]!, seq: (last?.seq ?? 0) + 1 }))
    else if (rows.length === 0) setPulse(undefined)
  }, [rows])
  const livePulse = reduced ? undefined
    : current === 'try' ? pulse
      : playsFive && fiveShown > 0 ? { row: FIVE[fiveShown - 1]!, seq: fiveShown } : undefined

  const [hot, setHot] = useState<number>()
  const interactive = current === 'try'
  const toggle = (row: number) => setStored(list => { const now = valid(list); return now.includes(row) ? now.filter(one => one !== row) : [...now, row] })
  const reset = () => { setStored([]); setPulse(undefined) }
  const onResetKey = (event: KeyboardEvent) => {
    if (event.key === ' ' || event.key === 'Enter') { halt(event); if (!event.repeat) reset() }
    else if (event.key.startsWith('Arrow') || event.key === 'Home' || event.key === 'End') halt(event)
  }

  const list = <TestList phase={current} chosen={new Set(shownRows)} entering={animate === 'explode'} marking={current === 'pairs' && animate === 'pairs'} interactive={interactive} onToggle={toggle} onHot={setHot} />
  const board = (
    <g className="pwp-side" data-on={current !== 'explode' || undefined}>
      <PairBoard covered={shownCells} hot={interactive ? hot : undefined} flying={animate === 'pairs'} aloft={aloft} pulse={livePulse} />
      <g className="pwp-strip pwp-strip--pairs" data-on={current === 'pairs' || undefined}>
        <text className={animate === 'pairs' ? 'pwp-strong is-total-in' : 'pwp-strong'} x={66} y={70.5} fontSize={TYPE.big}>24<tspan dx={1.6} fontSize={TYPE.lead} className="pwp-ink">pairs in total</tspan></text>
        <text className={animate === 'pairs' ? 'pwp-muted is-total-in' : 'pwp-muted'} x={157} y={64.6} fontSize={TYPE.body} textAnchor="end">pair: one combination of</text>
        <text className={animate === 'pairs' ? 'pwp-muted is-total-in' : 'pwp-muted'} x={157} y={69.4} fontSize={TYPE.body} textAnchor="end">values of two parameters</text>
      </g>
      <g className="pwp-strip" data-on={current === 'try' || current === 'five' || current === 'grow' || undefined} aria-hidden="true">
        <text className="pwp-muted pwp-caption" x={66} y={61} fontSize={TYPE.small}>tests</text>
        <text className="pwp-strong" x={66} y={71.5} fontSize={TYPE.big}>{counters.tests}</text>
        <text className="pwp-muted pwp-caption" x={90} y={61} fontSize={TYPE.small}>pairs</text>
        <text className={counters.pairs === 24 ? 'pwp-accent' : 'pwp-strong'} x={90} y={71.5} fontSize={TYPE.big}>{counters.pairs}<tspan className="pwp-muted-text" dx={1.4} fontSize={TYPE.lead}>/ 24</tspan></text>
      </g>
      <g className="pwp-strip" data-on={current === 'five' || current === 'grow' || undefined}>
        <text className={playsFive ? 'pwp-strong is-total-in' : 'pwp-strong'} textAnchor="end" x={157} y={64.5} fontSize={TYPE.lead}>4 tests: not possible</text>
        <text className={playsFive ? 'pwp-muted is-total-in' : 'pwp-muted'} textAnchor="end" x={157} y={70.5} fontSize={TYPE.body}>all 1,820 choices checked</text>
      </g>
      <g className="pwp-strip pwp-reset" data-on={interactive || undefined} data-idle={rows.length === 0 || undefined} {...(interactive
        ? { 'role': 'button', 'tabIndex': 0, 'aria-label': 'Reset the chosen tests', 'aria-disabled': rows.length === 0 || undefined, 'onMouseDown': keepFocus, 'onClick': (event: MouseEvent) => { event.stopPropagation(); reset() }, 'onKeyDown': onResetKey }
        : {})}>
          <rect className="pwp-reset__box" x={130.5} y={59.5} width={26.5} height={12} rx={2} />
          <text className="pwp-strong" x={143.75} y={mid(65.5, TYPE.body)} fontSize={TYPE.body} textAnchor="middle">Reset</text>
          <rect className="pwp-reset__ring" x={129.7} y={58.7} width={28.1} height={13.6} rx={2.6} />
      </g>
    </g>
  )
  const status = `${chosen.length} tests, ${pairs} of 24 pairs covered`
  if (inDocument) {
    return (
      <div className="pwp pwp--document">
        <div className="pwp-cols">
          <svg className="pwp-svg pwp-svg--list" viewBox="0 0 62 76">{list}</svg>
          <svg className="pwp-svg pwp-svg--board" viewBox="64 0 96 76">{board}</svg>
        </div>
        <p className="pwp-sr" aria-live="polite">{status}</p>
        <svg className="pwp-svg pwp-svg--growth" viewBox="0 0 160 76" role="img" aria-label={GROWTH_LABEL}><Growth animate={false} /></svg>
        <svg className="pwp-svg pwp-svg--growth-narrow" viewBox="0 0 64 83" role="img" aria-label={GROWTH_LABEL}><NarrowGrowth /></svg>
      </div>
    )
  }
  return (
    <div className="pwp" data-phase={current}>
      <svg className="pwp-svg" viewBox="0 0 160 76">
        <g className="pwp-layer" data-on={current !== 'grow' || undefined} aria-hidden={current === 'grow' || undefined}>
          {list}
          {board}
          <g className="pwp-explodeLayer" data-on={current === 'explode' || undefined}><Explode animate={animate === 'explode'} /></g>
        </g>
        <g className="pwp-layer pwp-layer--growth" data-on={current === 'grow' || undefined} aria-hidden={current !== 'grow' || undefined}><Growth animate={animate === 'grow'} /></g>
      </svg>
      {interactive && <p className="pwp-sr" aria-live="polite">{status}</p>}
    </div>
  )
}
