import { scene, txt, mid, mono, icon, box, path, arrow, show, swap, ink, muted, accent, sample, soft, fade } from './paper.ts'

export default scene(['map','ref','cases','check','return'], () => {
  const detail = [
    ['A validation harness pairs inputs with checks', 'The generator chooses inputs that could expose a violation.', 'The check compares each outcome with the written requirement.'],
    ['The reference is an example', 'The agent sees the repository and one version of the code.', 'The task never says whether that version obeys the rule.'],
    ['Each scenario describes one call', 'build_cases()   →   0,  1.0,  False,  None,  "Planck18",  …', 'Zero and None exercise different parts of the rule.'],
    ['Zero requires a TypeError', 'check_case(0)   →   require TypeError', 'The check leaves None, strings and Cosmology instances unconstrained.'],
    ['The same check handles a new input', 'check_case(2.5)   →   require TypeError', 'The evaluator supplies 2.5. The agent’s generator never tried it.'],
  ]
  const part = (x:number,y:number,key:'repo'|'rule'|'code'|'input'|'check',label:string) =>
    icon(key,x,y,39,key==='code'||key==='repo'?muted:undefined)+txt(x+35,y+8,label,22,ink,640)
  const position = 'var(--ref) + var(--cases) + var(--check) + var(--return)'
  return `${box(547,6,450,225,soft,18)}
    ${mid(772,43,'Validation harness',25,accent,710)}
    <rect rx="11" stroke="${accent}" stroke-width="3" fill="none"
      style="x:calc(1px + 568px * var(--cases) - 22px * var(--return));
        y:calc(145px - 87px * var(--cases) + 87px * var(--check) - 139px * var(--return));
        width:calc(235px + 171px * var(--cases) + 44px * var(--return));
        height:calc(66px + 159px * var(--return));opacity:calc(var(--ref) * (2 * var(--cases) - 1) * (2 * var(--cases) - 1))"/>
    ${part(28,40,'rule','Written rule')}${part(28,109,'repo','Repository')}${part(28,178,'code','Reference')}
    ${path('M240 40Q276 40 276 75V143Q276 178 240 178M240 109H278',muted,2.5)}
    ${arrow(279,109,344,muted)}
    ${icon('agent',412,100,81)}${mid(412,180,'Coding agent',23,ink,660)}
    ${show('var(--map)', arrow(478,109,532)+part(602,91,'input','Scenario generator')+part(602,178,'check','Executable checks'))}
    ${show('var(--cases)',mono(950,99,'0',24,sample,'middle'))}
    <g style="transform:translateY(calc(87px * var(--check)));opacity:calc(var(--cases) * (1 - var(--return)) * (1 - var(--return)) * (1 - var(--return)))">
      ${box(926,68,44,47,'var(--c-surface)',10)}${mono(950,99,'0',24,sample,'middle')}
    </g>
    ${fade('var(--return)',mono(882,186,'+ 2.5',23,sample))}
    ${swap(0,250,position,detail.map(([head,line,why],i)=>
      txt(3,39,head!,28,accent,710) + (i<2 ? txt(3,87,line!,23) : mono(3,87,line!,22)) + txt(3,133,why!,22,muted)
    ))}`
})
