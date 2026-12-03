import { gsapScene } from '@lincyaw/addon-motion/scene'
import { after, bits, GEN, KILL, ORDER } from './data.ts'
import { cfg, edge, frame, group, POS, ROLE, text, tools, TYPE } from './kit.ts'

export default gsapScene(ctx => {
  const col=(i:number)=>109+i*6
  const panels=ORDER.map((block,k)=>{
    const result=after(k+1),input=result.incoming[block],output=result.outgoing[block]
    const row=(label:string,y:number,set:readonly number[],cls:string)=>text(91,y,label,'rd-muted',TYPE.small)+[...bits(set)].map((v,i)=>text(col(i),y,v,`${cls} bit-${i+1} rd-mono`,TYPE.lead,'middle')).join('')
    return group(`fp-panel fp-p${k}`,
      text(92,6,`Pass 1 · ${block}`,'rd-accent rd-heavy',TYPE.lead)+
      Array.from({length:8},(_,i)=>text(col(i),14,`D${i+1}`,'rd-muted rd-mono',TYPE.small,'middle')).join('')+
      row('IN',24,input,'fp-input')+row('kill',35,KILL[block],'fp-mask')+row('gen',46,GEN[block],'fp-gen')+row('OUT',63,[],'fp-result')+
      input.filter(d=>KILL[block].includes(d)).map(d=>edge(`M${col(d-1)-2} 24L${col(d-1)+2} 20`,`fp-cross fp-cross-${d}`,ROLE.danger)).join('')+
      output.map(d=>`<circle class="fp-carrier fp-c${d}" cx="${col(d-1)+2.3}" cy="${GEN[block].includes(d)?44:22}" r=".65" fill="${GEN[block].includes(d)?ROLE.ok:ROLE.accent}"/>`).join('')+
      text(92,74,'OUT = gen ∪ (IN − kill)','fp-equation rd-muted',TYPE.small))
  }).join('')
  const p=POS.B1
  frame(ctx.root,cfg()+`<rect class="fp-focus" x="${p.x-1}" y="${p.y-1}" width="${p.w+2}" height="${p.h+2}" rx="2" fill="none" stroke="${ROLE.accent}" stroke-width=".8"/>`+panels)
  const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.fp-panel, .fp-carrier, .fp-cross, .fp-equation')
  ORDER.forEach((block,k)=>{
    const state=after(k+1),input=state.incoming[block],output=state.outgoing[block],p=POS[block],prefix=`.fp-p${k}`
    if(k)hide(`.fp-p${k-1}`,k,0)
    tl.to(q('.fp-focus'),{attr:{x:p.x-1,y:p.y-1,width:p.w+2,height:p.h+2},duration:D(k,.13),ease:'power2.inOut'},T(k,.02))
    show(prefix,k,k?.10:.04)
    // A killed incoming bit is crossed at its original column. Survivors keep
    // their D-column as they move to OUT; generated bits start at the gen row.
    input.filter(d=>KILL[block].includes(d)).forEach(d=>{
      tl.to(q(`${prefix} .fp-input.bit-${d}`),{fill:ctx.color('danger'),duration:D(k,.08)},T(k,.20))
      show(`${prefix} .fp-cross-${d}`,k,.22)
    })
    for(const d of output){
      const generated=GEN[block].includes(d),f=generated?.42:.25
      show(`${prefix} .fp-c${d}`,k,f)
      tl.to(q(`${prefix} .fp-c${d}`),{attr:{cy:60},duration:D(k,generated?.12:.15),ease:'power2.inOut'},T(k,f+.025))
      tl.set(q(`${prefix} .fp-result.bit-${d}`),{textContent:'1',fill:ctx.color(generated?'ok':'accent')},T(k,generated?.58:.43))
      hide(`${prefix} .fp-c${d}`,k,generated?.59:.44)
    }
    show(`${prefix} .fp-equation`,k,.60)
  })
  return tl
})
