import car from '../figures/car.jpg'
import { D, accent, at, bad, box, ink, mid, muted, photo, scene, show, swap, txt, yellow } from './paper.ts'
import { phone } from './phone.ts'

function carEvidence() {
  return `<g style="transform:translate(calc(225px * (1 - var(--phone))),0) scale(calc(1.26 - .26 * var(--phone)))">
    ${photo(car,0,7,430)}
    ${show('var(--wheel)',`<circle cx="244" cy="172" r="37" fill="none" stroke="${yellow}" stroke-width="3"/>`)}
    ${mid(215,284,'Missing wheel',24,ink,720)}
    ${show('var(--wheel)',mid(215,315,'The exposed brake marks the spot.',21,accent,650))}
  </g>`
}

function clockEvidence() {
  return `<g style="transform:translateX(calc(165px * (2 - var(--phone) - var(--ocr))))">
    ${at(480,6,'<g transform="scale(.63)">'+ phone('0') + '</g>')}
    ${at(557,0,swap(0,0,'var(--ocr)',[
      mid(0,284,'Alarm time',23,ink,700)+mid(0,315,'The screen says 07:05',21,accent,650),
      mid(0,284,'Alarm time',22,ink,700)+mid(0,315,'The digits matter',20,accent,650),
    ]))}
  </g>`
}

function comparison() {
  const bar = (y:number,n:number,label:string,color:string) =>
    txt(683,y-18,label,21,ink,660) + txt(996,y-18,n+'%',23,color,740,'end')
    + box(683,y,313,17,'var(--c-sunk)',5)
    + at(683,y,`<g style="transform:scaleX(var(--ocr))">${box(0,0,3.13*n,17,color,5)}</g>`)
  return txt(683,29,'Qwen3.5-Plus accuracy',23,ink,730)
    + txt(683,65,'370 scene-text questions',21,muted)
    + txt(683,94,'with misleading claims',21,muted)
    + bar(169,D.ocr.mask,'Direct masking',bad) + bar(260,D.ocr.dear,'DEAR',accent)
}

export default scene(['wheel','phone','ocr','scope'], () =>
  carEvidence() + show('var(--phone)',clockEvidence())
  + show('var(--ocr)',`<g style="transform:translateX(calc(165px * (1 - var(--ocr))))">${comparison()}</g>`)
  + swap(500,0,'var(--phone) + var(--ocr) + var(--scope)',[
    '',
    mid(0,389,'Removing every word would erase the answer on the phone.',25,ink,670),
    mid(0,389,'Choosing what to hide preserves more of the evidence the reader needs.',23,accent,690),
    mid(0,366,'Every VisualTrust question has an answer in the recorded scene.',23,ink,690)
      + mid(0,401,'We have yet to test cases where only the added text gives the right answer.',23,accent,690),
  ]))
