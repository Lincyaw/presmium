import { museum, type MuseumKind } from './museum.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)', dim = 'var(--c-muted)', blue = 'var(--c-accent)'
const soft = 'var(--c-accent-soft)', rule = 'var(--c-line-strong)'
const danger = 'var(--pm-color-danger)', ok = 'var(--pm-color-ok)'
const group = (name: string, content: string) => `<g class="${name}">${content}</g>`

export default teach(({ variant }, { txt, box, line, arrow, beat }) => {
  const label = (x: number, y: number, text: string, color = dim) => txt(x, y, text, 22, color, 550)
  const bracket = (a: number, b: number, y: number, color: string) =>
    line(a, y, b, y, color) + line(a, y - 8, a, y + 8, color) + line(b, y - 8, b, y + 8, color)
  const step = (kind: MuseumKind, x: number, y: number, caption: string, color = ink, size = 83) =>
    museum(kind, x, y, size, color) + txt(x, y + 75, caption, 26, color)
  const tick = (x: number, y: number) =>
    `<path d="M${x - 12} ${y}l8 9 17-20" fill="none" stroke="${ok}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
  const rows = (x: number) => [0, 1].map(i => {
    const y = 135 + i * 92
    return museum('passage', x + 34, y, 48) + txt(x + 76, y + 9, i ? 'Sunday' : 'Weekdays', 26, ink, 600, 'start') +
      txt(x + 316, y + 10, i ? '16:00' : '18:00', 31)
  }).join('')
  const problem = () => step('question', 88, 136, 'Sunday?', blue) + arrow(154, 136, 275, 136, dim) +
    step('passage', 364, 136, 'Ranked text')
  const gateSlot = () => arrow(434, 136, 537, 136, dim) + box(565, 81, 132, 110, soft, 19) + arrow(723, 136, 838, 136, dim)
  const issue = () => txt(631, 158, '?', 64, blue, 750)
  const schedule = () => label(663, 64, 'Museum closing times') + line(397, 83, 927, 83) +
    line(397, 181, 927, 181, rule, 1.5) + rows(472)
  const axis = () => Array.from({ length: 11 }, (_, i) => {
    const x = 230 + 65 * i
    return line(x, 79, x, 261, rule, 1) + txt(x, 290, i, 22, dim, 500)
  }).join('') + label(555, 325, 'Correct answers out of ten') +
    txt(199, 129, 'Baseline', 24, ink, 600, 'end') + txt(199, 228, 'Filtered search', 24, blue, 600, 'end') +
    txt(230, 36, 'Illustrative test', 22, dim, 500, 'start')
  const count = (n: number, y: number) => txt(230 + n * 65 - 28, y + 9, n, 26, 'var(--c-surface)', 750)
  switch (variant) {
    case 'visitor':
      beat(0, '.schedule', { x: 40, opacity: 0 })
      beat(1, '.selection', { y: -92 })
      return museum('question', 164, 81, 82, blue) + txt(164, 168, 'When does the', 26) +
        txt(164, 205, 'museum close', 26) + txt(164, 242, 'on Sunday?', 26, blue) +
        group('schedule', group('selection', box(397, 186, 530, 82, soft) + arrow(354, 227, 386, 227)) + schedule())

    case 'failure':
      beat(0, '.hit', { x: -155, opacity: 0 })
      beat(1, '.gap', { y: -35, opacity: 0 })
      return txt(54, 54, 'Sunday opening hours', 25, ink, 650, 'start') + line(80, 180, 920, 180, dim) +
        [14, 15, 16, 17, 18, 19].map((v, i) => line(80 + i * 168, 170, 80 + i * 168, 190, dim) +
          label(80 + i * 168, 219, v + ':00')).join('') +
        line(416, 114, 416, 180, blue, 5) + txt(416, 101, 'Museum closes', 25, blue) +
        group('hit', line(752, 114, 752, 180, danger, 5) + txt(752, 101, 'Weekday answer', 25, danger)) +
        group('gap', bracket(416, 752, 254, danger) + txt(584, 301, '2 hours late', 32, danger, 730))

    case 'approaches': {
      const header = (x: number, t: string) => txt(x, 58, t, 23, dim, 550, 'start')
      // One reading band visits each column while both examples stay aligned.
      beat(0, '.rules', { x: -315 })
      beat(1, '.requires', { x: -315 })
      return group('rules', group('requires', box(646, 14, 322, 270, soft))) +
        header(32, 'Illustrative approaches') + header(359, 'Decision rule') + header(674, 'What it needs') +
        line(30, 81, 968, 81) + line(30, 187, 968, 187, rule, 1.5) +
        museum('passage', 57, 133, 53) + museum('gate', 57, 239, 53) +
        txt(101, 142, 'Keyword search', 25, ink, 650, 'start') + txt(101, 248, 'Calendar lookup', 25, ink, 650, 'start') +
        txt(359, 142, 'Rank passages', 25, ink, 550, 'start') + txt(359, 248, 'Look up the day', 25, ink, 550, 'start') +
        txt(674, 142, 'Matching words', 24, blue, 600, 'start') + txt(674, 248, 'Structured hours', 24, blue, 600, 'start')
    }

    case 'missing':
      beat(0, '.answer', { x: -549, y: -89, scale: 0.75, transformOrigin: 'center center' })
      beat(1, '.check', { scale: 0.35, transformOrigin: 'center center', opacity: 0 })
      return problem() + arrow(434, 136, 838, 136, dim) + label(913, 211, 'First hit') +
        group('answer', box(844, 100, 138, 72, 'var(--pm-color-danger-soft)') + txt(913, 151, '18:00', 43, danger, 730)) +
        group('check', box(427, 72, 418, 130, 'var(--c-surface)', 0) +
          gateSlot() + issue() + label(631, 246, 'Does the day match?', blue))

    case 'criterion':
      beat(0, '.rank', { scaleX: 0, transformOrigin: 'left center' })
      beat(1, '.pointer', { y: -92 })
      return txt(190, 129, 'Select a passage', 29) + txt(190, 176, 'for Sunday', 34, blue, 750) +
        group('pointer', group('rank', box(395, 186, 535, 82, soft) + arrow(355, 227, 386, 227))) +
        txt(445, 145, '1', 27, dim) + txt(445, 237, '2', 27, dim) + schedule()

    case 'insert':
      beat(0, '.slot', { strokeDashoffset: 1 })
      beat(1, '.gate', { y: 117 })
      return problem() + gateSlot() + issue() + step('answer', 912, 136, 'Answer') +
        `<rect class="slot" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" x="564" y="80" width="134" height="112" rx="20" stroke="${blue}" stroke-width="3" fill="none"/>` +
        group('gate', box(568, 84, 126, 104, soft, 16) + step('gate', 631, 136, 'Day filter', blue))

    case 'route': {
      const time = (x: number, y: number, text: string, color: string, fill: string) =>
        box(x - 59, y - 29, 118, 58, fill, 13) + txt(x, y + 11, text, 32, color, 720)
      // The passages stay put. Each time travels in its own lane up to, or through, the day filter.
      beat(0, '.stop', { x: -159 })
      beat(1, '.accepted', { x: -544 })
      return label(145, 63, 'Ranked passages') + museum('passage', 45, 148, 48) + museum('passage', 45, 251, 48) +
        txt(88, 157, 'Weekdays', 26, ink, 600, 'start') + txt(88, 260, 'Sunday', 26, ink, 600, 'start') +
        box(575, 20, 157, 284, soft, 23) + museum('gate', 651, 61, 64, blue) +
        txt(653, 191, 'Sunday', 28, blue) + txt(877, 63, 'Answer', 22, dim, 550) +
        line(253, 148, 568, 148, rule, 3) + line(553, 134, 581, 162, danger, 5) + line(553, 162, 581, 134, danger, 5) +
        line(253, 251, 625, 251, blue, 4) + tick(653, 251) + arrow(681, 251, 801, 251) +
        museum('answer', 877, 148, 95, ok) +
        group('stop', time(492, 148, '18:00', danger, 'var(--pm-color-danger-soft)')) +
        group('accepted', time(877, 251, '16:00', ok, 'var(--pm-color-ok-soft)'))
    }

    case 'controls': {
      const fork = (y: number, color: string) =>
        `<path pathLength="1" stroke-dasharray="1" stroke-dashoffset="0" d="M232 165H253C295 165 285 ${y} 326 ${y}H388l-12 -9 12 9 -12 9 12 -9H694C729 ${y} 715 165 754 165"
          fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
        box(393, y - 24, 257, 48, 'var(--c-surface)', 0)
      beat(0, '.baseline path', { strokeDashoffset: 1 })
      beat(1, '.filtered', { opacity: 0, y: -164 })
      return step('question', 150, 150, '10 questions') + label(150, 262, 'Same passages') +
        arrow(752, 165, 796, 165, dim) + step('passage', 868, 150, 'Answer key') +
        group('baseline', fork(82, dim) + txt(520, 90, 'Keyword search', 26)) +
        group('filtered', fork(246, blue) + txt(520, 254, 'Keyword search', 26, blue) + txt(520, 289, '+ day filter', 25, blue))
    }

    case 'scoring':
      beat(0, '.match', { y: -32, opacity: 0 })
      beat(1, '.numerator', { x: -100, opacity: 0 })
      return txt(22, 103, 'Predicted', 24, dim, 550, 'start') + txt(22, 210, 'Reference', 24, dim, 550, 'start') +
        txt(272, 106, '16:00', 41) + txt(272, 213, '16:00', 41) +
        group('match', line(375, 93, 399, 93, ok) + line(399, 93, 399, 202, ok) + line(375, 202, 399, 202, ok) +
          tick(431, 150) + txt(399, 263, 'Match', 24, ok)) +
        group('numerator', arrow(471, 150, 541, 150, ok) + txt(775, 59, 'Accuracy', 27, dim) +
          txt(775, 135, 'Correct answers', 36, blue, 720) + line(582, 161, 968, 161, ink, 3) +
          txt(775, 216, '10 questions', 35))

    case 'scores':
      beat(0, '.first', { x: -390 })
      beat(1, '.second', { x: -520 })
      beat(2, '.gap', { y: 32, opacity: 0 })
      // Clip the sliding bars at zero. Each count stays at its true position throughout.
      return axis() + '<svg x="230" y="79" width="650" height="182" viewBox="230 79 650 182" overflow="hidden">' +
        group('first', box(230,98,390,44,dim,3)) + group('second', box(230,198,520,44,blue,3)) +
        count(6,120) + count(8,220) + '</svg>' +
        group('gap', bracket(620, 750, 61, blue) + txt(685, 42, '+2 correct', 25, blue))

    case 'residual': {
      const errorMark = (x: number) => box(x - 28, 52, 56, 44, 'var(--pm-color-danger-soft)', 6) +
        line(x - 9, 65, x + 9, 83, danger, 4) + line(x - 9, 83, x + 9, 65, danger, 4)
      beat(0, '.unresolved', { y: -30, opacity: 0 })
      beat(1, '.audit', { y: -60, opacity: 0 })
      return txt(90,82,'Filtered search',25,blue,620,'start') +
        Array.from({length:8}, (_,i)=>box(304+i*61,52,56,44,soft,6)+tick(332+i*61,73)).join('') +
        group('unresolved',errorMark(820)+errorMark(881)+bracket(794,909,118,danger)+txt(851,157,'2 errors',24,danger)) +
        group('audit', txt(108,212,'Inspect each',25,ink,660,'start') + txt(108,247,'failed case',25,ink,660,'start') +
          step('question',391,223,'Question',ink,70)+arrow(463,223,536,223,dim)+
          step('passage',610,223,'Ranked text',ink,70)+arrow(675,223,765,223,dim)+
          step('answer',846,223,'Prediction',ink,70))
    }

    case 'limits':
      beat(0, '.sample', { opacity: 0.3, y: 20 })
      beat(1, '.open', { opacity: 0, x: -70 })
      return group('sample', box(69, 40, 447, 260, soft, 23) + txt(292, 95, 'Tested', 25, blue) +
        txt(292, 162, 'Regular hours', 36, ink, 730) + label(292, 217, 'One museum') + label(292, 255, '10 questions')) +
        group('open', txt(755, 95, 'Still open', 25, dim) + museum('gate', 626, 168, 57, dim) +
          museum('question', 626, 241, 57, dim) + txt(685, 177, 'Holiday hours', 28, ink, 600, 'start') +
          txt(685, 250, 'Special events', 28, ink, 600, 'start'))

    case 'return':
      beat(0, '.answer', { x: -145, opacity: 0 })
      beat(1, '.evidence', { y: 22, opacity: 0 })
      return step('question', 170, 101, 'Sunday?', blue) + arrow(248, 101, 420, 101, dim) +
        step('gate', 500, 101, 'Day filter', blue) +
        group('answer', arrow(579, 101, 748, 101) + step('answer', 830, 101, '16:00', ok)) +
        group('evidence', line(90, 231, 910, 231) + txt(500, 286, 'Illustrative test     6 / 10    →    8 / 10 correct', 29))

    default: throw new Error('Unknown research story scene')
  }
})
