import { gsapScene } from '@lincyaw/addon-motion/scene'
import {frame,text,rect,chip,arrow,group,tools,TYPE,ROLE} from './kit.ts'
export default gsapScene(ctx=>{
 const {root}=ctx
 frame(root,`${text(4,7,'Fixed gen and kill sets','rd-heavy',TYPE.lead)}${rect(65,20,32,20)}${text(81,16,'Transfer','',TYPE.lead,'middle')}${text(81,43,'gen ∪ (IN − kill)','',TYPE.small,'middle')}${arrow('M37 30H65',65,30,'','right')}${arrow('M97 30H123',123,30,'','right')}${text(4,19,'More IN facts','rd-muted')}${text(125,19,'OUT facts','rd-muted')}${chip(8,26,'D1','incoming-killed',ROLE.danger)}${chip(24,26,'D6','incoming-survives')}${chip(126,26,'D7','generated',ROLE.ok)}${group('removed',text(69,50,'D1 killed','rd-danger',TYPE.lead))}${group('survivor-result',text(108,50,'D6 survives','rd-ok',TYPE.lead))}${group('growth-result',text(4,61,'OUT never shrinks across iterations','rd-heavy',TYPE.lead))}${group('finite-result',text(4,71,'Finite facts  →  eventually no new memberships','rd-ok',TYPE.body))}`)
 const {tl,q,T,hideAtStart,show,move}=tools(ctx)
 hideAtStart('.incoming-killed,.incoming-survives,.removed,.survivor-result,.growth-result,.finite-result')
 show('.incoming-killed,.incoming-survives',1,.02)
 move('.incoming-survives',85,0,1,.12);move('.incoming-killed',58,0,1,.34)
 tl.to(q('.incoming-killed'),{opacity:0,scale:.5,svgOrigin:'72 30',duration:.5},T(1,.52));show('.survivor-result',1,.30);show('.removed',1,.61)
 show('.growth-result',2,.12)
 show('.finite-result',3,.14)
 return tl
})
