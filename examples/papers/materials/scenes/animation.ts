import { museum } from './museum.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)'
const quiet = 'var(--c-muted)'
const grid = 'var(--c-line)'
const blue = 'var(--c-accent)'
const tint = 'var(--c-accent-soft)'
const paper = 'var(--c-surface)'
const gold = 'var(--c-held)'
const rose = 'var(--c-ours)'
const grow = { transformOrigin: 'left center', scaleX: 0 }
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
  const row = (x: number, y: number, sunday = true, active = true, select = false) => {
    const color = active ? blue : ink
    const background = box(x - 152, y - 37, 304, 74, active ? tint : paper, 10, active ? blue : grid)
    return (select ? group('select', background) : background)
      + txt(x - 128, y + 9, sunday ? 'Sunday' : 'Weekdays', 25, color, 580, 'start')
      + txt(x + 128, y + 9, sunday ? '16:00' : '18:00', 27, color, 710, 'end')
  }
  const slot = (x: number) => dashed(box(x - 152, 179, 304, 74, 'none', 10, quiet))
  switch (p.variant) {
    case 'plan-stops': {
      beat(0, '.select', { ...grow, opacity: 0 })
      beat(1, '.destination', { x: -590, opacity: 0 })
      return [205, 795].map((x, i) =>
        box(x - 192, 55, 384, 232) + txt(x, 35, i ? 'Answer' : 'Source passage', 26)
      ).join('') + row(205, 122, false, false) + row(205, 216, true, true, true)
        + txt(795, 131, 'When does it close?', 25)
        + slot(795) + arrow(420, 216, 580, 216) + group('destination', row(795, 216))
    }
    case 'carry-row': {
      beat(0, '.check', grow)
      beat(1, '.passage', { x: -660 })
      return txt(170, 42, 'Candidate passages', 26) + txt(500, 42, 'Day filter', 26)
        + txt(830, 42, 'Answer', 26) + row(170, 120, false, false)
        + museum('gate', 500, 98, 80, blue) + txt(500, 161, 'Sunday', 24, blue)
        + museum('answer', 830, 110, 80, quiet) + slot(170) + slot(830)
        + arrow(370, 216, 630, 216) + group('check', line(36, 120, 304, 120, quiet, 4))
        + group('passage', row(830, 216))
    }
    case 'seam-check': {
      // Compare the previous endpoint with the live row, then carry its registration marks back.
      const corners = path('M11 192V172H31M309 172H329V192M329 240V260H309M31 260H11V240', blue, 4)
      beat(0, '.registration', { transformOrigin: 'center center', scale: 1.05, opacity: 0 })
      beat(1, '.rewind', { x: 660 })
      return txt(170, 72, 'Previous frame', 26) + arrow(370, 63, 630, 63, quiet) + row(830, 63)
        + dashed(line(678, 104, 678, 174, quiet, 2) + line(982, 104, 982, 174, quiet, 2))
        + txt(830, 146, 'Same position', 22, quiet)
        + slot(170) + slot(830) + arrow(630, 216, 370, 216) + txt(500, 193, 'Rewind', 24, blue)
        + txt(170, 304, 'Source passage', 25) + txt(830, 304, 'Answer', 25)
        + group('rewind', row(170, 216) + group('registration', corners))
    }
    case 'click-pace': {
      return txt(205, 44, 'Setup', 25) + txt(397, 44, 'Move', 25, blue)
        + txt(590, 44, 'Result', 25) + txt(775, 44, 'Hold', 25, quiet)
        + txt(160, 93, 'Answer', 23, quiet, 550, 'end') + txt(160, 226, 'Source', 23, quiet, 550, 'end')
        + [205, 590, 950].map(x => dashed(line(x, 63, x, 267, grid))).join('')
        + line(205, 267, 950, 267) + dot(205, 218)
        + trace(0, 'move', 'M205 218 C436 218 355 85 590 85')
        + trace(1, 'hold', 'M590 85H950', quiet)
        + txt(205, 307, 'Click') + txt(590, 307, '440 ms', 25, blue)
        + txt(950, 307, 'Next click', 23) + txt(773, 138, 'Reading time', 22, quiet)
    }
    case 'motion-choice': {
      beat(0, '.identity', { x: -218 })
      beat(1, '.measure', grow)
      beat(2, '.locate', { scale: 2.2, transformOrigin: 'center center', opacity: 0 })
      const rows = [['Carry an object', 'one-dot'], ['Measure a change', 'chart-story'], ['Locate evidence', 'figure-tour']]
      return rows.map(([label, example], i) => txt(25, 71 + i * 109, label!, 25, ink, 580, 'start')
        + txt(715, 71 + i * 109, example!, 25, blue, 650, 'start')).join('')
        + line(24, 115, 974, 115, grid, 2) + line(24, 224, 974, 224, grid, 2)
        + dashed(line(391, 63, 609, 63, quiet)) + group('identity', dot(609, 63, 17))
        + box(368, 141, 182, 20, quiet, 3) + group('measure', box(368, 175, 264, 20, blue, 3))
        + path('M368 306L421 273L471 287L524 259L568 271L632 247', quiet, 4)
        + dot(524, 259, 7) + group('locate', path('M502 259a22 22 0 1 1 44 0a22 22 0 1 1 -44 0'))
    }
    case 'fixed-axis': {
      beat(0, '.reference', grow)
      beat(1, '.second', grow)
      beat(2, '.gap', { ...grow, opacity: 0 })
      return Array.from({ length: 6 }, (_, i) => line(234 + i * 144, 42, 234 + i * 144, 254, grid, 2)
        + txt(234 + i * 144, 282, 2 * i, 22, quiet)).join('')
        + txt(595, 328, 'Correct answers', 24)
        + txt(207, 99, 'Baseline', 25, ink, 570, 'end') + txt(207, 219, 'Filtered search', 25, ink, 570, 'end')
        + group('reference', box(234, 68, 432, 46, quiet, 4))
        + group('second', box(234, 188, 576, 46, blue, 4))
        + group('gap', path('M666 165v-16H810v16', blue, 3) + txt(738, 132, '+2 answers', 23, blue))
    }
    case 'follow-figure': {
      const points = [[230, 232], [332, 181], [440, 195], [583, 103], [674, 144], [807, 64]]
      beat(0, '.ring', { transformOrigin: 'center center', scale: 1.65, opacity: 0 })
      beat(1, '.guides', { transformOrigin: 'right top', scale: 0, opacity: 0 })
      return txt(93, 155, 'Output') + txt(517, 326, 'Input')
        + path('M165 33V274H870', ink, 3)
        + path('M' + points.map(v => v.join(' ')).join('L'), quiet, 4)
        + points.map(([x = 0, y = 0]) => path(`M${x} ${y - 22}v44m-7 0h14m0 -44h-14`, ink, 3)
          + dot(x, y, 8, ink)).join('')
        + group('ring', path('M543 103a40 40 0 1 1 80 0a40 40 0 1 1 -80 0'))
        + group('guides', dashed(path('M165 103H583V274', blue, 3)) + dot(165, 103, 7) + dot(583, 274, 7))
        + txt(750, 209, 'Vertical bars show', 22, quiet) + txt(750, 237, 'uncertainty.', 22, quiet)
    }
    case 'ray-pixel': {
      const colors = [gold, rose, blue]
      const ray = trace(0, 'ray', 'M153 166H713')
      beat(1, '.sample', pop)
      // One shared progress value carries all three samples into the target pixel.
      beat(2, '.contribution', { '--spread': 1 })
      const copies = colors.map((color, i) => {
        const dx = (295 + 145 * i - 869) / 36 * 100
        // Keep the translation reference width constant while the nested sample grows.
        return `<g style="transform-box:fill-box; transform:translateX(calc(var(--spread) * ${dx}%))"
          opacity="${[1, 0.6, 0.45][i]}">${box(851, 148, 36, 36, 'none', 4)}
          ${group('sample', box(851, 148, 36, 36, color, 4))}</g>`
      }).join('')
      return txt(109, 61, 'Camera', 25) + txt(443, 61, 'Scene samples', 25) + txt(870, 61, 'New view', 25)
        + box(32, 123, 90, 86, tint, 10, blue) + path('M122 149L153 130V202L122 183Z', blue, 4)
        + dashed(path('M153 166L690 88M153 166L690 244', quiet, 2)) + ray
        + colors.map((color, i) => group('sample', box(277 + 145 * i, 148, 36, 36, color, 4))).join('')
        + Array.from({ length: 25 }, (_, i) =>
          box(773 + (i % 5) * 39, 70 + Math.floor(i / 5) * 39, 36, 36, i === 12 ? paper : grid, 3, i === 12 ? blue : 'none')).join('')
        + `<g class="contribution" style="--spread:0">${copies}</g>`
        + txt(443, 297, 'Color and density', 23, quiet) + txt(870, 297, 'One pixel', 23, blue)
    }
    case 'paired-models': {
      const diagonal = trace(0, 'diagonal', 'M345 275L600 20', quiet)
      beat(1, '.model', pop)
      beat(2, '.shift', { y: -43 })
      return path('M345 20V275H600', ink, 3) + txt(319, 142, 'New test', 23, ink, 570, 'end')
        + txt(319, 171, 'accuracy', 23, ink, 570, 'end') + txt(472, 321, 'Original accuracy', 23)
        + diagonal + txt(679, 76, 'On the line', 24, ink, 650, 'start')
        + txt(679, 107, 'Equal accuracy', 23, quiet, 500, 'start')
        + txt(679, 195, 'Below the line', 24, blue, 650, 'start')
        + txt(679, 226, 'Lower on the new test', 23, quiet, 500, 'start')
        + group('shift', ['A', 'B', 'C'].map((label, i) => {
          const x = 409 + 72 * i
          const y = 254 - 72 * i
          return group('model', dot(x, y, 11) + txt(x + 22, y + 8, label, 22, blue, 680, 'start'))
        }).join(''))
    }
    case 'attention-tile': {
      const tile = (x: number, y: number, label: string, active = false) =>
        box(x, y, 99, 53, active ? tint : paper, 5, active ? blue : quiet)
          + txt(x + 49, y + 35, label, 23, active ? blue : ink)
      beat(0, '.pick', { ...grow, opacity: 0 })
      beat(1, '.load', { x: -324 })
      beat(2, '.update', { ...grow, opacity: 0 })
      return txt(162, 37, 'Main memory · HBM', 25) + txt(690, 37, 'On-chip memory · SRAM', 25)
        + box(10, 58, 304, 267) + box(401, 58, 585, 267)
        + txt(162, 99, 'Key matrix', 23, quiet)
        + Array.from({length: 9}, (_, i) => box(54 + 73 * (i % 3), 121 + 61 * Math.floor(i / 3), 68, 53, paper, 4, grid)).join('')
        + group('pick', box(127, 182, 68, 53, tint, 5, blue) + txt(161, 217, 'K', 23, blue))
        + dashed(line(316, 208, 401, 208, quiet)) + tile(435, 102, 'Q') + tile(435, 256, 'V')
        + dashed(box(451, 182, 68, 53, 'none', 5, quiet))
        + group('load', group('pick', box(451, 182, 68, 53, tint, 5, blue) + txt(485, 217, 'K', 23, blue)))
        + dashed(box(618, 128, 119, 91, 'none', 6, 'var(--c-line-strong)')
          + box(831, 148, 99, 53, 'none', 5, 'var(--c-line-strong)')
          + line(738, 174, 829, 174, 'var(--c-line-strong)', 2))
        + path('M535 128H574V207H521M574 174H616M535 282H780V176', quiet, 3)
        + txt(677, 115, 'Scores', 23) + txt(882, 115, 'Output', 23)
        + group('update', Array.from({length: 12}, (_, i) => box(623 + 28 * (i % 4),
          133 + 28 * Math.floor(i / 4), 25, 25, [tint, blue, quiet, tint, grid][i % 5], 3)).join('')
          + arrow(750, 174, 823, 174) + tile(831, 148, 'O', true) + txt(882, 251, 'Running output', 21, quiet))
    }
    default:
      throw new Error(`Unknown motion lesson: ${p.variant}`)
  }
})
