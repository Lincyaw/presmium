import { scaleLinear } from 'd3'
import gym from '../figures/gym.jpg'
import masked from '../figures/masked.jpg'
import { D, accent, bad, circle, fade, ink, mid, muted, pct, photo, scene, show, swap, txt } from './paper.ts'

const y = scaleLinear([50,90],[328,57])

// Two independent comparisons, each from the same video with no report to
// the same video with the report. A decline reads downwards in this graph.
function pair(index:number, name:string, src:string, reveal:string, report:string) {
  const values = D.ablation[index]!
  const start = values[0]!, end = values[1]!
  const from = y(start), to = y(end)
  const color = end < start ? bad : accent
  const x1 = 449, x2 = 731
  const delta = (end>start?'+':'−') + Math.abs(end-start).toFixed(1) + ' pts'
  const thumb = index ? 40 : 198
  const t = 'var(--'+report+')'
  return show('var(--'+reveal+')',photo(src,10,thumb,204)
    + mid(112,thumb+141,name,21,ink,650)
    + txt(x1-24,from+9,pct(start),30,ink,710,'end')
    + circle(x1,from,8,ink)
    + `<path d="M${x1} ${from}L${x2} ${to}" stroke="${color}" stroke-width="4"
        pathLength="1" stroke-dasharray="1" style="stroke-dashoffset:calc(1 - ${t})"/>
      <g style="transform:translate(calc(${x2-x1}px * ${t}),calc(${to-from}px * ${t}))">
        ${show(t,circle(x1,from,9,color))}
      </g>`
    + fade(t, txt(x2+24,to+9,pct(end),30,color,710) + txt(992,to+8,delta,23,color,650,'end')))
}

export default scene(['original','warn','hide','repeat'], () =>
  txt(10,20,'Qwen3.5-Plus accuracy',20,muted,680)
  + mid(385,20,'Without the report',23,ink,650)
  + mid(793,20,'With the report',23,ink,650)
  + fade('1 - var(--hide)',
    mid(500,92,'The report pairs the movement with the caption',25,ink,700)
    + mid(500,138,'The man lifts a bar with his arms. The caption says “leg press.”',23,muted))
  + pair(0,'Original video',gym,'original','warn')
  + pair(1,'Masked video',masked,'hide','repeat')
  + swap(500,397,'var(--warn) + var(--hide) + var(--repeat)',[
    mid(0,0,`Switching to the reader prompt raises the baseline from ${pct(D.comparison[0]!.direct.misleading)} to ${pct(D.ablation[0]![0]!)}.`,23,muted),
    mid(0,0,'A warning helps when the misleading words are still visible.',23,accent,670),
    mid(0,0,'DEAR withholds both the selected content and the report.',23,accent,670),
    mid(0,0,'After masking, the report repeats the claim and accuracy falls by 9.6 points.',23,ink,670),
  ]))
