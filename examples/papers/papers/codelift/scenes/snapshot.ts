import { accent, at, bad, bg, circle, fade, gold, ink, mark, mid, move, muted, path, scene, show, soft, swap, txt } from './paper.ts'

// NumPy's parser accepted the repair at the first self-test. All counts describe
// cumulative edits. The test marks are grouped by outcome, not execution order.
const check = 365, submit = 801
const test = 'var(--test)', rewrite = 'var(--rewrite)', final = 'var(--final)', credit = 'var(--credit)'
const baseline = 6/7, repaired = 1, rewritten = 1/3

function version() {
  // Carry the two-digit major version up into the trace as its title.
  const digits = `<g font-family="var(--pm-font-mono)" font-weight="700" font-size="32">
    <text x="-58" y="10" fill="${gold}">10</text><text x="-19" y="10" fill="${ink}">.0.1</text>
    ${path('M-58 16H-21',gold,2.5)}
  </g>`
  return txt(0,32,'NumPy',26,ink,725)
    + move(`191px + 309px * (1 - ${test})`,`22px + 139px * (1 - ${test})`,
      `<g style="transform:scale(calc(1 + 2 * (1 - ${test})))">${digits}</g>`)
    + fade(`1 - ${test}`,
      mid(500,72,'The version parser expects one digit for the major version.',25,ink,620)
      + mid(385,256,'Major version',22,gold,720)
      + mid(500,347,'The parser needs to read both digits in 10.',26,ink,680))
    + fade(test,txt(304,31,'The parser must accept a two-digit major version.',23,ink,570))
}

function route() {
  const travel = (x:number,to:number,t:string) =>
    `<path d="M${x} 97H${to}" stroke="${accent}" fill="none" stroke-width="3" pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:calc(1 - ${t})"/>`
  const rail = path('M27 97H973','var(--c-line)',3)
  const cursor = move(`${check-27}px * ${test} + ${submit-check}px * ${rewrite}`,'0px',
    circle(27,97,15,soft) + circle(27,97,9,accent))
  return show(test,rail + travel(27,check,test) + travel(check,submit,rewrite)
    + circle(27,97,6,muted) + fade(test,circle(check,97,9,accent) + circle(check,97,4,bg)) + cursor)
}

function results(x:number, passed:number) {
  return Array.from({length:8},(_,i)=>mark(x-150+i*31,178,i<passed,27)).join('')
    + mid(x+128,186,passed+' / 8',25,passed===8?accent:bad,730)
}

function scores() {
  return fade(test,txt(0,143,'Edit',22,muted,640) + txt(0,186,'Hidden tests',22,muted,640)
    + txt(0,233,'Weighted score',22,muted,640)
    + mid(check,75,'Self-test snapshot',23,accent,720)
    + mid(check,143,'Allow multiple digits',23)
    + results(check,8) + mid(check,233,repaired.toFixed(3),26,ink,690))
    + fade(`${test} * (1 - ${rewrite})`,
      mid(submit,155,'CodeLift saves the edits',23,ink,650)
      + mid(submit,189,'when the agent tests them.',23,ink,650))
    + fade(rewrite,mid(submit,75,'Final patch',23,ink,720)
      + mid(submit,143,'Rewrite the whole pattern',23)
      + mid(submit,233,rewritten.toFixed(3),26,ink,690))
    + fade(rewrite,results(submit,3))
}

// Both edits inherit the final penalty until the first slice gets its own score.
// The signed bar pivots around a fixed zero. The final patch never moves.
function advantage(x:number, first:boolean) {
  const before = rewritten - baseline, after = repaired - baseline
  const t = first ? credit : '0'
  const length = 215
  const marker = at(x+27,279,
    path('M0 -15V15',muted,2.5)
    + `<g style="transform:scaleX(calc(1 - ${t}))">${path(`M0 0H${before*length}`,bad,12)}</g>`
    + `<g style="transform:scaleX(${t})">${path(`M0 0H${after*length}`,accent,12)}</g>`
    + fade(`1 - ${t}`,txt(before*length-15,8,'−'+Math.abs(before).toFixed(3),24,bad,725,'end'))
    + fade(t,txt(after*length+15,8,'+'+after.toFixed(3),24,accent,725)))
  return show(final,marker)
}

export default scene(['version','test','rewrite','final','credit'], () =>
  version() + route() + scores()
  + show(final,txt(0,287,'Slice credit',22,muted,650))
  + advantage(check,true) + advantage(submit,false)
  + fade(test,swap(500,340,`${rewrite} + ${final}`,[
    'The first edit passes all eight hidden tests.',
    'The rewrite breaks five prerelease and development tests.',
    'The other seven final patches have a mean score of 6/7.',
  ].map(s=>mid(0,0,s,22,ink,590))))
  + fade(test,swap(500,391,`${final} + ${credit}`,[
    mid(0,0,'CodeLift uses the same test weights at both checkpoints.',23,accent,660),
    mid(0,0,'With final-only credit, both edits get the same penalty of 1/3 − 6/7 = −0.524.',23,bad,650),
    mid(0,0,'The first edit earns 1 − 6/7 = +0.143. The rewrite keeps its penalty.',23,accent,670),
  ])))
