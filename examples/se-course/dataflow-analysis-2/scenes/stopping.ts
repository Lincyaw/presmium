import {gsapScene} from '@lincyaw/addon-motion/scene'
import {frame,text,rect,arrow,group,tools,TYPE,ROLE} from './kit.ts'
export default gsapScene(ctx=>{
 frame(ctx.root,`${group('out',`${rect(3,13,44,21,'',ROLE.ok)}${text(25,22,'Stable OUT sets','rd-ok',TYPE.lead,'middle')}${text(25,29,'Every predecessor','',TYPE.small,'middle')}`)}${arrow('M47 24H58',58,24,'union-edge','right')}${group('in',`${rect(58,13,44,21)}${text(80,22,'Same IN sets','',TYPE.lead,'middle')}${text(80,29,'Union of predecessors','',TYPE.small,'middle')}`)}${arrow('M102 24H113',113,24,'transfer-edge','right')}${group('again',`${rect(113,13,44,21,'',ROLE.ok)}${text(135,22,'Same OUT sets','rd-ok',TYPE.lead,'middle')}${text(135,29,'Fixed transfer functions','',TYPE.small,'middle')}`)}${group('conclusion',`${arrow('M135 35V48H25V35',25,35,'closed-loop','up',ROLE.ok)}${text(80,59,'Fixed point','rd-ok rd-heavy',TYPE.big,'middle')}${text(80,70,'The analysis stabilizes; the program may still loop.','rd-muted',TYPE.body,'middle')}`)}`)
 const {tl,hideAtStart,show,draw}=tools(ctx)
 hideAtStart('.in,.again,.conclusion');draw('.union-edge',1,.05);show('.in',1,.22);draw('.transfer-edge',2,.03);show('.again',2,.20);show('.conclusion',2,.40)
 return tl
})
