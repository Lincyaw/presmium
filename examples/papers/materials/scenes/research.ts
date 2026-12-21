import { d3Scene } from '@lincyaw/addon-motion/scene'
import { focusFrame } from '../../kit/focus.ts'
import { dumbbell } from '../../kit/templates/dumbbell.ts'
import { barLayers } from '../../kit/templates/echarts.ts'
import { data, gap } from './resnet.ts'
import { lessonFrame, type Lesson } from './teach.ts'

const ink = 'var(--c-ink)', muted = 'var(--c-muted)', accent = 'var(--c-accent)'
const rule = 'var(--c-line-strong)'
const text = (x:number,y:number,value:string,size=22,color=ink,weight=560,anchor='start') =>
  `<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${value}</text>`

export default d3Scene(({root,d3,parameters,durations,at}) => {
  const bars = data.map(row=>barLayers({rows:[{label:'Plain',value:row.first},{label:'ResNet',value:row.second}],
    unit:'%', decimals:2, max:30}))
  const x = d3.scalePoint(data.map(r=>r.label),[88,302])
  const y = d3.scaleLinear([25,29],[185,16])
  const series = (key:'first'|'second',name:string,color:string) => {
    const points = data.map(r=>[x(r.label)!,y(r[key])] as [number,number])
    const [endX,endY]=points[1]!
    return `<path d="${d3.line()(points)}" stroke="${color}" stroke-width="5" fill="none" pathLength="1"
      stroke-dasharray="1 2" style="stroke-dashoffset:calc(1 - var(--trace))"/>
      ${points.map(([a,b])=>`<circle cx="${a}" cy="${b}" r="${key==='first'?10:6}" fill="${key==='first'?'var(--c-surface)':color}"
        stroke="${color}" stroke-width="3"/>`).join('')}
      ${text(endX+23,endY+7,name,21,color,660)}`
  }
  const slopes = [25,27,29].map(t=>`<path d="M69 ${y(t)}H317" stroke="${rule}" stroke-width="1.3"/>
    ${text(4,y(t)+6,t+'%',18,muted)}`).join('') +
    data.map(r=>text(x(r.label)!,219,r.label,20,muted,570,'middle')).join('') +
    series('first','Plain',muted)+series('second','ResNet',accent)

  const views = [
    ['ECharts · Compare at 18 layers',bars[0]!,gap(0)+' percentage points apart','The two models have similar error rates.'],
    ['ECharts · Compare at 34 layers',bars[1]!,gap(1)+' percentage points apart','ResNet has the lower error rate.'],
    ['D3 · Follow each model',slopes,'The models move in opposite directions','At 34 layers, only ResNet improves.'],
    ['D3 · Compare the distances',dumbbell(d3,data,'Plain','ResNet','%',2),'The gap is larger at 34 layers',gap(0)+' vs. '+gap(1)+' percentage points'],
  ] as const
  const targets = [
    {x:2,y:139,width:442,height:57}, {x:2,y:202,width:442,height:57},
    {x:2,y:139,width:442,height:120}, {x:156,y:88,width:288,height:171}, {x:2,y:139,width:442,height:120},
  ]
  const table = ['Depth','Plain','ResNet'].map((s,i)=>text([16,278,426][i]!,121,s,22,muted,620,i?'end':'start')).join('')+
    `<path d="M6 133H440" stroke="${rule}" stroke-width="1.6"/>`+
    data.map((r,i)=>[r.label,r.first.toFixed(2),r.second.toFixed(2)].map((s,j)=>
      text([16,278,426][j]!,176+63*i,s,23,ink,610,j?'end':'start')).join('')).join('')
  const notes = (main:string,detail:string) => text(3,347,main,main.length>32?22:25,accent,720)+text(3,387,detail,22)
  const el = lessonFrame(root,parameters as unknown as Lesson,`
    ${text(6,30,'ImageNet validation',25,ink,720)}
    ${text(6,70,'Wrong first predictions (%)',22,muted)}
    <g class="active-row">${focusFrame(targets[0]!)}</g>${table}
    ${text(7,347,'Lower error is better.',23,ink,710)}
    ${text(7,387,'10 crops per image · He et al., Table 2',22,muted)}
    <svg x="507" width="493" height="410" overflow="hidden">
      <g class="charts">${views.map(([heading,drawing,main,detail],i)=>`
        <g transform="translate(0 ${i*410})">
          ${text(3,30,heading,25,ink,710)}
          <g transform="translate(0 57)">${drawing}</g>
          ${i===2 ? `<svg y="303" width="493" height="107" overflow="hidden">
            <g style="transform:translateY(calc(-303px - 107px * var(--trace)))">
              ${notes('Which model benefits from depth?', 'Each dot marks one measured error rate.')}
              <g transform="translate(0 107)">${notes(main,detail)}</g>
            </g>
          </svg>` : notes(main,detail)}
        </g>`).join('')}</g>
    </svg>`)
  const outline = el.querySelector<SVGRectElement>('.active-row rect')!
  const plots = el.querySelector('.charts')!
  const phase = (ms:number,i:number) => d3.easeCubicInOut(Math.max(0,Math.min(1,(ms-at(i))/Math.min(500,durations[i]!))))
  const positions = d3.piecewise(d3.interpolateObject,targets)
  return (ms:number) => {
    // Hold the D3 axes still for the trace. Only the other steps scroll to a new chart.
    const position = phase(ms,1)+phase(ms,2)+phase(ms,4)
    const focus = position+phase(ms,3)
    const rect = positions(focus/(targets.length-1))
    for(const key of ['x','y','width','height'] as const) outline.style.setProperty(key,rect[key]+'px')
    outline.style.strokeOpacity = String(1 - .85*Math.sin(focus*Math.PI)**2)
    outline.style.opacity = String(phase(ms,0))
    plots.setAttribute('opacity',String(phase(ms,0) * (.16 + .84 * Math.cos(Math.PI * position)**2)))
    plots.setAttribute('transform',`translate(0 ${-410*position})`)
    el.style.setProperty('--trace',String(phase(ms,3)))
  }
})
