import { accent, bg, circle, fade, gold, ink, mid, move, muted, path, scene, show, swap, txt } from './paper.ts'
import { benchmarks } from './data/evaluation.json'

const stops = ['start','groups','snapshots']
const groups = 'var(--groups)', snapshots = 'var(--snapshots)'
const colors = [muted, gold, accent]
const present = ['var(--start)',groups,snapshots]

// Both trajectories share the same vertical gain scale. Start each new segment on
// the preceding dot, then move the endpoint across as its predecessor makes room.
const start = '634px - 256px * '+groups+' - 121px * '+snapshots
const stage = (i:number) => start + (i>0 ? ' + 416px * '+groups+' - 97px * '+snapshots : '')
  + (i>1 ? ' + 319px * '+snapshots : '')
const rise = 13

function trajectory(index:number) {
  const data = benchmarks[index]!
  const scores = [data.binary[0]!,data.balancedAtOne,data.codelift[0]!]
  const level = (i:number) => 151+index*123 - rise*(scores[i]!-scores[0]!)
  const labels = txt(1,level(0)-12,index?'Pro (Python)':'Verified',25,ink,700)
    + txt(1,level(0)+19,data.issues+' issues',21,muted)
  const links = [1,2].map(i=>{
    const amount = present[i]!, width = i===1 ? '416 - 97 * '+snapshots : '319'
    const delta = scores[i]! - scores[i-1]!
    const dy = level(i)-level(i-1)
    const dx = '('+width+') * '+amount
    const line = `<path d="M0 0L319 ${dy}" stroke="${colors[i]}" stroke-width="4"
      style="transform:scale(calc(${dx} / 319),${amount})"/>`
    const gain = move('('+dx+') * 0.5px','0px',fade(amount,mid(0,dy/2+37,'+'+delta.toFixed(2)+' pts',22,colors[i],710)))
    return move(stage(i-1),level(i-1)+'px',line+gain)
  }).join('')
  const points = scores.map((score,i) => {
    const y = i ? level(i-1)+'px + '+(level(i)-level(i-1))+'px * '+present[i] : level(i)+'px'
    return move(stage(i),y,show(present[i]!,circle(0,0,13,bg)+circle(0,0,10,colors[i]))
      + fade(present[i]!,mid(0,-22,score.toFixed(2)+'%',27,colors[i],750)))
  }).join('')
  return labels + links + points
}

export default scene(stops, () => {
  const legend = txt(1,30,'Pass@1',23,muted,670)
    + ['Binary','Behavior Balancing','+ Snapshot Slicing'].map((s,i) =>
      move(i===2?'895px':stage(i),'0px',fade(present[i]!,mid(0,30,s,23,colors[i],710)))).join('')
  const takeaways = [
    'Start with agents trained to earn a reward only for a complete fix.',
    'Balancing adds 3.34 points on Pro and 1.20 on Verified.',
    'Snapshots add more on Verified. Balancing adds more on Pro.',
  ]
  return legend + trajectory(0) + trajectory(1)
    + swap(500,380,groups+' + '+snapshots,takeaways.map(t=>mid(0,0,t,23,ink,620)))
})
