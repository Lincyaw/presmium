import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, chip, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = {
 out: 'OUT[B]', before: 'IN[B]', def: 'def_B = {v}', fullDef: 'def_B = {k, v}', use: 'use_B = {v}', remove: 'Remove definitions', add: 'Add earlier reads',
 single: 'v = 2', read: 'k = v', empty: '∅', subtraction: 'OUT[B] − def_B', union: 'use_B ∪ (OUT[B] − def_B)',
 equation: 'IN[B] = use_B ∪ (OUT[B] − def_B)', successors: 'OUT[B] = ∪ IN[S]   (successors S)',
}
export default gsapScene(ctx => {
 const { root, gsap } = ctx
 frame(root,
  text(23, 10, WORDS.before, 'df-heavy',TYPE.lead,'middle') + text(136,10,WORDS.out,'df-heavy',TYPE.lead,'middle') +
  rect(8,22,30,17) + rect(121,22,30,17) +
  group('tr-route-right',`<path d="M120 30H101M103 28.7L101 30L103 31.3" fill="none" stroke="${ROLE.line}" stroke-width=".5"/>`) +
  group('tr-route-left',`<path d="M61 30H39M41 28.7L39 30L41 31.3" fill="none" stroke="${ROLE.line}" stroke-width=".5"/>`) +
  rect(63,18,35,26) + group('tr-def-single',text(80.5,15,WORDS.def,'df-muted',TYPE.small,'middle')) +
  group('tr-def-full',text(80.5,15,WORDS.fullDef,'df-muted',TYPE.small,'middle')) +
  group('tr-rule-code',text(80.5,49,WORDS.single,'df-mono',TYPE.body,'middle')) +
  chip(128,26,'v','tr-out-source',ROLE.abstract,12) +
  chip(128,26,'v','tr-demand',ROLE.abstract,12) +
  group('tr-result-empty',text(23,34,WORDS.empty,'df-muted',TYPE.lead,'middle')) +
  group('tr-remove-mark',`<path d="M73 23L89 39M89 23L73 39" stroke="${ROLE.danger}" stroke-width=".8"/>`) +
  group('tr-read-code',rect(8,49,36,12)+text(26,57,WORDS.read,'df-mono',TYPE.body,'middle')) +
  group('tr-add-label',text(81,56,WORDS.add,'df-muted',TYPE.small,'middle')+text(81,64,WORDS.use,'df-mono',TYPE.body,'middle')) +
  chip(50,51,'v','tr-use-token',ROLE.abstract,12) +
  group('tr-equations',text(80,57,WORDS.equation,'df-mono',TYPE.lead,'middle')+text(80,69,WORDS.successors,'df-mono',TYPE.body,'middle')),
 )
 const {tl,q,T,D,hideAtStart,show,hide}=tools(ctx)
 hideAtStart('.tr-demand,.tr-def-full,.tr-result-empty,.tr-remove-mark,.tr-read-code,.tr-use-token,.tr-add-label,.tr-equations')
 // Copy membership for the transfer; the source OUT set remains unchanged.
 show('.tr-demand',1,.04)
 tl.to(q('.tr-demand'),{x:-54,duration:D(1,.25),ease:'power2.inOut'},T(1,.1))
 show('.tr-remove-mark',1,.36)
 tl.to(q('.tr-demand'),{opacity:0,y:12,duration:D(1,.16),ease:'power2.in'},T(1,.42))
 show('.tr-result-empty',1,.64)
 hide('.tr-remove-mark,.tr-def-single',2,.01)
 show('.tr-def-full',2,.14);show('.tr-read-code,.tr-add-label',2,.08)
 show('.tr-use-token',2,.29)
 tl.to(q('.tr-use-token'),{y:-25,x:-33,duration:D(2,.22),ease:'power2.inOut'},T(2,.36))
 hide('.tr-result-empty',2,.45)
 hide('.tr-read-code,.tr-add-label',3,.01)
 hide('.tr-rule-code',3,.01)
 show('.tr-equations',3,.2)
 return tl
})
