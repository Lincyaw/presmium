import type { gsapScene } from '@lincyaw/addon-motion/scene'
import { BLOCKS, VARIABLES, bits, setLabel } from './data.ts'
import { ROLE, TYPE, POS, text, rect, group, tools } from './kit.ts'

type Ctx = Parameters<Parameters<typeof gsapScene>[0]>[0]
type Clock = ReturnType<typeof tools>
export type Snapshot = {input:Record<string,string[]>,output:Record<string,string[]>}
const WORDS = { variables: VARIABLES.join(''), input:'IN', output:'OUT', use:'+ use', def:'− def', empty:'∅' }
export const EMPTY:Snapshot = {input:Object.fromEntries(BLOCKS.map(b=>[b.id,[]])),output:Object.fromEntries(BLOCKS.map(b=>[b.id,[]]))}
const cellX = {input:113,output:137}
export const rowY = (i:number) => 19 + i*7.2
export const factTable = (snapshots:Snapshot[], prefix:string, sets=false) => {
 // Each monospace letter occupies exactly the corresponding bit's column.
 let html = text(cellX.input,5.5,WORDS.variables,'df-muted df-mono',TYPE.small) + text(cellX.output,5.5,WORDS.variables,'df-muted df-mono',TYPE.small) + text(cellX.input,11.5,WORDS.input,'df-accent',TYPE.small) + text(cellX.output,11.5,WORDS.output,'df-accent',TYPE.small)
 // Marks sit behind the cells: accent for a value that just changed, ok for a value found equal.
 for(const [i,b] of BLOCKS.entries()) for(const field of ['input','output'] as const) for(const [kind,fill,stroke] of [['mark','var(--pm-color-accent-soft)',ROLE.accent],['same','var(--pm-color-ok-soft)',ROLE.ok]] as const)
  html += `<rect class="${prefix}-${kind} ${prefix}-${kind}-${field}-${b.id}" x="${cellX[field]-1.2}" y="${rowY(i)-3.5}" width="${sets?22:14.6}" height="4.9" rx=".8" fill="${fill}" stroke="${stroke}" stroke-width=".3"/>`
 for(const [i,b] of BLOCKS.entries()){
  html += text(101,rowY(i),b.id,'df-muted',TYPE.small)
  for(const field of ['input','output'] as const){
   let previous=''
   snapshots.forEach((s,k)=>{
    const label=sets?setLabel(s[field][b.id]!):bits(s[field][b.id]!)
    if(label===previous)return
    previous=label
    html+=group(`${prefix}-value ${prefix}-${field}-${b.id}-${k}`,text(cellX[field],rowY(i),label,`${sets?'':'df-mono'} ${field==='input'?'df-heavy':''}`,TYPE.small))
   })
  }
 }
 return html
}
export const animateTable = (clock:Clock, snapshots:Snapshot[], prefix:string, offsets:number[]=[], sets=false) => {
 const {q,tl,T}=clock
 // One element per distinct value. Old ink is gone before its replacement appears.
 for(const b of BLOCKS)for(const field of ['input','output'] as const){
  let previous='',old=''
  snapshots.forEach((s,k)=>{
   const label=sets?setLabel(s[field][b.id]!):bits(s[field][b.id]!)
   if(label===previous)return
   previous=label
   const current=`.${prefix}-${field}-${b.id}-${k}`
   if(k===0){old=current;return}
   tl.to(q(old),{opacity:0,duration:.14},T(k,offsets[k]??.66))
   tl.to(q(current),{opacity:1,duration:.26},T(k,(offsets[k]??.66)+.06))
   // The changed cell is marked for the rest of its state.
   const mark=q(`.${prefix}-mark-${field}-${b.id}`)
   tl.to(mark,{opacity:1,duration:.26},T(k,(offsets[k]??.66)+.06))
   if(k+1<snapshots.length)tl.to(mark,{opacity:0,duration:.14},T(k+1,0))
   old=current
  })
 }
}
export const initTable = ({gsap}:Ctx,{q}:Clock,prefix:string) => {
 gsap.set(q(`.${prefix}-value,.${prefix}-mark,.${prefix}-same`),{opacity:0})
 for(const b of BLOCKS) for(const field of ['input','output']) gsap.set(q(`.${prefix}-${field}-${b.id}-0`),{opacity:1})
}
export const cursor = (cls:string) => rect(0,0,1,1,cls,'none')
export const focusBlock = (clock:Clock,id:string,k:number,at=.02) => {
 const [x,y,w,h]=POS[id as keyof typeof POS]
 clock.tl.to(clock.q('.it-focus'),{attr:{x:x-.7,y:y-.7,width:w+1.4,height:h+1.4},opacity:1,duration:.45,ease:'power2.inOut'},clock.T(k,at))
}
export const focusMarkup = () => `<rect class="it-focus" x="28" y="9" width="44" height="12" rx="2" fill="none" stroke="${ROLE.accent}" stroke-width=".8"/>`
export const panelLine = (cls:string, lines:string[]) => group(cls,lines.map((s,i)=>text(101,57+i*7,s,i===0?'df-accent df-heavy':'',TYPE.small)).join(''))
export const packet = (cls:string,label:string) => group(cls,`<circle cx="0" cy="0" r="2.6" fill="${ROLE.surface}" stroke="${ROLE.abstract}" stroke-width=".55"/>${text(0,1,label,'df-heavy',TYPE.small,'middle')}`)
const transferY = {out:58,use:65,input:72}
const memberX = (i:number) => 121+i*7.6
const memberChip = (cls:string,v:string,extra='') => group(cls,`<g ${extra}><circle cx="0" cy="0" r="2.8" fill="${ROLE.surface}" stroke="${ROLE.abstract}" stroke-width=".45"/>${text(0,1,v,'df-heavy',TYPE.small,'middle')}</g>`)
export const transferMarkup = (prefix:string,snapshot:Snapshot,id:string) => {
 const b=BLOCKS.find(b=>b.id===id)!,out=snapshot.output[id]!,result=snapshot.input[id]!,use=VARIABLES.filter(v=>b.use.includes(v))
 const sources=out.map((v,i)=>`<g transform="translate(${memberX(i)} ${transferY.out})">${memberChip(`${prefix}-out-source-${v}`,v)}${b.def.includes(v)?group(`${prefix}-kill-mark ${prefix}-kill-${v}`,`<path d="M-1.9 1.8L1.9 -1.8" fill="none" stroke="${ROLE.danger}" stroke-width=".6"/>`):''}</g>`).join('')
 const uses=use.map((v,i)=>`<g transform="translate(${memberX(i)} ${transferY.use})">${memberChip(`${prefix}-use-source-${v}`,v)}</g>`).join('')
 const results=result.map((v,i)=>`<g class="${prefix}-result-chip ${prefix}-result-${v}" transform="translate(${memberX(i)} ${transferY.input})">${memberChip('',v)}</g>`).join('')
 // Moving copies are set memberships, so the same variable can remain in the
 // source set and in the result. They deliberately meet their matching source
 // and destination labels; data-behind identifies only that intended overlap.
 const movers=out.map(v=>memberChip(`${prefix}-member ${prefix}-out-move-${v}`,v,'data-behind')).join('')+use.map(v=>memberChip(`${prefix}-member ${prefix}-use-move-${v}`,v,'data-behind')).join('')
 return group(`${prefix}-op`,
  text(101,52,`${id}: ${WORDS.def} ${setLabel(b.def)}`,'df-muted',TYPE.small)+
  text(101,59,WORDS.output,'',TYPE.small)+sources+(out.length?'':text(memberX(0),59,WORDS.empty,'',TYPE.small,'middle'))+
  group(`${prefix}-use-row`,text(101,66,WORDS.use,'df-muted',TYPE.small)+uses)+
  group(`${prefix}-result-label`,text(101,73,WORDS.input,'df-accent df-heavy',TYPE.small))+results+movers)
}
export const runTransfer = (ctx:Ctx,clock:Clock,prefix:string,snapshot:Snapshot,id:string,k:number) => {
 const {gsap}=ctx,{q,tl,T}=clock,b=BLOCKS.find(b=>b.id===id)!,out=snapshot.output[id]!,result=snapshot.input[id]!,use=VARIABLES.filter(v=>b.use.includes(v))
 gsap.set(q(`.${prefix}-op,.${prefix}-use-row,.${prefix}-result-label,.${prefix}-result-chip,.${prefix}-kill-mark,.${prefix}-member`),{opacity:0})
 tl.to(q(`.${prefix}-op`),{opacity:1,duration:.2},T(k,.06))
 // OUT is established first. The slash applies def to the named source member.
 for(const [i,v] of out.entries()){
  const member=q(`.${prefix}-out-move-${v}`),sx=memberX(i)
  gsap.set(member,{x:sx,y:transferY.out})
  if(b.def.includes(v)){
   tl.to(q(`.${prefix}-kill-${v}`),{opacity:1,duration:.4},T(k,.16))
   continue
  }
  const tx=memberX(result.indexOf(v))
  // A copy first departs quietly; it reaches full ink only after clearing
  // the source circle by more than one diameter, avoiding a doubled outline.
  tl.to(member,{opacity:.2,duration:.12},T(k,.24))
  tl.to(member,{x:tx,y:transferY.input,duration:.55,ease:'power2.inOut'},T(k,.26))
  tl.to(member,{opacity:1,duration:.12},T(k,.35))
  tl.to(q(`.${prefix}-result-${v}`),{opacity:1,duration:.15},T(k,.46))
  tl.to(member,{opacity:0,duration:.15},T(k,.46))
 }
 tl.to(q(`.${prefix}-result-label`),{opacity:1,duration:.2},T(k,.24))
 // Only after filtering do local reads enter. The horizontal channel above the
 // IN row keeps a new member away from already-arrived result labels.
 tl.to(q(`.${prefix}-use-row`),{opacity:1,duration:.2},T(k,.44))
 for(const [i,v] of use.entries()){
  const member=q(`.${prefix}-use-move-${v}`),sx=memberX(i),tx=memberX(result.indexOf(v))
  gsap.set(member,{x:sx,y:transferY.use})
  tl.to(member,{opacity:.2,duration:.12},T(k,.53))
  tl.to(member,{motionPath:{path:`M${sx} ${transferY.use}L${tx} ${transferY.use}L${tx} ${transferY.input}`,alignOrigin:[.5,.5]},duration:.55,ease:'power2.inOut'},T(k,.55))
  tl.to(member,{opacity:1,duration:.12},T(k,.67))
  tl.to(q(`.${prefix}-result-${v}`),{opacity:1,duration:.15},T(k,.74))
  tl.to(member,{opacity:0,duration:.15},T(k,.74))
 }
}
export const travelDemand = (ctx:Ctx,clock:Clock,cls:string,id:string,k:number,label:string) => {
 const routes:Record<string,string>={B5:'M47 65L50 61',B3:'M61 61L73 59',B4:label==='k'?'M27 29L24 28C1 25 -1 53 7 53L5 60L24 60.5':'M39 61L24 59',B2:'M24 46L38 42.8',B1:'M50 27L50 21'}
 const duration=id==='B4'&&label==='k'?.85:.6
 ctx.gsap.set(clock.q(`.${cls}`),{opacity:0,motionPath:{path:routes[id],alignOrigin:[.5,.5],start:0,end:0}})
 clock.tl.to(clock.q(`.${cls}`),{opacity:1,duration:.15},clock.T(k,.08))
 clock.tl.to(clock.q(`.${cls}`),{motionPath:{path:routes[id],alignOrigin:[.5,.5]},duration,ease:'power2.inOut'},clock.T(k,.14))
 clock.tl.to(clock.q(`.${cls}`),{opacity:0,duration:.15},clock.T(k,.45))
}
// Marks a set of cells at once, e.g. every IN that changed in a sweep, or every IN found equal.
export const markCells = (clock:Clock, prefix:string, kind:'mark'|'same', cells:[('input'|'output'),string][], k:number, f=.2, stagger=0) =>
 cells.forEach(([field,id],i)=>clock.tl.to(clock.q(`.${prefix}-${kind}-${field}-${id}`),{opacity:1,duration:.26},clock.T(k,f+i*stagger)))
