import { d3Scene } from '@lincyaw/addon-motion/scene'
import { evidenceTable } from '../focus.ts'
import { escape, frame, TYPE } from '../frame.ts'

interface Pair { label: string, first: number, second: number }
interface Series {
  title: string
  context?: string
  alt: string
  source?: string
  rows: Pair[]
  firstLabel: string
  secondLabel: string
  decimals: number
  unit: string
}

const muted = 'var(--c-muted)', blue = 'var(--c-accent)', ink = 'var(--c-ink)'
const text = (x: number, y: number, s: string, size = 22, fill = ink, anchor = 'start') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" fill="${fill}" font-weight="610" font-size="${size}">${escape(s)}</text>`

// Share a fixed scale and a single horizontal cursor, even when one series is much steeper.
export default d3Scene(({ root, d3, parameters, at, durations }) => {
  const p = parameters as unknown as Series
  const { rows, firstLabel, secondLabel, decimals, unit } = p
  const start = rows[0]!, end = rows.at(-1)!
  const x = d3.scaleLinear([0, rows.length - 1], [568, 942])
  const [low, high] = d3.extent(rows.flatMap(r => [r.first, r.second])) as [number, number]
  const pad = low === high ? 10 ** -decimals : 0
  const y = d3.scaleLinear([low - pad, high + pad], [268, 68]).nice(4)
  const tick = y.tickFormat(4, '~f')
  const grid = y.ticks(4).map(t =>
    text(545, y(t) + 6, tick(t) + unit, 18, muted, 'end') +
    `<path d="M562 ${y(t)}H949" stroke="var(--c-line-strong)" stroke-opacity=".6" stroke-width="1.5"/>`
  ).join('')
  const categories = rows.map((r, i) => text(x(i), 311, r.label, 19, muted, 'middle')).join('')
  const value = (n: number) => n.toFixed(decimals) + unit
  const table = evidenceTable(['Case', firstLabel, secondLabel],
    rows.map(r => [r.label, value(r.first), value(r.second)]), 0, rows.length - 1)
  const gap = Math.abs(start.first - start.second).toFixed(decimals)
  const gapUnit = unit === '%' ? Number(gap) === 1 ? ' percentage point' : ' percentage points' : unit
  const delta = (key: 'first' | 'second') => {
    const n = +(end[key] - start[key]).toFixed(decimals)
    return (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(decimals) + (unit === '%' ? '' : unit)
  }
  const diff = (left: number, key: 'first' | 'second', label: string, color: string) => {
    const note = label + '  ' + delta(key)
    return text(left, 166, note, Math.min(21, 205 / (note.length * .59)), color)
  }
  const node = frame(root, `
    .series { position:absolute; inset:5cqh 6cqw 13cqh; font-variant-numeric:tabular-nums; }
    .series-title { font:780 ${TYPE.title}cqw/1.1 var(--pm-font-site); letter-spacing:-.025em; }
    .series-context { margin-top:1.4cqh; font-size:${TYPE.body}cqw; color:var(--c-muted); }
    .series-source { position:absolute; bottom:0; font-size:${TYPE.small}cqw; color:var(--c-muted); }
    .series > svg { position:absolute; top:20cqh; width:100%; opacity:var(--start); }
    .series rect { stroke-opacity:calc(.55 + .45 * cos(var(--progress) * 1turn)); }
  `, `<div class="series">
    <div class="series-title">${escape(p.title)}</div>
    ${p.context ? `<div class="series-context">${escape(p.context)}</div>` : ''}
    <svg viewBox="0 0 1000 330" role="img"><title>${escape(p.alt)}</title>
      ${text(8, 28, 'Reported values', 25)}
      <g transform="translate(0 46)">${table}</g>
      <svg y="233" width="450" height="96" overflow="hidden">
        <g style="transform:translateY(calc(-96px * var(--progress)))">
          ${text(8, 31, 'Gap at ' + start.label, 21, muted)}
          ${text(8, 70, gap + gapUnit, 26, blue)}
          ${text(8, 127, unit === '%' ? 'Change in percentage points' : 'Change from the first row', 21, muted)}
          ${diff(8, 'first', firstLabel, muted)}
          ${diff(238, 'second', secondLabel, blue)}
        </g>
      </svg>
      ${grid}${categories}
      <g class="plot"></g>
    </svg>
    ${p.source ? `<div class="series-source">${escape(p.source)}</div>` : ''}
  </div>`)
  const plot = d3.select(node).select<SVGGElement>('.plot')
  const line = d3.line<[number, number]>()
  function series(key: 'first' | 'second', label: string, color: string, left: number) {
    const reference = key === 'first'
    const points = rows.map((r, i): [number, number] => [x(i), y(r[key])])
    const cursor = d3.piecewise(d3.interpolateNumber, points.map(pt => pt[1]))
    const path = plot.append('path').attr('stroke', color).attr('stroke-width', 4).attr('fill', 'none')
    const markers = plot.append('g').attr('stroke', color).attr('stroke-width', 3)
      .attr('fill', reference ? 'var(--c-surface)' : color)
    const radius = reference ? 10 : 5
    markers.append('circle').attr('cx', left).attr('cy', 20).attr('r', radius)
    plot.append('text').attr('x', left + 22).attr('y', 28).attr('fill', color)
      .attr('font-size', 22).attr('font-weight', 660).text(label)
    const dots = points.map(() => markers.append('circle').attr('r', radius))
    return (progress: number) => {
      const position = progress * (rows.length - 1)
      const visible = points.slice(0, Math.ceil(position))
      visible.push([x(position), cursor(progress)])
      path.attr('d', line(visible))
      dots.forEach((dot, i) => {
        const pt = visible[i]
        if (pt) dot.attr('cx', pt[0]).attr('cy', pt[1]).attr('display', null)
        else dot.attr('display', 'none')
      })
    }
  }
  const first = series('first', firstLabel, muted, 568)
  const second = series('second', secondLabel, blue, 798)
  return (ms: number) => {
    const phase = (k: number) => d3.easeCubicInOut(Math.max(0, Math.min(1, (ms - at(k)) / Math.min(440, durations[k]!))))
    const trace = phase(1)
    node.style.setProperty('--start', String(phase(0)))
    node.style.setProperty('--progress', String(phase(2)))
    first(trace)
    second(trace)
  }
})
