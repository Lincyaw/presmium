import { FOCUS_CSS, focusFrame, focusNotes } from '../focus.ts'
import { escape } from '../frame.ts'
import { stage } from './stage.ts'

interface Highlight { labels: string[], from: number, to: number, before: string, after: string }

export default stage<Highlight>(({ labels, from, to, before, after }, { draw, beat }) => {
  if (!labels[from] || !labels[to]) throw new RangeError('highlight.from and highlight.to must index a label')
  const width = 1000 / labels.length
  const region = (i: number) => ({ x: width * i + 30, y: 8, width: width - 60, height: 144 })
  const size = Math.min(27, (width - 78) / (0.56 * Math.max(...labels.map(s => s.length))))
  const stops = labels.map((label, i) => {
    const x = width * (i + 0.5)
    return `<g transform="translate(${x} 0)">
      <circle cy="55" r="26" fill="var(--c-surface)" stroke="var(--c-line-strong)" stroke-width="2"/>
      <text y="64" font-size="25" fill="var(--c-ink)">${i + 1}</text>
      <text y="124" font-size="${size}" fill="var(--c-ink)">${escape(label)}</text>
      ${i ? `<path transform="translate(${-width / 2} 55)" d="M-20 0H20M10 -9L20 0L10 9"
        stroke="var(--c-muted)" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
    </g>`
  }).join('')
  draw(`${FOCUS_CSS}
    .focus-stage { grid-template-rows: minmax(0, 69%) minmax(0, 31%); text-align: center; }
  `, `<div class="focus-stage">
    <svg viewBox="0 0 1000 160" text-anchor="middle" font-weight="650">
      ${focusFrame(region(from), region(to))}${stops}
    </svg>
    ${focusNotes(before, after)}
  </div>`)
  beat(0, '.focus-stage', { opacity: 0, yPercent: 6 })
  beat(1, '.focus-stage', { '--remaining': 1 })
})
