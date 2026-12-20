import { defineScene } from '@lincyaw/addon-motion/scene'
import { easeCubicInOut, interpolateNumber, randomLcg, scaleLinear, select } from 'd3'
import { OrthographicCamera, Vector3 } from 'three'
import { focusFrame } from '../../kit/focus.ts'
import { lessonFrame, type Lesson } from './teach.ts'

const ink = 'var(--c-ink)', muted = 'var(--c-muted)', blue = 'var(--c-accent)'
const rule = 'var(--c-line-strong)', background = 'var(--c-surface)'
const groups = [
  { name: 'A', center: new Vector3(2, 2, 1), color: blue },
  { name: 'B', center: new Vector3(2, 2, 5), color: 'var(--c-ours)' },
  { name: 'C', center: new Vector3(5, 4, 3), color: muted },
]
const views = [
  ['D3 · X and Y', 'A and B overlap.', 'Both centers project to (2, 2).'],
  ['D3 · X and Z', 'Switch the vertical axis to Z.', 'The two centers now separate.'],
  ['Three.js · Orbit the camera', 'Keep the same coordinates.', 'Move the camera around the groups.'],
  ['Three.js · Inspect the separation', 'The centers differ by 4 units.', 'X and Y match. Only Z changes.'],
] as const

const text = (x:number, y:number, s:string | number, size=22, fill=ink, weight=550, anchor='start') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}">${s}</text>`
const middle = (x:number, y:number, s:string | number, fill=ink) => text(x,y,s,24,fill,620,'middle')

function table() {
  const column = (i:number, height=214) => ({ x:128+100*i, y:59, width:80, height })
  return `${text(4,31,'Illustrative cluster centers',26,ink,720)}
    <g style="opacity:calc(1 - var(--measure))">${focusFrame(column(0))}</g>
    <g style="opacity:calc(var(--orbit) - var(--measure))">${focusFrame(column(1))}</g>
    <g style="transform:translateX(calc(100px * var(--vertical)));--progress:var(--measure);
      stroke-opacity:calc(.55 + .45 * cos((var(--vertical) + var(--measure)) * 1turn))">
      ${focusFrame(column(1),column(1,163))}
    </g>
    ${text(8,94,'Cluster',22,muted)}
    ${['X','Y','Z'].map((s,i)=>middle(168+i*100,94,s)).join('')}
    <path d="M6 110H418" stroke="${rule}" stroke-width="1.5"/>
    ${groups.map(({name,center,color},i) => {
      const y = 153 + i*51
      return `<circle cx="19" cy="${y-8}" r="8" fill="${color}"/>` +
        text(43,y,name,24,color,720) + center.toArray().map((n,j)=>middle(168+j*100,y,n)).join('')
    }).join('')}
    <svg y="303" width="450" height="106" overflow="hidden">
      <g style="transform:translateY(calc(-106px * var(--view)))">
        ${views.map(([,title,detail],i)=>text(4,i*106+39,title,25,blue,690)+text(4,i*106+79,detail)).join('')}
      </g>
    </svg>`
}

export default defineScene(({root,parameters,durations,at})=>{
  const x = scaleLinear([0,6],[539,929]), y = scaleLinear([0,6],[348,86])
  const grid = x.ticks(3).map(t=>
    `<path d="M${x(t)} 86V348M539 ${y(t)}H929" stroke="${rule}" stroke-width="1.4" opacity=".65"/>` +
    text(x(t),379,t,20,muted,540,'middle') + text(521,y(t)+7,t,20,muted,540,'end')).join('')
  const el = lessonFrame(root,parameters as unknown as Lesson,`
    ${table()}
    <g class="view-title">${text(736,32,views[0][0],26,ink,720,'middle')}</g>
    <g class="projection" style="opacity:var(--start)">
      <g style="opacity:calc(1 - var(--orbit))">
        ${grid}${middle(966,356,'X')}
        <g class="vertical-label">${middle(485,94,'Y')}</g>
      </g>
    </g>`)
  const plot = select(el).select<SVGGElement>('.projection')
  const title = select(el).select('.view-title text')
  const axis = select(el).select('.vertical-label text')
  const camera = new OrthographicCamera(-3,3,3,-3,.1,100)
  const origin = new Vector3(3,3,3)
  camera.up.set(0,0,1)

  // Mirrored samples keep the mean of each cloud exactly at its listed center.
  const random = randomLcg(11)
  const samples = groups.flatMap(({center,color})=>Array.from({length:16},()=>{
    const v = new Vector3(random()-.5,random()-.5,random()-.5)
    return [{point:center.clone().add(v),color},{point:center.clone().sub(v),color}]
  }).flat()).map(sample=>({...sample,depth:0}))
  const cube = plot.append('g').style('opacity','var(--orbit)')
  const edge = (a:Vector3,b:Vector3) => ({
    a,b, line:cube.append('line').attr('stroke',rule).attr('stroke-width',1.5),
  })
  const edges = [0,6].flatMap(i=>[0,6].flatMap(j=>[
    edge(new Vector3(0,i,j),new Vector3(6,i,j)),
    edge(new Vector3(i,0,j),new Vector3(i,6,j)),
    edge(new Vector3(i,j,0),new Vector3(i,j,6)),
  ]))
  const dots = plot.append('g').selectAll('circle').data(samples).join('circle')
    .attr('fill',d=>d.color).attr('opacity',.76)
  const names = groups.map(({name,color})=>plot.append('g').html(
    `<circle r="6" fill="${color}" stroke="${background}" stroke-width="2"/>` +
    `<g stroke="${background}" stroke-width="5" paint-order="stroke">${middle(name==='C'?47:-47,8,name,color)}</g>`))
  const measure = plot.append('g').style('opacity','var(--measure)')
  const bracket = measure.append('path').attr('fill','none').attr('stroke',ink).attr('stroke-width',2.6)
  const dimension = measure.append('text').attr('text-anchor','end').attr('font-size',22).attr('font-weight',670)
    .attr('fill',ink).attr('stroke',background).attr('stroke-width',5).attr('paint-order','stroke').text('4 units')

  return (ms:number)=>{
    const phase = (k:number)=>easeCubicInOut(Math.max(0,Math.min(1,(ms-at(k))/Math.min(500,durations[k]!))))
    const start=phase(0), vertical=phase(1), orbit=phase(2), measure=phase(3)
    const values = {start,vertical,orbit,measure,view:vertical+orbit+measure}
    for (const [name,v] of Object.entries(values)) el.style.setProperty('--'+name,String(v))
    // Fade the single label through the change of axes so no partial letters cross the plot.
    const fade = (t:number) => Math.cos(Math.PI * t) ** 2
    title.text(views[Math.round(values.view)]![0]).attr('opacity',fade(values.view))
    axis.text(vertical<.5?'Y':'Z').attr('opacity',fade(vertical))
    // In the XZ view the camera looks along Y. Orbit from exactly that orientation.
    const turn = (-31*orbit + 76*measure)*Math.PI/180
    const lift = (19*orbit + 5*measure)*Math.PI/180
    camera.position.set(Math.sin(turn)*Math.cos(lift),-Math.cos(turn)*Math.cos(lift),Math.sin(lift))
      .multiplyScalar(15).add(origin)
    camera.lookAt(origin)
    camera.updateMatrixWorld()
    const project = (p:Vector3)=>{
      const q=p.clone().project(camera)
      return {
        x:interpolateNumber(x(p.x),734+q.x*100)(orbit),
        y:interpolateNumber(y(interpolateNumber(p.y,p.z)(vertical)),223-q.y*100)(orbit),
        depth:q.z,
      }
    }
    edges.forEach(({a,b,line})=>{
      const u=project(a), v=project(b)
      line.attr('x1',u.x).attr('y1',u.y).attr('x2',v.x).attr('y2',v.y)
    })
    const points = samples.map(sample=>{
      const p = project(sample.point)
      sample.depth = p.depth * orbit
      return p
    })
    dots.attr('cx',(_,i)=>points[i]!.x).attr('cy',(_,i)=>points[i]!.y)
      .attr('r',(_,i)=>4.5 - 9*(points[i]!.depth+.7)*orbit)
      .sort((a,b)=>b.depth-a.depth)
    const centers=groups.map(({center})=>project(center))
    names.forEach((name,i)=>{
      const p=centers[i]!
      const offset = i===2 ? 0 : (1-vertical)*(i===0 ? 16 : -16)
      name.attr('transform',`translate(${p.x} ${p.y})`)
      name.select('text').attr('y',8+offset)
    })
    const a=centers[0]!, b=centers[1]!
    bracket.attr('d',`M${a.x-16} ${a.y}h-12V${b.y}h12`)
    dimension.attr('x',a.x-43).attr('y',(a.y+b.y)/2+7)
  }
})
