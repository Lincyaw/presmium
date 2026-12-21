import { D, arrow, at, bad, box, good, icon, ink, mid, mono, muted, paleBad, paleGood,
  scene, show, tint, txt, sample, swap } from './paper.ts'

const { agents, summary } = D
const answer = `${summary.persistentMajorityCount} of ${agents.length} agents`
const range = `${summary.falseAlarmShareMin}–${summary.falseAlarmShareMax}%`
const names: Record<string, string[]> = {
  sol: ['GPT-5.6', 'sol'], terra: ['GPT-5.6', 'terra'], deepseek: ['DeepSeek', 'V4-Pro'],
  gemini: ['Gemini', '3.7 Flash'],
}

function experiment() {
  const input = (label: string, note: string, witness: boolean) =>
    icon(witness ? 'input' : 'agent', 35, 43, 54, witness ? sample : muted)
    + txt(78, 37, label, 23, witness ? sample : muted, 700) + txt(78, 68, note, 18.5, muted)
  const result = (label: string, note: string) =>
    txt(0, 37, label, 23, ink, 720) + txt(0, 68, note, 18.5, muted)
  return swap(0,0,'var(--witness)', [
    input('Generated inputs','Chosen by the agent',false),
    input('Witness inputs','Expose the violation',true),
  ]) + arrow(295,43,361,sample) + icon('check',415,43,54,ink)
    + txt(460,37,'Agent checks',23,ink,700) + txt(460,68,'Held fixed',18.5,muted)
    + arrow(631,43,697) + swap(721,0,'var(--witness) + var(--bottleneck)', [
      result(`${range} of failures`,'involve a false alarm.'),
      result('Replay the misses','Same function and call form'),
      result(answer,'still miss most replayed cases.'),
    ])
}

// Panel A uses failures with runnable harnesses. Remove those shares completely before displaying
// panel B, whose denominator is the missed violations with compatible replays.
function column(i: number) {
  const a = agents[i]!
  const name = names[a.id] ?? [a.model]
  const height = 174, w = 78
  const failed = a.falseAlarmShare * height / 100
  const split = a.persistent * height / 100
  const percentages = (top: number, bottom: number, y: number, color: string) =>
    mid(0, y / 2 + 6, top+'%', 19, bad, 700)
    + mid(0, (y + height) / 2 + 6, bottom+'%', 19, color, 650)
  return at(62.5 + i*125, 164, `
    ${show('1 - var(--witness)',box(-w/2, 0, w, height, tint, 0))}
    ${show('1 - var(--witness)',
      box(-w/2, 0, w, failed, paleBad, 0) + percentages(a.falseAlarmShare, a.missed, failed, ink))}
    <g style="transform:scaleY(var(--bottleneck))">${box(-w/2, 0, w, split, paleBad, 0)}</g>
    <g style="transform:translateY(${height}px) scaleY(var(--bottleneck))">
      ${box(-w/2, split-height, w, height-split, paleGood, 0)}
    </g>
    ${show('var(--bottleneck)', percentages(a.persistent, a.repaired, split, good))}
    ${show('1 - var(--witness) + var(--bottleneck)',name.map((part,j) => mid(0, 202 + 22*j, part, 18, ink, 610)).join(''))}
  `)
}

function legend() {
  const labels = (base: string, first: string, second: string, secondColor: string) =>
    txt(10, 31, base, 21, ink, 630) + box(572, 13, 21, 21, paleBad, 4) + txt(604, 31, first, 20, bad, 670)
    + box(778, 13, 21, 21, secondColor === good ? paleGood : tint, 4) + txt(810, 31, second, 20, secondColor, 670)
  return swap(0,94,'var(--witness)',[
    labels('Failures with a runnable harness','False alarm','Miss only',muted),
    labels('Share of each agent’s replayed misses','Still missed','Repaired',good)
  ])
}

function replay() {
  const judge = (x: number, repaired: boolean) => at(x,255,
    icon(repaired?'pass':'fail',24,18,40,repaired?good:bad) +
    txt(59,26,repaired?'Repaired':'Still missed',24,repaired?good:bad,690) +
    txt(0,78,repaired?'Accepts gold and rejects':'Accepts the violation even',21,ink) +
    txt(0,108,repaired?'the violating version.':'with a revealing input.',21,ink))
  return (
    box(0,165,387,225,tint) + txt(21,207,'Astropy witness',24,ink,680) +
    mono(21,253,'validate(0)',23,sample) + txt(21,306,'Gold raises TypeError.',21) +
    txt(21,345,'The violation returns 0.',21) + txt(442,204,'The same check runs on a revealing input',25,ink,680) +
    judge(445,true) + judge(737,false))
}

export default scene(['failures', 'witness', 'bottleneck'], () => {
  // The example separates the two denominators. The check above stays in place.
  return experiment() + show('var(--failures)',swap(0,0,'var(--witness) - var(--bottleneck)',[
    legend() + agents.map((_,i)=>column(i)).join(''), replay(),
  ]))
})
