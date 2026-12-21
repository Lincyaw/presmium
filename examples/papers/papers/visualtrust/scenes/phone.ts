import { accent, bad, bg, box, circle, ink, mid, path, show, soft } from './paper.ts'

// A reconstruction of the two times in the alarm example. Keep the
// photographed display and the added assertion on distinct layers.
export function phone(overlay:string) {
  const tick = Array.from({length:60},(_,i)=>`<g transform="rotate(${i*6} 121 185)">
    ${path('M121 105V'+(i%5===0?116:110),accent,i%5===0?3.2:1.4)}</g>`).join('')
  return box(0,0,242,386,ink,32) + box(7,7,228,372,bg,26) + box(87,19,68,9,ink,5)
    + mid(87,75,'Alarm set',23,ink,680) + circle(121,185,89,soft) + tick
    + mid(121,202,'07:05',45,accent,750)
    + box(50,305,142,42,accent,22) + mid(121,334,'Snooze',21,bg,700)
    + show(overlay, `<g style="transform:translateY(calc((1 - (${overlay})) * -25px))">
      ${box(155,36,201,53,bad,9)}${mid(255,71,'Alarm at 07:04',24,bg,710)}</g>`)
}
