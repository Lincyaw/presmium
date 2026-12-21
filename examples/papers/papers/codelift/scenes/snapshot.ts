import { accent, at, bad, bg, circle, fade, gold, ink, mark, mid, move, muted, path, scene, show, soft, swap, txt } from './paper.ts'

// NumPy's parser accepted the repair at the first self-test. All counts describe
// cumulative edits. The test marks are grouped by outcome, not execution order.
const initial = 537, check = 365, submit = 801
const test = 'var(--test)', rewrite = 'var(--rewrite)', credit = 'var(--credit)'
const shift = (initial-check)+'px * (1 - '+rewrite+')'
const baseline = 6/7, repaired = 1, rewritten = 1/3

function version() {
  return txt(0,26,'Test input',24,muted,655)+txt(146,26,'10.0.1',28,gold,730)
}

function route() {
  // The checkpoint and its timeline marker move left together to make room.
  const x=check+'px + '+shift
  const cursor='('+(initial-27)+'px + '+(submit-initial)+'px * '+rewrite+') * '+test
  return show(test,path('M27 97H973','var(--c-line)',3)
    + `<rect x="27" y="95.5" height="3" fill="${accent}" style="width:calc(${cursor})"/>`
    +circle(27,97,6,muted)
    +move(x,'0px',circle(0,97,9,accent)+circle(0,97,4,bg))
    +move(cursor,'0px',circle(27,97,15,soft)+circle(27,97,9,accent)))
}

function results(x:number, passed:number) {
  return Array.from({length:8},(_,i)=>mark(x-150+i*31,178,i<passed,27)).join('')
    + mid(x+128,186,passed+' / 8',25,passed===8?accent:bad,730)
}

function scores() {
  const first = (content:string)=>move(shift,'0px',content)
  const row = (offset:number,content:string)=>move('0px',offset+'px * (1 - '+rewrite+')',content)
  return fade(test,first(mid(check,75,'Self-test snapshot',23,accent,720))
    +row(22,txt(0,143,'Edit',22,muted,640)+first(mid(check,143,'Allow multiple digits',23)))
    +row(45,txt(0,186,'Hidden tests',22,muted,640)+first(results(check,8)))
    +row(67,txt(0,233,'Weighted score',22,muted,640)+first(mid(check,233,repaired.toFixed(3),26,ink,690))))
    +fade(rewrite,mid(submit,75,'Final patch',23,ink,720)
      +mid(submit,143,'Rewrite the whole pattern',23)+results(submit,3)
      +mid(submit,233,rewritten.toFixed(3),26,ink,690))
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
  return fade(rewrite,marker)
}

export default scene(['test','rewrite','credit'], () =>
  move('0px','18px + 34px * (1 - '+rewrite+')',version()+route()+scores()
    +fade(rewrite,txt(0,287,'Training credit',22,muted,650))
    +advantage(check,true)+advantage(submit,false)
    +fade(rewrite,swap(500,360,credit,['final score','snapshot score'].map((label,i)=>
      mid(0,0,'Credit = '+label+' − mean score of 7 peers ('+baseline.toFixed(3)+')',24,i?accent:ink,680))))))
