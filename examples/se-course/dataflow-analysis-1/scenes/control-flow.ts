import { gsapScene } from '@lincyaw/addon-motion/scene'
import { BRANCH, code, cfg } from './data.ts'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = { code: 'Source program', nodes: 'Nodes: statements or blocks', edges: 'Edges: possible control transfers' }
export default gsapScene(ctx => {
  frame(ctx.root,
    text(7,5,WORDS.code,'df-muted',TYPE.small)+code(BRANCH,7,17,7,'cf-code')+
    group('cf-hit',rect(5,12,52,7,'',ROLE.sunk))+
    group('cf-graph',cfg('cf'))+
    group('cf-node-label',text(7,65,WORDS.nodes,'df-accent',TYPE.small))+
    group('cf-edge-label',text(7,72,WORDS.edges,'df-accent',TYPE.small))+
    group('cf-map',arrow('M58 16H98',98,16,'',ROLE.accent,'right')))
  const {tl,q,T,D,hideAtStart,show,draw}=tools(ctx)
  // Highlight sits behind the source, so its fill never covers the code.
  const hit=q('.cf-hit')[0]!;ctx.root.querySelector('svg')!.insertBefore(hit,ctx.root.querySelector('.cf-code'))
  hideAtStart('.cf-hit, .cf-graph, .cf-node-label, .cf-edge-label, .cf-map')
  ctx.gsap.set(q('.cf-edges, .cf-conditions'),{opacity:0})
  show('.cf-graph',1,.04)
  // A single source highlight maps the four statements to their fixed CFG nodes.
  const targets=[['.cf-start',0],['.cf-positive',14],['.cf-negative',28],['.cf-join',35]] as const
  ctx.gsap.set(q('.cf-start, .cf-positive, .cf-negative, .cf-join'),{opacity:0})
  targets.forEach(([selector,y],i)=>{
    const f=.06+i*.13
    tl.set(q('.cf-hit'),{opacity:1,y},T(1,f))
    tl.to(q(selector),{opacity:1,duration:D(1,.1)},T(1,f+.025))
  })
  tl.to(q('.cf-hit'),{opacity:0,duration:D(1,.07)},T(1,.66))
  show('.cf-node-label',1,.66)
  show('.cf-edges',2,.025)
  draw('.cf-left',2,.04);draw('.cf-right',2,.25)
  draw('.cf-in-left',2,.46);draw('.cf-in-right',2,.65)
  show('.cf-conditions',2,.46)
  show('.cf-edge-label',2,.8)
  return tl
})
