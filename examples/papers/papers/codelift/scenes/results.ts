import { scaleLinear } from 'd3'
import { accent, bg, box, circle, gold, ink, mid, move, muted, path, scene, show, swap, tint, txt, warm } from './paper.ts'
import { benchmarks, budgets } from './data/evaluation.json'

// The attempt count stays at eight while we switch from Verified to Pro.
const stops = ['one', 'two', 'four', 'eight', 'pro', 'single']
const selection = [0, 1, 2, 3, 3, 0].map((row,i) => ({ row, benchmark: benchmarks[i<4 ? 0 : 1]! }))
const progress = stops.slice(1).map(s => 'var(--'+s+')').join(' + ')
const methods = ['binary','process','codelift'] as const
const columns = [159,293,432]
const y = (row:number) => 141 + row*57
const span = scaleLinear([0,6], [0,406])

// Integrate the six endpoints into one reversible position for a mark.
function position(values: number[]) {
  return values.slice(1).reduce((expr,v,i) =>
    expr + ' + ' + (v-values[i]!).toFixed(4) + 'px * var(--' + stops[i+1] + ')', values[0] + 'px')
}

// Keep a complete table visible while the gain markers travel between the two benchmarks.
const benchmarkIndex = 'round(nearest, var(--pro), 1)'
function table() {
  const heading = swap(0,29,benchmarkIndex,benchmarks.map((b,i) =>
    txt(0,0,'SWE-bench '+b.name,25,ink,740)
    + txt(486,0,b.issues + (i ? ' Python issues' : ' issues'),21,muted,620,'end')))
  const legend = mid(50,86,'Attempts',20,muted)
    + mid(columns[0]!,86,'Binary',21,ink,650)
    + mid(columns[1]!,86,'PR-Process',21,ink,650)
    + mid(columns[2]!,86,'CodeLift',21,accent,740)
  const band = move('0px', position(selection.map(s=>y(s.row))), box(0,-31,493,48,warm,9) + box(0,-31,5,48,gold,2))
  const rows = budgets.map((k,i) => {
    const values = methods.map((key,j) => swap(columns[j]!,y(i),benchmarkIndex,benchmarks.map(b =>
      mid(0,0,b[key][i]!.toFixed(2)+'%',23,j===2 ? accent : ink,j===2 ? 740 : 540)))).join('')
    return show('0.55 + 0.45 * var(--'+stops[i]+')',mid(50,y(i),k,24,ink,680)+values)
  }).join('')
  return heading + legend + show('var(--one)',band) + rows
}

function gains() {
  const x = 565
  const heading = swap(775,29,progress,selection.map(s => mid(0,0,'CodeLift gain at pass@'+budgets[s.row],25,ink,740)))
  const ticks = [0,2,4,6].map(v => mid(x+span(v),86,v===6?'6 pts':v,20,muted)).join('')
  return heading + ticks + (['binary','process'] as const).map((key,i)=>{
    const center = 172 + i*115
    const deltas = selection.map(({row,benchmark:b}) => b.codelift[row]! - b[key][row]!)
    const length = '(' + position(deltas.map(d => span(d))) + ') * var(--one)'
    const labels = txt(x,center-30,i?'vs PR-Process':'vs Binary',22,ink,650)
      + swap(986,center-30,progress,deltas.map(d => txt(0,0,'+'+d.toFixed(2)+' pts',24,accent,730,'end')))
    return labels + path(`M${x} ${center}h406`,tint,9)
      + `<rect x="${x}" y="${center-3}" height="6" fill="${accent}" style="width:calc(${length})"/>`
      + circle(x,center,9,muted) + circle(x,center,5,bg)
      + move(length,'0px',circle(x,center,11))
  }).join('')
}

export default scene(stops, () => {
  const readings = [
    'We trained Qwen3 on R2E-Gym and sampled eight attempts per issue.',
    'Two attempts count as a success if either patch passes every test.',
    'PR-Process uses the same snapshots with a different scoring rule.',
    'With eight attempts, CodeLift solves 62.80% of Verified issues.',
    'On Pro, the eight-attempt gain over Binary narrows to 1.50 points.',
    'On the same Pro issues, the gain is 3.62 points with one attempt.',
  ]
  return table() + gains() + swap(500,388,progress,readings.map(s => mid(0,0,s,23,ink,620)))
})
