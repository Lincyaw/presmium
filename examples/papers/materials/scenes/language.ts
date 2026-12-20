import { museum, type MuseumKind } from './museum.ts'
import { teach, type Tools } from './teach.ts'

const ink = 'var(--c-ink)'
const muted = 'var(--c-muted)'
const accent = 'var(--c-accent)'
const soft = 'var(--c-accent-soft)'
const danger = 'var(--pm-color-danger)'
const ok = 'var(--pm-color-ok)'
const entities: [MuseumKind, string][] = [
  ['question', 'Question'], ['passage', 'Passage'], ['gate', 'Day filter'], ['answer', 'Answer'],
]

// Keep the requested day above the candidate. They enter the same filter in all three drawings.
function method(v: Tools, phase: 'trace' | 'redraw' | 'audit') {
  const { txt, line, box, arrow, beat } = v
  const source = [
    [119,72,'Visitor query'], [375,72,'Extract day'], [119,217,'Guide index'], [375,217,'Rank passages'],
    [626,143,'Compare days'], [875,143,'Return time'], [873,278,'Discard'],
  ] as const
  const links = `${arrow(218,72,273,72,muted)}${arrow(218,217,273,217,muted)}
    ${line(475,72,509,72,accent)}${line(509,72,509,125,accent)}${arrow(509,125,528,125)}
    ${line(475,217,509,217,accent)}${line(509,217,509,167,accent)}${arrow(509,167,528,167)}
    ${arrow(725,143,774,143)}`
  const boxes = source.map(([x, y, name], i) =>
    box(x-96,y-30,192,60,i===4 ? soft : 'var(--c-sunk)',9) + txt(x,y+8,name,23,i===4 ? accent : ink)).join('')
  const lower = line(626,177,626,278,muted) + arrow(626,278,774,278,muted)
  const glyphs = `${museum('question',119,72,84)}${txt(119,138,'Question',23)}
    ${museum('passage',119,217,84)}${txt(119,288,'Passage',23)}
    ${museum('gate',626,143,92,accent)}${txt(626,70,'Day filter',26,accent,740)}
    ${museum('answer',875,143,88,accent)}
    ${arrow(182,72,258,72,muted)}${arrow(182,217,258,217,muted)}
    ${line(476,72,509,72,accent)}${line(509,72,509,125,accent)}${arrow(509,125,573,125)}
    ${line(476,217,509,217,accent)}${line(509,217,509,165,accent)}${arrow(509,165,573,165)}
    ${arrow(682,143,818,143)}
    ${txt(368,37,'Request',22,muted)}${txt(368,183,'Candidate',22,muted)}`
  const match = `${txt(368,80,'Sunday',28,accent,720)}
    ${txt(368,225,'Sunday · 16:00',26,accent,720)}
    ${txt(750,123,'Match',23,accent,700)}${txt(875,218,'16:00',30,accent,730)}`
  const weekday = `${museum('passage',230,293,46,muted)}${txt(368,301,'Weekdays · 18:00',23,ink)}
    <path d="M476 293H523Q552 293 563 266L585 211" stroke="${danger}" stroke-width="3.5" fill="none"/>
    ${arrow(584,213,594,188,danger)}`
  const rejection = `<path d="M656 191L687 265Q699 293 729 293" stroke="${danger}" stroke-width="3.5" fill="none"/>
    ${arrow(729,293,818,293,danger)}
    ${txt(875,301,'Reject',25,danger,710)}${txt(751,270,'Wrong day',22,danger)}`
  if (phase === 'trace') {
    beat(0, '.source', { opacity: 0.4 })
    beat(1, '.trace rect', { strokeDashoffset: 1 })
    return `<g class="source">${boxes}${links}${lower}
      ${txt(749,113,'Yes',21,accent)}${txt(656,232,'No',21,muted)}
      ${txt(119,316,'Illustrative source diagram',20,muted,500,'start')}</g>
      <g class="trace" stroke="${accent}" stroke-width="3" fill="none">
        ${[1,3,4].map(i => `<rect x="${source[i]![0]-100}" y="${source[i]![1]-34}" width="200" height="68" rx="13"
          pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/>`).join('')}</g>`
  }
  if (phase === 'redraw') {
    beat(0, '.simplify', { '--morph': 0 })
    beat(1, '.inputs', { opacity: 0, y: 20 })
    return `<g style="--morph:1"><g class="simplify">
      <g style="opacity:calc(1 - var(--morph))">${boxes}${links}${lower}</g>
      <g style="opacity:var(--morph)">${glyphs}</g></g></g>
      <g class="inputs">${match}</g>`
  }
  beat(0, '.weekday', { opacity: 0, y: -74 })
  beat(1, '.rejected', { opacity: 0, x: -95 })
  return `${glyphs}${match}<g class="weekday">${weekday}</g><g class="rejected">${rejection}</g>`
}

export default teach((p, v) => {
  const { txt, line, arrow, beat } = v
  switch (p.variant) {
    case 'entity-map': {
      beat(0, '.clause', { opacity: 0.3, y: -12 })
      beat(1, '.objects', { opacity: 0, y: -32 })
      const actions = ['Ask', 'Retrieve', 'Check', 'Respond']
      return entities.map(([kind, label], i) => {
        const x = 126 + i * 249
        return `<g class="clause">${txt(x,52,actions[i]!,24,muted)}
          ${txt(x,97,label,32,ink,750)}</g>
          <g class="objects">${line(x,119,x,170,accent,3)}
          ${museum(kind,x,239,96,accent)}</g>`
      }).join('')
    }
    case 'draw-icon': {
      beat(0, '.fold path', { strokeDashoffset: 1 })
      beat(1, '.details', { opacity: 0, x: -26 })
      beat(2, '.shrink', { opacity: 0, x: -70 })
      const lattice = Array.from({length:9}, (_,i) =>
        line(54+32*i,36,54+32*i,292,'var(--c-line)',1) + line(54,36+32*i,310,36+32*i,'var(--c-line)',1)).join('')
      return `${lattice}
        <g class="fold" transform="translate(54 36) scale(4)" stroke="${ink}" stroke-width="3.7" fill="none" stroke-linejoin="round">
          <path d="M11 6H41L54 19V58H11Z M41 6V19H54" pathLength="1" stroke-dasharray="1" stroke-dashoffset="0"/></g>
        ${txt(182,328,'64-unit grid',22,muted)}
        <g class="details">
          ${arrow(325,161,384,161)}
          ${museum('passage',536,164,256,accent)}
          ${txt(536,328,'Consistent stroke',22,muted)}</g>
        <g class="shrink">${arrow(688,161,757,161)}
          ${museum('passage',856,161,44,accent)}
          ${txt(856,232,'Passage',25,ink,710)}
          ${txt(856,328,'Label size',22,muted)}</g>`
    }
    case 'gate-states': {
      beat(0, '.gate-body', { y: -12, opacity: 0.55 })
      beat(1, '.states', { opacity: 0, x: -38 })
      const variants = [['Weekdays', 'Reject', danger],['Sunday', 'Admit', ok]] as const
      return `<g class="gate-body">${museum('gate',150,143,141,accent)}
        ${txt(150,260,'Day filter',28,ink,700)}</g>
        <g class="states">
        ${arrow(258,143,389,143,muted)}
        ${variants.map(([day, action, color],i) => {
          const x=505+i*311
          return `${txt(x,41,day,24,muted)}${museum('gate',x,143,141,accent)}
            <circle cx="${x+62}" cy="194" r="26" fill="${color}" stroke="var(--c-surface)" stroke-width="4"/>
            <path transform="translate(${x+62} 194)" d="${i ? 'M-11 0L-3 8L12 -8' : 'M-8 -8L8 8M8 -8L-8 8'}" fill="none"
              stroke="var(--c-surface)" stroke-linecap="round" stroke-width="4"/>
            ${txt(x,260,action,28,color,730)}`
        }).join('')}</g>`
    }
    case 'trace-source': return method(v, 'trace')
    case 'redraw-path': return method(v, 'redraw')
    case 'audit-links': return method(v, 'audit')
    case 'reuse-glyphs': {
      beat(0, '.method', { opacity: 0.35 })
      beat(1, '.reuse', { opacity: 0, y: -30 })
      const rows: [string, MuseumKind[], string][] = [
        ['Motivation',['question','passage'],'Which day was requested?'],
        ['Method',['question','passage','gate','answer'],'How does the check work?'],
        ['Evaluation',['passage','answer'],'Does the answer match?'],
      ]
      return rows.map(([name,items,question],i)=>{
        const y=64+i*105
        return `<g class="${i===1 ? 'method' : 'reuse'}">
          ${txt(18,y+8,name,25,ink,730,'start')}
          ${entities.map(([kind],j) => items.includes(kind) ? museum(kind,265+100*j,y,62,accent) : '').join('')}
          ${txt(646,y+8,question,23,ink,550,'start')}</g>`
      }).join('') + line(18,116,980,116,'var(--c-line)',2) + line(18,221,980,221,'var(--c-line)',2)
    }
    default: throw new Error('Unknown language variant')
  }
})
