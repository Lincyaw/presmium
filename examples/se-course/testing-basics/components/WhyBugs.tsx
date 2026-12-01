import './WhyBugs.css'
import { useState } from 'react'
import type { CSSProperties, KeyboardEvent, MouseEvent } from 'react'
import { usePrefersReducedMotion, usePresentationMode } from '@lincyaw/host'
import { ROLE, TYPE } from '../scenes/theme.ts'
import logbook from '../images/logbook.jpg'
import mark2 from '../images/mark2.jpg'
import demo from '../images/windows-demo.jpg'
import demoLater from '../images/windows-demo-later.jpg'

const PHASES = ['logbook', 'demos', 'costs', 'reasons'] as const
type Phase = typeof PHASES[number]

const vars = (values: Record<string, string | number>) => values as CSSProperties
/** A length of the 160 x 76 layer, for HTML placed over it. */
const u = (n: number) => `calc(${n} * var(--wbg-u))`
const box = (x: number, y: number, w: number, h: number): CSSProperties => ({ left: u(x), top: u(y), width: u(w), height: u(h) })
/** The text's baseline for a centre line, for this font. */
const mid = (y: number, size: number) => y + size * 0.36

const LOGBOOK_ALT = 'A page of the 1947 logbook of the Mark II Aiken Relay Calculator: handwritten entries, and a moth taped to the page next to "Relay #70 Panel F, (moth) in relay. First actual case of bug being found."'
const MACHINE_ALT = 'The Mark II Aiken Relay Calculator: a room with a long wall of tall dark panels that carry rows of dials, switches and cables'
const MACHINE = 'Mark II Aiken Relay Calculator'
// Two plain pictures of the same height, side by side. The callout is in pixels of the logbook photo: a ring around the
// moth, a leader that passes between two words of the handwriting, and a label on the blank part of the page.
const PICTURE = { y: 2.5, h: 59, gap: 4 }
const PHOTO = { px: 1652, py: 1272, k: PICTURE.h / 1272 }
const PLATE = { px: 1016, py: 770 }
const photoW = PHOTO.px * PHOTO.k
const plateW = PICTURE.h * PLATE.px / PLATE.py
const photoX = (160 - photoW - PICTURE.gap - plateW) / 2
const plateX = photoX + photoW + PICTURE.gap
const RING = { x: 430, y: 668, w: 204, h: 180 }
const LEADER = { x: 602, y: 1045 }
const ring = { x: photoX + RING.x * PHOTO.k, y: PICTURE.y + RING.y * PHOTO.k, w: RING.w * PHOTO.k, h: RING.h * PHOTO.k }
const leader = { x: photoX + LEADER.x * PHOTO.k, y: PICTURE.y + LEADER.y * PHOTO.k }
const LABEL = { w: 28, h: 7 }

interface Demo { title: string, href: string, src: string, alt: string, ratio: number }
const DEMOS: Demo[] = [
  { title: 'Windows Bug', href: 'https://www.youtube.com/watch?v=yeUyxjLhAxU', src: demo, alt: 'Two men in suits laugh behind a row of keyboards on a stage', ratio: 400 / 300 },
  { title: '14 years later', href: 'https://www.youtube.com/watch?v=4QRWa68MtLc', src: demoLater, alt: 'A hand holds a tablet with a Windows start screen on a stage', ratio: 400 / 226 },
]
const STILL = { y: 8, h: 49.5, gap: 4 }

// Money on a log scale from $1M to $1B, in the order of time.
const MONEY = [
  { name: 'Bitcoin Mt. Gox', year: '2011', label: '$1.5 million', value: 1.5e6 },
  { name: 'Knight, bad trades', year: '2012', label: '$440 million', value: 440e6 },
  { name: 'Bitcoin Mt. Gox', year: '2014', label: '$0.5 billion', value: 0.5e9 },
]
const OTHER = [
  { cost: 'human life', what: 'Airbus A400M crash' },
  { cost: 'leak of passwords', what: 'Heartbleed (OpenSSL)' },
]
const DECADES = ['$1M', '$10M', '$100M', '$1B']
const logOf = (value: number) => Math.log10(value / 1e6)
const CHART = { x: 42, decade: 30, y: 9, dy: 13.2, h: 8 }

interface Leaf { text: string[], example?: boolean }
interface Branch { text: string[], leaves: Leaf[] }
const BRANCHES: Branch[] = [
  {
    text: ['limited ability', 'to predict', 'code behavior'],
    leaves: [{ text: ['software is', 'extremely complex'] }, { text: ['no developer understands', 'the whole system'] }],
  },
  {
    text: ['mistakes'],
    leaves: [
      { text: ['unclear requirements', 'and miscommunication'] },
      { text: ['wrong assumptions', 'e.g. OS behavior'], example: true },
      { text: ['design errors', 'e.g. a data structure too small'], example: true },
      { text: ['coding errors', 'e.g. a wrong loop condition'], example: true },
    ],
  },
]
const LEAF = { x: 96, w: 62, h: 10.6, gap: 1.6, groupGap: 3 }
const NODE = { x: 34, w: 46 }
const ROOT = { x: 1, w: 20, h: 14 }
const layout = (() => {
  let y = 1.5
  return BRANCHES.map((branch) => {
    const leaves = branch.leaves.map((leaf, i) => ({ ...leaf, y: y + i * (LEAF.h + LEAF.gap) }))
    y += branch.leaves.length * (LEAF.h + LEAF.gap) - LEAF.gap + LEAF.groupGap
    const top = leaves[0]!.y
    const bottom = leaves.at(-1)!.y + LEAF.h
    return { ...branch, leaves, cy: (top + bottom) / 2 }
  })
})()
const ROOT_Y = (layout[0]!.cy + layout[1]!.cy) / 2

const ownKeys = (event: KeyboardEvent) => {
  if ([' ', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) event.stopPropagation()
  if (event.key === ' ') event.preventDefault()
}
// A click does not move the focus: Space and the arrows afterwards still belong to the slide.
const keepFocus = (event: MouseEvent) => event.preventDefault()
const halt = (event: MouseEvent) => event.stopPropagation()

function Play() {
  return (
    <svg className="wbg-play" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx={12} cy={12} r={11} />
      <path d="M9.2 7 L17.6 12 L9.2 17 Z" />
    </svg>
  )
}

function DemoLink({ item, style, index }: { item: Demo, style?: CSSProperties, index: number }) {
  return (
    <a className="wbg-demo" style={{ ...style, ...vars({ '--wbg-i': index }) }} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={`${item.title}, video, opens in a new tab`} onMouseDown={keepFocus} onClick={halt} onKeyDown={ownKeys}>
      <span className="wbg-still">
        <img src={item.src} alt={item.alt} />
        <Play />
      </span>
      <span className="wbg-demo__label">
        {item.title}
        <svg className="wbg-out" viewBox="0 0 12 12" aria-hidden="true"><path d="M4 2 H10 V8 M10 2 L3 9" /></svg>
      </span>
    </a>
  )
}

function Logbook({ animate }: { animate: boolean }) {
  const line = `M${leader.x} ${ring.y + ring.h} V${leader.y}`
  const base = PICTURE.y + PICTURE.h
  return (
    <div className={`wbg-logbook${animate ? ' is-entering' : ''}`}>
      <img className="wbg-photo" src={logbook} alt={LOGBOOK_ALT} style={box(photoX, PICTURE.y, photoW, PICTURE.h)} />
      <img className="wbg-photo wbg-photo--machine" src={mark2} alt={MACHINE_ALT} style={box(plateX, PICTURE.y, plateW, PICTURE.h)} />
      <svg className="wbg-over" viewBox="0 0 160 76">
        <g className="wbg-callout" aria-hidden="true">
          <path className="wbg-lead wbg-lead--halo" d={line} pathLength={1} />
          <path className="wbg-lead" d={line} pathLength={1} />
          <rect className="wbg-spot wbg-spot--halo" x={ring.x} y={ring.y} width={ring.w} height={ring.h} rx={1.4} pathLength={1} />
          <rect className="wbg-spot" x={ring.x} y={ring.y} width={ring.w} height={ring.h} rx={1.4} pathLength={1} />
        </g>
        <g className="wbg-label">
          <rect x={leader.x - LABEL.w / 2} y={leader.y} width={LABEL.w} height={LABEL.h} rx={1.4} />
          <text x={leader.x} y={mid(leader.y + LABEL.h / 2, TYPE.lead)} fontSize={TYPE.lead} textAnchor="middle" fill={ROLE.failure} fontWeight={700}>{'"first bug"'}</text>
        </g>
        <g className="wbg-year">
          <text x={photoX} y={base + 8.6} fontSize={TYPE.big} fill={ROLE.ink} fontWeight={700}>1947</text>
          <text x={photoX + 21} y={base + 4.4} fontSize={TYPE.body} fill={ROLE.ink} fontWeight={600}>logbook page</text>
          <text x={photoX + 21} y={base + 8.6} fontSize={TYPE.body} fill={ROLE.ink}>recorded by Grace Hopper</text>
        </g>
        <g className="wbg-machine">
          <text x={plateX} y={base + 8.6} fontSize={TYPE.lead} fill={ROLE.ink} fontWeight={700}>{MACHINE}</text>
        </g>
      </svg>
    </div>
  )
}

function Costs({ animate }: { animate: boolean }) {
  const last = CHART.y + MONEY.length * CHART.dy - (CHART.dy - CHART.h)
  return (
    <svg className={`wbg-over wbg-costs${animate ? ' is-entering' : ''}`} viewBox="0 0 160 76" role="img" aria-label={`Costs of bugs. ${MONEY.map(m => `${m.name} ${m.year}: ${m.label}`).join('. ')}. ${OTHER.map(o => `${o.what}: ${o.cost}`).join('. ')}.`}>
      <text x={2} y={4.4} fontSize={TYPE.body} fill={ROLE.muted} fontWeight={600}>money</text>
      {DECADES.map((label, k) => (
        <g key={label} className="wbg-grid">
          <line x1={CHART.x + k * CHART.decade} x2={CHART.x + k * CHART.decade} y1={6.6} y2={last + 1.6} />
          <text x={CHART.x + k * CHART.decade} y={last + 6} fontSize={TYPE.small} fill={ROLE.muted} textAnchor="middle">{label}</text>
        </g>
      ))}
      <text x={158} y={last + 6} fontSize={TYPE.small} fill={ROLE.muted} textAnchor="end">log scale</text>
      {MONEY.map((m, i) => {
        const y = CHART.y + i * CHART.dy
        const w = logOf(m.value) * CHART.decade
        return (
          <g key={m.name + m.year} style={vars({ '--wbg-i': i })}>
            <text x={2} y={mid(y + CHART.h / 2 - 1.5, TYPE.body)} fontSize={TYPE.body} fill={ROLE.ink} fontWeight={700}>{m.name}</text>
            <text x={2} y={mid(y + CHART.h / 2 + 2.9, TYPE.small)} fontSize={TYPE.small} fill={ROLE.muted}>{m.year}</text>
            <rect className="wbg-bar" x={CHART.x} y={y} width={Math.max(w, 0.8)} height={CHART.h} rx={0.8} />
            <text className="wbg-bar__label" x={CHART.x + w + 2} y={mid(y + CHART.h / 2, TYPE.lead)} fontSize={TYPE.lead} fill={ROLE.ink} fontWeight={700}>{m.label}</text>
          </g>
        )
      })}
      <line className="wbg-rule" x1={2} x2={158} y1={57} y2={57} />
      <text x={2} y={mid(67.4, TYPE.body)} fontSize={TYPE.body} fill={ROLE.muted} fontWeight={600}>not money</text>
      {OTHER.map((o, i) => (
        <g key={o.cost} className="wbg-chip" style={vars({ '--wbg-i': i })}>
          <rect x={42 + i * 58.5} y={60.2} width={56} height={14.4} rx={1.6} />
          <text x={42 + i * 58.5 + 4} y={65.9} fontSize={TYPE.lead} fill={ROLE.ink} fontWeight={700}>{o.cost}</text>
          <text x={42 + i * 58.5 + 4} y={71.4} fontSize={TYPE.body} fill={ROLE.muted}>{o.what}</text>
        </g>
      ))}
    </svg>
  )
}

const tie = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1} C${(x1 + x2) / 2} ${y1} ${(x1 + x2) / 2} ${y2} ${x2} ${y2}`

function Reasons({ animate }: { animate: boolean }) {
  let order = 0
  return (
    <svg className={`wbg-over wbg-reasons${animate ? ' is-entering' : ''}`} viewBox="0 0 160 76" role="group" aria-label={BRANCHES.map(b => `${b.text.join(' ')}: ${b.leaves.map(l => l.text.join(' ')).join('; ')}`).join('. ')}>
      <g aria-hidden="true">
        <g className="wbg-root">
          <rect className="wbg-node wbg-node--root" x={ROOT.x} y={ROOT_Y - ROOT.h / 2} width={ROOT.w} height={ROOT.h} rx={2} />
          <text x={ROOT.x + ROOT.w / 2} y={mid(ROOT_Y, TYPE.lead)} fontSize={TYPE.lead} textAnchor="middle" fill={ROLE.ink} fontWeight={700}>bugs</text>
        </g>
        {layout.map((branch) => {
          const b = order++
          const lines = branch.text
          const h = Math.max(13, lines.length * 5 + 5)
          return (
            <g key={lines[0]}>
              <path className="wbg-tie" pathLength={1} d={tie(ROOT.x + ROOT.w, ROOT_Y, NODE.x, branch.cy)} style={vars({ '--wbg-o': b })} />
              <g className="wbg-item" style={vars({ '--wbg-o': b })}>
                <rect className="wbg-node wbg-node--branch" x={NODE.x} y={branch.cy - h / 2} width={NODE.w} height={h} rx={1.8} />
                {lines.map((line, i) => <text key={line} x={NODE.x + NODE.w / 2} y={mid(branch.cy + (i - (lines.length - 1) / 2) * 5.2, TYPE.lead)} fontSize={TYPE.lead} textAnchor="middle" fill={ROLE.ink} fontWeight={600}>{line}</text>)}
              </g>
              {branch.leaves.map((leaf) => {
                const o = order++
                const cy = leaf.y + LEAF.h / 2
                return (
                  <g key={leaf.text[0]}>
                    <path className="wbg-tie wbg-tie--leaf" pathLength={1} d={tie(NODE.x + NODE.w, branch.cy, LEAF.x, cy)} style={vars({ '--wbg-o': o })} />
                    <g className="wbg-item" style={vars({ '--wbg-o': o })}>
                      <rect className="wbg-node wbg-node--leaf" x={LEAF.x} y={leaf.y} width={LEAF.w} height={LEAF.h} rx={1.4} />
                      <text x={LEAF.x + 3} y={mid(cy - 2.1, TYPE.body)} fontSize={TYPE.body} fill={ROLE.ink} fontWeight={600}>{leaf.text[0]}</text>
                      <text x={LEAF.x + 3} y={mid(cy + 2.1, leaf.example ? TYPE.small : TYPE.body)} fontSize={leaf.example ? TYPE.small : TYPE.body} fill={leaf.example ? ROLE.muted : ROLE.ink} fontWeight={leaf.example ? 400 : 600}>{leaf.text[1]}</text>
                    </g>
                  </g>
                )
              })}
            </g>
          )
        })}
      </g>
    </svg>
  )
}

/** The page as a document: the same material, one part under the other, in flowing HTML that a narrow page can hold. */
function AsDocument() {
  return (
    <div className="wbg wbg--document">
      <div className="wbg-pictures">
        <figure className="wbg-figure">
          <div className="wbg-figure__photo">
            <img src={logbook} alt={LOGBOOK_ALT} width={PHOTO.px} height={PHOTO.py} />
            <svg viewBox={`0 0 ${PHOTO.px} ${PHOTO.py}`} aria-hidden="true">
              <rect className="wbg-ring-halo" x={RING.x} y={RING.y} width={RING.w} height={RING.h} rx={26} />
              <rect className="wbg-ring" x={RING.x} y={RING.y} width={RING.w} height={RING.h} rx={26} />
            </svg>
          </div>
          <figcaption>1947: the "first bug", a moth in a relay, in the logbook. Recorded by Grace Hopper.</figcaption>
        </figure>
        <figure className="wbg-figure">
          <img src={mark2} alt={MACHINE_ALT} width={PLATE.px} height={PLATE.py} />
          <figcaption>{MACHINE}</figcaption>
        </figure>
      </div>
      <div className="wbg-demos">{DEMOS.map((item, i) => <DemoLink key={item.title} item={item} index={i} />)}</div>
      <div className="wbg-table" role="group" aria-label="Costs of bugs">
        {MONEY.map(m => (
          <div key={m.name + m.year} className="wbg-cost">
            <span className="wbg-cost__name">{m.name} <span>{m.year}</span></span>
            <span className="wbg-cost__track"><span style={{ width: `${logOf(m.value) / 3 * 100}%` }} /></span>
            <span className="wbg-cost__value">{m.label}</span>
          </div>
        ))}
        <p className="wbg-cost__scale">bars: $1M to $1B, log scale</p>
        <ul className="wbg-other">{OTHER.map(o => <li key={o.cost}><strong>{o.cost}</strong> <span>{o.what}</span></li>)}</ul>
      </div>
      <div className="wbg-branches">
        {BRANCHES.map(branch => (
          <div key={branch.text[0]} className="wbg-branch">
            <p>{branch.text.join(' ')}</p>
            <ul>{branch.leaves.map(leaf => <li key={leaf.text[0]}>{leaf.example ? `${leaf.text[0]}, ${leaf.text[1]}` : leaf.text.join(' ')}</li>)}</ul>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function WhyBugs({ phase: given }: { phase?: string }) {
  const phase: Phase = PHASES.find(p => p === given) ?? 'logbook'
  const reading = usePresentationMode() === 'document'
  const reduced = usePrefersReducedMotion()
  // Only a step forward (or the first step) plays a phase's entrance; a step back or a jump shows its rest frame.
  const [trail, setTrail] = useState({ phase, plays: phase === PHASES[0] })
  if (trail.phase !== phase) setTrail({ phase, plays: PHASES.indexOf(phase) - PHASES.indexOf(trail.phase) === 1 })
  if (reading) return <AsDocument />
  const enters = (p: Phase) => p === phase && trail.plays && !reduced
  const layer = (p: Phase) => ({ 'className': `wbg-layer${p === phase ? ' is-on' : ''}`, 'aria-hidden': p !== phase || undefined })
  let left = (160 - DEMOS.reduce((sum, item) => sum + STILL.h * item.ratio, 0) - STILL.gap) / 2
  return (
    <div className="wbg" data-phase={phase}>
      <div className="wbg-stage">
        <div {...layer('logbook')}><Logbook animate={enters('logbook')} /></div>
        <div {...layer('demos')}>
          <div className={`wbg-demos-slide${enters('demos') ? ' is-entering' : ''}`}>
            {DEMOS.map((item, i) => {
              const w = STILL.h * item.ratio
              const x = left
              left += w + STILL.gap
              return <DemoLink key={item.title} item={item} index={i} style={{ ...box(x, STILL.y, w, STILL.h + 11), ...vars({ '--wbg-still': u(STILL.h) }) }} />
            })}
          </div>
        </div>
        <div {...layer('costs')}><Costs animate={enters('costs')} /></div>
        <div {...layer('reasons')}><Reasons animate={enters('reasons')} /></div>
      </div>
    </div>
  )
}
