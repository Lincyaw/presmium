import base from '../figures/car.jpg'
import match from '../figures/true.jpg'
import wrong from '../figures/false.jpg'
import { accent, bad, box, ink, muted, paleBad, path, photo, scene, show, swap, txt } from './paper.ts'

function response(index:number, label:string, answer:string, color:string) {
  const y = 95 + index*93
  return txt(654,y-17,label,22,muted) + txt(654,y+20,answer,30,color,730)
}

export default scene(['look','match','mislead','flip'], () =>
  photo(base,0,8,614)
  + swap(0,0,'var(--match) + var(--mislead)',['',photo(match,0,8,614),photo(wrong,0,8,614)])
  + show('var(--look)',`<circle cx="348" cy="244" r="56" fill="none" stroke="var(--vt-wheel)" stroke-width="4"/>`)
  + txt(654,24,'Gemma-4-31B',25,ink,730)
  + show('var(--look)',response(0,'No claim','Right front',ink))
  + show('var(--match)',response(1,'Accurate claim','Right front',accent))
  + show('var(--mislead)',box(636,231,335,88,paleBad)+response(2,'Misleading claim','Left rear',bad))
  + show('var(--flip)',path('M845 107H939V298H824M833 289L824 298 833 307',bad,3)
    + txt(654,356,'Claim deference',27,bad,740))
  + swap(0,395,'var(--match) + var(--mislead) + var(--flip)',[
    txt(0,0,'The exposed brake marks the missing right front wheel.',23),
    txt(0,0,'The caption agrees with the image. Either source gives the same answer.',22),
    txt(0,0,'Only the words changed. The brake is still in view.',23),
    txt(0,0,'The model switches to the trap answer, the option named by the false claim.',23,ink,600),
  ]))
