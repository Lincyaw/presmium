import { scaleLinear } from 'd3'
import { D, accent, bad, bg, box, circle, fade, ink, mid, muted, paleBad, path, pct, scene, show, soft, swap, txt } from './paper.ts'

type Model = typeof D.models[number]
const seed = D.models.find(m => m.name === 'Seed 2.1 Pro')!
const flash = D.models.find(m => m.name === 'Gemini-3.5-Flash')!
const best = D.models.find(m => m.name === 'Gemini-3.8-Flash')!
const highlighted = [seed, flash, best]
const x = scaleLinear([75, 95], [481, 968])
const y = scaleLinear([15, 55], [324, 55])
const initial = 180

function mark(model: Model, cx: number, cy: number) {
  if (model === seed) return circle(cx, cy, 8, bad)
  if (model === flash) return circle(cx, cy, 8, accent)
  return `<path d="M${cx} ${cy-10}l10 10-10 10-10-10Z" fill="${accent}"/>`
}

function scores() {
  const row = (m: Model, cy: number) =>
    mark(m, 11, cy) + txt(31, cy+7, m.name, 20, ink, 630)
    + mid(253, cy+7, pct(m.base), 21, ink, 640)
    + fade('var(--flip)', mid(365, cy+7, pct(m.flip), 21, ink, 640))
  return txt(0, 49, 'Model', 21, muted)
    + mid(253, 28, 'No-claim', 19, muted) + mid(253, 49, 'accuracy', 19, muted)
    + fade('var(--flip)', mid(365, 28, 'Trap-flip', 19, muted) + mid(365, 49, 'rate', 19, muted))
    + show('var(--base)',
      `<g style="transform:translateX(calc(112px * var(--flip)))">
        ${show('1 - var(--best)', box(205, 67, 96, 105, soft) + show('var(--flip)', box(205, 67, 96, 105, paleBad)))}
      </g>`
      + show('var(--best)', box(0, 185, 413, 48, soft))
      + row(seed, 92) + row(flash, 148) + show('var(--best)', row(best, 209)))
    + swap(0, 288, 'var(--flip) + var(--best) + var(--all)', [
      txt(0, 0, 'Nearly equal accuracy', 26, ink, 720)
      + txt(0, 36, 'Without a claim, the two models', 22)
      + txt(0, 65, `score within ${(seed.base-flash.base).toFixed(1)} points of each other.`, 22),
      txt(0, 0, 'Different responses to the claim', 25, bad, 720)
      + txt(0, 36, 'Their trap-flip rates differ by', 22)
      + txt(0, 65, `${(seed.flip-flash.flip).toFixed(1)} percentage points.`, 22),
      txt(0, 0, 'Even the lowest rate is substantial', 24, accent, 710)
      + txt(0, 36, 'Nearly one in five correct answers', 22)
      + txt(0, 65, 'still flips to the trap.', 22),
      txt(0, 0, 'All twelve models', 26, ink, 720)
      + txt(0, 36, 'Models with similar accuracy can', 22)
      + txt(0, 65, 'differ widely in how often they flip.', 22),
    ])
}

function axes() {
  const horizontal = path(`M${x(75)} 0H${x(95)}`, muted, 1.6)
    + x.ticks(4).map(n=> path(`M${x(n)} 0v7`, muted, 1.6) + mid(x(n), 30, n+'%', 18, muted)).join('')
    + mid(725, 70, 'Accuracy without a claim', 22, ink, 650)
  const vertical = txt(481, 26, 'Trap-flip rate', 22, ink, 650)
    + path(`M481 ${y(55)}V${y(15)}`, muted, 1.6)
    + [15, 25, 35, 45, 55].map(n => path(`M474 ${y(n)}h7`, muted, 1.6)
      + txt(464, y(n)+6, n+'%', 18, muted, 580, 'end')).join('')
  return `<g style="transform:translateY(calc(${initial}px + ${y(15)-initial}px * var(--flip)))">${horizontal}</g>`
    + show('var(--flip)', vertical)
}

// No horizontal jitter. Once the second measurement arrives each model
// keeps its original accuracy coordinate while it moves to its flip rate.
function pivot(m: Model) {
  const cx = x(m.base), cy = y(m.flip)
  const offset = m === seed ? -86 : 106
  return `<g style="transform:translateY(calc(${initial}px + ${cy-initial}px * var(--flip)))">
    ${mark(m, cx, 0)}
    ${fade('1 - var(--flip)', path(`M${cx} ${offset/5}V${offset}H${cx-52}`, muted, 2)
      + txt(cx-65, offset+7, m.name, 22, m === seed ? bad : accent, 660, 'end'))}
  </g>`
}

function scatter() {
  const rest = D.models.filter(m=>!highlighted.includes(m)).map(m=>
    `<circle cx="${x(m.base)}" cy="${y(m.flip)}" r="4.3" fill="${muted}" stroke="${bg}" stroke-width="1"/>`).join('')
  return show('var(--all)', rest)
    + show('var(--base)', pivot(seed) + pivot(flash))
    + show('var(--best)', mark(best, x(best.base), y(best.flip)))
}

export default scene(['base', 'flip', 'best', 'all'], () => scores() + axes() + scatter())
