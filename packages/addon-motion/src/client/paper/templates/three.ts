import { defineScene, threeScene, type Scene, type SceneContext } from '../../scene.ts'
import { easeCubicInOut, interpolateNumber, randomLcg, scaleLinear, select } from 'd3'
import { OrthographicCamera, Vector3 } from 'three'
import { focusFrame } from '../focus.ts'
import { escape, frame, TYPE } from '../frame.ts'

const ink = 'var(--c-ink)', muted = 'var(--c-muted)', blue = 'var(--c-accent)'
const rule = 'var(--c-line-strong)', background = 'var(--c-surface)'
const tints = [blue, 'var(--c-ours)', muted] as const
const example = [{x:2,y:2,z:1},{x:2,y:2,z:5},{x:5,y:4,z:3}]
interface Parameters {
  title: string
  context: string
  alt: string
  centers: typeof example
}

const text = (x:number, y:number, s:string | number, size=22, fill=ink, weight=550, anchor='start') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" font-weight="${weight}" fill="${fill}">${escape(String(s))}</text>`
const middle = (x:number, y:number, s:string | number, fill=ink) => text(x,y,s,24,fill,620,'middle')

interface Sample { point: Vector3, index: number }
interface Group { center: Vector3, name: string, color: string }

function table(groups: Group[], views: string[][]) {
  const column = (i:number, height=214) => ({ x:128+100*i, y:59, width:80, height })
  return `${text(4,31,'Cluster centers',26,ink,720)}
    <g style="opacity:calc(1 - var(--measure))">${focusFrame(column(0))}</g>
    <g style="opacity:calc(var(--orbit) - var(--measure))">${focusFrame(column(1))}</g>
    <g style="transform:translateX(calc(100px * var(--vertical)));--progress:var(--measure);
      stroke-opacity:calc(.55 + .45 * cos((var(--vertical) + var(--measure)) * 1turn))">
      ${focusFrame(column(1),column(1,163))}
    </g>
    ${text(8,94,'Cluster',22,muted)}
    ${['X','Y','Z'].map((s,i)=>middle(168+i*100,94,s)).join('')}
    ${groups.map(({name,center,color},i) => {
      const y = 153 + i*51
      return `<circle cx="19" cy="${y-8}" r="8" fill="${color}"/>` +
        text(43,y,name,24,color,720) + center.toArray().map((n,j)=>middle(168+j*100,y,n)).join('')
    }).join('')}
    <svg y="303" width="450" height="106" overflow="hidden">
      <g style="transform:translateY(calc(-106px * var(--view)))">
        ${views.map(([,title,detail],i)=>text(4,i*106+39,title!,25,blue,690)+text(4,i*106+79,detail!)).join('')}
      </g>
    </svg>`
}

// Keep the WebGL surface out of SVG foreignObject. In WebKit a composited canvas
// there can ignore its parent transform and opacity when the view changes.
const viewport = { x:484, y:43, width:500, height:360 }
function cloudLayers(svg: SVGSVGElement) {
  const { width, height } = svg.viewBox.baseVal
  const bounds = document.createElement('div')
  bounds.className = svg.getAttribute('class')!
  bounds.style.containerType = 'size'
  svg.replaceWith(bounds)
  svg.removeAttribute('class')

  // Match SVG's centered meet scaling even when the page is letterboxed.
  const stage = document.createElement('div')
  stage.style.cssText = `position:absolute;inset:0;margin:auto;aspect-ratio:${width}/${height};
    width:min(100cqw, calc(100cqh * ${width / height}));height:min(100cqh, calc(100cqw * ${height / width}))`
  bounds.append(stage)
  const cloud = document.createElement('div')
  cloud.style.cssText = `position:absolute;left:${viewport.x / width * 100}%;top:${viewport.y / height * 100}%;
    width:${viewport.width / width * 100}%;height:${viewport.height / height * 100}%;pointer-events:none`
  svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;overflow:visible'
  const overlay = svg.cloneNode(false) as SVGSVGElement
  overlay.removeAttribute('role')
  overlay.setAttribute('aria-hidden','true')
  stage.append(svg,cloud,overlay)
  return { cloud, overlay }
}
async function spheres(ctx:SceneContext, root:HTMLElement, samples:Sample[], camera:OrthographicCamera) {
  const scene = threeScene(({ THREE, renderer, color }) => {
    const world = new THREE.Scene()
    const light = new THREE.DirectionalLight(0xffffff, 2.6)
    light.position.set(-2,-4,6)
    world.add(light, new THREE.AmbientLight(0xffffff,1.35))
    const colors = [color('accent'), getComputedStyle(root).getPropertyValue('--c-ours').trim(), color('muted')]
      .map(c => new THREE.Color(c))
    const geometry = new THREE.SphereGeometry(.16, 20, 14)
    const material = new THREE.MeshStandardMaterial({ roughness:.48 })
    const mesh = new THREE.InstancedMesh(geometry,material,samples.length)
    const transform = new THREE.Matrix4()
    samples.forEach(({point,index},i)=>{
      mesh.setMatrixAt(i,transform.makeTranslation(point))
      mesh.setColorAt(i,colors[index]!)
    })
    world.add(mesh)
    return {
      render() { renderer.render(world,camera) },
      dispose() { mesh.dispose(); geometry.dispose(); material.dispose() },
    }
  })
  // Reading pages may run with WebGL disabled. In that case the D3 marks keep
  // following the Three.js camera, including depth order and the final ruler.
  if (!window.WebGL2RenderingContext) return
  const {width,height}=viewport
  try {
    return await scene.create({ root,width,height,at:ctx.at,durations:ctx.durations,
      parameters:ctx.parameters,total:ctx.total,color:ctx.color,math:ctx.math })
  } catch (error) {
    if (!(error instanceof Error && /webgl context/i.test(error.message))) throw error
  }
}

type Layout = (context:SceneContext, drawing:string)=>HTMLElement
export function pointViews(layout: Layout) {
  return defineScene(async ctx=>{
    const { parameters, durations, at } = ctx
    const centers=(parameters as unknown as Parameters).centers ?? example
    const groups=centers.map(({x,y,z},i)=>({center:new Vector3(x,y,z),name:'ABC'[i]!,color:tints[i]!}))
    const [a,b]=[groups[0]!.center,groups[1]!.center]
    const overlap=a.x===b.x && a.y===b.y
    const gap=Math.abs(a.z-b.z)
    const amount=`${gap} ${gap===1?'unit':'units'}`
    const views = [
      ['D3 · X and Y', overlap?'A and B overlap.':'A and B have distinct centers.',
        overlap?`Both centers project to (${a.x}, ${a.y}).`:`A is at (${a.x}, ${a.y}). B is at (${b.x}, ${b.y}).`],
      ['D3 · X and Z', 'Switch the vertical axis to Z.',
        a.x===b.x && !gap ? 'A and B coincide in this view.' : `A is at (${a.x}, ${a.z}). B is at (${b.x}, ${b.z}).`],
      ['Three.js · Orbit the camera', 'Keep the same coordinates.', 'Move the camera around the groups.'],
      ['Three.js · Measure depth', gap?`A and B differ by ${amount} in Z.`:'A and B have the same depth.',
        overlap && gap ? 'X and Y match. Only Z changes.' : `Compare the Z values of ${a.z} and ${b.z}.`],
    ]
    const x=scaleLinear([0,6],[539,929]), y=scaleLinear([0,6],[355,91])
    const grid = x.ticks(3).map(t=>
      `<path d="M${x(t)} 91V355M539 ${y(t)}H929" stroke="${rule}" stroke-width="1.4" opacity=".65"/>` +
      text(x(t),386,t,20,muted,540,'middle') + text(521,y(t)+7,t,20,muted,540,'end')).join('')
    const el=layout(ctx,`
      ${table(groups,views)}
      <g class="view-title">${text(736,32,views[0]![0]!,26,ink,720,'middle')}</g>
      <g class="projection" style="opacity:var(--start)">
        <g style="opacity:calc(1 - var(--orbit))">
          ${grid}${middle(966,363,'X')}
          <g class="vertical-label">${middle(485,99,'Y')}</g>
        </g>
        <g class="cube" style="opacity:var(--orbit)"></g>
      </g>`)
    const plot = select(el).select<SVGGElement>('.projection')
    const title = select(el).select('.view-title text')
    const axis = select(el).select('.vertical-label text')
    const camera = new OrthographicCamera(-3,3,3,-3,.1,100)
    const origin = new Vector3(3,3,3)
    camera.up.set(0,0,1)

    // Mirrored samples keep the mean of each cloud exactly at its listed center.
    const random = randomLcg(11)
    const samples = groups.flatMap(({center},index)=>Array.from({length:16},()=>{
      const v = new Vector3(random()-.5,random()-.5,random()-.5)
      return [{point:center.clone().add(v),index},{point:center.clone().sub(v),index}]
    }).flat())
    const {cloud,overlay}=cloudLayers(plot.node()!.ownerSVGElement!)
    const marks=select(overlay).append('g').style('opacity','var(--start)')
    const renderer:Scene|undefined = await spheres(ctx,cloud,samples,camera)
    const cube = plot.select('.cube')
    const floor = cube.append('polygon').attr('fill','var(--c-sunk)')
    const edge = (a:Vector3,b:Vector3) => ({
      a,b, line:cube.append('line').attr('stroke',rule).attr('stroke-width',1.5),
    })
    const edges = [0,6].flatMap(i=>[0,6].flatMap(j=>[
      edge(new Vector3(0,i,j),new Vector3(6,i,j)),
      edge(new Vector3(i,0,j),new Vector3(i,6,j)),
      edge(new Vector3(i,j,0),new Vector3(i,j,6)),
    ]))
    const dots = marks.append('g').selectAll('circle').data(samples.map(s=>({...s,depth:0}))).join('circle')
      .attr('fill',d=>tints[d.index]!)
    const names = groups.map(({name,color})=>marks.append('g').html(
      `<circle r="5" fill="${color}" stroke="${background}" stroke-width="2"/>` +
      `<g stroke="${background}" stroke-width="5" paint-order="stroke">${middle(name==='C'?47:-47,8,name,color)}</g>`))
    const measure = marks.append('g').style('opacity','var(--measure)')
    const bracket = measure.append('path').attr('fill','none').attr('stroke',ink).attr('stroke-width',2.6)
    const leader = measure.append('path').attr('fill','none').attr('stroke',muted).attr('stroke-width',1.6)
      .attr('stroke-dasharray','4 4')
    const dimension = measure.append('text').attr('text-anchor','end').attr('font-size',22).attr('font-weight',670)
      .attr('fill',ink).attr('stroke',background).attr('stroke-width',5).attr('paint-order','stroke').text(amount)

    function seek(ms:number) {
      const phase = (k:number)=>easeCubicInOut(Math.max(0,Math.min(1,(ms-at(k))/Math.min(500,durations[k]!))))
      const start=phase(0), vertical=phase(1), orbit=phase(2), measure=phase(3)
      const values = {start,vertical,orbit,measure,view:vertical+orbit+measure}
      for (const [name,v] of Object.entries(values)) el.style.setProperty('--'+name,String(v))
      const fade = (t:number) => Math.cos(Math.PI * t) ** 2
      title.text(views[Math.round(values.view)]![0]!).attr('opacity',fade(values.view))
      axis.text(vertical<.5?'Y':'Z').attr('opacity',fade(vertical))

      // Start exactly aligned with D3's XZ axes. Preserve the point positions
      // through the orbit by changing the frustum and camera, never the samples.
      const turn = (-31*orbit + 76*measure)*Math.PI/180
      const lift = (19*orbit + 5*measure)*Math.PI/180
      const sx=interpolateNumber(65,35)(orbit), sy=interpolateNumber(44,35)(orbit)
      camera.right=viewport.width/2/sx
      camera.left=-camera.right
      camera.top=viewport.height/2/sy
      camera.bottom=-camera.top
      camera.updateProjectionMatrix()
      camera.position.set(Math.sin(turn)*Math.cos(lift),-Math.cos(turn)*Math.cos(lift),Math.sin(lift))
        .multiplyScalar(15).add(origin)
      camera.lookAt(origin)
      camera.updateMatrixWorld()
      const project = (p:Vector3)=>{
        if (!orbit) return {x:x(p.x), y:y(interpolateNumber(p.y,p.z)(vertical)),depth:0}
        const q=p.clone().project(camera)
        return {x:viewport.x+(1+q.x)*viewport.width/2,y:viewport.y+(1-q.y)*viewport.height/2,depth:q.z}
      }
      floor.attr('points',[[0,0],[6,0],[6,6],[0,6]].map(([u,v])=>{
        const p=project(new Vector3(u,v,0))
        return p.x+','+p.y
      }).join(' '))
      edges.forEach(({a,b,line})=>{
        const u=project(a), v=project(b)
        line.attr('x1',u.x).attr('y1',u.y).attr('x2',v.x).attr('y2',v.y)
      })
      cloud.hidden = !renderer || orbit === 0
      cloud.style.opacity = String(orbit)
      if (renderer && orbit > 0) renderer.seek(ms)
      dots.attr('opacity',renderer ? .76*(1-orbit) : .76+.22*orbit)
        .each(function(d) {
          const p=project(d.point)
          d.depth=p.depth
          select(this).attr('cx',p.x).attr('cy',p.y).attr('r',4.5 + (1 - 9*(p.depth+.7))*orbit)
        }).sort((a,b)=>b.depth-a.depth)
      const positions=groups.map(({center})=>project(center))
      names.forEach((name,i)=>{
        const p=positions[i]!
        const offset = i===2 ? 0 : Math.max(0,1-Math.abs(positions[0]!.y-positions[1]!.y)/30)*(i===0?16:-16)
        name.attr('transform',`translate(${p.x} ${p.y})`)
        name.select('text').attr('y',8+offset)
      })
      const from=positions[0]!, end=positions[1]!
      const to=project(new Vector3(a.x,a.y,b.z))
      bracket.attr('d',`M${from.x-16} ${from.y}h-12V${to.y}h12`)
      leader.attr('d',overlap?'':`M${to.x} ${to.y}L${end.x} ${end.y}`)
      dimension.attr('x',from.x-43).attr('y',(from.y+to.y)/2+7)
    }
    return { seek,dispose(){ renderer?.dispose?.() } }
  })
}

export default pointViews(({root,parameters},drawing)=>{
  const p=parameters as unknown as Parameters
  return frame(root,`
    .cloud-heading { position:absolute; top:4cqh; left:5.6cqw; width:88.8cqw; }
    .cloud-title { font:780 ${TYPE.title}cqw/1.06 var(--pm-font-site); letter-spacing:-.03em; }
    .cloud-context { margin-top:1.4cqh; color:var(--c-muted); font-size:${TYPE.body}cqw; }
    .cloud-view { position:absolute; left:5.6cqw; top:21cqh; width:88.8cqw; height:64.7cqh;
      font-variant-numeric:tabular-nums; overflow:visible; }
  `, `<div class="cloud-heading">
        <div class="cloud-title" data-fit-line>${escape(p.title)}</div>
        <div class="cloud-context" data-fit-line>${escape(p.context)}</div>
      </div>
      <svg class="cloud-view" viewBox="0 0 1000 410" role="img"><title>${escape(p.alt)}</title>${drawing}</svg>`)
})
