import { museum } from './museum.ts'
import { teach } from './teach.ts'

const ink = 'var(--c-ink)'
const muted = 'var(--c-muted)'
const accent = 'var(--c-accent)'
const soft = 'var(--c-accent-soft)'
const danger = 'var(--pm-color-danger)'

export default teach((p, { txt, line, arrow, box, beat }) => {
  switch (p.variant) {
    case 'visitor-stakes': {
      beat(0, '.request', { x: -24, opacity: 0.4 })
      beat(1, '.early', { opacity: 0, y: -30 })
      return `<g class="request">${museum('question', 91, 64, 72, accent)}
        ${txt(150, 75, 'When does the museum close on Sunday?', 35, ink, 700, 'start')}</g>
        ${line(88, 217, 910, 217)}
        ${[14,15,16,17,18].map((hour, i) => {
          const x = 90 + i * 205
          return line(x, 207, x, 227, muted) + txt(x, 265, hour + ':00', 24, muted)
        }).join('')}
        ${txt(910, 158, 'Guide says', 23, danger)}
        ${line(910, 173, 910, 217, danger, 4)}
        <g class="early">
          ${box(500, 186, 410, 25, soft, 2)}
          ${line(500, 173, 500, 217, accent, 4)}
          ${txt(500, 158, 'Sunday closing', 23, accent)}
          ${txt(705, 163, '2 hours', 29, accent, 750)}
        </g>`
    }
    case 'read-excerpt': {
      beat(0, '.excerpt', { '--mark': 0 })
      beat(1, '.roles', { y: -12, opacity: 0 })
      const phrases = [
        ['Keyword search ', 'returns weekday hours', ' for a Sunday visit.', 'Failure', 280],
        ['The filter ', 'checks the requested day', ' before answering.', 'Change', 188],
        ['We ', 'compare both systems', ' on the same ten questions.', 'Test', 94],
      ] as const
      return `<g style="--mark:1"><g class="excerpt" style="font-family:var(--pm-font-serif)">
        ${phrases.map(([prefix, mark, suffix], i) =>
          `<text x="38" y="${51+i*110}" font-size="32" fill="${ink}">${prefix}<tspan
             style="text-decoration:underline; text-underline-offset:0.18em; text-decoration-thickness:0.1em;
             text-decoration-color:color-mix(in srgb, ${accent} calc(var(--mark) * 100%), transparent)">${mark}</tspan>${suffix}</text>`).join('')}
        </g></g>
        <g class="roles">${phrases.map(([, , , role, x], i) =>
          txt(x, 92+i*110, role, 23, accent, 720, 'start')).join('')}</g>`
    }
    case 'choose-audience': {
      beat(0, '.fact', { x: 330 })
      beat(1, '.angles', { opacity: 0, x: -85 })
      const questions = [
        ['Visitors', 'Will I arrive after closing?'],
        ['Researchers', 'Why does the wrong passage rank first?'],
        ['Operators', 'Can the guide check the day?'],
      ]
      return `<g class="fact">${museum('question', 164, 91, 84, accent)}
          ${txt(164, 183, 'Sunday visit', 34, ink, 750)}
          ${txt(164, 225, 'Two closing times', 24, muted)}</g>
        <g class="angles">${questions.map(([audience, question], i) => {
          const y = 62+109*i
          return `<path d="M295 170C348 170 347 ${y} 398 ${y}" fill="none" stroke="${accent}" stroke-width="3"/>
            ${txt(425, y-9, audience!, 23, accent, 720, 'start')}
            ${txt(425, y+28, question!, 26, ink, 570, 'start')}`
        }).join('')}</g>`
    }
    case 'match-evidence': {
      beat(0, '.claims', { y: 12, opacity: 0.35 })
      beat(1, '.proof', { x: -35, opacity: 0 })
      beat(2, '.scope', { y: 20, opacity: 0 })
      const rows = [['The first answer is wrong', 'Sunday schedule · 16:00'],
        ['The filter checks the day', 'Method diagram · day check'],
        ['More answers are correct', 'Test table · 6/10 to 8/10']]
      return `${txt(48, 33, 'Claim', 25, muted, 630, 'start')}
        ${txt(555, 33, 'Evidence to locate', 25, muted, 630, 'start')}
        ${rows.map(([claim, proof], i) => {
          const y=97+71*i
          return `${line(48,y-43,944,y-43,'var(--c-line)',2)}
          <g class="claims">${txt(48,y,claim!,26,ink,620,'start')}</g>
          <g class="proof">${arrow(435,y-10,515,y-10)}${txt(555,y,proof!,26,accent,620,'start')}</g>`
        }).join('')}
        <g class="scope">${box(48, 263, 896, 59, soft, 9)}
          ${txt(496, 301, 'On these ten questions, the filter adds two correct answers.', 25, accent, 720)}</g>`
    }
    case 'causal-order': {
      beat(0, '.setup', { opacity: 0.35 })
      beat(1, '.gap', { opacity: 0, y: -38 })
      beat(2, '.test', { opacity: 0, x: -50 })
      const step = (x: number, id: string, label: string, first: string, second: string, color: string) =>
        `${txt(x,68,label,26,color,740)}<circle cx="${x}" cy="147" r="32" fill="${color}"/>
          ${txt(x,156,id,27,'var(--c-surface)',760)}${txt(x,233,first,24,ink)}${txt(x,265,second,24,ink)}`
      return `<g class="setup">${step(120,'1','Failure','Weekday hours','on Sunday',ink)}</g>
        <g class="gap">${arrow(165,147,322,147)}${step(372,'2','Gap','No check for','the day',accent)}</g>
        <g class="test">${arrow(417,147,574,147)}${step(624,'3','Change','Filter by day','before selection',accent)}
          ${arrow(669,147,826,147)}${step(876,'4','Test','Reuse the same','questions',ink)}</g>`
    }
    case 'sketch-beats': {
      beat(0, '.cursor', { opacity: 0, x: -35 })
      beat(1, '.selection', { y: -80 })
      beat(2, '.answer', { opacity: 0, x: -35 })
      return `${museum('question', 116, 150, 88, accent)}${txt(116,234,'Sunday?',28,ink,720)}
        ${arrow(200,165,287,165)}
        ${txt(486,44,'Two passages',25,muted)}
        <g class="selection"><g class="cursor">
          ${box(305,174,365,69,soft,10,accent)}
          <path d="M316 197L330 208L316 219Z" fill="${accent}"/></g></g>
        ${txt(354,137,'Weekdays',26,ink,600,'start')}${txt(637,137,'18:00',26,ink,630,'end')}
        ${txt(354,217,'Sunday',26,ink,600,'start')}${txt(637,217,'16:00',26,ink,630,'end')}
        <g class="answer">${arrow(691,208,776,208)}
          ${museum('answer',866,150,88,accent)}${txt(866,234,'16:00',32,accent,740)}</g>`
    }
    default: throw new Error('Unknown story variant')
  }
})
