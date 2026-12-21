import { scaleLinear } from 'd3'
import { barLayers } from '../../../kit/templates/echarts.ts'
import { D, at, bg, accent, focus, ink, mid, muted, scene, show, swap, txt } from './paper.ts'

const { agents, summary } = D
const sol = agents.find(a => a.id === 'sol')!
const glm = agents.find(a => a.id === 'glm')!
const kimi = agents.find(a => a.id === 'kimi')!
const pct = (n: number) => n.toFixed(1) + '%'
const row = (i: number) => 68 + i * 36
const delta = (from: typeof sol, to: typeof sol) => row(agents.indexOf(to)) - row(agents.indexOf(from))

// The source stays in Table 1 order. The chart endpoints share the row centers.
function table() {
  const headings = txt(9, 32, 'Agent (291 tasks)', 19, muted, 640)
    + mid(223, 32, 'Detected', 18, muted) + mid(312, 32, 'Faithful', 18, accent)
    + mid(399, 19, 'False', 18, muted) + mid(399, 39, 'alarm', 18, muted)
    + show('var(--edge)',mid(485, 19, 'Edge', 18, muted) + mid(485, 39, 'coverage', 18, muted))
  const values = agents.map((a, i) => {
    const y = row(i) + 7
    return txt(9, y, a.model, 19, ink, 600)
      + mid(223, y, pct(a.detection), 19, ink)
      + mid(312, y, pct(a.faithfulness), 19, accent)
      + mid(399, y, pct(a.falseAlarm), 19, ink)
      + show('var(--edge)',mid(485, y, pct(a.edge), 19, ink))
  }).join('')
  const start = row(0) - 17
  const move = `${delta(sol, glm)}px * var(--glm) - ${delta(sol, glm)}px * var(--gap) + ${delta(sol, kimi)}px * var(--edge)`
  const lift = ['glm','gap','edge'].map(p=>'((2 * var(--'+p+') - 1) * (2 * var(--'+p+') - 1))').join(' * ')
  const selection = `<g style="transform:translateY(calc(${move}));opacity:calc(${lift})">
    <rect x="2" y="${start}" rx="7" fill="var(--c-accent-soft)" stroke="${accent}" stroke-width="2"
      style="width:calc(262px + 88px * var(--faithful) + 88px * var(--glm) + 91px * var(--edge));
        height:calc(34px + ${row(7)-row(0)}px * (var(--gap) - var(--edge)))"/>
  </g>`
  return headings + show('var(--bars)', selection) + values
}

function chart(agent: typeof sol) {
  const bars = barLayers({
    rows: [{label:'Detected', value:agent.detection}, {label:'Faithful', value:agent.faithfulness}],
    max:90, unit:'%', decimals:1,
  })
  return mid(240, 34, agent.name, 24, ink, 700)
    + at(0, 59, bars) + show('var(--faithful)', mid(240, 322, `${agent.gap} percentage points apart`, 23, accent, 690))
}

function pairs() {
  const x = scaleLinear([40, 85], [570, 886])
  const marker = (cx: number, cy: number, filled: boolean) =>
    `<circle cx="${cx}" cy="${cy}" r="6" fill="${filled ? accent : bg}" stroke="${filled ? accent : muted}" stroke-width="2.7"/>`
  const legend = marker(569, 24, true) + txt(584, 31, 'Faithful', 19, accent, 650)
    + marker(711, 24, false) + txt(726, 31, 'Detected', 19, muted, 650)
    + mid(950, 31, 'Gap (pts)', 19, muted)
  const ticks = [40, 60, 80].map(n =>
    `<path d="M${x(n)} 50V334" stroke="var(--c-line-strong)" stroke-opacity=".5"/>`
    + mid(x(n), 354, n+'%', 17, muted)).join('')
  const lines = agents.map((a, i) => {
    const y = row(i), start = x(a.detection), length = start - x(a.faithfulness)
    return `<path d="M${start} ${y}h${-length}" fill="none" stroke="${accent}" stroke-width="4"
        pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:calc(1 - var(--gap))"/>
      ${marker(start, y, false)}
      <g style="transform:translateX(calc(${-length}px * var(--gap)))">${marker(start, y, true)}</g>
      ${mid(950, y+7, a.gap.toFixed(1), 20, ink, 660)}`
  }).join('')
  const select = show('var(--edge)', focus(548, row(agents.indexOf(kimi))-17, 448, 34))
  return legend + select + ticks + lines
}

export default scene(['bars', 'faithful', 'glm', 'gap', 'edge'], () => {
  const notes = [
    `${sol.model} catches the violation on ${pct(sol.detection)} of tasks. That score counts detections alone.`,
    `On ${pct(sol.gap)} of tasks, ${sol.model} catches the violation but also rejects valid code.`,
    `${glm.model} has the highest faithfulness (${pct(glm.faithfulness)}) and fewer false alarms (${pct(glm.falseAlarm)} vs. ${pct(sol.falseAlarm)}).`,
    `Detection exceeds faithfulness by ${summary.gapMin} to ${summary.gapMax} percentage points across the eight agents.`,
    `${kimi.model} exercises ${pct(kimi.edge)} of transitions between code blocks but raises false alarms on ${pct(kimi.falseAlarm)} of tasks.`,
  ]
  // Keep labels aligned with their rows both during the comparison and at rest.
  const bars = `<svg x="531" width="469" height="345" viewBox="0 0 488 345">
    <style>@scope { .ec-rest { opacity:var(--faithful) } }</style>
    ${swap(0,0,'var(--glm)',[chart(sol),chart(glm)])}
  </svg>`
  const position = 'var(--faithful) + var(--glm) + var(--gap) + var(--edge)'
  const note = swap(0,361,position,notes.map(s=>txt(5,33,s,20.6,ink,620)))
  const plots = swap(0,0,'var(--gap)',[bars,pairs()])
  return table() + show('var(--bars)', plots + note)
})
