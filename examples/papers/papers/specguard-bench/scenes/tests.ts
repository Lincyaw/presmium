import { scene, txt, mono, icon, fade, swap, ink, muted, good, bad, accent, soft } from './paper.ts'

export default scene(['read','other','narrow','compare'], () => {
  const cases = ['“...must be a string or Cosmology...”','“Invalid input type”'].map((message,i) => {
    const y = 121 + i * 85
    const correct = icon('pass',816,y,31,good)+txt(842,y+7,'Accept',22,good,670)
    return fade(i?'var(--other)':'var(--read)', `
      ${txt(5,y+7,i?'Alternative':'Reference',22,ink,650)}
      ${mono(175,y+8,'TypeError',22,accent)}
      ${mono(343,y+7,message,18,muted)}
      ${i ? swap(790,y-28,'var(--narrow)',[
        icon('fail',26,28,31,bad)+txt(52,35,'Reject',22,bad,670),
        icon('pass',26,28,31,good)+txt(52,35,'Accept',22,good,670)
      ]):correct}`)
  }).join('')
  return `${mono(4,37,'validate(0)',21)}${txt(175,37,'Exception',21,muted,620)}
    ${txt(343,37,'Message',21,muted,620)}${txt(799,37,'Agent’s verdict',20,muted,620)}
    <g style="opacity:var(--read)">
      <rect x="157" y="66" rx="12" fill="${soft}" stroke="${accent}" stroke-width="2.5"
        style="width:calc(605px - 452px * var(--narrow));height:calc(95px + 85px * var(--other))"/>
    </g>${cases}
    ${swap(0,266,'var(--other) + var(--narrow) + var(--compare)',[
      txt(6,47,'A check could copy both fields from the reference.',28,ink,690)+txt(6,91,'What if a valid implementation uses different words?',23,muted),
      txt(6,47,'The check rejects valid code over a change in wording.',27,bad,680)+txt(6,91,'Rejecting a permitted implementation is a false alarm.',23,ink),
      txt(6,47,'Check the exception type alone.',28,accent,700)+txt(6,91,'Both messages satisfy the rule. Returning a number still fails.',23,ink),
      txt(6,37,'PBT-Bench',24,muted,710)+txt(219,37,'Can a test distinguish the buggy library from the fixed one?',22,ink)+
      txt(6,93,'SpecGuardBench',24,accent,710)+txt(219,93,'Will it also accept a different valid implementation?',22,ink,620)
    ])}`
})
