import { gsapScene } from '@lincyaw/addon-motion/scene'
import { after, bits, GEN, KILL, PASSES } from './data.ts'
import { cfg, chip, edge, frame, group, POS, ROLE, text, tools, TYPE } from './kit.ts'

export default gsapScene(ctx => {
  const second=after(7),incoming=second.incoming.B2,remaining=incoming.filter(d=>!KILL.B2.includes(d)),p=POS.B4
  const mergeBits=(value:readonly number[],y:number,cls='')=>[...bits(value)].map((v,i)=>text(111+i*5.7,y,v,`${cls} rd-mono`,TYPE.lead,'middle')).join('')
  frame(ctx.root,cfg()+
    `<rect class="lr-focus" x="${p.x-1}" y="${p.y-1}" width="${p.w+2}" height="${p.h+2}" rx="2" fill="none" stroke="${ROLE.accent}" stroke-width=".8"/>`+
    '<circle class="lr-packet" cx="0" cy="0" r="1" fill="var(--pm-color-accent)"/>'+
    group('lr-return',text(94,12,'Pass 2 · back edge','rd-accent rd-heavy',TYPE.lead)+text(94,28,'OUT[B4]','rd-muted',TYPE.body)+text(94,39,bits(PASSES[1]!.outgoing.B4),'rd-mono rd-fact',TYPE.big)+text(94,56,'B4 → B2','rd-accent',TYPE.lead)+text(94,70,'D3, D4, D5, D6 return','rd-muted',TYPE.small))+
    group('lr-merge',text(94,8,'Merge predecessors','rd-heavy',TYPE.lead)+text(94,21,'B1','rd-muted',TYPE.small)+mergeBits(second.outgoing.B1,21)+text(94,33,'B4','rd-muted',TYPE.small)+mergeBits(PASSES[1]!.outgoing.B4,33)+edge('M109 39H156','',ROLE.line)+text(94,53,'IN','rd-muted',TYPE.small)+group('lr-union-result',mergeBits(incoming,53,'rd-accent'))+text(94,70,'IN[B2] = OUT[B1] ∪ OUT[B4]','rd-muted',TYPE.small))+
    group('lr-kill',text(94,9,'Remove overwritten y','rd-heavy',TYPE.lead)+text(94,23,bits(incoming),'rd-mono',TYPE.big)+chip(95,34,'D2','lr-d2',ROLE.danger)+text(113,40,'kill[B2]','rd-danger',TYPE.body)+edge('M96 42L107 34','lr-strike',ROLE.danger)+text(94,58,bits(remaining),'lr-survivors rd-mono rd-accent',TYPE.big)+text(94,72,'D1, D3, D4, D5, D6 survive','rd-muted',TYPE.small))+
    group('lr-out',text(94,9,'Generate D3 and D4','rd-heavy',TYPE.lead)+text(94,24,bits(remaining),'rd-mono',TYPE.big)+chip(95,33,`D${GEN.B2[0]}`,'lr-gen3',ROLE.ok)+chip(114,33,`D${GEN.B2[1]}`,'lr-gen4',ROLE.ok)+group('lr-final',text(94,54,'OUT[B2]','rd-muted',TYPE.body)+text(94,66,bits(second.outgoing.B2),'rd-mono rd-ok',TYPE.big))))
  const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.lr-packet, .lr-merge, .lr-kill, .lr-out, .lr-union-result, .lr-survivors, .lr-strike, .lr-final')
  ctx.gsap.set(q('.lr-packet'),{x:5,y:56})
  show('.lr-packet',0,.06)
  tl.to(q('.cfg-edge-back path'),{stroke:ctx.color('accent'),duration:D(0,.08)},T(0,.05))
  tl.to(q('.lr-packet'),{x:1,duration:D(0,.05)},T(0,.10))
  tl.to(q('.lr-packet'),{y:36,duration:D(0,.12),ease:'none'},T(0,.16))
  tl.to(q('.lr-packet'),{x:26,duration:D(0,.13),ease:'none'},T(0,.30))
  hide('.lr-packet',0,.47)
  const b2=POS.B2
  tl.to(q('.lr-focus'),{attr:{x:b2.x-1,y:b2.y-1,width:b2.w+2,height:b2.h+2},duration:D(0,.13),ease:'power2.inOut'},T(0,.44))
  hide('.lr-return',1,0);show('.lr-merge',1,.10)
  // Bring both predecessor memberships down to their shared incoming row.
  incoming.forEach(d=>{
    const cx=111+(d-1)*5.7+2.3,source=d<=2?19:31
    const circle=document.createElementNS('http://www.w3.org/2000/svg','circle')
    circle.setAttribute('class',`lr-merge-dot lr-dot-${d}`);circle.setAttribute('cx',String(cx));circle.setAttribute('cy',String(source));circle.setAttribute('r','.6');circle.setAttribute('fill',ROLE.accent)
    ctx.root.querySelector('svg')!.append(circle)
    ctx.gsap.set(circle,{opacity:0})
    tl.to(circle,{opacity:1,duration:D(1,.04)},T(1,.22))
    tl.to(circle,{attr:{cy:49},duration:D(1,.16),ease:'power2.inOut'},T(1,.28))
    tl.to(circle,{opacity:0,duration:D(1,.04)},T(1,.48))
  })
  show('.lr-union-result',1,.52)
  hide('.lr-merge',2,0);show('.lr-kill',2,.10)
  show('.lr-strike',2,.23)
  tl.to(q('.lr-d2'),{y:8,duration:D(2,.12),ease:'power2.inOut'},T(2,.33))
  hide('.lr-d2',2,.40);show('.lr-survivors',2,.51)
  hide('.lr-kill',3,0);show('.lr-out',3,.10)
  // D3 and D4 already survive: gen retains these memberships rather than
  // inventing a second copy of either definition.
  tl.to(q('.lr-gen3, .lr-gen4'),{y:20,duration:D(3,.14),ease:'power2.inOut'},T(3,.24))
  hide('.lr-gen3, .lr-gen4',3,.40)
  show('.lr-final',3,.52)
  return tl
})
