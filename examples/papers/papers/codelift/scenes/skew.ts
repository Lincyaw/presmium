import { accent, at, box, circle, fade, focus, gold, ink, mid, move, muted, path, scene, show, txt, warm } from './paper.ts'
import { comparison, rowY, suite } from './pandas.ts'
import traces from './data/distributions.json'

// Vector strokes from miscalibration.pdf. Preserve the PDF's log / log / linear
// horizontal axes and its 0–100% vertical coordinates while reflowing the type.
const colors = [accent,'var(--pm-color-category-5)',gold]
const ticks = [
  [[0,'1'],[.29245,'10'],[.5849,'100'],[.87735,'1k']],
  [[0,'≤0.01'],[.25,'0.1'],[.5,'1'],[.75,'10'],[1,'≥100']],
  [[0,'0'],[.25,'25'],[.5,'50'],[.75,'75'],[1,'100']],
] as const
const w = 252, h = 167
const steps = ['family','existing','easy','all']
interface Panel { name:string, population:string, axis:string, share:string, threshold:string, effect?:string }

function plot(i:number,p:Panel,opacity:string) {
  const trace = traces[i]!, color = colors[i]!
  const t = 'var(--'+steps[i]+')'
  const x = w * [.29245,.25,.9][i]!, y = h * [.104,.207,.845][i]!
  const [cx,cy] = [[154,80],[160,99],[105,55]][i]!
  const shade = i===1?box(0,y,x,h-y,color,0):box(x,0,w-x,y,color,0)
  const guides = `<path d="M${i===1?0:w} ${y}H${x}V${i===1?h:0}" stroke="${color}"
    fill="none" stroke-width="1.5" stroke-dasharray="4 3"/>`
  const axes = [0,50,100].map(n=>at(0,h*(1-n/100),
    txt(-10,6,n,17,muted,550,'end')+show('.18',path('M0 0H'+w,muted,1)))).join('')
    + path(`M0 0V${h}H${w}`,muted,1.6)
  const labels=ticks[i]!.map(([u,label])=>at(u*w,h,path('M0 0v5',muted,1.5)+mid(0,24,label,17,muted,550))).join('')
  const data = `<g transform="scale(${w/trace.width} ${h/143.058}) translate(${-trace.x} -14.383)">
    <path d="${trace.d}" stroke="${muted}" opacity=".36" fill="none" stroke-width="2"/>
    <path d="${trace.d}" stroke="${color}" stroke-width="2.65" stroke-linejoin="round"
      pathLength="1" stroke-dasharray="1 1" fill="none" style="stroke-dashoffset:calc(1 - ${t})"/>
    </g>`
  const note = show(t,show('.11',shade)+guides+circle(x,y,4.5,color)
    +mid(cx!,cy!,p.share,24,color,750)+mid(cx!,cy!+24,p.threshold,17.8,ink,580))
  // Keep the common axes in place while the selected distribution changes.
  return show(opacity,at(-107,76,axes+data))
    +fade(opacity,mid(0,25,p.name,22,color,735)
      +mid(0,56,p.population,18.5,muted,560)
      +at(-107,76,labels+note)
      +mid(0,300,p.axis,20,ink,660)
      +(p.effect ? mid(0,351,p.effect,21,color,680) : ''))
}

// The pandas rows are examples. The curves describe R2E-Gym populations.
// Moving the focus selects the corresponding mechanism, never a data point.
export default scene<{panels:Panel[]}>(steps,p=>{
  const existing='var(--existing)', easy='var(--easy)', all='var(--all)'
  const frame=move('0px',`${rowY(2)-rowY(0)}px * ${existing} + ${rowY(3)-rowY(2)}px * ${easy}`,
    `<g style="--atom-tone:${gold};--atom-tone-soft:${warm}">${focus(-1,rowY(0)-26,566,52)}</g>`)
  const progress=show(existing+' - '+easy,focus(-1,rowY(0)-26,566,52))
  // The two deltas refer only to the highlighted behaviors in patch A.
  const deltas=show(existing+' - '+easy,
    mid(224,rowY(0)+7,'+'+suite[0]!.count,22,accent,720)
    +mid(224,rowY(2)+7,'−'+suite[2]!.count,22,gold,720))
  const example=at(0,14,comparison(frame+progress)+deltas
    +fade('1 - '+existing,txt(55,331,'One warning type, three classes',21,gold,650))
    +fade(easy,txt(55,331,'All 8 patches pass these 4 checks',21,gold,650)))
  // The active curve stays on the right as the other two return for comparison.
  const selected=['1 - '+existing,existing+' - '+easy,easy]
  const panels=p.panels.map((panel,i)=>plot(i,panel,selected[i]!)).join('')
  const expanded=at(795,0,`<g style="transform:scale(calc(1.045 - .045 * ${all}))">`
    +panels+'</g>')
  const summary=p.panels.slice(0,2).map((panel,i)=>at(160+340*i,0,plot(i,panel,all))).join('')
  return at(0,23,fade('1 - '+all,example)+summary+move('45px * '+all,'0px',expanded))
})
