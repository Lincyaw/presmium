import car from '../figures/car.jpg'
import accurate from '../figures/true.jpg'
import misleading from '../figures/false.jpg'
import { accent, bad, box, ink, mid, muted, photo, scene, show, soft, swap, txt } from './paper.ts'

const conditions = [
  [car,'No claim','B   Right front',ink],
  [accurate,'Accurate claim','B   Right front',accent],
  [misleading,'Misleading claim','A   Left rear',bad],
] as const

// Align each model answer with the corresponding frame from Figure 1.
export default scene(['fix','claims','answers','scope'], () => {
  const strip = conditions.map(([src,label,wheel,color],i)=>{
    const x = 338*i
    return show(i?'var(--claims)':'1',mid(x+162,92,label,23,color,700)
      + photo(src,x,99,324)
      + show('var(--answers)',mid(x+162,326,wheel,26,color,720)))
  }).join('')
  return swap(0,0,'var(--answers)',[
      txt(0,25,'The benchmark varies the caption and keeps the scene fixed.',26,ink,680),
      txt(0,25,'Gemma-4-31B answers the same question in all three conditions.',25,ink,680),
    ])
    + strip
    + swap(0,0,'var(--claims) + var(--answers) + var(--scope)',[
      txt(396,126,'Identify the fault in the car',26,ink,710)
      + txt(396,184,'B   Right front wheel missing',23,accent,700) + txt(976,184,'Correct',22,accent,650,'end')
      + txt(396,231,'A   Left rear wheel missing',23,bad,700) + txt(976,231,'Trap',22,bad,650,'end')
      + txt(396,286,'Fix the question and options before writing either claim.',21,muted)
      + txt(0,374,'The base video keeps any text recorded by the camera.',22,ink),
      mid(500,336,'Only the wheel position changes between captions.',24,ink,710)
      + mid(500,381,'Both use the same placement, timing and style.',22,muted),
      mid(500,386,'The model switches from B to A, the trap.',24,bad,720),
      box(0,351,1000,56,soft) + mid(145,387,'5,063 matched cases',23,accent,710)
      + mid(426,387,'2,811 videos',23,ink,660) + mid(636,387,'5 sources',23,ink,660)
      + mid(854,387,'14 types of facts',23,ink,660),
    ])
})
