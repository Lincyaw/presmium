import { conclusionSteps, paperConclusion, recapBars, type Conclusion } from '../../../kit/paper-conclusion.ts'
import { D, accent, bad, box, good, icon, mid, mono, muted, path, scene, soft } from './paper.ts'

const glm = D.agents.find(a=>a.id==='glm')!

// Restore the Astropy call left out of the original test suite.
const call = box(83,0,282,70,soft) + mono(224,48,'validate(0)',37,accent,'middle')
  + path('M224 70V102H102V134M224 102H352V134',muted,5)
  + mono(102,177,'TypeError',34,good,'middle') + mono(352,177,'returns 0',34,bad,'middle')
  + icon('pass',102,224,52,good) + icon('fail',352,224,52,bad)

function implementations(more:boolean) {
  const routes = more ? [22,74,126,178,230] : [35,126,217]
  return icon('rule',45,126,84) + routes.map((y,i)=>{
    const extra = more && i%2===1
    const valid = more || i!==2
    const color = extra ? muted : valid ? good : bad
    const d = `M90 126C145 126 141 ${y} 192 ${y}`
    return (`<path d="${d}" fill="none" stroke="${color}" stroke-width="5"
        stroke-dasharray="${extra?'8 7':'none'}"/>`
      + icon('code',230,y,more?47:61,color)
      + path(`M271 ${y}H365`,color,5)
      + (extra ? mid(403,y+14,'?',40,muted,740) : icon(valid?'pass':'fail',403,y,more?43:57,color)))
  }).join('')
}

export default scene([...conclusionSteps], parameters => paperConclusion(parameters as typeof parameters & Conclusion,[
  call, implementations(false),
  recapBars([['Detected',glm.detection,muted],['Faithful',glm.faithfulness,accent]]),
  implementations(true),
]))
