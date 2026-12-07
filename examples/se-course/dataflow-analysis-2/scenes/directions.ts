import { gsapScene } from '@lincyaw/addon-motion/scene'
import { TYPE, ROLE, frame, text, rect, group, arrow, tools } from './kit.ts'

export default gsapScene(ctx=>{
  const {root}=ctx
  frame(root,`${text(12,8,'Forward','rd-heavy',TYPE.lead)}${rect(28,29,35,12)}${text(45.5,37,'s','rd-mono',TYPE.lead,'middle')}${text(12,20,'IN[s]','rd-mono',TYPE.body)}${text(12,54,'OUT[s]','rd-mono',TYPE.body)}${arrow('M45.5 17V29',45.5,29,'dir-f-in')}${arrow('M45.5 41V55',45.5,55,'dir-f-out')}${text(6,70,'OUT[s] = fₛ(IN[s])','rd-mono',TYPE.body)}
    ${group('dir-f-token',`<circle cx="45.5" cy="17" r="1.6" fill="${ROLE.fact}"/>`)}${text(58,19,'facts','rd-fact',TYPE.small)}
    ${group('dir-back',`${text(105,8,'Backward','rd-heavy',TYPE.lead)}${rect(112,29,35,12)}${text(129.5,37,'s','rd-mono',TYPE.lead,'middle')}${text(101,20,'IN[s]','rd-mono',TYPE.body)}${text(101,54,'OUT[s]','rd-mono',TYPE.body)}${arrow('M129.5 55V41',129.5,41,'dir-b-in','up')}${arrow('M129.5 29V17',129.5,17,'dir-b-out','up')}${text(93,70,'IN[s] = fₛ(OUT[s])','rd-mono',TYPE.body)}`)}
    ${group('dir-b-token',`<circle cx="129.5" cy="53" r="1.6" fill="${ROLE.fact}"/>`)}
    ${group('dir-rd',`${rect(4,2,89,72,'dir-outline',ROLE.accent)}${text(45,63,'Reaching definitions','rd-accent',TYPE.body,'middle')}`)}`)
  const {tl,q,T,D,hideAtStart,show,move,draw}=tools(ctx)
  hideAtStart('.dir-back,.dir-b-token,.dir-rd')
  // The enclosing outline is a stroke only, so the established picture remains.
  q('.dir-outline').forEach(e=>e.setAttribute('fill','none'))
  draw('.dir-f-in',0,.04);draw('.dir-f-out',0,.24)
  move('.dir-f-token',0,36,0,.13)
  show('.dir-back',1,.03);show('.dir-b-token',1,.10)
  move('.dir-b-token',0,-35,1,.18)
  show('.dir-rd',2,.10)
  tl.to(q('.dir-f-token circle'),{fill:ctx.color('accent'),duration:D(2,.10)},T(2,.32))
  return tl
})
