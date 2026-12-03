import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = {
  old: 'v = 3', fresh: 'v = 2', define: 'v = 2', use: 'k = v',
  firstDefine: 'Define, then read', firstUse: 'Read, then define', question: 'Which order needs the old value?',
  dead: 'Old value dead at entry', live: 'Old value live at entry',
  rule: 'A read before redefinition needs the entering value',
  source: 'Both blocks have v live at exit',
}
export default gsapScene(ctx => {
  const panel = (x:number,key:string,first:string,second:string) =>
    text(x,8,key==='define'?WORDS.firstDefine:WORDS.firstUse,'df-heavy',TYPE.body) +
    rect(x,21,62,34) + text(x+12,31,first,'df-mono',TYPE.lead) + text(x+12,46,second,'df-mono',TYPE.lead) +
    arrow(`M${x+5} 26V44`,x+5,44,`${key}-control`) +
    chip(x+39,11,WORDS.old,`or-old or-old-${key}`,ROLE.concrete,22)
  frame(ctx.root,
    panel(8,'define',WORDS.define,WORDS.use) + panel(90,'use',WORDS.use,WORDS.define) +
    group('or-question',text(80,69,WORDS.question,'df-accent',TYPE.lead,'middle')) +
    group('or-new-define',chip(47,25,WORDS.fresh,'or-new-token',ROLE.abstract,22)) +
    group('or-new-use',chip(129,40,WORDS.fresh,'',ROLE.abstract,22)) +
    group('or-dead',text(8,62,WORDS.dead,'df-danger',TYPE.body)) +
    group('or-live',text(90,62,WORDS.live,'df-accent',TYPE.body)) +
    group('or-rule',text(80,73,WORDS.rule,'df-heavy',TYPE.body,'middle')) +
    group('or-source',text(80,18,WORDS.source,'df-muted',TYPE.small,'middle')))
  const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
  hideAtStart('.or-new-define,.or-new-use,.or-dead,.or-live,.or-rule,.or-source')
  hide('.or-question',1)
  tl.to(q('.or-old-define'),{y:14,duration:D(1,.19),ease:'power2.inOut'},T(1,.08))
  tl.to(q('.or-old-define rect'),{stroke:ctx.color('danger'),duration:D(1,.13)},T(1,.3))
  hide('.or-old-define',1,.47)
  show('.or-new-define',1,.49)
  tl.to(q('.or-new-token'),{y:15,duration:D(1,.19),ease:'power2.inOut'},T(1,.64))
  show('.or-dead',1,.86)
  tl.to(q('.or-old-use'),{y:14,duration:D(2,.22),ease:'power2.inOut'},T(2,.12))
  show('.or-live',2,.46)
  hide('.or-old-use',2,.63)
  show('.or-new-use',2,.76)
  show('.or-rule',3,.19);show('.or-source',3,.46)
  return tl
})
