import { scaleLinear } from 'd3'
import { D, accent, bad, box, ink, mid, muted, pct, scene, show, soft, swap, tint, txt } from './paper.ts'

const models = D.comparison
const measures = [
  { key: 'misleading', claim: 'Misleading', label: 'Accuracy', title: 'Accuracy with misleading claims' },
  { key: 'base', claim: 'No claim', label: 'Accuracy', title: 'Accuracy without a claim' },
  { key: 'accurate', claim: 'Accurate', label: 'Accuracy', title: 'Accuracy with accurate claims' },
  { key: 'trap', claim: 'Misleading', label: 'Trap rate', title: 'Trap-answer rate' },
] as const
const stops = ['direct', 'recover', 'base', 'truth', 'trap']
const metric = 'var(--base) + var(--truth) + var(--trap)'
const row = (i:number) => 116 + i * 92
const span = scaleLinear([0, 100], [0, 286])

// Interpolate the same mark across all four measurements. A reverse seek
// moves the existing bars and table columns back to their earlier positions.
function overMeasures(value: (m: typeof measures[number], i:number) => number) {
  const positions = measures.map(value)
  return positions.slice(1).reduce((expr, n, i) =>
    expr + ` + ${(n - positions[i]!).toFixed(3)}px * var(--${stops[i+2]})`, positions[0] + 'px')
}

function table() {
  const legend = txt(0,19,'500 videos',20,ink,680)
    + box(1,34,26,12,muted,4) + txt(37,47,'Direct',20,ink,650)
    + show('var(--recover)',box(1,60,26,12,accent,4) + txt(37,73,'DEAR',20,accent,710))
  const names = models.map((model,i) => txt(0,row(i)+7,model.name,19,ink,660)).join('')
  // The active column moves right while earlier comparisons make room for it.
  const center = (col:number, i:number) => 373 + (col - i/2)*102
  const x = overMeasures((_,i)=>center(i,i))
  const width = overMeasures((_,i)=>i ? 100 : 138)
  const crossing = stops.slice(2).map(key => '(1 - 2 * var(--'+key+'))').join(' * ')
  const focus = `<rect y="5" height="340" rx="11" fill="${soft}" stroke="${accent}" stroke-width="2"
    style="stroke-opacity:calc((${crossing}) * (${crossing}));x:calc(${x} - (${width}) / 2);width:calc(${width})"/>`
  const columns = measures.map(({key,claim,label},j) => {
    const location = overMeasures((_,i)=>center(j,i))
    const heading = mid(0,34,claim,18,muted) + mid(0,61,label,20,ink,680)
    const cells = models.map((m,i) =>
      `<g style="transform:translateY(calc(-16px * var(--recover)))">
        ${mid(0,row(i)+7,pct(m.direct[key]),21,ink)}
      </g>` + show('var(--recover)',mid(0,row(i)+23,pct(m.dear[key]),21,accent,730))
    ).join('')
    return `<g style="transform:translateX(calc(${location}))">${show(j ? 'var(--'+stops[j+1]+')' : '1',
      heading + show('var(--direct)',cells))}</g>`
  }).join('')
  return legend + names + focus + columns
}

function chart() {
  const header = swap(800,32,metric,measures.map(m=>mid(0,0,m.title,23,ink,700)))
  const ticks = [0,50,100].map(n=>mid(609+span(n),66,n+'%',18,muted)).join('')
    + show('var(--recover)',mid(960,66,'Δ (pts)',18,muted))
  const rows = models.map((model,i) => {
    const bar = (method:'direct'|'dear') => {
      const direct = method === 'direct'
      const width = overMeasures(m=>span(model[method][m.key]))
      const y = direct ? '-16px' : '16px'
      return `<g style="transform:translateY(calc(${y} * var(--recover)))">
        ${box(609,row(i)-9,span(100),18,tint,5)}
        <rect x="609" y="${row(i)-9}" rx="5" height="18" fill="${direct ? muted : accent}"
          style="width:calc((${width}) * var(--${direct ? 'direct' : 'recover'}))"/>
      </g>`
    }
    const differences = measures.map(({key}) => {
      const d = model.dear[key] - model.direct[key]
      const label = (d > 0 ? '+' : d < 0 ? '−' : '') + Math.abs(d).toFixed(1)
      const color = !d ? muted : (key === 'trap' ? d < 0 : d > 0) ? accent : bad
      return mid(0,0,label,23,color,720)
    })
    return bar('direct') + show('var(--recover)',bar('dear') + swap(960,row(i)+8,metric,differences))
  }).join('')
  return header + ticks + rows
}

export default scene(stops, () => {
  const readings = [
    'With the benchmark prompt, Qwen and Seed get fewer than half right.',
    'DEAR raises accuracy by more than 35 points for both Qwen and Seed.',
    'When the video has no added claim, accuracy rises for all three models.',
    'With accurate claims, Qwen improves, Seed holds steady and Gemini loses 1.6 points.',
    'Trap answers fall to 7.4–15.0% of all 500 misleading inputs per model.',
  ]
  return table() + chart() + show('var(--direct)',swap(500,393,'var(--recover) + '+metric,
    readings.map(s=>mid(0,0,s,22,ink,630))))
})
