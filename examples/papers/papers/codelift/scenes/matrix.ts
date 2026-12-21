import { accent, at, bad, box, focus, gold, ink, mark, mid, move, muted, scene, show, swap, txt } from './paper.ts'

// Rows from the paper's worked example. Preserve insertion order when collapsing equal vectors.
const rows = ['101010','001110','001011','101010','011111']
// Keep duplicates adjacent throughout the fold. No row or column crosses a different pattern.
const patchOrder = [0,3,1,2,4]
const testOrder = [0,1,2,4,3,5]
const groups = [...new Set(rows)]
const columns = Array.from(rows[0]!,(_,j)=>groups.map(row=>row[j]).join(''))
const unique = [...new Set(columns)]
const rejects = unique.map(v=>Array.from(v).filter(c=>c==='0').length)
const total = rejects.reduce((a,b)=>a+b)
const weights = rejects.map(n=>n/total)
const earned = weights.filter((_,i)=>unique[i]!.at(-1)==='1')

export default scene(['grid','rows','cols','weigh','score'],()=>{
  const x = (j:number)=>127+77*j, y = (i:number)=>89+61*i
  const labels=testOrder.map((id,j)=>{
    const col=columns[id]!
    const dest=unique.indexOf(col), extra=columns.indexOf(col)!==id
    const ribbon = (id===2 || id===4) ? show('var(--rows) * (1 - var(--cols))',
      `<rect x="-29" y="10" width="58" height="289" rx="9" fill="none" stroke="${gold}" stroke-width="2.4"/>`) : ''
    return move(`${(dest-j)*77}px * var(--cols)`,'0px',at(x(j),0,
      ribbon
      +show(extra?'1 - var(--cols)':'1',j===2?swap(0,40,'var(--cols)',[mid(0,0,'T3',22),mid(0,0,'T3, T5',20,gold,690)]):mid(0,40,'T'+(id+1),22))))
  }).join('')
  const grid=patchOrder.map((id,i)=>{
    const row=rows[id]!
    const dest=groups.indexOf(row)
    const name=i===0?swap(47,0,'var(--rows)',[mid(0,8,'P1'),mid(0,8,'P1, P4',21,ink,700)]):mid(47,8,'P'+(id+1),22)
    const cells=testOrder.map((test,j)=>{
      const pass=row[test], col=columns[test]!,delta=unique.indexOf(col)-j
      return move(`${delta*77}px * var(--cols)`,'0px',
        show(test===4?'1 - var(--cols)':'1',mark(x(j),0,pass==='1',41)))
    }).join('')
    const frame = (id===0||id===3)?show('1 - var(--rows)',box(0,-27,552,54,'var(--pm-color-warn-soft)',9)):''
    return move('0px',`${(dest-i)*61}px * var(--rows)`,at(0,y(i),show(id===3?'1 - var(--rows)':'1',frame+name+cells)))
  }).join('')
  const math=txt(2,337,'Fails',21,muted)+txt(2,387,'Weight',21,ink,650)
    +weights.map((v,j)=>mid(x(j),337,rejects[j]!,22,muted)
      +mid(x(j),387,v.toFixed(1),24,v?accent:muted,700)).join('')
  const notes=[
    ['Patches are rows','Tests are columns','P1 and P4 have the same result','on all six tests.'],
    ['Four distinct patch groups','One vote per pattern','T3 and T5 both pass on every','patch in this sample.'],
    ['Five distinct test groups','One weight per pattern','Count how many patch groups','fail each test group.'],
    ['Failures determine weight','3 + 3 + 0 + 2 + 2 = 10','T1 rejects three groups,','so its weight is 3 / 10.'],
    ['P5 passes four groups',earned.map(v=>v.toFixed(1)).join(' + '),'Only three add to its score.','T3 and T5 have zero weight.'],
  ]
  return labels+show('var(--score)',focus(0,y(3)-27,485,54))+grid+show('var(--weigh)',math)
    +show('var(--score)',unique.map((v,j)=>v.at(-1)==='1'&&weights[j]?
      `<path d="M${x(j)} 299v12m0 37v12" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>` :'').join(''))
    +mark(627,35,true,30)+txt(655,43,'Pass',21,accent,650)+mark(758,35,false,30)+txt(786,43,'Fail',21,bad,650)
    +swap(611,0,'var(--rows) + var(--cols) + var(--weigh) + var(--score)',notes.map((s,i)=>
      txt(0,125,s[0]!,26,ink,730)+txt(0,175,s[1]!,25,accent,680)
      +(i===4?txt(0,241,'= '+earned.reduce((a,b)=>a+b).toFixed(1),44,accent,740):'')
      +txt(0,314,s[2]!,22,muted)+txt(0,345,s[3]!,22,muted)))
})
