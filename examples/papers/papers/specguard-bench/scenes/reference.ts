import { scaleLinear } from 'd3'
import { D, scene, txt, mid, icon, box, path, show, swap, ink, muted, accent, bad, soft, paleBad } from './paper.ts'

// Every pair is computed on exactly the same 100 tasks. The left endpoint moves
// back from the gold-reference value, leaving a hollow marker at its origin.
export default scene(['gold','swap','drop','reject'], () => {
  const x = scaleLinear([0,80],[566,900])
  const pairs = D.agents.map(({model,lite},i) => {
    const y = 68 + i*39
    const left = x(lite.changed), right = x(lite.base)
    return `${txt(382,y+7,model,19,ink,580)}
      ${txt(right+15,y+7,lite.base+'%',18,muted,640)}
      <g style="transform:translateX(${right}px) scaleX(var(--drop))">${path(`M0 ${y}H${left-right}`,bad,3.5)}</g>
      <circle cx="${right}" cy="${y}" r="7" fill="var(--c-surface)" stroke="${muted}" stroke-width="3"/>
      <g style="transform:translateX(calc(${right}px - ${right-left}px * var(--drop)));opacity:var(--drop)">
        <circle cy="${y}" r="7" fill="${bad}"/>
        ${txt(-13,y+7,lite.changed+'%',18,bad,650,'end')}
      </g>
      ${show('var(--drop)',txt(995,y+7,'−'+lite.drop,19,bad,670,'end'))}`
  }).join('')
  const glm = D.agents.find(a=>a.id==='glm')!.lite
  return `${icon('rule',30,34,54)}${txt(72,31,'100 tasks',24,ink,680)}
    ${txt(72,60,'Same written rules',20,muted)}
    ${txt(0,118,'Reference shown to the agent',21,ink,600)}
    ${swap(0,140,'var(--swap)',[
      box(0,0,353,77,'var(--c-sunk)')+icon('code',36,38,39,muted)+txt(75,47,'Gold implementation',23,ink,670),
      box(0,0,353,77,paleBad)+icon('code',36,38,39,bad)+txt(75,47,'Violating version',23,bad,670),
    ])}
    ${swap(0,234,'var(--swap) + var(--drop) + var(--reject)',[
      ['Gold reference','The Lite Set samples 100 tasks','from all 30 features. We use it','to compare two references.'],
      ['New reference','The agents see the faulty','version and write fresh','checks for the same rules.'],
      ['All eight scores fall','Faithfulness drops by 19 to','31 percentage points when','the reference breaks the rule.'],
      ['All eight lose 19–31 pts','GLM-5.3 faithfulness',glm.base+'% → '+glm.changed+'%. Gold rejection','rises from '+glm.rejectBefore+'% to '+glm.rejectAfter+'%.'],
    ].map(([title,a,b,c])=>txt(0,33,title!,26,accent,710)+txt(0,75,a!,21)+txt(0,106,b!,21)+txt(0,137,c!,21)))}
    ${txt(383,26,'Faithfulness',22,ink,710)}
    ${txt(589,26,'○ Gold',19,muted,640)}
    ${show('var(--swap)',txt(697,26,'● Violating',19,bad,630)+txt(995,26,'Δ pts',18,muted,600,'end'))}
    ${show('var(--reject)',box(367,244,636,39,soft,7))}
    ${show('var(--gold)',pairs)}
    ${path('M566 367H900','var(--c-line-strong)',2)}
    ${[0,20,40,60,80].map(v=>mid(x(v),395,v+'%',17,muted)).join('')}`
})
