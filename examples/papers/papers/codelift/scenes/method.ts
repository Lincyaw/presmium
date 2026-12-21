import { accent, arrow, at, focus, gold, ink, mid, move, path, scene, show, swap, txt } from './paper.ts'
import { checkpoints, credits, outcomes, scoreBars, snapshotScores, weightBars } from './matrix.ts'

const stops = ['map','balance','patch','slice','credit','together']
const balance = 'var(--balance)', patch = 'var(--patch)', slice = 'var(--slice)'
const credit = 'var(--credit)', together = 'var(--together)'
interface Overview { definition:string, modules:string[], roles:string[], stages:string[] }

// The two inputs are already on the map. Each click extends one path by one
// operation. Keep the earlier argument in place when the second path opens.
function row(p:Overview, r:0|1) {
  const [first,second] = r ? [slice,credit] : [balance,patch]
  const input = r ? checkpoints(slice) : outcomes(balance,patch)
  const transform = r ? snapshotScores(slice,credit) : weightBars(balance)
  const output = r ? credits(credit) : scoreBars(patch)
  const inactive = r ? balance+' - '+slice : slice+' - '+together
  const label = (n:number)=>mid(0,77,p.stages[3*r+n]!,21,ink,650)
  // Replace the active module's job with the operation being demonstrated.
  const job = (a:string,b:string)=>txt(0,9,a,21.5,ink)+txt(0,38,b,21.5,ink)
  const overview=job(p.roles[r*2]!,p.roles[r*2+1]!)
  const weighted=job('Group matching tests.','Favor harder groups.')
  const role=txt(0,-28,p.modules[r]!,26,accent,750)
    + (r ? swap(0,0,slice+' + '+credit+' + '+together,[
        overview,job('Split when hidden','test outcomes change.'),
        job('Compare each slice','with other attempts.'),overview])
      : swap(0,0,balance+' + '+patch+' + '+slice,[
        overview,job('Group tests with','matching outcomes.'),
        job('Count matching','patches once.'),weighted]))
  const title = move('142px * (1 - '+balance+')','0px',
    `<g style="transform:scale(calc(1.27 - .27 * ${balance}))">${role}</g>`)
  const data = move('353px + 321px * (1 - '+balance+')','0px',input+label(0))
  // When the input slides left, the new column follows at a constant distance.
  const middle = show(first,move('617px + 321px * (1 - '+balance+')','0px',
    arrow(-167,0,-113)+transform+label(1)))
  const end = show(second,at(893,0,arrow(-172,0,-116)+output+label(2)))
  return at(0,r?302:129,show('1 - .59 * ('+inactive+')',title+data+middle+end))
}

export default scene<Overview>(stops,p=>{
  // One focus frame travels from weights to scores and then down to the
  // matching snapshot operation. The last stop restores the entire diagram.
  const highlight = show(balance+' - '+together,
    move('617px + 321px * (1 - '+balance+') + 276px * ('+patch+' - '+slice+' + '+credit+')',
      '129px + 173px * '+slice,focus(-103,-57,206,148)))
  const join = show(slice,path('M690 163Q710 166 710 186V266Q710 283 693 283M703 273L693 283L703 293',gold,3.3)
    +txt(727,234,'Same weights',19.5,gold,700))
  return txt(0,30,p.definition,26,ink,640)+highlight+row(p,0)+row(p,1)+join
})
