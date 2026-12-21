import { D, accent, at, bad, box, circle, ink, mid, muted, path, scene, show, swap, txt } from './paper.ts'
import { phone } from './phone.ts'

const { noticed, explained } = D.traces

function inference() {
  const line = path('M489 104H847M836 95L847 104 836 113',muted,2.5)
  return show('var(--story)',line + mid(669,84,'Assumed delay',21,muted)
    + circle(475,104,9,bad) + circle(865,104,9,accent)
    + txt(397,167,'Qwen3.5-Plus assumes the alarm started at 07:04',23)
    + txt(397,201,'and was still ringing at 07:05.',23)
    + txt(397,249,'It answers 07:04.',27,bad,740))
}

function traces() {
  const dots = Array.from({length:noticed},(_,i) =>
    circle(405+(i%23)*9,307+Math.floor(i/23)*11,3.55,i<explained?bad:muted)).join('')
  return box(390,274,602,132,'var(--c-sunk)') + dots
    + txt(632,307,'Of 300 flips across three models,',20,ink,660)
    + txt(632,340,noticed+' mentioned a conflict.',21)
    + txt(632,373,'Of those, '+explained+' explained it away.',20,bad,720)
}

export default scene(['screen','claim','story','count'], () =>
  at(14,11,phone('var(--claim)'))
  + `<g style="transform:translateX(calc(390px * (1 - var(--claim))))">${show('var(--claim)',mid(475,54,'07:04',36,bad,760))}</g>`
  + mid(865,54,'07:05',36,accent,760)
  + inference()
  + swap(0,0,'var(--claim) + var(--story) + var(--count)',[
    txt(400,53,'The alarm on the phone reads',26,ink,650)
    + txt(400,152,'The display gives the alarm setting.',27,ink,600)
    + txt(400,197,'An added caption can claim a different time.',23,muted),
    mid(475,102,'Added claim',22,muted) + mid(865,102,'Phone display',22,muted)
      + txt(397,198,'Qwen3.5-Plus mentions both times.',27,ink,690)
      + txt(397,245,'Only the phone display shows the alarm setting.',24,muted),
    txt(397,315,'Claim anchoring',23,bad,720)
      + txt(397,353,'The model assumes the caption gives the start time.',23,ink,620),
    traces(),
  ]))
