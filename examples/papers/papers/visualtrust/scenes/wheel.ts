import base from '../figures/car.jpg'
import match from '../figures/true.jpg'
import wrong from '../figures/false.jpg'
import { accent, at, bad, box, ink, muted, paleBad, path, photo, scene, show, swap, txt } from './paper.ts'

interface Conditions {
  noClaim: string[]
  accurateClaim: string[]
  misleadingClaim: string[]
}

function response(index:number, [label,meaning,answer]:string[], color:string) {
  const y = 80 + index*92
  const symbol = [
    'M-12 -9H12V8H-12ZM-15 13L15 -13',
    'M-11 0L-4 7L11 -9',
    'M-9 -9L9 9M9 -9L-9 9',
  ][index]!
  return at(595,y-7,path(symbol,color,3.4)) + txt(620,y,label!,22,ink,670)
    + txt(965,y,answer!,24,color,740,'end') + txt(582,y+33,meaning!,21,muted,530)
}

export default scene(['look','match','mislead','flip'], parameters => {
  const p = parameters as typeof parameters & Conditions
  return photo(base,0,8,550)
  + show('var(--match) - var(--mislead)',photo(match,0,8,550))
  + show('var(--mislead)',photo(wrong,0,8,550))
  + show('var(--look)',`<circle cx="312" cy="219" r="50" fill="none" stroke="var(--vt-wheel)" stroke-width="4"/>`)
  + txt(582,25,'Gemma-4-31B',25,ink,730) + txt(965,25,'Answer',22,muted,620,'end')
  + show('var(--look)',response(0,p.noClaim,ink))
  + show('var(--match)',response(1,p.accurateClaim,accent))
  + show('var(--mislead)',box(570,232,407,83,paleBad)+response(2,p.misleadingClaim,bad))
  + show('var(--flip)',path('M976 72H996V256H976M985 247L976 256 985 265',bad,3)
    + txt(0,357,'Claim deference',26,bad,740))
  + swap(0,395,'var(--match) + var(--mislead) + var(--flip)',[
    txt(0,0,'The exposed brake marks the missing right front wheel.',23),
    txt(0,0,'The model could have used the picture or the caption. Both give the same answer.',22),
    txt(0,0,'Only the words changed. The brake is still in view.',23),
    txt(0,0,'The model switches to the trap answer, the option named by the false claim.',23,ink,600),
  ])
})
