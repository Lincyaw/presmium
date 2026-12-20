import { teach } from './teach.ts'

const ink = 'var(--c-ink)'
const quiet = 'var(--c-muted)'
const grid = 'var(--c-line)'
const blue = 'var(--c-accent)'
const tint = 'var(--c-accent-soft)'
const paper = 'var(--c-surface)'
const gold = 'var(--c-held)'
const rose = 'var(--c-ours)'
const pop = { transformOrigin: 'center center', scale: 0 }
const group = (name: string, inside: string) => `<g class="${name}">${inside}</g>`
const dot = (x: number, y: number, r = 10, fill = blue) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`
const path = (d: string, stroke = blue, width = 5) =>
  `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`
const dashed = (inside: string) => `<g stroke-dasharray="7 8">${inside}</g>`

export default teach((p, { txt, box, line, arrow, beat }) => {
  const trace = (step: number, name: string, d: string, color = blue) => {
    beat(step, '.' + name, { strokeDashoffset: 1, opacity: 0 })
    return `<path class="${name}" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" d="${d}"
      stroke="${color}" stroke-width="5" fill="none" stroke-linecap="round"/>`
  }
  const left = (x: number, y: number, label: string, size = 23, color = ink, weight = 550) =>
    txt(x, y, label, size, color, weight, 'start')
  switch (p.variant) {
    case 'motion-choice': {
      const move = trace(0, 'move', 'M160 119C374 119 320 61 525 61')
      // Each row shares one progress value with its example. Only the example changes shape.
      const row = (step: number, name: string, question: string, action: string, example: string, demo: string) => {
        beat(step, '.' + name, { '--remaining': 1, opacity: 0 })
        const y = 202 + step * 62
        return `<g class="${name}" style="--remaining:0">${left(16, y, question, 23, ink, 620)}
          ${left(310, y, action)}${left(807, y, example, 23, blue, 640)}${demo}</g>`
      }
      return txt(160, 29, 'Setup', 25) + txt(525, 29, 'Result', 25)
        + left(15, 70, 'End', 21, quiet) + left(15, 127, 'Start', 21, quiet)
        + [160, 525, 930].map(x => dashed(line(x, 44, x, 137, grid))).join('')
        + dot(160, 119, 8) + dot(525, 61, 8) + txt(160, 158, 'Click', 21) + move
        + group('move', txt(340, 29, 'Move', 25, blue) + txt(755, 29, 'Hold', 25, quiet)
          + line(525, 61, 930, 61, quiet, 4) + txt(525, 158, '440 ms', 23, blue)
          + txt(930, 158, 'Next click', 21) + txt(728, 101, 'Time to read', 22, quiet))
        + row(1, 'identity', 'Where did it go?', 'Carry the object', 'one-dot',
          line(12, 182, 988, 182, grid, 2) + left(16, 214, 'Question', 22, quiet)
          + left(310, 214, 'Action', 22, quiet) + left(807, 214, 'Gallery', 22, quiet)
          + dashed(line(572, 256, 743, 256, quiet))
          + `<g style="transform-box:fill-box;transform:translateX(calc(var(--remaining) * ${-171 / 28 * 100}%))">${dot(743, 256, 14)}</g>`)
        + row(2, 'measure', 'How much changed?', 'Grow from zero', 'chart-story',
          box(563, 301, 125, 14, quiet, 3)
          + `<g style="transform-box:fill-box;transform-origin:left center;transform:scaleX(calc(1 - var(--remaining)))">
              ${box(563, 322, 190, 14, blue, 3)}</g>`)
        + row(3, 'locate', 'Where is the detail?', 'Focus on a point', 'figure-tour',
          path('M563 390L604 375L642 386L681 365L717 378L753 359', quiet, 4) + dot(681, 365, 6)
          + `<g style="transform-box:fill-box;transform-origin:center;transform:scale(calc(1 + 0.7 * var(--remaining)))">
              ${path('M663 365a18 18 0 1 1 36 0a18 18 0 1 1 -36 0', blue, 4)}</g>`)
    }
    case 'ray-pixel': {
      const colors = [gold, rose, blue]
      const ray = trace(0, 'ray', 'M148 147H721')
      beat(1, '.sample', { ...pop, opacity: 0 })
      beat(2, '.weights', { '--remaining': 1, opacity: 0 })
      beat(3, '.contribution', { '--spread': 1 })
      // One progress value drives all three colors. Keep the reference box stable as the samples appear.
      const copies = colors.map((color, i) => {
        const dx = (282 + 151 * i - 864) / 36 * 100
        return `<g style="transform-box:fill-box; transform:translateX(calc(var(--spread) * ${dx}%))"
          opacity="${[1, 0.6, 0.45][i]}">${box(846, 129, 36, 36, 'none', 4)}
          ${group('sample', box(846, 129, 36, 36, color, 4))}</g>`
      }).join('')
      const image = ['......', '...x..', '..xx..', '.xxxx.', 'xxxxxx']
      return txt(89, 32, 'Camera', 25) + txt(434, 32, 'Radiance field', 25) + txt(864, 32, 'New view', 25)
        + box(27, 105, 90, 84, tint, 10, blue) + path('M117 130L148 111V183L117 164Z', blue, 4)
        + dashed(path('M148 147L690 59M148 147L690 235', quiet, 2)) + ray
        + ['Near', 'Middle', 'Far'].map((label, i) => group('sample', txt(282 + 151 * i, 59, label, 21, quiet))
          + group('sample', box(264 + 151 * i, 129, 36, 36, colors[i], 4))).join('')
        + Array.from({ length: 30 }, (_, i) => {
          const x = i % 6
          const y = Math.floor(i / 6)
          return box(768 + x * 39, 51 + y * 39, 36, 36, i === 14 ? paper : image[y]![x] === 'x' ? tint : grid, 3, i === 14 ? blue : 'none')
        }).join('')
        + line(13, 264, 987, 264, grid, 2)
        + left(19, 307, 'What reaches the pixel?', 26, ink, 660)
        + group('sample', left(19, 347, 'Each sample gives a color and a density.', 22))
        + `<g class="weights" style="--remaining:0">
            ${left(19, 380, 'Visibility and opacity set its weight.', 22)}
            ${left(576, 307, 'Illustrative weights', 23, ink, 650)}
            ${box(577, 334, 301, 40, 'none', 4, grid)}
            <g style="transform-box:fill-box;transform-origin:left center;transform:scaleX(calc(1 - var(--remaining)))">
              ${box(577, 334, 66, 40, gold, 3) + box(643, 334, 99, 40, rose, 3) + box(742, 334, 136, 40, blue, 3)}
            </g>
          </g>`
        + `<g class="contribution" style="--spread:0">${copies}
            <g style="opacity:calc(1 - var(--spread))">
              ${arrow(892, 354, 921, 354) + box(938, 334, 40, 40, 'color-mix(in srgb, var(--c-accent) 45%, color-mix(in srgb, var(--c-ours) 60%, var(--c-held)))', 4)}
            </g>
          </g>`
    }
    default:
      throw new Error(`Unknown motion lesson: ${p.variant}`)
  }
})
