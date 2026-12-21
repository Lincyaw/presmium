import { arrow, at, bad, accent, box, good, icon, ink, mid, muted, paleBad, swap, scene, show, txt } from './paper.ts'

// The two rules share code. Follow a single edit across its row to see its two roles.
function branch(rule: string, neighbor: string, y: number) {
  const change = box(500,-42,192,84,paleBad) +
    icon('code',533,-10,37,bad) + txt(563,-3,'Edit ' + rule,24,ink,700) +
    mid(596,27,'Breaks rule ' + rule,20,bad)
  const retained = icon('pass',790,-10,34,good) + txt(817,-3,'Keeps rule ' + neighbor,22,good,680) +
    mid(882,28,'Valid alternative for ' + neighbor,19,ink)
  return at(0,y,
    icon('rule',302,0,48) + txt(337,8,'Rule ' + rule,26,accent,700) +
    show('var(--witness)',arrow(429,0,485,muted) + change) +
    show('var(--neighbors)',arrow(704,0,750,muted) + retained))
}

export default scene(['split','witness','neighbors','audit'], () => {
  const notes = [
    mid(500,36,'An atomic specification is one rule that can fail on its own.',26,accent,690) +
      mid(500,79,'Here two rules apply to the same code. The original version satisfies both.',22),
    mid(500,34,'Both edits pass the original tests. A witness exposes the difference.',24,accent,680) +
      mid(500,78,'For example, Astropy raises TypeError on 0. The edited version returns 0.',22),
    mid(500,34,'Run the neighboring rules’ witnesses on each edit.',25,accent,690) +
      mid(500,78,'A second model checks that the edit breaks only the targeted rule.',22),
    txt(10,37,'291 tasks',32,accent,730) + txt(10,76,'Each has a valid alternative.',21) +
      txt(348,34,'Human audit',23,ink,700) + txt(348,76,'Confirmed',21,muted) +
      mid(627,36,'49 / 50',28,ink,700) + mid(627,76,'violations',21) +
      mid(862,36,'102 / 102',28,ink,700) + mid(862,76,'valid alternatives',21),
  ]
  const source = icon('repo',111,77,61) + mid(111,144,'FeatureBench',28,ink,720) +
    mid(111,182,'30 features',23) + mid(111,215,'13 Python repositories',19,muted)
  const fork = [1,-1].map(side => `<path transform="translate(0 132) scale(1 ${side})"
    d="M217 0H227 Q244 0 244 17V49 Q244 66 261 66H269"
    stroke="${accent}" stroke-width="3.5" fill="none" pathLength="1" stroke-dasharray="1 1"
    style="stroke-dashoffset:calc(1 - var(--split))"/>`).join('')
  return `<g style="transform:translateX(calc(287px - 140px * var(--witness) - 147px * var(--neighbors)))">
    ${source}${fork}
    ${show('var(--split)',branch('A','B',66) + branch('B','A',198))}
  </g>
  ${swap(0,291,'var(--witness) + var(--neighbors) + var(--audit)',notes)}`
})
