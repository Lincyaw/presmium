import './IdentifierMachine.css'
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { PmButton, usePresentationMode, useSharedState } from '@lincyaw/host'
import { IDENTIFIERS, identifierTrace } from '../scenes/data.ts'
import type { IdentifierState } from '../scenes/data.ts'
import { TYPE, ROLE } from '../scenes/kit.ts'

const WORDS = {
  rules:['Start with a letter','Then: letters, digits, or _','The last character cannot be _'],
  ask:'Which states must the recognizer remember?',start:'initial',final:'final',tail:'trailing _',
  letter:'letter',letterDigit:'letter / digit',underscore:'_',input:'Input',step:'Step',run:'Run',reset:'Reset',
  examples:'Original examples',ready:'Ready: read the first character',accepted:'Accepted',invalid:'Rejected: undefined transition',
  nonfinal:'Rejected: input ends in a non-final state',progress:'Read',state:'state',statesNote:'q1 is the only final state',
  source:'Source: Pinjia He · Requirements & Modeling · pp.62–63',
}
const PHASES=['rules','states','accept','reject','explore'] as const
type Phase=typeof PHASES[number]
interface Run { sample:number, cursor:number }
const INITIAL:Run={sample:0,cursor:0}
const Q:Record<Exclude<IdentifierState,'reject'>,{x:number,y:number}>={q0:{x:20,y:36},q1:{x:73,y:36},q2:{x:132,y:36}}
function Text({x,y,size=TYPE.body,anchor='start',fill=ROLE.ink,children,bold=false}:{x:number,y:number,size?:number,anchor?:'start'|'middle'|'end',fill?:string,children:ReactNode,bold?:boolean}){
 return <text x={x} y={y} fontSize={size} textAnchor={anchor} fill={fill} fontWeight={bold?600:400}>{children}</text>
}
function Arrow({d,head,active=false}:{d:string,head:string,active?:boolean}){
 return <g><path d={d} fill="none" stroke={active?ROLE.accent:ROLE.line} strokeWidth={active?.65:.4} strokeLinejoin="round"/><path d={head} fill={active?ROLE.accent:ROLE.line}/></g>
}
const keepFocus=(event:MouseEvent)=>event.preventDefault()
const keepKeys=(event:KeyboardEvent)=>{
 if([' ','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Home','End'].includes(event.key))event.stopPropagation()
}
export default function IdentifierMachine({phase:given}:{phase?:string}){
 const reading=usePresentationMode()==='document'
 const phase:Phase=reading?'explore':PHASES.find(x=>x===given)??'explore'
 const [raw,setRun]=useSharedState<Run>('identifier:run',INITIAL,{scope:'local'})
 const sample=Number.isInteger(raw?.sample)?Math.max(0,Math.min(IDENTIFIERS.length-1,raw.sample)):0
 const demo=phase==='accept'?'answer_ok':phase==='reject'?'answer_':IDENTIFIERS[sample]!.value
 const trace=identifierTrace(demo),rejectedAt=trace.indexOf('reject'),stop=rejectedAt<0?demo.length:rejectedAt
 const cursor=phase==='accept'||phase==='reject'?stop:phase==='explore'?Math.max(0,Math.min(stop,Number.isFinite(raw?.cursor)?Math.floor(raw.cursor):0)):0
 const current:IdentifierState=trace[cursor]!,done=cursor===demo.length||current==='reject'
 const accepted=done&&current==='q1',showGraph=phase!=='rules',showInput=phase==='accept'||phase==='reject'||phase==='explore'
 const previous=cursor>0?trace[cursor-1]!:undefined,char=cursor>0?demo[cursor-1]:undefined
 const status=!showInput?WORDS.statesNote:cursor===0?WORDS.ready:done?accepted?WORDS.accepted:current==='reject'?WORDS.invalid:WORDS.nonfinal:`${WORDS.progress} ${cursor} / ${demo.length} · ${WORDS.state} ${current}`
 const color=done?(accepted?ROLE.pass:ROLE.fail):ROLE.accent
 const change=(next:Run)=>setRun(next)
 const controls=phase==='explore'?<div className="rm-id__controls" onKeyDown={keepKeys}>
   <div className="rm-id__examples" role="group" aria-label={WORDS.examples}>
    {IDENTIFIERS.map((e,i)=><PmButton key={e.value} density="touch" variant="ghost" aria-pressed={sample===i} onMouseDown={keepFocus} onClick={()=>change({sample:i,cursor:0})}>{e.value}</PmButton>)}
   </div>
   <div className="rm-id__actions" role="group" aria-label="Execution">
    <PmButton density="touch" variant="primary" disabled={done} onMouseDown={keepFocus} onClick={()=>change({sample,cursor:Math.min(stop,cursor+1)})}>{WORDS.step}</PmButton>
    <PmButton density="touch" disabled={done} onMouseDown={keepFocus} onClick={()=>change({sample,cursor:stop})}>{WORDS.run}</PmButton>
    <PmButton density="touch" onMouseDown={keepFocus} onClick={()=>change({sample,cursor:0})}>{WORDS.reset}</PmButton>
   </div>
  </div>:null
 return <div className="rm-id" data-reading={reading} data-phase={phase} data-token={demo} data-cursor={cursor} data-state={current} data-result={done?(accepted?'accepted':'rejected'):'pending'} onClick={e=>e.stopPropagation()}>
  <div className="rm-id__viewport">
  <svg className="rm-id__svg" viewBox="0 0 160 76" role="img" aria-label={`${demo}. ${status}`}>
   {phase==='rules'?<g>
    {WORDS.rules.map((rule,i)=><g key={rule}><circle cx={7} cy={14+i*12} r={3.5} fill={ROLE.accentSoft} stroke={ROLE.accent} strokeWidth={.35}/><Text x={7} y={15.2+i*12} anchor="middle">{i+1}</Text><Text x={16} y={15.2+i*12} size={TYPE.lead}>{rule}</Text></g>)}
    <Text x={80} y={58} size={TYPE.lead} anchor="middle" fill={ROLE.accent}>{WORDS.ask}</Text>
   </g>:null}
   {showGraph?<g>
    {showInput?<g><Text x={2} y={6} size={TYPE.small} fill={ROLE.muted}>{WORDS.input}</Text>
     {[...demo].map((ch,i)=><g key={i}><rect x={17+i*6.4} y={1} width={5.5} height={7} rx={.7} fill={i===cursor-1?ROLE.accentSoft:ROLE.surface} stroke={i===cursor-1?ROLE.accent:ROLE.line} strokeWidth={.25}/><Text x={19.75+i*6.4} y={5.9} anchor="middle" fill={i<cursor?ROLE.ink:ROLE.muted}>{ch}</Text></g>)}
     </g>:null}
    <Arrow d="M2 36H12" head="M12 36l-2-1.1v2.2Z"/>
    <Arrow d="M27 36H66" head="M66 36l-2-1.1v2.2Z" active={previous==='q0'&&current==='q1'}/>
    <Text x={46} y={33} anchor="middle" size={TYPE.small}>{WORDS.letter}</Text>
    <Arrow d="M69 30C53 11 93 11 78 30" head="M78 30l.2-2.4-2 1.2Z" active={previous==='q1'&&current==='q1'}/>
    <Text x={73} y={15} anchor="middle" size={TYPE.small}>{WORDS.letterDigit}</Text>
    <Arrow d="M80 36H125" head="M125 36l-2-1.1v2.2Z" active={previous==='q1'&&current==='q2'}/>
    <Text x={103} y={33} anchor="middle" size={TYPE.body}>{WORDS.underscore}</Text>
    <Arrow d="M136 30C154 17 157 47 139 39" head="M139 39l2.3-.2-1-2Z" active={previous==='q2'&&current==='q2'}/>
    <Text x={149} y={21} anchor="middle" size={TYPE.body}>{WORDS.underscore}</Text>
    <Arrow d="M132 43V52H73V43" head="M73 43l-1.1 2.1h2.2Z" active={previous==='q2'&&current==='q1'}/>
    <Text x={103} y={49} anchor="middle" size={TYPE.small}>{WORDS.letterDigit}</Text>
    {Object.entries(Q).map(([key,p])=><g key={key}>
      <circle cx={p.x} cy={p.y} r={7} fill={ROLE.surface} stroke={ROLE.line} strokeWidth={.4}/>
      {key==='q1'?<circle cx={p.x} cy={p.y} r={5.8} fill="none" stroke={ROLE.line} strokeWidth={.35}/>:null}
      <Text x={p.x} y={p.y+1.3} anchor="middle">{key}</Text>
      {current===key?<rect x={p.x-9} y={p.y-9} width={18} height={18} rx={1.2} fill="none" stroke={color} strokeWidth={.7}/>:null}
      <Text x={key==='q1'?p.x-6:key==='q2'?p.x+6:p.x} y={p.y+13} anchor={key==='q1'?'end':key==='q2'?'start':'middle'} size={TYPE.small} fill={ROLE.muted}>{key==='q0'?WORDS.start:key==='q1'?WORDS.final:WORDS.tail}</Text>
    </g>)}
    <Text x={80} y={58} anchor="middle" size={TYPE.body} fill={showInput&&done?color:ROLE.muted} bold={done}>{status}</Text>
    {current==='reject'&&char?<Text x={80} y={63} anchor="middle" size={TYPE.small} fill={ROLE.fail}>{`${previous} + ${char} → no transition`}</Text>:null}
   </g>:null}
   <Text x={1} y={74.5} size={TYPE.small} fill={ROLE.muted}>{WORDS.source}</Text>
  </svg>
  </div>
  {controls}
  <span className="pm-ui-sr-only rm-id__announcement" aria-live="polite" aria-atomic="true">{status}</span>
 </div>
}
