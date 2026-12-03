import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, group, chip, arrow, edge, tools } from './kit.ts'

// Two paths are an illustrative redraw of the definition in PDF pp25–27.
// Assignment texts and D identifiers are from the running example on p45.
export default gsapScene(ctx => {
  const { root, gsap } = ctx
  frame(root, `${text(8,8,'Definition = assignment','rd-muted',TYPE.body)}
    ${rect(8,17,43,12,'',ROLE.fact)}${text(12,25,'D1: x = p + 1','rd-mono',TYPE.body)}
    ${rect(128,17,24,12)}${text(140,14,'point q','',TYPE.body,'middle')}
    ${arrow('M22.5 29V38H134.5V29',134.5,29,'q-clear','up')}
    ${chip(16,34,'D1','q-token',ROLE.fact)}
    ${group('q-success',text(106,46,'D1 reaches q','rd-ok',TYPE.body))}
    ${group('q-alternate',`${text(8,57,'Another route','rd-muted',TYPE.small)}${arrow('M47 57H72',72,57,'q-before','right')}${rect(72,50,38,12,'',ROLE.danger)}${text(91,58,'D5: x = 4','rd-mono',TYPE.body,'middle')}${arrow('M110 57H128',128,57,'q-after','right')}${rect(128,50,24,12)}${text(140,48,'point q','',TYPE.body,'middle')}`)}
    ${chip(46,64,'D1','q-blocked',ROLE.fact)}
    ${group('q-cross',edge('M66 64L75 72M75 64L66 72','',ROLE.danger))}
    ${chip(83,64,'D5','q-new',ROLE.ok)}
    ${group('q-replaced',text(8,72,'D1 killed','rd-ok',TYPE.small))}`)
  const { tl,q,T,D,hideAtStart,show,move,draw }=tools(ctx)
  hideAtStart('.q-success,.q-alternate,.q-blocked,.q-cross,.q-new,.q-replaced')
  draw('.q-clear',0,.10)
  move('.q-token',112,0,1,.08)
  move('.q-token',112,-15,1,.28)
  show('.q-success',1,.49)
  show('.q-alternate',2,.02)
  show('.q-blocked',2,.10)
  move('.q-blocked',17,0,2,.18)
  tl.to(q('.q-blocked'),{opacity:.16,duration:D(2,.07)},T(2,.35))
  show('.q-cross',2,.38)
  show('.q-new',2,.40)
  move('.q-new',45,-12,2,.48)
  show('.q-replaced',2,.64)
  return tl
})
