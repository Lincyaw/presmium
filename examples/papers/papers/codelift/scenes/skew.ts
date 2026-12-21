import { accent, at, box, circle, gold, ink, mid, muted, path, scene, show, swap, txt } from './paper.ts'
import traces from './data/distributions.json'

// Vector strokes from miscalibration.pdf. Preserve the PDF's log / log / linear
// horizontal axes and its 0–100% vertical coordinates while reflowing the type.
const colors = [accent,'var(--pm-color-category-5)',gold]
const ticks = [
  [[0,'1'],[.29245,'10'],[.5849,'100'],[.87735,'1k']],
  [[0,'≤0.01'],[.25,'0.1'],[.5,'1'],[.75,'10'],[1,'≥100']],
  [[0,'0'],[.25,'25'],[.5,'50'],[.75,'75'],[1,'100']],
] as const
const w = 246, h = 148
const steps = ['family','existing','easy']
interface Panel { name:string, population:string, axis:string, share:string, threshold:string, effect:string[] }

function plot(i:number,p:Panel) {
  const trace = traces[i]!, color = colors[i]!
  const t = 'var(--'+steps[i]+')'
  const x = w * [.29245,.25,.9][i]!, y = h * [.104,.207,.845][i]!
  const [cx,cy] = [[154,74],[156,86],[106,48]][i]!
  const shade = i===1?box(0,y,x,h-y,color,0):box(x,0,w-x,y,color,0)
  const guides = `<path d="M${i===1?0:w} ${y}H${x}V${i===1?h:0}" stroke="${color}"
    fill="none" stroke-width="1.5" stroke-dasharray="4 3"/>`
  const axes = [0,50,100].map(n=>at(0,h*(1-n/100),
    txt(-10,6,n,17,muted,550,'end')+show('.18',path('M0 0H'+w,muted,1)))).join('')
    + path(`M0 0V${h}H${w}`,muted,1.6)
    + ticks[i]!.map(([u,label])=>at(u*w,h,path('M0 0v5',muted,1.5)+mid(0,24,label,17,muted,550))).join('')
  const data = `<g transform="scale(${w/trace.width} ${h/143.058}) translate(${-trace.x} -14.383)">
    <path d="${trace.d}" stroke="${muted}" opacity=".36" fill="none" stroke-width="2"/>
    <path d="${trace.d}" stroke="${color}" stroke-width="2.65" stroke-linejoin="round"
      pathLength="1" stroke-dasharray="1 1" fill="none" style="stroke-dashoffset:calc(1 - ${t})"/>
    </g>`
  const note = show(t,show('.11',shade)+guides+circle(x,y,4.5,color)
    +mid(cx!,cy!,p.share,24,color,750)+mid(cx!,cy!+24,p.threshold,17.8,ink,580))
  return show('0.74 + 0.26 * '+t,mid(0,25,p.name,22,color,735)
    +mid(0,56,p.population,18.5,muted,560)
    +at(-107,76,axes+data+note)
    +mid(0,279,p.axis,19,ink,660))
    +show(t,mid(0,321,p.effect[0]!,20.5,ink,550)+mid(0,347,p.effect[1]!,20.5,ink,550))
}

export default scene<{panels:Panel[],notes:string[]}>(steps,p=>
  p.panels.map((panel,i)=>at(160+340*i,0,plot(i,panel))).join('')
  +swap(500,401,'var(--existing) + var(--easy)',p.notes.map(line=>mid(0,0,line,22,accent,680))))
