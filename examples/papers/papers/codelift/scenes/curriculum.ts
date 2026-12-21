import { accent, at, bad, bg, circle, fade, gold, ink, mark, mid, move, muted, path, scene, show, swap, txt } from './paper.ts'

// Mean values for the 11,216 matched pairs in the training-window analysis.
// Passing counts include all rollouts. Failure frequencies count distinct patch groups.
const changes = [
  { stop:'more', label:'More pass', color:accent, failure:[0.609,0.439], weight:[0.460,0.434] },
  { stop:'fewer', label:'Fewer pass', color:bad, failure:[0.439,0.598], weight:[0.395,0.471] },
  { stop:'same', label:'Same count', color:gold, failure:[0.475,0.475], weight:[0.347,0.361] },
] as const

function slopes(metric: 'failure'|'weight') {
  // The two charts have different origins but the same vertical distance per unit.
  const ceiling = metric === 'failure' ? 0.609 : 0.490
  const y = (value:number) => 139 + (ceiling - value) * 900
  const left = 201, right = 385
  const lines = changes.map(item => {
    const [a,b] = item[metric]
    const from = y(a), to = y(b), t = 'var(--' + item.stop + ')'
    const segment = `<path d="M${left} ${from}L${right} ${to}" fill="none" stroke="${item.color}" stroke-width="4" pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:calc(1 - ${t})"/>`
    const start = circle(left,from,8,item.color) + circle(left,from,4,bg)
    const end = move(`${right-left}px * ${t}`, `${to-from}px * ${t}`, circle(left,from,8,item.color))
    return txt(0,from+7,item.label,20,item.color,670)
      + txt(left-16,from+7,a.toFixed(3),22,ink,620,'end')
      + show(t,segment) + start + show(t,end)
      + fade(t,txt(right+16,to+7,b.toFixed(3),22,item.color,730))
  }).join('')
  return mid(233,67,metric === 'failure' ? 'Mean failure frequency' : 'Mean test group weight',25,ink,700)
    + txt(0,103,'Rollouts',21,muted,650) + mid(left-24,103,'Before',21,muted,650) + mid(right+26,103,'After',21,muted,650)
    + path(`M${left} 122V307M${right} 122V307`,'var(--c-line)',2) + lines
}

export default scene(['match','more','fewer','same'], () =>
  txt(0,22,'11,216 matched pairs',24,accent,730)
  + txt(995,22,'Each pair tracks the same tests across two training windows.',22,ink,540,'end')
  + slopes('failure') + at(530,0,slopes('weight'))
  + mark(35,344,true,27) + txt(62,352,'All patches pass → zero weight',22,ink,610)
  + mark(562,344,false,27) + txt(589,352,'A regression restores weight',22,ink,610)
  + swap(500,399,'var(--more) + var(--fewer) + var(--same)',[
    'Each issue has eight rollouts. Failure rates count distinct patch groups.',
    'When more rollouts pass, the average weight falls.',
    'When fewer rollouts pass, the average weight rises.',
    'Even with a steady failure rate, the weight depends on the other groups.',
  ].map(line=>mid(0,0,line,23,accent,650))))
