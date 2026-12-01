import './Patriot.css'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent, PointerEvent, ReactNode, RefObject } from 'react'
import { usePrefersReducedMotion, usePresentationMode, useSharedState } from '@lincyaw/host'
import { TYPE } from '../scenes/theme.ts'
import photo from '../images/patriot.jpg'

type Phase = 'story' | 'register' | 'drift' | 'miss'
const PHASES: Phase[] = ['story', 'register', 'drift', 'miss']
const TABS: Record<Phase, string> = { story: 'Story', register: 'Register', drift: 'Drift', miss: 'Miss' }

// The slide's numbers. 0.1 stored in 24 bits is 838860 / 2^23; what is cut off each tick is 0.8 / 2^23 s.
const STORED = '0.00011001100110011001100'
const DIGITS = STORED.replace('.', '')
const PER_TICK = 0.8 / 2 ** 23
const TICKS_PER_HOUR = 36_000
const SPEED = 1_700 // m/s
const MAX_HOURS = 100
const DEFAULT_HOURS = 100
const errorOf = (hours: number) => hours * TICKS_PER_HOUR * PER_TICK
const metresOf = (hours: number) => errorOf(hours) * SPEED
/** Seconds with `n` significant digits and no exponent. */
const seconds = (value: number, n: number) => value === 0 ? '0' : Number(value.toPrecision(n)).toFixed(Math.max(0, n - 1 - Math.floor(Math.log10(Number(value.toPrecision(n))))))
const metres = (value: number) => value === 0 ? '0' : value < 10 ? value.toFixed(1) : String(Math.round(value))
const cleanHours = (value: unknown) => typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(MAX_HOURS, Math.round(value))) : DEFAULT_HOURS

// Layout, in units of the 160 x 76 layer.
const REG = { x: 4, y: 30, w: 5, h: 8, stream: 16 }
const regX = (k: number) => REG.x + REG.w * (k + 0.5)
/** Digit k of 1/10 in binary, k = 0 before the point: 0, 0, then 0011 without end. */
const streamDigit = (k: number) => k < 2 ? '0' : '0011'[(k - 2) % 4]!
const STREAM_LENGTH = 30
/** The digits cut off, where they land. */
const DROPPED = Array.from({ length: STREAM_LENGTH - DIGITS.length }, (_, i) => ({ digit: streamDigit(DIGITS.length + i), x: 129 + i * 4.6, y: 58 + (i % 2) * 2.2, turn: (i % 3 - 1) * 12 }))

const TRACK = { x0: 14, x1: 104, y: 64 }
const hourX = (hours: number) => TRACK.x0 + hours / MAX_HOURS * (TRACK.x1 - TRACK.x0)
const CHART = { top: 8, bottom: 56, max: 0.4 }
const errorY = (error: number) => CHART.bottom - error / CHART.max * (CHART.bottom - CHART.top)

// The schematic. One unit of length along the flight path is 6.5 m, chosen so that 100 hours (584 m) fits; it does not move.
const METRES_PER_UNIT = 6.5
const ACTUAL = { x: 16, y: 34 }
const U = { x: 0.975, y: -0.222 } // unit vector along the flight path, towards where the Scud came from
const N = { x: 0.222, y: 0.975 }
const BATTERY = { x: 58, y: 56 }
const along = (d: number) => ({ x: ACTUAL.x + U.x * d, y: ACTUAL.y + U.y * d })
const FAR = along(96)
const NEAR = along(-3)
const PANEL_X = 113

const vars = (values: Record<string, string | number>) => values as CSSProperties
/** The text's baseline for a centre line, for this font. */
const mid = (y: number, size: number) => y + size * 0.36
const halt = (event: KeyboardEvent) => { event.preventDefault(); event.stopPropagation() }
// A click does not move the focus: Space and the arrows afterwards still belong to the slide.
const keepFocus = (event: MouseEvent) => event.preventDefault()

function Battery() {
  const { x, y } = BATTERY
  return (
    <g aria-hidden="true">
      <line className="ptr-ground" x1={2} x2={106} y1={y} y2={y} />
      <path className="ptr-battery" d={`M${x - 6} ${y} V${y - 3} H${x + 6} V${y} Z`} />
      <path className="ptr-battery" d={`M${x - 3.4} ${y - 3} L${x + 0.6} ${y - 9.4} L${x + 3.4} ${y - 7.6} L${x} ${y - 3} Z`} />
    </g>
  )
}

/** The Scud: a needle that points along its flight, to the left and down. */
function Scud({ x, y }: { x: number, y: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${Math.atan2(-U.y, -U.x) * 180 / Math.PI})`}>
      <path className="ptr-scud" d="M5.2 0 C4 0.9 2.8 1.05 1.6 1.05 H-2.6 L-4.4 2.5 H-5.2 V-2.5 H-4.4 L-2.6 -1.05 H1.6 C2.8 -1.05 4 -0.9 5.2 0 Z" />
    </g>
  )
}

/** The deck's photo, whole: 632 x 732 px. */
const PHOTO = { x: 2, y: 0, h: 70.4, w: 70.4 * 632 / 732 }
/** The schematic beside the photo: the one of `miss`, at 0.8. Its labels keep their size. */
const MINI = { x: 70.4, y: 23.6, k: 0.8 }
const mini = (point: { x: number, y: number }) => ({ x: MINI.x + MINI.k * point.x, y: MINI.y + MINI.k * point.y })

function Story({ animate }: { animate: boolean }) {
  const wedge = 35 * Math.PI / 180
  const R = 50
  const left = { x: BATTERY.x - R * Math.sin(wedge), y: BATTERY.y - R * Math.cos(wedge) }
  const right = { x: BATTERY.x + R * Math.sin(wedge), y: left.y }
  const shrink = `translate(${MINI.x} ${MINI.y}) scale(${MINI.k})`
  const rest = mini(along(-4))
  const start = mini(along(86)) // its label stays inside the layer
  const radar = mini({ x: BATTERY.x, y: 14 })
  const ground = mini(BATTERY)
  return (
    <g className={animate ? 'ptr-story is-entering' : 'ptr-story'}>
      <text className="ptr-muted" x={PHOTO.x} y={PHOTO.y + PHOTO.h + 4} fontSize={TYPE.small} aria-hidden="true">Patriot missile launch</text>
      <text className="ptr-strong" x={72} y={5.4} fontSize={5.4}>25 February 1991</text>
      <g transform={shrink}>
        <path className="ptr-sector" d={`M${BATTERY.x} ${BATTERY.y - 3} L${left.x} ${left.y} A${R} ${R} 0 0 1 ${right.x} ${right.y} Z`} />
        <line className="ptr-path" x1={FAR.x} y1={FAR.y} x2={NEAR.x} y2={NEAR.y} />
        <Battery />
      </g>
      <text className="ptr-muted" x={radar.x} y={radar.y} fontSize={TYPE.body} textAnchor="middle">radar sector</text>
      <text className="ptr-ink" x={ground.x} y={ground.y + 4.6} fontSize={TYPE.body} textAnchor="middle">Patriot battery</text>
      <g className="ptr-scud-move" style={vars({ '--dx': `${start.x - rest.x}px`, '--dy': `${start.y - rest.y}px` })}>
        <g transform={`translate(${rest.x} ${rest.y}) scale(${MINI.k})`}><Scud x={0} y={0} /></g>
        <text className="ptr-ink" x={rest.x} y={rest.y - 4} fontSize={TYPE.body} textAnchor="middle">Scud missile</text>
      </g>
      <text className="ptr-danger ptr-ignored" x={rest.x} y={rest.y + 6.4} fontSize={TYPE.body} textAnchor="middle">ignored</text>
      <g className="ptr-toll">
        <text className="ptr-strong" x={71.4} y={17.6} fontSize={11}>28</text>
        <text className="ptr-ink" x={86.4} y={17.4} fontSize={TYPE.body}>soldiers died</text>
        <text className="ptr-strong" x={115.4} y={17.6} fontSize={11}>98</text>
        <text className="ptr-ink" x={130.4} y={17.4} fontSize={TYPE.body}>injured</text>
      </g>
    </g>
  )
}

function Register({ animate }: { animate: boolean }) {
  return (
    <g className={animate ? 'ptr-register is-entering' : 'ptr-register'}>
      <text className="ptr-strong" x={REG.x} y={7} fontSize={TYPE.lead}>1/10 in binary</text>
      <text className="ptr-muted" x={regX(STREAM_LENGTH - 1) + 2.5} y={7} fontSize={TYPE.body} textAnchor="end">0011 repeats</text>
      <g className="ptr-stream">
        {Array.from({ length: STREAM_LENGTH }, (_, k) => <text key={k} className="ptr-muted" x={regX(k)} y={REG.stream} fontSize={TYPE.lead} textAnchor="middle">{streamDigit(k)}</text>)}
        <text className="ptr-muted" x={regX(STREAM_LENGTH) - 0.5} y={REG.stream} fontSize={TYPE.lead} textAnchor="middle">…</text>
        <text className="ptr-muted" x={REG.x + REG.w} y={REG.stream} fontSize={TYPE.lead} textAnchor="middle">.</text>
        <path className="ptr-bracket" d={`M${regX(2) - 1.8} ${REG.stream + 2.2} v1.4 H${regX(5) + 1.8} v-1.4`} />
      </g>
      <rect className="ptr-register-box" x={REG.x} y={REG.y} width={REG.w * DIGITS.length} height={REG.h} rx={0.8} />
      {Array.from({ length: DIGITS.length - 1 }, (_, k) => <line key={k} className="ptr-cell-line" x1={REG.x + REG.w * (k + 1)} x2={REG.x + REG.w * (k + 1)} y1={REG.y} y2={REG.y + REG.h} />)}
      {DIGITS.split('').map((digit, k) => (
        <g key={k} transform={`translate(${regX(k)} ${mid(REG.y + REG.h / 2, TYPE.lead)})`}>
          <text className="ptr-fall" data-behind={animate || undefined} style={vars({ '--i': k, '--dy': `${REG.stream - mid(REG.y + REG.h / 2, TYPE.lead)}px` })} fontSize={TYPE.lead} textAnchor="middle">{digit}</text>
        </g>
      ))}
      <text className="ptr-strong" x={REG.x + REG.w} y={mid(REG.y + REG.h / 2, TYPE.lead)} fontSize={TYPE.lead} textAnchor="middle">.</text>
      <line className="ptr-edge" x1={REG.x + REG.w * DIGITS.length} x2={REG.x + REG.w * DIGITS.length} y1={11} y2={64} />
      <text className="ptr-muted" x={REG.x} y={43.4} fontSize={TYPE.body}>24-bit register</text>
      {DROPPED.map((one, i) => (
        <g key={i} transform={`translate(${one.x} ${one.y})`}>
          <g className="ptr-drop" data-behind={animate || undefined} style={vars({ '--i': i, '--dx': `${regX(DIGITS.length + i) - one.x}px`, '--dy': `${REG.stream - one.y}px`, '--turn': `${one.turn}deg`, 'transform': `rotate(${one.turn}deg)` })}>
            <text className="ptr-danger" fontSize={TYPE.lead} textAnchor="middle">{one.digit}</text>
          </g>
        </g>
      ))}
      <text className="ptr-danger ptr-in" style={vars({ '--i': 31 })} x={126} y={70} fontSize={TYPE.body}>does not fit</text>
      <g className="ptr-in" style={vars({ '--i': 34 })}>
        <text className="ptr-muted" x={REG.x} y={56} fontSize={TYPE.body}>error per tick</text>
        <text className="ptr-danger" x={REG.x - 0.4} y={66} fontSize={TYPE.big}>0.000000095 s</text>
        <text className="ptr-muted" x={REG.x} y={72.4} fontSize={TYPE.small}>1 tick = 1/10 s</text>
      </g>
    </g>
  )
}

function Drift({ hours, animate }: { hours: number, animate: boolean }) {
  const error = errorOf(hours)
  const x = hourX(hours)
  const y = errorY(error)
  return (
    <g className={animate ? 'ptr-drift is-entering' : 'ptr-drift'}>
      <text className="ptr-ink" x={TRACK.x0} y={4.6} fontSize={TYPE.body}>clock error (s)</text>
      {[0.1, 0.2, 0.3, 0.4].map(value => (
        <g key={value}>
          <line className="ptr-grid" x1={TRACK.x0} x2={TRACK.x1} y1={errorY(value)} y2={errorY(value)} />
          <text className="ptr-muted" x={TRACK.x0 - 2} y={mid(errorY(value), TYPE.small)} fontSize={TYPE.small} textAnchor="end">{value.toFixed(1)}</text>
        </g>
      ))}
      <line className="ptr-axis" x1={TRACK.x0} x2={TRACK.x1} y1={CHART.bottom} y2={CHART.bottom} />
      <text className="ptr-muted" x={TRACK.x0 - 2} y={mid(CHART.bottom, TYPE.small)} fontSize={TYPE.small} textAnchor="end">0</text>
      <line className="ptr-all" x1={hourX(0)} y1={errorY(0)} x2={hourX(MAX_HOURS)} y2={errorY(errorOf(MAX_HOURS))} />
      <line className="ptr-drop-line" x1={x} x2={x} y1={y} y2={CHART.bottom} />
      <line className="ptr-done" x1={hourX(0)} y1={errorY(0)} x2={x} y2={y} pathLength={1} />
      <g className="ptr-marker">
        <circle className="ptr-point" cx={x} cy={y} r={1.7} />
        <text className="ptr-danger" x={hours > 18 ? x - 3 : x + 3} y={y - 3.2} fontSize={TYPE.body} textAnchor={hours > 18 ? 'end' : 'start'}>{`${seconds(error, 2)} s`}</text>
      </g>
    </g>
  )
}

function Miss({ hours, animate }: { hours: number, animate: boolean }) {
  const distance = metresOf(hours)
  const gap = distance / METRES_PER_UNIT
  const E = along(gap)
  const off = (point: { x: number, y: number }, d: number) => ({ x: point.x + N.x * d, y: point.y + N.y * d })
  const d1 = off(ACTUAL, 5)
  const d2 = off(E, 5)
  const label = off(along(gap / 2), 10.6)
  return (
    <g className={animate ? 'ptr-miss is-entering' : 'ptr-miss'}>
      <line className="ptr-path" x1={FAR.x} y1={FAR.y} x2={NEAR.x} y2={NEAR.y} />
      <Battery />
      <text className="ptr-muted" x={BATTERY.x + 10} y={53} fontSize={TYPE.small}>Patriot battery</text>
      <line className="ptr-beam ptr-late" style={vars({ '--i': 2 })} x1={BATTERY.x + 1} y1={BATTERY.y - 9} x2={E.x} y2={E.y} />
      <g className="ptr-in" style={vars({ '--i': 0 })}>
        <Scud x={ACTUAL.x} y={ACTUAL.y} />
        <text className="ptr-ink" x={ACTUAL.x - 6.4} y={ACTUAL.y - 1.6} fontSize={TYPE.body} textAnchor="end">Scud</text>
        <text className="ptr-ink" x={ACTUAL.x - 6.4} y={ACTUAL.y + 3.4} fontSize={TYPE.body} textAnchor="end">actual</text>
      </g>
      <g className="ptr-slide" style={vars({ '--dx': `${ACTUAL.x - E.x}px`, '--dy': `${ACTUAL.y - E.y}px` })}>
        <circle className="ptr-cross" cx={E.x} cy={E.y} r={2.6} />
        <path className="ptr-cross" d={`M${E.x - 4} ${E.y} H${E.x + 4} M${E.x} ${E.y - 4} V${E.y + 4}`} />
        <text className="ptr-accent" x={Math.max(16, Math.min(96, E.x))} y={E.y - 5} fontSize={TYPE.body} textAnchor="middle">expected</text>
      </g>
      <g className="ptr-late" style={vars({ '--i': 1 })}>
        {gap > 0
          ? (
              <>
                <line className="ptr-gap" x1={d1.x} y1={d1.y} x2={d2.x} y2={d2.y} />
                <path className="ptr-gap" d={`M${ACTUAL.x + N.x * 3.6} ${ACTUAL.y + N.y * 3.6} L${ACTUAL.x + N.x * 6.4} ${ACTUAL.y + N.y * 6.4} M${E.x + N.x * 3.6} ${E.y + N.y * 3.6} L${E.x + N.x * 6.4} ${E.y + N.y * 6.4}`} />
              </>
            )
          : null}
        <text className="ptr-danger ptr-halo" x={label.x} y={label.y + 1.5} fontSize={TYPE.lead} textAnchor="middle">{`${metres(distance)} m`}</text>
      </g>
      <g className="ptr-late" style={vars({ '--i': 3 })}>
        <text className="ptr-muted" x={2} y={4.4} fontSize={TYPE.small}>gap drawn to scale; symbols are not</text>
        <text className="ptr-muted" x={2} y={8.2} fontSize={TYPE.small}>scale fixed so that 100 h (584 m) fits</text>
        <path className="ptr-bar" d={`M2 ${BATTERY.y - 8.4} V${BATTERY.y - 6.8} M2 ${BATTERY.y - 7.6} H${2 + 100 / METRES_PER_UNIT} M${2 + 100 / METRES_PER_UNIT} ${BATTERY.y - 8.4} V${BATTERY.y - 6.8}`} />
        <text className="ptr-ink" x={2 + 50 / METRES_PER_UNIT} y={BATTERY.y - 2.6} fontSize={TYPE.small} textAnchor="middle">100 m</text>
      </g>
    </g>
  )
}

/** What the slider gives: the numbers of the moment. */
function Panel({ hours, miss, arriving }: { hours: number, miss: boolean, arriving: Phase | undefined }) {
  const error = errorOf(hours)
  const rows: [string, ReactNode, string, boolean][] = [
    ['ticks', (hours * TICKS_PER_HOUR).toLocaleString('en-US'), 'hours × 36,000', true],
    ['clock error', <><tspan key="n">{seconds(error, 2)}</tspan><tspan fontSize={TYPE.lead}> s</tspan></>, 'ticks × 0.00000009537 s', true],
    ['Scud moves', <><tspan key="n">{metres(metresOf(hours))}</tspan><tspan fontSize={TYPE.lead}> m</tspan></>, `${seconds(error, 4)} s × 1.7 km/s`, miss],
  ]
  return (
    <g className={`ptr-panel${arriving === 'drift' ? ' is-drift' : arriving === 'miss' ? ' is-miss' : ''}`}>
      {rows.map(([label, value, caption, on], i) => (
        <g key={label} className={i === 2 ? 'ptr-row3' : 'ptr-row'} data-on={on || undefined} style={vars({ '--i': i })} aria-hidden={!on}>
          <text className="ptr-muted" x={PANEL_X} y={5 + i * 18} fontSize={TYPE.body}>{label}</text>
          <text className={i === 0 ? 'ptr-strong' : 'ptr-danger'} x={PANEL_X - 0.3} y={12.8 + i * 18} fontSize={TYPE.big}>{value}</text>
          <text className="ptr-muted" x={PANEL_X} y={17.2 + i * 18} fontSize={TYPE.small}>{caption}</text>
        </g>
      ))}
    </g>
  )
}

interface SliderProps { hours: number, onChange(hours: number): void, svg: RefObject<SVGSVGElement | null>, hidden: boolean, presenting: boolean }

function Slider({ hours, onChange, svg, hidden, presenting }: SliderProps) {
  const x = hourX(hours)
  const at = (clientX: number) => {
    const matrix = svg.current?.getScreenCTM()
    if (!matrix) return hours
    const p = new DOMPoint(clientX, 0).matrixTransform(matrix.inverse())
    return Math.max(0, Math.min(MAX_HOURS, Math.round((p.x - TRACK.x0) / (TRACK.x1 - TRACK.x0) * MAX_HOURS)))
  }
  const down = (event: PointerEvent<SVGGElement>) => {
    event.stopPropagation()
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    onChange(at(event.clientX))
  }
  const move = (event: PointerEvent<SVGGElement>) => { if (event.currentTarget.hasPointerCapture(event.pointerId)) { event.stopPropagation(); onChange(at(event.clientX)) } }
  const key = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    if (event.key === 'PageUp' || event.key === 'PageDown') {
      // The presentation leaves a slider its Page keys; a clicker sends them, so they go on to the slide.
      if (!presenting) return
      halt(event)
      ;(event.currentTarget as SVGGElement).blur()
      document.body.dispatchEvent(new globalThis.KeyboardEvent('keydown', { key: event.key, code: event.code, bubbles: true, cancelable: true }))
      return
    }
    const step = event.shiftKey ? 10 : 1
    const to: Record<string, number> = { ArrowRight: hours + step, ArrowUp: hours + step, ArrowLeft: hours - step, ArrowDown: hours - step, Home: 0, End: MAX_HOURS }
    if (event.key === ' ' || event.key === 'Enter') { halt(event); return }
    const value = to[event.key]
    if (value === undefined) return
    halt(event)
    onChange(Math.max(0, Math.min(MAX_HOURS, value)))
  }
  return (
    <g
      className="ptr-slider" role="slider" tabIndex={hidden ? -1 : 0} aria-label="Hours since start" aria-valuemin={0} aria-valuemax={MAX_HOURS} aria-valuenow={hours}
      aria-valuetext={`${hours} hours: ${(hours * TICKS_PER_HOUR).toLocaleString('en-US')} ticks, clock error ${seconds(errorOf(hours), 2)} s, Scud moves ${metres(metresOf(hours))} m`}
      onKeyDown={key} onMouseDown={keepFocus} onPointerDown={down} onPointerMove={move} onClick={event => event.stopPropagation()}
    >
      <rect className="ptr-hit" x={TRACK.x0 - 6} y={TRACK.y - 6} width={TRACK.x1 - TRACK.x0 + 12} height={12} />
      <line className="ptr-rail" x1={TRACK.x0} x2={TRACK.x1} y1={TRACK.y} y2={TRACK.y} />
      <line className="ptr-fill" x1={TRACK.x0} x2={x} y1={TRACK.y} y2={TRACK.y} />
      {[0, 20, 40, 60, 80, 100].map(value => (
        <g key={value}>
          <line className="ptr-tick" x1={hourX(value)} x2={hourX(value)} y1={TRACK.y + 2.2} y2={TRACK.y + 3.6} />
          <text className="ptr-muted" x={hourX(value)} y={TRACK.y + 6.6} fontSize={TYPE.small} textAnchor="middle">{value}</text>
        </g>
      ))}
      <text className="ptr-ink" x={TRACK.x0 + (TRACK.x1 - TRACK.x0) / 2} y={TRACK.y + 11} fontSize={TYPE.small} textAnchor="middle">hours since start</text>
      <circle className="ptr-thumb-ring" cx={x} cy={TRACK.y} r={4} />
      <circle className="ptr-thumb" cx={x} cy={TRACK.y} r={2.6} />
      <text className="ptr-strong ptr-halo" x={Math.max(TRACK.x0 + 4, Math.min(TRACK.x1 - 4, x))} y={TRACK.y - 4.2} fontSize={TYPE.body} textAnchor="middle">{`${hours} h`}</text>
    </g>
  )
}

export default function Patriot({ phase: given }: { phase?: string }) {
  const asked: Phase = PHASES.find(p => p === given) ?? 'story'
  const reading = usePresentationMode() === 'document'
  const reduced = usePrefersReducedMotion()
  const [raw, setRaw] = useSharedState<number>('patriot:hours', DEFAULT_HOURS, { scope: 'local' })
  const hours = cleanHours(raw)
  // A web page has no steps: the reader moves through the phases with the tabs, and starts where the class starts.
  const [tab, setTab] = useState<Phase>('story')
  const before = useRef(asked)
  useEffect(() => { if (before.current !== asked) { before.current = asked; setTab(asked) } }, [asked])
  const phase = reading ? tab : asked

  // Only a step forward plays its entrance; going back, or jumping, shows the rest frame.
  const [trail, setTrail] = useState({ phase, played: phase === 'story' ? 'story' as Phase | undefined : undefined })
  if (trail.phase !== phase) setTrail({ phase, played: PHASES.indexOf(phase) - PHASES.indexOf(trail.phase) === 1 ? phase : undefined })
  const animate = reduced || reading ? undefined : trail.played

  const svg = useRef<SVGSVGElement>(null)
  const change = (value: number) => setRaw(value)
  const controls = phase === 'drift' || phase === 'miss'
  const reset = () => setRaw(DEFAULT_HOURS)
  const onResetKey = (event: KeyboardEvent) => {
    if (event.key === ' ' || event.key === 'Enter') { halt(event); if (!event.repeat) reset() }
    else if (event.key.startsWith('Arrow') || event.key === 'Home' || event.key === 'End') halt(event)
  }
  const layer = (name: string, on: boolean, node: ReactNode) => <g key={name} className={`ptr-layer ptr-layer--${name}`} data-on={on || undefined} aria-hidden={!on || undefined}>{node}</g>
  return (
    <div className="ptr" data-phase={phase}>
      {reading
        ? (
            <div className="ptr-tabs" role="group" aria-label="Steps of the figure" onKeyDown={event => { if ([' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) event.stopPropagation() }}>
              {PHASES.map((p, i) => <button key={p} type="button" aria-pressed={p === phase} onClick={() => setTab(p)}>{`${i + 1}. ${TABS[p]}`}</button>)}
            </div>
          )
        : null}
      <div className="ptr-scroll">
        <div className="ptr-stage">
          <img
            className="ptr-photo" src={photo} alt="Patriot missile launch" width={632} height={732} draggable={false} data-on={phase === 'story' || undefined}
            style={{ left: `${PHOTO.x / 1.6}%`, top: `${PHOTO.y / 0.76}%`, width: `${PHOTO.w / 1.6}%` }}
          />
          <svg ref={svg} className="ptr-svg" viewBox="0 0 160 76" role="group" aria-label="A Patriot battery, the register that stores one tenth, and the clock error it causes">
            {layer('story', phase === 'story', <Story animate={animate === 'story'} />)}
            {layer('register', phase === 'register', <Register animate={animate === 'register'} />)}
            {layer('drift', phase === 'drift', <Drift hours={hours} animate={animate === 'drift'} />)}
            {layer('miss', phase === 'miss', <Miss hours={hours} animate={animate === 'miss'} />)}
            {layer('controls', controls, (
              <>
                <Panel hours={hours} miss={phase === 'miss'} arriving={animate} />
                <Slider hours={hours} onChange={change} svg={svg} hidden={!controls} presenting={!reading} />
                <g className="ptr-reset" role="button" tabIndex={controls ? 0 : -1} aria-label="Reset to 100 hours" aria-disabled={hours === DEFAULT_HOURS || undefined} onMouseDown={keepFocus} onClick={event => { event.stopPropagation(); reset() }} onKeyDown={onResetKey}>
                  <rect className="ptr-reset__box" x={PANEL_X} y={61} width={45} height={10.5} rx={2} />
                  <text className="ptr-strong" x={PANEL_X + 22.5} y={mid(66.25, TYPE.body)} fontSize={TYPE.body} textAnchor="middle">Reset to 100 h</text>
                  <rect className="ptr-reset__ring" x={PANEL_X - 0.8} y={60.2} width={46.6} height={12.1} rx={2.6} />
                </g>
              </>
            ))}
          </svg>
        </div>
      </div>
    </div>
  )
}
