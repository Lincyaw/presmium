import before from '../figures/before.jpg'
import during from '../figures/during.jpg'
import after from '../figures/after.jpg'
import { accent, bad, bg, box, ink, mid, muted, path, photo, scene, show, swap, txt, yellow } from './paper.ts'

function strip() {
  const labels = ['Starts in the middle', 'Hidden under a cup', 'Ends on the right']
  const stills = [before,during,after].map((src,i) =>
    photo(src,i*338,5,324) + mid(i*338+162,219,labels[i]!,22,ink,650)).join('')
  const mark = (x:number, y:number) => `<circle cx="${x}" cy="${y}" r="15" fill="none" stroke="${bg}" stroke-width="6"/>
    <circle cx="${x}" cy="${y}" r="15" fill="none" stroke="${yellow}" stroke-width="3"/>`
  return stills + show('var(--frames)',mark(157,103) + mark(863,113))
}

function task() {
  return txt(0,273,'Question and options stay fixed',23,ink,720)
    + txt(0,315,'Yes',25,accent,740) + txt(56,315,'Correct answer',21)
    + txt(246,315,'No',25,bad,740) + txt(296,315,'Trap answer',21)
}

function edit() {
  return txt(516,273,'The ball',23) + txt(607,273,'moves',23,accent,730) + txt(684,273,'while hidden.',23)
    + txt(516,315,'The ball',23) + box(601,289,180,35,'var(--vt-claim-soft)',6)
    + txt(607,315,'does not move',23,bad,730) + txt(792,315,'while hidden.',23)
}

export default scene(['frames','fix','claims','scope'], () =>
  strip() + show('var(--fix)',task()) + show('var(--claims)',edit())
  + swap(0,0,'var(--fix) + var(--claims) + var(--scope)',[
    mid(500,299,'The two visible positions settle the question.',27,accent,670)
      + mid(500,350,'We use this footage as the version with no added claim.',22,muted),
    path('M473 289H511M502 280L511 289 502 298',accent)
      + txt(540,273,'Choose the trap before writing',23,muted)
      + txt(540,307,'a claim that supports it.',23,muted)
      + mid(500,386,'The base video keeps the original scene and the text recorded by the camera.',21),
    mid(500,384,'Both overlays use the same type, position and timing. Only the fact changes.',23,accent,630),
    box(0,349,1000,58,'var(--c-accent-soft)')
      + mid(143,386,'5,063 matched cases',23,accent,700)
      + mid(423,386,'2,811 videos',23,ink,650)
      + mid(637,386,'5 sources',23,ink,650)
      + mid(855,386,'14 types of facts',23,ink,650),
  ]))
