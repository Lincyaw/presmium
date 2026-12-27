import { gsapScene } from '../../scene.ts'
import { escape, frame, TYPE } from '../frame.ts'
import { lineChart, radarChart } from './ec-profiles.ts'
import { heatmapChart, matrix, sankeyChart } from './ec-matrix-flow.ts'

export type Profile = { labels: string[], values: number[], metric?: string, unit?: string, max?: number }
export type Counts = { labels: string[], counts: number[][] }
export type View = 'line' | 'radar' | 'heatmap' | 'sankey'
const accent = 'var(--c-accent)', muted = 'var(--c-muted)', ink = 'var(--c-ink)'
function label(x:number,y:number,s:string,size:number,color=ink,weight=570) {
  const units = Array.from(s).reduce((n, c) => n + (c.codePointAt(0)! > 255 ? 1 : .55), 0)
  const font = Math.min(size, (x < 500 ? 500 : 440) / units)
  return `<text x="${x}" y="${y}" font-size="${font}" font-weight="${weight}" fill="${color}">${escape(s)}</text>`
}

function profileDetails(kind:'line'|'radar', p:Profile) {
  const { labels, values, metric, unit = metric ? '' : '%' } = p
  const maximum = Math.max(...values)
  const max = p.max ?? (unit === '%' ? Math.max(maximum, 100) : maximum || 1)
  if (labels.length !== values.length || max < maximum || !(max > 0)) throw new RangeError('Check the labels, measurements and axis maximum.')
  const chart = (kind === 'line' ? lineChart : radarChart)(labels, values, max, unit)
  const lo = values.indexOf(Math.min(...values)), hi = values.indexOf(maximum)
  const last = values.length - 1, delta = +(values[last]! - values[last - 1]!).toPrecision(6)
  // The tutorial's default data is validation accuracy. Other metrics need neutral readings and their own units.
  if (metric || p.unit !== undefined || p.max !== undefined || kind === 'line' && labels.some(s => !Number.isFinite(Number(s)))) {
    const from = kind === 'line' ? last - 1 : lo, to = kind === 'line' ? last : hi
    const span = kind === 'line' ? delta : +(maximum - values[lo]!).toPrecision(6)
    const axes = `0–${max}${unit}`
    return { chart, caption: metric ? metric + (unit ? ` (${unit})` : '') : axes,
      question: kind === 'line' ? `${labels[0]} → ${labels[last]}` : metric ? axes : 'Range across conditions',
      guide: [`min   ${labels[lo]}   ${values[lo]}${unit}`, `max   ${labels[hi]}   ${values[hi]}${unit}`],
      detail: [`${labels[from]} → ${labels[to]}`, `${values[from]}${unit} → ${values[to]}${unit}`,
        `Δ  ${span > 0 ? '+' : ''}${span}${unit === '%' ? ' pp' : unit}`] }
  }
  if (kind === 'line') {
    return {
      chart, caption: 'Validation accuracy by epoch',
      question: 'How fast is accuracy changing?',
      guide: ['Use a line for ordered checkpoints.', 'Steeper segments mean faster change.'],
      detail: [`Epoch ${labels[last-1]} to ${labels[last]}`, `${values[last-1]}% → ${values[last]}%`,
        delta === 0 ? 'No change in accuracy.' : `${delta>0?'Up':'Down'} ${Math.abs(delta)} percentage point${Math.abs(delta)===1?'':'s'}.`],
    }
  }
  return {
    chart, caption: 'Accuracy by test condition',
    question: 'Which condition is hardest?',
    guide: ['Use the same 0–100% scale on every axis.', 'A shorter spoke means lower accuracy.'],
    detail: ['Lowest accuracy', `${labels[lo]} · ${values[lo]}%`,
      lo===hi ? 'All conditions score equally.' : `${labels[hi]} reaches ${values[hi]}% on the same scale.`],
  }
}

function countDetails(kind:'heatmap'|'sankey', {labels,counts}:Counts) {
  const {focus,maximum}=matrix(labels,counts)
  const flow = kind === 'sankey'
  const chart = flow ? sankeyChart(labels,counts) : heatmapChart(labels,counts)
  const caption = flow ? 'Cases by prediction' : 'Cases by class'
  const question = flow ? 'Where do predictions come from?' : 'Which mistake occurs most often?'
  const guide = flow ? ['Follow each ribbon to its prediction.', 'Wider ribbons carry more cases.'] :
    ['Each row is a true class. Find errors', 'outside the diagonal.']
  if (!focus) return {chart,caption,question,guide,detail: ['Classification errors', '0 cases', maximum ? 'All predictions are correct.' : 'No observations.']}
  const {actual:i,predicted:j,value}=focus
  const total=flow ? counts.reduce((sum,row)=>sum+row[j]!,0) : counts[i]!.reduce((sum,n)=>sum+n,0)
  return {chart,caption,question,guide,detail: [
    `${labels[i]} → ${labels[j]}`, `${value} of ${total}`,
    flow ? `predictions of “${labels[j]}” came from “${labels[i]}”.` : `actual “${labels[i]}” cases were labeled “${labels[j]}”.`,
  ]}
}

// The slide and the copyable scenes use the same SVG and compute the takeaway from the same input.
export function chartView(kind:View, p:Profile|Counts) {
  const { chart, caption, question, guide, detail } = kind==='line'||kind==='radar'
    ? profileDetails(kind,p as Profile) : countDetails(kind,p as Counts)
  return `<g transform="translate(0 32)">${chart}</g>
    ${label(6,24,caption,22,muted,620)}
    ${label(551,55,question,26,ink,720)}
    ${label(551,99,guide[0]!,22,muted,520)}${label(551,131,guide[1]!,22,muted,520)}
    <g class="ec-answer">
      ${label(551,197,detail[0]!,22,ink,650)}${label(551,248,detail[1]!,36,accent,730)}
      ${label(551,287,detail[2]!,21,ink,540)}
    </g>`
}

export function chartScene(kind:View) {
  return gsapScene(({root,parameters,gsap,durations,at})=>{
    const p=parameters as unknown as (Profile|Counts) & {title:string,alt:string}
    frame(root,`
      .ec-stage { position:absolute; inset:5cqh 6cqw 14cqh; font-variant-numeric:tabular-nums; }
      .ec-heading { font:780 ${TYPE.title}cqw/1.08 var(--pm-font-site); letter-spacing:-.025em; }
      .ec-chart { position:absolute; width:100%; top:15cqh; }
    `,`<div class="ec-stage">
      <div class="ec-heading" data-fit-line>${escape(p.title)}</div>
      <svg class="ec-chart" viewBox="0 0 1000 327" role="img"><title>${escape(p.alt)}</title>${chartView(kind,p)}</svg>
    </div>`)
    const tl=gsap.timeline()
    for(const [i,selector] of ['.ec-chart','.ec-answer'].entries()) {
      tl.fromTo(selector,{opacity:0,y:14},{opacity:1,y:0,immediateRender:true,
        duration:Math.min(500,durations[i]!)/1000,ease:'power2.inOut'},at(i)/1000)
    }
    return tl
  })
}
