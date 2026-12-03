import { gsapScene } from '@lincyaw/addon-motion/scene'
import { arrow, frame, group, rect, ROLE, text, tools, TYPE } from './kit.ts'

const WORDS = { nodes: ['OUT[n₁]','OUT[n₂]','OUT[n₃]'], values:['v₁','v₂','v₃'], example:'Three-node illustration', state:'X', next:'X′', update:'F', domain:'X ∈ Vᵏ', map:'F : Vᵏ → Vᵏ', note:'One coordinate per CFG node' }
const X=[22,80,138],DEST=[50,80,110]

export default gsapScene(ctx=>{
  frame(ctx.root,
    group('tp-heads',WORDS.nodes.map((s,i)=>rect(X[i]!-19,10,38,24)+text(X[i]!,17,s,'df5-mono',TYPE.small,'middle')).join('')+text(80,5,WORDS.example,'df5-muted',TYPE.small,'middle'))+
    group('tp-assembled',
      group('tp-bracket',text(34,48,'(','',TYPE.big)+text(123,48,')','',TYPE.big)+DEST.map(x=>rect(x-12,37,24,12)).join(''))+
      WORDS.values.map((v,i)=>group(`tp-value-${i}`,text(X[i]!,28,v,i===0?'df5-first':i===1?'df5-second':'df5-compare',TYPE.lead,'middle'))).join('')+
      group('tp-label',text(80,58,WORDS.state,'df5-heavy',TYPE.lead,'middle')))+
    group('tp-function',rect(106,37,18,12)+text(115,45.5,WORDS.update,'df5-heavy',TYPE.lead,'middle'))+
    arrow('M95 43H104',104,43,'tp-in',ROLE.accent,'right')+arrow('M126 43H133',133,43,'tp-out',ROLE.accent,'right')+
    group('tp-next',rect(135,37,20,12)+text(145,45.5,WORDS.next,'df5-second',TYPE.lead,'middle'))+
    group('tp-domain',text(7,69,WORDS.domain,'df5-heavy',TYPE.lead)+text(80,69,WORDS.map,'df5-accent',TYPE.body)+text(80,23,WORDS.note,'df5-muted',TYPE.small,'middle')))
  const{tl,hideAtStart,show,hide,move,draw}=tools(ctx)
  hideAtStart('.tp-heads,.tp-bracket,.tp-label,.tp-function,.tp-next,.tp-domain,.tp-value-0,.tp-value-1,.tp-value-2')
  show('.tp-heads',0,.04)
  WORDS.values.forEach((_,i)=>show(`.tp-value-${i}`,0,.22+i*.18))
  show('.tp-bracket',1,.03)
  WORDS.values.forEach((_,i)=>move(`.tp-value-${i}`,DEST[i]!-X[i]!,16,1,.08+i*.22))
  show('.tp-label',1,.78)
  hide('.tp-heads',2,.01)
  move('.tp-assembled',-33,0,2,.17)
  show('.tp-function',2,.42);draw('.tp-in',2,.43);draw('.tp-out',2,.59);show('.tp-next',2,.78)
  show('.tp-domain',3,.08)
  return tl
})
