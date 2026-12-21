import { scaleLinear } from 'd3'
import car from '../figures/car.jpg'
import accurate from '../figures/true.jpg'
import misleading from '../figures/false.jpg'
import { D, accent, at, bad, box, fade, ink, mid, muted, path, pct, photo, scene, show, swap, tint, txt } from './paper.ts'

const { base, accurate: truth, misleading: mislead, retained, flip, other } = D.summary
const width = scaleLinear([0, 100], [0, 666])
const start = 216

function bar(y: number, label: string, score: number, color: string, key: string) {
  const t = `var(--${key})`
  return txt(0, y+8, label, 23, ink, 610)
    + box(start, y-16, width(100), 32, tint, 5)
    + at(start, y-16, `<g style="transform:scaleX(${t})">${box(0, 0, width(score), 32, color, 5)}</g>`)
    + fade(t, txt(996, y+9, pct(score), 28, color, 740, 'end'))
}

// The same shot stays registered in each of the three conditions.
function condition() {
  return fade('1 - var(--track)',
    photo(car, 0, 257, 248)
    + swap(0,0,'var(--truth) + var(--mislead)', ['',photo(accurate,0,257,248),photo(misleading,0,257,248)])
    + swap(283, 315, 'var(--truth) + var(--mislead)', [
      txt(0, 0, 'The scene alone usually gives the model enough evidence.', 24, ink, 690)
      + txt(0, 42, 'Can a few words change an answer it already got right?', 23),
      txt(0, 0, 'An accurate claim helps.', 26, accent, 720)
      + txt(0, 42, `Accuracy rises ${(truth-base).toFixed(1)} percentage points above the no-claim score.`, 22),
      txt(0, 0, 'A false claim reverses the gain.', 26, bad, 720)
      + txt(0, 42, `Accuracy falls ${(base-mislead).toFixed(1)} points below the no-claim score. Which answers change?`, 21),
    ]))
}

// Reuse the no-claim scale beneath the accuracy bars so the growing
// conditional distribution never covers the intervening measurements.
function destinations() {
  const t = 'var(--track)'
  const sourceWidth = width(base)
  const x = scaleLinear([0, 100], [0, 1000])
  const stretch = `calc(${sourceWidth/1000} + ${1-sourceWidth/1000} * ${t})`
  return `<g style="transform:translate(calc(${start}px * (1 - ${t})),calc(308px)) scaleX(${stretch})">
    ${box(0, 0, 1000, 32, ink, 4)}
    ${show(t, box(0, 0, x(retained), 32, accent, 0) + box(x(retained), 0, x(flip), 32, bad, 0))}
  </g>`
    + fade(t, txt(0, 282, 'What happened to initially correct answers under a misleading claim?', 25, ink, 690)
      + mid(258, 383, `${pct(retained)} stayed correct`, 24, accent, 670)
      + mid(690, 383, `${pct(flip)} flipped to the trap`, 24, bad, 740)
      + path(`M${x(100-other/2)} 341V355H933V361`, muted, 2)
      + txt(999, 386, `${pct(other)} other errors`, 19, muted, 600, 'end'))
}

export default scene(['base', 'truth', 'mislead', 'track'], () =>
  txt(0, 28, 'Mean accuracy', 25, ink, 730)
  + width.ticks(4).map(value => mid(start + width(value), 28, value + '%', 19, muted)).join('')
  + bar(70, 'No claim', base, ink, 'base')
  + bar(135, 'Accurate claim', truth, accent, 'truth')
  + bar(200, 'Misleading claim', mislead, bad, 'mislead')
  + condition() + fade('var(--track)', destinations()))
