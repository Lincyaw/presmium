import { D, scene, mid, box, icon, show, swap, muted, accent, ink, good, tint } from './paper.ts'

// A square is one run that reached the call limit and was unfaithful.
// No ordering of individual recoveries is implied by the layout of the squares.
export default scene(['eligible','retry','rate'], () => {
  const studied = D.agents.filter(a=>a.retry)
  const columns = studied.map(({model,retry,faithfulness},i)=>{
    const {stopped,recovered,score} = retry!
    const start = i*251+2
    return `${mid(start+120,46,model,23,ink,675)}
      ${mid(start+120,91,stopped+' eligible',21,muted)}
      ${show('var(--eligible)',Array.from({length:stopped},(_,n)=>{
        const x = start+120 - Math.min(7,stopped)*15 + 3.5 + (n%7)*30
        const y = 113 + (4 - Math.ceil(stopped/7))*15 + Math.floor(n/7)*30
        return box(x,y,23,23,'var(--c-line-strong)',4)+(n<recovered?
          `<g style="transform-origin:${x+11.5}px ${y+11.5}px;transform:scale(var(--retry))">${box(x,y,23,23,good,4)}</g>`:'')
      }).join('') || icon('pass',start+120,162,45,muted))}
      ${show('var(--retry)',mid(start+120,259,stopped?recovered+' recovered':'No retry',22,recovered?good:muted,650))}
      ${show('var(--rate)',mid(start+120,311,stopped?faithfulness.toFixed(1)+'% → '+score.toFixed(1)+'%':faithfulness.toFixed(1)+'% unchanged',22,accent,670))}`
  }).join('')
  return `${columns}
    ${box(0,340,1000,66,tint)}
    ${swap(0,340,'var(--retry) + var(--rate)',[
      mid(500,42,'Each square marks an unfaithful run stopped at 80 calls.',24),
      mid(500,42,'Green squares show recoveries after we lifted both time and call limits.',23,good),
      mid(500,42,'Across all 291 tasks, GLM-5.3 gains the most at 3.8 percentage points.',23,accent,660)
    ])}`
})
