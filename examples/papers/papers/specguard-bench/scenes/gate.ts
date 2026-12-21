import { D, accent, arrow, at, box, fade, good, icon, ink, mid, muted, paleGood, scene, show, swap, tint, txt } from './paper.ts'

const agent = D.agents.find(a => a.id === 'sol')!

// The left panel records one actual submission. The right panel counts all tasks.
function replay() {
  const versions = [
    ['Violation','Breaks the rule','Reject'],
    ['Gold','Known to satisfy it','Accept'],
    ['Alternatives','Also satisfy it','Accept'],
  ] as const
  return versions.map(([name,detail,want],i)=>{
    const y = 103 + i * 85
    const t = i ? 'var(--valid)' : 'var(--detect)'
    return at(0,y, icon('code',20,0,36,muted) + txt(51,-3,name,23,ink,700)
      + txt(51,26,detail,20,muted) + arrow(266,0,302,muted)
      + show(t,box(320,-25,158,53,paleGood,9)+icon('pass',348,1,30,good)+txt(372,9,want,22,good,670)))
  }).join('')
}

function measure(y:number, name:string, score:number, t:string) {
  return at(563,y,txt(0,0,name,23,ink,660) + box(0,21,424,24,tint,5)
    + show(t,'<g style="transform:scaleX('+t+')">'+box(0,21,4.24*score,24,accent,5)+'</g>')
    + fade(t,txt(424,0,score+'%',25,accent,730,'end')))
}

export default scene(['versions','detect','valid','scope'], () =>
  txt(0,27,'Astropy',26,ink,720) + txt(134,27,agent.model,22,muted)
  + replay()
  + txt(563,27,'All 291 tasks',26,ink,720)
  + measure(105,'Detected the violation',agent.detection,'var(--detect)')
  + measure(216,'Faithful on the task',agent.faithfulness,'var(--valid)')
  + show('var(--scope)',mid(775,306,agent.gap+' percentage points apart',22,accent,690))
  + swap(0,334,'var(--detect) + var(--valid) + var(--scope)',[
    ['The agent sees one reference', 'The main experiment supplies gold and allows up to 80 model calls per task.'],
    ['Detection counts a rejected violation', 'The harness catches the bad return. Valid versions still need testing.'],
    ['Faithfulness also requires accepting every valid version tested', 'The same harness gets all three decisions right on the Astropy task.'],
    ['Some checks catch the bug but reject valid code', 'To find these false alarms, each task needs other ways to satisfy the rule.'],
  ].map(([head,line])=>txt(0,15,head!,26,accent,720)+txt(0,59,line!,22,ink)))
)
