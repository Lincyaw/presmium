import { line, randomLcg, scaleLinear, select } from 'd3'
import { OrthographicCamera, Vector3 } from 'three'
import { data } from './resnet.ts'
import type { Tools } from './teach.ts'

const accent = 'var(--c-accent)', muted = 'var(--c-muted)', rule = 'var(--c-line-strong)'

// Draw only between the two tested depths. Leave both observations in sight.
export function errorTrace({ txt }: Pick<Tools,'txt'>) {
  const y = scaleLinear([25,29],[48,-41])
  const points = data.map((row,i):[number,number] => [i ? 80 : -75, y(row.second)])
  return `<path d="M-137 -67V61H133" stroke="${rule}" stroke-width="3" fill="none"/>
    <g style="opacity:calc(1 - var(--pick))">${txt(58,-43,'ResNet error',20,muted,580)}</g>
    <path d="${line()(points)}" pathLength="1" stroke-dasharray="1 2"
      style="stroke-dashoffset:calc(1 - var(--trace))" stroke="${accent}" stroke-width="6" fill="none"/>
    ${points.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="8" fill="${accent}"/>
      <g style="opacity:calc(1 - var(--pick))">
        ${txt(x+(i?14:0),y-23,data[i]!.second.toFixed(2)+'%',21,accent,650)}
        ${txt(x,89,data[i]!.label,20,muted,550)}
      </g>`).join('')}`
}

// Preview the same overlap as the full point-cloud example. Only the camera moves.
export function clusterPreview(root: SVGGElement) {
  const layer = select(root)
  const camera = new OrthographicCamera(-4,4,4,-4,.1,50)
  const positions = [new Vector3(-1,-1,-2), new Vector3(-1,-1,2), new Vector3(2,1,0)]
  const colors = [accent, 'var(--c-ours)', muted]
  const random = randomLcg(9)
  const edges = [-3,3].flatMap(a=>[-3,3].flatMap(b=>[
    [new Vector3(-3,a,b),new Vector3(3,a,b)],
    [new Vector3(a,-3,b),new Vector3(a,3,b)],
    [new Vector3(a,b,-3),new Vector3(a,b,3)],
  ]))
  const cage = layer.append('path').attr('fill','none').attr('stroke',rule).attr('stroke-width',2.2)
  const samples = positions.flatMap((center,i)=>Array.from({length:12},()=>({
    color:colors[i]!, point:center.clone().add(new Vector3(random()-.5,random()-.5,random()-.5).multiplyScalar(1.45)),
  })))
  const points = layer.selectAll('circle').data(samples).join('circle').attr('fill',p=>p.color)
    .attr('opacity',.88).attr('r',5)
  const labels = layer.append('g').style('opacity','calc(1 - var(--pick))')
    .selectAll('text').data(positions).join('text').attr('font-weight',700).attr('font-size',21)
    .attr('text-anchor','middle').attr('fill',(_,i)=>colors[i]!).attr('stroke','var(--c-surface)')
    .attr('stroke-width',5).attr('paint-order','stroke').text((_,i)=>'ABC'[i]!)
  return (turn:number)=>{
    const angle = 1.12 * turn
    camera.position.set(16*Math.sin(angle), -5*turn, 16*Math.cos(angle))
    camera.lookAt(0,0,0)
    camera.updateMatrixWorld()
    const project = (v:Vector3) => v.clone().project(camera).multiplyScalar(84)
    cage.attr('d',edges.map(edge=>edge.map((v,i)=>{
      const p=project(v)
      return (i?'L':'M')+p.x+' '+(-p.y)
    }).join('')).join(''))
    points.attr('cx',p=>project(p.point).x).attr('cy',p=>-project(p.point).y)
    labels.attr('x',(v,i)=>project(v).x+(i===0 ? 32 : -32)).attr('y',v=>7-project(v).y)
  }
}
