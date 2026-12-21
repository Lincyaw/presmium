import { accent, arrow, at, box, gold, ink, mid, muted, path, scene, show, soft, swap, txt } from './paper.ts'
import { checkpoints, credits, outcomes, scoreBars, snapshotScores, weightBars } from './matrix.ts'

const a='var(--balance)', b='var(--slice)', all='var(--together)'
interface Overview { definition:string, modules:string[], roles:string[], stages:string[], notes:string[] }

// The same weight vector belongs to both paths. Keep its position fixed when
// the focus moves from sampled submissions to edits within one attempt.
export default scene<Overview>(['map','balance','slice','together'],p=>{
  const y = [147,312]
  const x = [353,617,893]
  const rows = [[outcomes,weightBars,scoreBars],[checkpoints,snapshotScores,credits]]
  const body = rows.map((items,r)=>{
    const progress = r?b:a
    const other = r?a+' - '+b:b+' - '+all
    const heading = txt(0,-31,p.modules[r]!,26,accent,750)
      +txt(0,5,p.roles[r*2]!,21.5,ink)+txt(0,33,p.roles[r*2+1]!,21.5,ink)
    const flow = items.map((draw,i)=>at(x[i]!,0,draw(progress)
      +mid(0,79,p.stages[3*r+i]!,21,ink,650))).join('')
    const links = [448,712].map(start=>arrow(start,0,start+72,muted)
      +show(progress,`<path d="M${start} 0h72" stroke="${accent}" fill="none" stroke-width="4"
        pathLength="1" stroke-dasharray="1" style="stroke-dashoffset:calc(1 - ${progress})"/>`)).join('')
    return at(0,y[r]!,show('1 - 0.38 * ('+other+')',heading+flow+links))
  }).join('')
  const join = show(b,path('M690 181Q710 184 710 203V276Q710 293 693 293M703 283L693 293L703 303',gold,3.3)
    +txt(721,258,'Same weights',21,gold,700))
  return txt(0,20,p.definition,23,ink,610)
    +box(-4,38,1008,39,soft,7)
    +swap(500,65,a+' + '+b+' + '+all,p.notes.map(line=>mid(0,0,line,21.5,accent,680)))
    +body+join
})
