import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, card, group, chip, arrow, tools } from './kit.ts'

// PDF13–15 uses x/y (p12's earlier build uses x/6).
const ROWS=[['x = 10','10','—','+','⊥'],['y = -1','10','-1','+','−'],['x = y','-1','-1','−','−'],['x = x / y','1','-1','+','−']]
export default gsapScene(ctx=>{
  const {root,gsap}=ctx
  frame(root,`${text(5,8,'Statement','rd-muted',TYPE.body)}${text(61,8,'Concrete state','rd-muted',TYPE.body)}${group('val-sign-title',text(116,8,'Data-flow value','rd-heavy',TYPE.body))}
    ${ROWS.map((r,i)=>{const y=17+i*10;return `${rect(4,y-5,49,8)}${text(7,y+.5,r[0]!,'rd-mono',TYPE.body)}${group(`val-concrete-${i}`,`${text(62,y+.5,`x=${r[1]}  y=${r[2]}`,'rd-mono',TYPE.body)}`)}${group(`val-sign-${i}`,`${rect(115,y-5,40,8,'',ROLE.fact)}${text(118,y+.5,`x:${r[3]}  y:${r[4]}`,'rd-mono',TYPE.body)}`)}`}).join('')}
    ${text(61,55,'—: not yet assigned','rd-muted',TYPE.small)}${group('val-sign-legend',text(116,55,'⊥: unassigned here','rd-muted',TYPE.small))}
    ${group('val-domain',`${text(5,65,'Per variable','rd-heavy',TYPE.body)}${['+','−','0','⊤','⊥'].map((s,i)=>chip(33+i*18,58,s,'',ROLE.fact,13)).join('')}${text(122,64,'⊤: unknown sign','rd-muted',TYPE.small)}`)}
    ${group('val-constraints',`${card(4,67.5,74,8,'',ROLE.accent)}${text(41,73,'statements: transfer functions','rd-accent',TYPE.body,'middle')}${card(82,67.5,74,8,'',ROLE.accent)}${text(119,73,'flows of control','rd-accent',TYPE.body,'middle')}`)}
    ${arrow('M102 18H114',114,18,'val-map','right',ROLE.accent)}`)
  const {tl,q,T,D,hideAtStart,show,draw}=tools(ctx)
  hideAtStart('.val-sign-title,[class^="val-sign-"],.val-domain,.val-constraints,.val-map')
  // Keep the same four rows while each concrete state acquires its abstraction.
  show('.val-sign-title',1,.02);show('.val-sign-legend',1,.15);show('.val-map',1,.06);draw('.val-map',1,.06)
  for(let i=0;i<4;i++){
    tl.to(q(`.val-concrete-${i}`),{opacity:.35,duration:D(1,.06)},T(1,.10+i*.10))
    show(`.val-sign-${i}`,1,.15+i*.10)
  }
  show('.val-domain',2,.08)
  // Link the existing row results to the two sources of constraints.
  tl.to(q('[class^="val-sign-"] rect'),{stroke:ctx.color('accent'),duration:D(3,.15)},T(3,.10))
  show('.val-constraints',3,.32)
  return tl
})
