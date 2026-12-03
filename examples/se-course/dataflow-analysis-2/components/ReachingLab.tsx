import { PmButton, usePresentationMode, useSharedState } from '@lincyaw/host'
import type { KeyboardEvent } from 'react'
import { ORDER, GEN, KILL, PREDECESSORS, after, bits, setLabel } from '../scenes/data.ts'
import { TYPE } from '../scenes/kit.ts'
import './ReachingLab.css'

type Phase='predict'|'loop'|'fixed'
const BASE={predict:0,loop:5,fixed:15}
const stopKeys=(e:KeyboardEvent)=>{if([' ','Enter','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home','End'].includes(e.key))e.stopPropagation()}
export default function ReachingLab({phase='predict'}:{phase?:Phase}){
 const reading=usePresentationMode()==='document', active=reading?'predict':phase
 const [visits,setVisits]=useSharedState<Record<Phase,number>>('dataflow-analysis-2:solver',BASE,{scope:'local'})
 const count=visits[active], state=after(count), block=state.done?state.last!:ORDER[state.cursor]!
 const run=(target:number)=>setVisits({...visits,[active]:Math.min(15,target)})
 const last=state.last
 return <div className={`rd-lab${reading?' rd-lab--reading':''}`} data-phase={active} data-visits={count} data-done={state.done} onClick={e=>e.stopPropagation()} onKeyDown={stopKeys}>
  <svg viewBox="0 0 160 76" className="rd-lab__svg" role="img" aria-label="Reaching definitions solver: input and output sets for each block">
   <text x="3" y="7" fontSize={TYPE.lead}>Completed passes: {state.pass}</text>
   <text x="88" y="7" fontSize={TYPE.lead} className="rd-lab__focus">{state.done?'Fixed point':`Next: ${block}`}</text>
   <text x="3" y="18" fontSize={TYPE.small}>Block</text><text x="21" y="18" fontSize={TYPE.small}>IN</text><text x="52" y="18" fontSize={TYPE.small}>OUT</text>
   {ORDER.map((b,i)=><g key={b} className={last===b?'rd-lab__last':''}>
    {last===b&&<rect x="1" y={21+i*7.8} width="79" height="7.5" rx="1" className="rd-lab__row"/>}
    <text x="3" y={26+i*7.8} fontSize={TYPE.body}>{b}</text>
    <text x="21" y={26+i*7.8} fontSize={TYPE.body} className="rd-lab__mono">{bits(state.incoming[b])}</text>
    <text x="52" y={26+i*7.8} fontSize={TYPE.body} className="rd-lab__mono">{bits(state.outgoing[b])}</text>
   </g>)}
   <text x="88" y="19" fontSize={TYPE.small}>Predecessors: {PREDECESSORS[block].join(', ')||'Entry'}</text>
   <text x="88" y="28" fontSize={TYPE.body}>gen = {setLabel(GEN[block])}</text>
   <text x="88" y="36" fontSize={TYPE.body} className="rd-lab__kill">kill = {setLabel(KILL[block])}</text>
   <text x="88" y="46" fontSize={TYPE.small}>OUT = gen ∪ (IN − kill)</text>
   <text x="88" y="56" fontSize={TYPE.small}>{state.done?'All five OUT sets are stable.':'Predict OUT, then run the block.'}</text>
   <text x="3" y="65" fontSize={TYPE.small} className="rd-lab__muted">D1 → D8, left to right</text>
  </svg>
  {reading&&<div className="rd-lab__reading-table"><p>Completed passes: {state.pass}. {state.done?'Fixed point.':`Next block: ${block}.`}</p><table><thead><tr><th>Block</th><th>IN</th><th>OUT</th></tr></thead><tbody>{ORDER.map(b=><tr key={b}><th>{b}</th><td>{bits(state.incoming[b])}</td><td>{bits(state.outgoing[b])}</td></tr>)}</tbody></table><p>gen[{block}] = {setLabel(GEN[block])}; kill[{block}] = {setLabel(KILL[block])}.</p></div>}
  <div className="rd-lab__controls pm-ui" onMouseDown={e=>e.preventDefault()}>
   <PmButton density="touch" variant="primary" disabled={state.done} onClick={()=>run(count+1)}>Next block</PmButton>
   <PmButton density="touch" disabled={state.done} onClick={()=>run((Math.floor(count/5)+1)*5)}>Next pass</PmButton>
   <PmButton density="touch" variant="ghost" onClick={()=>run(BASE[active])}>Reset</PmButton>
  </div>
 </div>
}
