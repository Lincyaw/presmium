import { chartView, type Counts, type Profile, type View } from '../../kit/templates/ec-view.ts'
import { teach } from './teach.ts'

export default teach((lesson,{beat,box,txt}) => {
  const {training,conditions,classes} = lesson as typeof lesson & {
    training:Profile, conditions:Profile, classes:Counts
  }
  const choices: [View,string,Profile|Counts][] = [
    ['line','Line',training], ['radar','Radar',conditions],
    ['heatmap','Heatmap',classes], ['sankey','Sankey',classes],
  ]
  choices.forEach(([key],i)=>beat(i,'.choices',{['--'+key]:0}))
  const index = 'var(--radar) + var(--heatmap) + var(--sankey)'
  const names=choices.map(([,name],i)=>txt(125+i*250,39,name,24,'var(--c-ink)',670)).join('')
  const charts=choices.map(([key,,values],i)=>{
    const next=choices[i+1]?.[0]
    const show=next ? `var(--${key}) - var(--${next})` : `var(--${key})`
    return `<g style="opacity:calc(${show});transform:translateX(calc((${i} - var(--index)) * 1024px))">
      ${chartView(key,values)}
    </g>`
  }).join('')
  return `<g class="choices" style="--line:1;--radar:1;--heatmap:1;--sankey:1;--index:calc(${index})">
    <g style="transform:translateX(calc(250px * var(--index)))">${box(31,3,188,53,'var(--c-accent-soft)',9)}</g>
    ${names}
    <svg y="80" width="1000" height="330" overflow="hidden">${charts}</svg>
  </g>`
})
