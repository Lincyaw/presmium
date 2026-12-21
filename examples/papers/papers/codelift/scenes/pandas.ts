import { at, gold, ink, mark, mid, muted, path, txt } from './paper.ts'

// The same nine tests and their weights drive all three readings of this repair.
export const suite = [
  { label: 'Warn on access', count: 3, a: true, b: false, weight: .375 },
  { label: 'Hide internal names', count: 1, a: false, b: true, weight: .375 },
  { label: 'Build blocks', count: 1, a: false, b: true, weight: .25 },
  { label: 'Shared checks', count: 4, a: true, b: true, weight: 0 },
]

export function requirement(i:number, x:number, y:number) {
  const icon = [
    path('M0 -17L18 14H-18ZM0 -6V2M0 8V8.5',gold,3.1),
    path('M-18 -10H-3L2 -5H18V14H-18ZM-17 0H16',ink,2.8),
    path('M0 -17L16 -8V9L0 18L-16 9V-8ZM-16 -8L0 1L16 -8M0 1V18',ink,2.7),
    path('M-13 -3H-5V-11H-13ZM5 14L10 18L19 6M-13 13H-5V5H-13ZM5 -3H13V-11H5Z',muted,3),
  ][i]!
  return at(x,y,icon)
}

export const count = (key:'a'|'b') => suite.reduce((n,r)=>n+(r[key]?r.count:0),0)
export const reward = (key:'a'|'b') => suite.reduce((n,r)=>n+(r[key]?r.weight:0),0)

export const testCount = suite.reduce((n,r)=>n+r.count,0)
export const binary = (key:'a'|'b') => Number(count(key)===testCount)
export const fraction = (key:'a'|'b') => count(key)+' / '+testCount

// Keep the rows, icons and outcomes identical when the task changes from
// verifying both patches to diagnosing a failure of the scoring rule.
export const rowY = (i:number) => 88 + i*62
export function comparison(highlight='') {
  const result = (x:number,i:number,key:'a'|'b') => {
    const r=suite[i]!
    return Array.from({length:r.count},(_,j)=>mark(x+(j-(r.count-1)/2)*34,rowY(i),r[key],29)).join('')
  }
  return txt(6,31,'pandas requirements',21.5,ink,710)
    +mid(327,31,'Patch A',22,ink,710)+mid(491,31,'Patch B',22,ink,710)
    +highlight+suite.map(({label},i)=>
      requirement(i,23,rowY(i))+txt(55,rowY(i)+7,label,19.5,ink,600)
      +result(327,i,'a')+result(491,i,'b')).join('')
}
