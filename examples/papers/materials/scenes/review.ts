import { museum } from './museum.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)', dim = 'var(--c-muted)', accent = 'var(--c-accent)'
const soft = 'var(--c-accent-soft)', edge = 'var(--c-line-strong)', danger = 'var(--pm-color-danger)'
const group = (name: string, body: string) => `<g class="${name}">${body}</g>`

export default teach(({ variant }, { txt, line, box, arrow, beat }) => {
  const label = (x: number, y: number, title: string, size = 23, color = dim) =>
    txt(x, y, title, size, color, 510, 'start')
  const row = (x: number, y: number) => box(x - 145, y - 37, 290, 74, soft, 10, accent) +
    txt(x - 120, y + 9, 'Sunday', 25, accent, 600, 'start') +
    txt(x + 120, y + 9, '16:00', 28, accent, 740, 'end')

  switch (variant) {
    case 'review-claim':
      beat(0, '.test', { opacity: 0, y: -30 })
      beat(1, '.claim', { opacity: 0, y: -45 })
      return label(24,60,'Draft') + txt(230,60,'The filter solves scheduling errors.',33,ink,650,'start') +
        group('test',line(24,94,963,94,edge,2) + label(24,156,'Evidence') +
          label(230,156,'One museum',27,ink) + label(493,156,'10 questions',27,ink) +
          label(748,156,'6 → 8 correct',27,ink)) +
        group('claim',box(4,205,985,108,soft,10) + label(24,269,'Revision',23,accent) +
          txt(230,251,'On these ten questions, the filter gave',30,ink,650,'start') +
          txt(230,289,'two more correct answers overall.',30,ink,650,'start'))
    case 'review-redraw':
      beat(0, '.keep', { opacity: 0.15, x: -40 })
      beat(1, '.reject', { opacity: 0, y: 70 })
      return museum('passage',107,171,70) + txt(107,251,'Passages',25) + arrow(180,171,312,171,dim) +
        museum('gate',407,171,90,accent) + txt(407,258,'Day filter',25,accent) +
        group('keep',arrow(486,170,671,248) + txt(583,260,'Sunday',23,accent) +
          museum('answer',814,246,67,accent) + txt(814,315,'16:00',27,accent)) +
        group('reject',arrow(486,152,671,74,dim) + txt(565,58,'Weekdays',23,dim) +
          line(792,50,836,94,danger,7) + line(792,94,836,50,danger,7) + txt(814,142,'Discard',25,danger))
    case 'review-silent':
      beat(0, '.scene', { opacity: 0.28 })
      beat(1, '.checks', { opacity: 0, x: -30 })
      return box(20,27,518,291,'var(--c-surface)',3,edge) +
        group('scene',txt(50,78,'Sunday hours',28,ink,750,'start') +
          museum('question',100,175,56) + arrow(153,175,211,175) +
          museum('gate',279,175,65,accent) + arrow(341,175,399,175) + museum('answer',458,175,61) +
          txt(100,245,'Day?',22) + txt(279,245,'Match day',22,accent) + txt(458,245,'16:00',22) +
          box(21,282,516,35,soft,0)) +
        group('checks',['What did the visitor ask?','Which check changed the path?','Where did the time come from?'].map((q,i)=>
          label(595,96+i*84,String(i+1),26,accent) + label(639,96+i*84,q,23,ink)).join(''))
    case 'review-seek':
      beat(0, '.forward', { x: -642 })
      beat(1, '.back', { x: 642 })
      return txt(179,47,'Source',26) + txt(500,47,'Day filter',26) + txt(821,47,'Answer',26) +
        museum('gate',500,125,72,accent) +
        `<g stroke-dasharray="7 7">${[179,821].map(x=>box(x-145,157,290,74,'none',10,dim)).join('')}</g>` +
        arrow(363,178,637,178,dim) + arrow(637,215,363,215,dim) +
        txt(500,303,'440 ms per click',26,dim) + group('forward',group('back',row(179,194)))
    case 'review-end':
      beat(0, '.link', { x: -85, opacity: 0 })
      beat(1, '.answer', { opacity: 0, x: -60 })
      return museum('question',105,125,92) + txt(105,221,'Sunday?',28) +
        group('link',arrow(185,125,223,125,dim) + museum('passage',342,74,60) +
          txt(342,145,'Weekdays   18:00',22,dim,510) +
          txt(342,189,'Sunday   16:00',25,accent) + arrow(460,125,504,125) + museum('gate',584,125,88,accent) +
          txt(584,221,'Match day',27,accent)) +
        group('answer',arrow(673,125,759,125) + museum('answer',859,125,95,accent) +
          txt(859,224,'16:00',37,accent,720) +
          line(43,268,956,268,edge,2) + txt(500,315,'Regular hours only     ·     Holiday schedules remain untested',24,dim,500))
    default: throw new Error('Unknown review lesson')
  }
})
