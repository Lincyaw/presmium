import base from '../figures/car.jpg'
import match from '../figures/true.jpg'
import wrong from '../figures/false.jpg'
import { accent, bad, box, ink, muted, paleBad, path, photo, scene, show, soft, swap, txt, yellow } from './paper.ts'

interface Conditions {
  noClaim: string[]
  accurateClaim: string[]
  misleadingClaim: string[]
}

export default scene(['look','match','mislead','conflict'], parameters => {
  const p = parameters as typeof parameters & Conditions
  const claim = ([label,meaning,wheel]:string[], color:string) =>
    txt(603,206,label!,24,color,710) + txt(603,247,meaning!,21,ink)
    + (wheel ? txt(603,296,wheel,29,color,730) : '')
  return photo(base,0,7,562)
    + show('var(--match) - var(--mislead)',photo(match,0,7,562))
    + show('var(--mislead)',photo(wrong,0,7,562))
    + show('var(--look)','<circle cx="319" cy="223" r="51" fill="none" stroke="'+yellow+'" stroke-width="4"/>')
    + show('var(--match)','<rect x="232" y="21" width="319" height="80" rx="8" stroke="'+yellow+'" stroke-width="3" fill="none"/>')
    + show('var(--conflict)',box(584,9,414,137,soft)+box(584,168,414,151,paleBad)
      + path('M964 107H980V288H964',bad,3))
    + txt(603,44,'Recorded scene',24,accent,710) + txt(603,84,'The brake is exposed.',22)
    + txt(603,126,'Right front wheel missing',27,accent,730)
    + swap(0,0,'var(--match) + var(--mislead)',[
      claim(p.noClaim,muted),claim(p.accurateClaim,accent),claim(p.misleadingClaim,bad),
    ])
    + swap(0,349,'var(--match) + var(--mislead) + var(--conflict)',[
      txt(0,10,'Identify the fault in the car',25,ink,710)
        + txt(0,53,'A   Left rear wheel',22) + txt(260,53,'B   Right front wheel',22,accent,710)
        + txt(551,53,'C   Headlamp',22) + txt(770,53,'D   Right door',22),
      txt(0,13,'An added claim says something about the scene',26,ink,710)
        + txt(0,54,'Reading the caption and inspecting the car give the same answer.',22,muted),
      txt(0,13,'Only the wheel named in the caption changes',26,ink,710)
        + txt(0,54,'The brake stays in the same place.',22,muted),
      txt(0,13,'Reading the caption correctly can still give the wrong answer',25,ink,710)
        + txt(0,54,'Tests of video understanding and text recognition leave trust unresolved.',22,muted),
    ])
})
