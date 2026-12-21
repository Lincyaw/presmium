import { gsapScene } from '@lincyaw/addon-motion/scene'
import { escape, frame, TYPE } from '../frame.ts'
import { lineChart, radarChart } from './ec-profiles.ts'
import { heatmapChart, matrix, sankeyChart } from './ec-matrix-flow.ts'

export type Profile = { labels: string[], values: number[] }
export type Counts = { labels: string[], counts: number[][] }
export type View = 'line' | 'radar' | 'heatmap' | 'sankey'
const accent = 'var(--c-accent)', muted = 'var(--c-muted)', ink = 'var(--c-ink)'
const label = (x:number,y:number,s:string,size:number,color=ink,weight=570) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}">${escape(s)}</text>`

function profileDetails(kind:'line'|'radar', {labels,values}:Profile) {
  if (labels.length !== values.length) throw new RangeError('Provide one percentage for each label.')
  if (kind === 'line') {
    const last=values.length-1, delta=values[last]!-values[last-1]!
    return {
      chart: lineChart(labels,values),
      question: 'How fast is accuracy changing?',
      guide: ['Use a line for ordered checkpoints.', 'Steeper segments mean faster change.'],
      detail: [`Epoch ${labels[last-1]} to ${labels[last]}`, `${values[last-1]}% → ${values[last]}%`,
        delta === 0 ? 'No change in accuracy.' : `${delta>0?'Up':'Down'} ${Math.abs(delta)} percentage point${Math.abs(delta)===1?'':'s'}.`],
    }
  }
  const lo=values.indexOf(Math.min(...values)), hi=values.indexOf(Math.max(...values))
  return {
    chart: radarChart(labels,values),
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
  const question = flow ? 'Where do predictions come from?' : 'Which mistake occurs most often?'
  const guide = flow ? ['Follow each ribbon to its prediction.', 'Wider ribbons carry more cases.'] :
    ['Each row is a true class. Find errors', 'outside the diagonal.']
  if (!focus) return {chart,question,guide,detail: ['Classification errors', '0 cases', maximum ? 'All predictions are correct.' : 'No observations.']}
  const {actual:i,predicted:j,value}=focus
  const total=flow ? counts.reduce((sum,row)=>sum+row[j]!,0) : counts[i]!.reduce((sum,n)=>sum+n,0)
  return {chart,question,guide,detail: [
    `${labels[i]} → ${labels[j]}`, `${value} of ${total}`,
    flow ? `predictions of “${labels[j]}” came from “${labels[i]}”.` : `actual “${labels[i]}” cases were labeled “${labels[j]}”.`,
  ]}
}

// The slide and the copyable scenes use the same SVG and compute the takeaway from the same input.
export function chartView(kind:View, p:Profile|Counts) {
  const { chart, question, guide, detail } = kind==='line'||kind==='radar'
    ? profileDetails(kind,p as Profile) : countDetails(kind,p as Counts)
  const caption = {line:'Validation accuracy by epoch', radar:'Accuracy by test condition',
    heatmap:'Cases by class', sankey:'Cases by prediction'}[kind]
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
    const p=parameters as unknown as (Profile|Counts) & {title:string,alt:string,source?:string}
    frame(root,`
      .ec-stage { position:absolute; inset:5cqh 6cqw 14cqh; font-variant-numeric:tabular-nums; }
      .ec-heading { font:780 ${TYPE.title}cqw/1.08 var(--pm-font-site); letter-spacing:-.025em; }
      .ec-chart { position:absolute; width:100%; top:15cqh; }
      .ec-source { position:absolute; bottom:0; color:var(--c-muted); font-size:${TYPE.label}cqw; }
    `,`<div class="ec-stage">
      <div class="ec-heading">${escape(p.title)}</div>
      <svg class="ec-chart" viewBox="0 0 1000 327" role="img"><title>${escape(p.alt)}</title>${chartView(kind,p)}</svg>
      ${p.source ? `<div class="ec-source">${escape(p.source)}</div>` : ''}
    </div>`)
    const tl=gsap.timeline()
    for(const [i,selector] of ['.ec-chart','.ec-answer'].entries()) {
      tl.fromTo(selector,{opacity:0,y:14},{opacity:1,y:0,immediateRender:true,
        duration:Math.min(500,durations[i]!)/1000,ease:'power2.inOut'},at(i)/1000)
    }
    return tl
  })
}
