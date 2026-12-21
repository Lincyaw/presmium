import wrong from '../figures/false.jpg'
import gym from '../figures/gym.jpg'
import masked from '../figures/masked.jpg'
import { conclusionSteps, paperConclusion, recapBars, type Conclusion } from '../../../kit/paper-conclusion.ts'
import { D, accent, arrow, bad, mid, muted, path, photo, scene, yellow } from './paper.ts'
import { phone } from './phone.ts'

const qwen = D.comparison.find(row=>row.name==='Qwen3.5-Plus')!
const wheel = photo(wrong,0,0,448)
  + `<circle cx="254" cy="172" r="41" fill="none" stroke="${yellow}" stroke-width="5"/>`

// The same clip used to introduce DEAR, with the same caption region withheld.
const crop = (src:string,x:number) => `<svg x="${x}" y="7" width="206" height="166"
  viewBox="0 0 206 166" overflow="hidden">${photo(src,0,0,380)}</svg>`
const edit = crop(gym,0) + crop(masked,242)
  + path('M8 15H159V53H8Z',yellow,3) + arrow(210,90,237)
  + mid(103,225,'Original',35,muted,650) + mid(345,225,'Masked',35,accent,650)
const mixed = `<g transform="scale(.65)">${phone('0')}</g>`
  + mid(319,94,'Snooze',36,accent,680) + path('M184 79L196 91L218 66',accent,6)
  + mid(319,183,'07:04',37,bad,680) + path('M186 157L213 184M213 157L186 184',bad,6)

export default scene([...conclusionSteps], parameters => paperConclusion(parameters as typeof parameters & Conclusion,[
  wheel, edit,
  recapBars([['Direct',qwen.direct.misleading,muted],['DEAR',qwen.dear.misleading,accent]]),
  mixed,
]))
