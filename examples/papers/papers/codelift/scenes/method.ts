import { accent, arrow, at, box, focus, gold, ink, mid, move, path, scene, show, soft, swap, txt } from './paper.ts'
import { checkpoints, credits, outcomes, scoreBars, snapshotScores, weightBars } from './matrix.ts'

const stops = ['map','balance','patch','slice','credit','together']
const balance = 'var(--balance)', patch = 'var(--patch)', slice = 'var(--slice)'
const credit = 'var(--credit)', together = 'var(--together)'
interface Overview { definition:string, modules:string[], roles:string[], stages:string[], notes:string[] }

// The two inputs are already on the map. Each click extends one path by one
// operation. Keep the earlier argument in place when the second path opens.
function row(p:Overview, r:0|1) {
  const [first,second] = r ? [slice,credit] : [balance,patch]
  const input = r ? checkpoints(slice) : outcomes(balance,patch)
  const transform = r ? snapshotScores(slice,credit) : weightBars(balance)
  const output = r ? credits(credit) : scoreBars(patch)
  const inactive = r ? balance+' - '+slice : slice+' - '+together
  const label = (n:number)=>mid(0,77,p.stages[3*r+n]!,21,ink,650)
  const role = txt(0,-28,p.modules[r]!,26,accent,750)
    +txt(0,9,p.roles[r*2]!,21.5,ink)+txt(0,38,p.roles[r*2+1]!,21.5,ink)
  const title = move('142px * (1 - '+balance+')','0px',
    `<g style="transform:scale(calc(1.27 - .27 * ${balance}))">${role}</g>`)
  const data = move('353px + 321px * (1 - '+balance+')','0px',input+label(0))
  // When the input slides left, the new column follows at a constant distance.
  const middle = show(first,move('617px + 321px * (1 - '+balance+')','0px',
    arrow(-167,0,-113)+transform+label(1)))
  const end = show(second,at(893,0,arrow(-172,0,-116)+output+label(2)))
  return at(0,r?312:147,show('1 - .59 * ('+inactive+')',title+data+middle+end))
}

export default scene<Overview>(stops,p=>{
  // One focus frame travels from weights to scores and then down to the
  // matching snapshot operation. The last stop restores the entire diagram.
  const highlight = show(balance+' - '+together,
    move('617px + 321px * (1 - '+balance+') + 276px * ('+patch+' - '+slice+' + '+credit+')',
      '147px + 165px * '+slice,focus(-103,-57,206,148)))
  const join = show(slice,path('M690 181Q710 184 710 203V276Q710 293 693 293M703 283L693 293L703 303',gold,3.3)
    +txt(727,247,'Same weights',19.5,gold,700))
  const progress = [balance,patch,slice,credit,together].join(' + ')
  return txt(0,20,p.definition,23,ink,610)
    +box(-4,38,1008,39,soft,7)
    +swap(500,65,progress,p.notes.map(line=>mid(0,0,line,21.5,accent,680)))
    +highlight+row(p,0)+row(p,1)+join
})
