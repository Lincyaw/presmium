import { TYPE } from '../../kit/frame.ts'
import { museum } from './museum.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)', dim = 'var(--c-muted)', blue = 'var(--c-accent)'
const soft = 'var(--c-accent-soft)', faint = 'var(--c-line-strong)'
const group = (name: string, body: string) => `<g class="${name}">${body}</g>`
const face = (name: string, body: string) => `<g font-family="var(--pm-font-${name})">${body}</g>`

export default teach(({ variant }, { beat, txt, line, box, arrow }) => {
  const label = (x: number, y: number, title: string, size = 23, color = dim) =>
    txt(x, y, title, size, color, 530, 'start')
  switch (variant) {
    case 'type-roles': {
      const rows = [
        ['site', 'The guide missed Sunday', 'Hanken Grotesk', 'Title', 38],
        ['sans', 'Both passages mention hours.', 'IBM Plex Sans', 'Body', 29],
        ['serif', '“When do you close?”', 'Source Serif 4', 'Quote', 33],
        ['mono', 'day == requested_day', 'IBM Plex Mono', 'Code', 27],
      ] as const
      beat(0, '.sample', { y: 9, opacity: 0.35 })
      beat(1, '.role', { opacity: 0, x: -30 })
      return rows.map(([font, example, family, role, size], i) => {
        const y = 55 + i * 80
        return group('sample', face(font, txt(20, y, example, size, ink, i ? 470 : 780, 'start'))) +
          group('role', label(596, y, family) + label(883, y, role, 24, blue)) +
          (i < 3 ? line(20, y+28, 976, y+28, faint, 1.5) : '')
      }).join('')
    }
    case 'type-scale': {
      beat(0, '.headline', { scale: TYPE.body / TYPE.title, transformOrigin: 'left center' })
      beat(1, '.size', { opacity: 0, x: -24 })
      return box(10,8,560,315,'var(--c-surface)',4,faint) +
        group('headline', face('site', txt(45, 86, 'Sunday hours differ', 48, ink, 790, 'start'))) +
        label(45, 149, 'The guide must check the day first.', 26.7, ink) +
        line(45, 187, 525, 187, faint, 2) + museum('passage', 84, 248, 65, blue) +
        txt(145, 245, 'Sunday', 24, blue, 660, 'start') + label(145, 277, 'Closes at 16:00', 22) +
        group('size', ['Title','Body','Label'].map((name,i) =>
          txt(93+i*195,381,name+'  '+[TYPE.title,TYPE.body,TYPE.label][i]+'%',24,ink,650)).join('') +
          txt(290,421,'of slide width',21,dim,480))
    }
    case 'line-break': {
      beat(0, '.words', { opacity: 0.25 })
      beat(1, '.rewrite', { y: -64, opacity: 0 })
      return group('words', label(35, 48,'Draft',23) +
        label(235, 48, 'The guide uses the opening hours for the wrong', 29, ink) +
        label(235, 89, 'day.', 29, ink)) + line(35, 136, 960, 136, faint, 2) +
        group('rewrite', label(35, 217, 'Revision', 23, blue) +
          txt(235, 217, 'The guide uses weekday hours', 38, ink, 720, 'start') +
          txt(235, 271, 'for a Sunday visit.', 38, blue, 720, 'start'))
    }
    case 'units': {
      beat(0, '.counts', { opacity: 0.15 })
      beat(1, '.delta', { x: -50, opacity: 0 })
      const row = (y: number, name: string, n: number, color: string) =>
        label(14, y, name, 27, color) + txt(436,y,n+' / 10',33,color,640,'end') +
        txt(642,y,n*10+'%',33,color,640,'end')
      return label(14, 55, 'Method') + txt(436,55,'Correct',22,dim,550,'end') +
        txt(642,55,'Accuracy',22,dim,550,'end') + line(14,79,644,79,faint,2) +
        group('counts',row(152, 'Keyword search', 6, ink) + row(261, 'With day filter', 8, blue)) +
        group('delta',line(690,143,714,143,blue) + line(714,143,714,252,blue) +
          line(690,252,714,252,blue) + txt(858,184,'+20',48,blue,770) +
          txt(858,231,'percentage points',24,ink,540))
    }
    case 'notation': {
      beat(0, '.rule', { opacity: 0.15 })
      beat(1, '.values', { y: -40, opacity: 0 })
      return group('rule',face('mono',txt(204,83,'passage.day',35) + txt(500,83,'==',35,blue) +
        txt(796,83,'requested_day',35))) +
        group('values',arrow(204,110,204,163,dim) + arrow(796,110,796,163,dim) +
          museum('passage',204,217,66) + museum('question',796,217,66) +
          txt(204,296,'Sunday',30) + txt(796,296,'Sunday',30) +
          box(355,189,290,72,soft,36) + txt(500,234,'Keep this passage',25,blue,650))
    }
    case 'color-roles': {
      beat(0,'.choice',{ opacity: 0.1 })
      beat(1,'.status',{ x: -52,opacity: 0 })
      const no = 'var(--pm-color-danger)', yes = 'var(--pm-color-ok)'
      return museum('question',128,142,86) + txt(128,234,'Sunday?',28) +
        group('choice', arrow(228,142,323,142,dim) + museum('gate',425,142,90,blue) +
          txt(425,234,'Day filter',28,blue)) +
        group('status', arrow(510,142,638,82,dim) + arrow(510,142,638,222,blue) +
          txt(680,93,'Weekdays',27,ink,570,'start') + txt(680,233,'Sunday',27,ink,570,'start') +
          line(895,72,921,98,no,6) + line(895,98,921,72,no,6) +
          line(892,223,903,235,yes,6) + line(903,235,928,206,yes,6) +
          txt(909,139,'Reject',22,no) + txt(909,280,'Keep',22,yes))
    }
    case 'palettes': {
      beat(0,'.categories',{ opacity: 0.15 })
      beat(1,'.levels',{ opacity: 0, y: -27 })
      return label(27,87,'Method',31,ink) + label(27,133,'Two categories') +
        group('categories',box(355,53,48,48,dim,3) + label(427,88,'Keyword search',24,ink) +
          box(681,53,48,48,blue,24) + label(753,88,'Day filter',24,ink)) +
        line(27,165,976,165,faint,2) + label(27,231,'Matches',31,ink) + label(27,277,'Ordered count') +
        group('levels',Array.from({length:6},(_,i)=>box(355+104*i,207,96,52,
          `color-mix(in srgb, ${blue} ${16+i*16}%, var(--c-surface))`,4) + txt(403+104*i,299,i,23)).join(''))
    }
    case 'grayscale': {
      beat(0,'.series',{ y: 25, opacity: 0.3 })
      beat(1,'.key',{ opacity: 0, x: -18 })
      const mark = (x: number,y: number,square: boolean) => box(x-14,y-14,28,28,ink,square?2:14)
      const path = (x: number,y: number,square: boolean) =>
        `<g stroke-dasharray="${square?'12 10':'none'}">${line(53,y,x,y,ink,5)}</g>` + mark(x,y,square)
      return line(53,37,53,326,dim,2) + line(53,326,543,326,dim,2) +
        [0,2,4,6,8,10].map(n=>txt(53+n*49,363,n,22,dim)).join('') +
        group('series',path(347,121,true)+path(445,266,false)) +
        group('key',label(233,83,'Keyword search',25,ink)+label(387,228,'Day filter',25,ink)) +
        txt(293,414,'Correct out of 10',23,dim)
    }
    default: throw new Error('Unknown typography lesson')
  }
})
