import { accent, at, bg, box, circle, gold, ink, mid, muted, path, show, soft, tint } from './paper.ts'

// The upper and lower paths of the paper's overview share these five final patches.
const rows = ['101010','001110','001011','101010','011111']
const distinct = [...new Set(rows)]
const columns = Array.from(rows[0]!,(_,i)=>distinct.map(r=>r[i]).join(''))
const unique = [...new Set(columns)]
const failures = unique.map(c=>c.split('0').length-1)
const total = failures.reduce((a,b)=>a+b)
const weights = failures.map(n=>n/total)
const scores = rows.map(row=>unique.reduce((sum,c,i)=>sum+(row[columns.indexOf(c)]==='1'?weights[i]!:0),0))
const weightsColor = [gold,muted,ink,'var(--pm-color-category-5)',accent]

export function outcomes(t:string,groupRows='0') {
  return rows.map((row,i)=>at(-56,-40+20*i,
    Array.from(row,(flag,j)=>at(j*22,0,box(-9.5,-8.5,19,17,flag==='1'?accent:tint,2)
      +(flag==='1'?path('M-5 0l3 3 7-7',bg,2.1):''))).join(''))).join('')
    +show(t+' - '+groupRows,[2,4].map(j=>`<rect x="${-67+j*22}" y="-51" width="22" height="102"
      stroke="${gold}" fill="none" stroke-width="2.5" stroke-dasharray="5 2"/>`).join(''))
    +show(groupRows,[0,3].map(i=>`<rect x="-68" y="${-50+i*20}" width="134" height="20"
      stroke="${gold}" fill="none" stroke-width="2.5" stroke-dasharray="5 2"/>`).join(''))
}

export function weightBars(t:string) {
  return weights.map((v,i)=>at((i-2)*29,44,box(-10,-86,20,86,tint,3)
    +`<g style="transform:scaleY(calc(1 + (${v*5} - 1) * ${t}))">`
    +box(-10,-55,20,55,weightsColor[i]!,3)+'</g>')).join('')
}

export function scoreBars(t:string) {
  return scores.map((v,i)=>at(-78,-40+20*i,box(0,-6.5,156,13,tint,3)
    +`<g style="transform:scaleX(calc(${Number(rows[i]!.split('1').length-1)/6} * (1 - ${t}) + ${v} * ${t}))">`
    +box(0,-6.5,156,13,i===4?accent:muted,3)+'</g>')).join('')
}

export function checkpoints(t:string) {
  return path('M-86 0H86',muted,3)
    +Array.from({length:7},(_,i)=>circle(-81+27*i,0,5,muted)).join('')
    +[-54,27,81].map((x,i)=>circle(x,0,12,bg)+circle(x,0,9,i===2?accent:gold)).join('')
    +show(t,path('M-81 19v8h27v-8M-47 19v8h74v-8M34 19v8h47v-8',accent,2.5))
}

// Use one schematic scale for the score, the reference line and the difference.
const snapshots=[.5,.8,scores.at(-1)!], scale=90
const peers=scores.slice(0,-1)
const peerMean=peers.reduce((sum,v)=>sum+v,0)/peers.length
export function snapshotScores(t:string,reference:string) {
  return path('M-76 38H76',muted,2)
    +snapshots.map((v,i)=>at((i-1)*51,37,
      `<g style="transform:scaleY(calc(1 + (${v/snapshots[2]!} - 1) * ${t}))">`
      +box(-15,-snapshots[2]!*scale,30,snapshots[2]!*scale,i===2?accent:gold,3)+'</g>')).join('')
    +show(reference,`<path d="M-80 ${37-peerMean*scale}h160" stroke="${bg}" stroke-width="5"/>
      <path d="M-80 ${37-peerMean*scale}h160" stroke="${ink}" stroke-width="2.6" stroke-dasharray="6 4"/>`)
}

export function credits(t:string) {
  return path('M-90 34H90',muted,2)
    +snapshots.map((v,i)=>at(-82+57*i,34,
      `<g style="transform:translateY(calc(-45px + ${45-(v-peerMean)*scale}px * ${t}))">`
      +path('M0 0h46',accent,8)+circle(23,0,4,soft)+'</g>')).join('')
}
