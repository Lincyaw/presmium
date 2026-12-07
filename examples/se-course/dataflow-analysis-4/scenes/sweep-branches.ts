import { gsapScene } from '@lincyaw/addon-motion/scene'
import { loop, vectors } from './data.ts'
import { frame, group, ROLE, text, tools, TYPE } from './kit.ts'

export default gsapScene(ctx => {
  frame(ctx.root,
    loop('sb')+text(74,5,'00000','df-mono df-muted')+
    vectors('sb-known',{B1:'10000',B2:'01010'},'df-ok')+
    vectors('sb-old',{B3:'11111',B4:'11111',B5:'11111'},'df-warn')+
    vectors('sb-new',{B3:'00011',B4:'01110'},'df-ok')+
    group('sb-incoming',text(102,8,'Both branches','df-heavy')+text(102,22,'IN = 01010','df-mono df-accent')+text(102,36,'{z/5, e⁷*x}','df-mono')+text(102,55,'B3 right','df-muted')+text(102,64,'B4 left','df-muted'))+
    group('sb-b3-panel',text(102,8,'B3: z = y + 3','df-mono')+text(102,22,'IN   01010','df-mono')+text(102,34,'− z/5','df-danger')+text(102,45,'+ y+3','df-ok')+text(102,62,'OUT  00011','df-mono df-ok'))+
    group('sb-b4-panel',text(102,8,'B4','df-heavy',TYPE.lead)+text(102,20,'x = 2 * y','df-mono')+text(102,29,'− e⁷*x','df-mono df-danger')+text(102,36,'+ 2*y','df-mono df-ok')+text(102,45,'q = e⁷ * x','df-mono')+text(102,54,'+ e⁷*x','df-mono df-ok')+text(102,66,'OUT  01110','df-mono df-ok'))+
    group('sb-ready-panel',text(102,8,'Incoming to B5','df-heavy')+text(102,24,'B3  00011','df-mono')+text(102,38,'B4  01110','df-mono')+text(102,57,'Meet next','df-accent',TYPE.lead))+
    `<circle class="sb-right-packet" cx="62" cy="35" r="1.25" fill="${ROLE.abstract}"/><circle class="sb-left-packet" cx="49" cy="35" r="1.25" fill="${ROLE.concrete}"/>`)
  const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.sb-new-out-B3,.sb-new-out-B4,.sb-b3-panel,.sb-b4-panel,.sb-ready-panel,.sb-right-packet,.sb-left-packet')
  hide('.sb-incoming',1);show('.sb-b3-panel',1,.13)
  show('.sb-right-packet',1,.04)
  tl.to(q('.sb-right-packet'),{attr:{cx:83,cy:42},duration:D(1,.2),ease:'power2.inOut'},T(1,.13))
  tl.to(q('.sb-B3 rect'),{attr:{stroke:ctx.color('accent')},duration:D(1,.14)},T(1,.32))
  hide('.sb-old-out-B3',1,.34);show('.sb-new-out-B3',1,.56);hide('.sb-right-packet',1,.55)
  hide('.sb-b3-panel',2);show('.sb-b4-panel',2,.12)
  show('.sb-left-packet',2,.03)
  tl.to(q('.sb-left-packet'),{attr:{cx:22,cy:42},duration:D(2,.2),ease:'power2.inOut'},T(2,.12))
  tl.to(q('.sb-B3 rect'),{attr:{stroke:ctx.color('line-strong')},duration:D(2,.1)},T(2,.02))
  tl.to(q('.sb-B4 rect'),{attr:{stroke:ctx.color('accent')},duration:D(2,.13)},T(2,.32))
  hide('.sb-old-out-B4',2,.38);show('.sb-new-out-B4',2,.6);hide('.sb-left-packet',2,.6)
  hide('.sb-b4-panel',3);show('.sb-ready-panel',3,.17)
  // The two facts travel to distinct slots. Their intersection has not happened yet.
  tl.set(q('.sb-right-packet'),{attr:{cx:83,cy:50}},T(3,.03))
  tl.set(q('.sb-left-packet'),{attr:{cx:22,cy:54}},T(3,.03))
  show('.sb-right-packet',3,.06);show('.sb-left-packet',3,.06)
  tl.to(q('.sb-right-packet'),{attr:{cx:62,cy:59},duration:D(3,.25),ease:'power2.inOut'},T(3,.19))
  tl.to(q('.sb-left-packet'),{attr:{cx:49,cy:59},duration:D(3,.25),ease:'power2.inOut'},T(3,.43))
  // Once both have arrived, the dots give way to the two coloured incoming edges.
  tl.to(q('.sb-35 path'),{attr:{stroke:ctx.color('category-2')},duration:D(3,.1)},T(3,.72))
  tl.to(q('.sb-45 path'),{attr:{stroke:ctx.color('category-1')},duration:D(3,.1)},T(3,.72))
  hide('.sb-right-packet,.sb-left-packet',3,.74)
  return tl
})
