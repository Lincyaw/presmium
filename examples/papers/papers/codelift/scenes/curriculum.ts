import { accent, at, circle, gold, ink, mid, muted, path, show, txt } from './paper.ts'
import { matchedWeights } from './data/evaluation.json'

// Keep the paper's before/after comparison on one scale for both groups.
export function curriculum(progress:string) {
  const pairs = matchedWeights.map(([before,after],i)=>{
    const color=i?gold:accent
    const delta = (before!-after!)*490
    return at(520*i,338,
      txt(0,8,i?'Fewer pass':'More pass',21,ink,650)
      +txt(201,8,before!.toFixed(3),22,muted,630,'end')
      +path('M218 0h147','var(--c-line)',2)
      +circle(218,0,6,muted)
      +`<path d="M218 0l147 ${delta}" stroke="${color}" stroke-width="4" pathLength="1"
        stroke-dasharray="1 1" style="stroke-dashoffset:calc(1 - ${progress})"/>`
      +circle(365,delta,6,color)+txt(381,delta+8,after!.toFixed(3),22,color,730))
  }).join('')
  return show(progress,mid(500,258,'Mean weight across 11,216 matched pairs of test groups',24,ink,720)
    +pairs+mid(500,402,'When more attempts pass the same tests, their average weight falls.',22,accent,680))
}
