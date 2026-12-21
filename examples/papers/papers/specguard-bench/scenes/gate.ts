import { scene, txt, mid, mono, icon, box, show, swap, ink, muted, good, bad, accent, paleGood, paleBad } from './paper.ts'

export default scene(['versions','detect','false','faith'], () => {
  const result = (match:boolean, word:string) => {
    const color = match?good:bad
    return box(0,0,185,52,match?paleGood:paleBad,10) + icon(match?'pass':'fail',28,26,30,color) + txt(52,34,word,23,color,660)
  }
  const rows = [
    ['Violation','returns 0','Reject'],
    ['Gold','TypeError','Accept'],
    ['Valid alternative','TypeError, new wording','Accept'],
  ].map(([name,output,want],i)=>{
    const y = 94+i*73
    return `${icon('code',21,y,32,i?muted:bad)}${txt(53,y+8,name!,22,ink,640)}
      ${mono(275,y+8,output!,20,i?ink:bad)}${mid(662,y+8,want!,22,muted)}
      ${show(i?'var(--false)':'var(--detect)',swap(790,y-26,i===2?'var(--faith)':'0',
        i===2?[result(false,'Reject'),result(true,'Accept')]:[result(true,want!)]))}`
  }).join('')
  return `${[txt(3,31,'Version'),txt(275,31,'Observed on 0'),mid(662,31,'Required'),mid(883,31,'Agent’s verdict')].join('')}
    <rect x="1" rx="12" stroke="${accent}" stroke-width="2.5" fill="none"
      style="y:calc(59px + 146px * var(--false) - 146px * var(--faith));width:calc(746px + 252px * var(--detect));height:calc(216px - 146px * var(--detect) + 146px * var(--faith));opacity:calc(var(--versions) * (2 * var(--false) - 1) * (2 * var(--false) - 1))"/>
    ${rows}
    ${swap(0,295,'var(--detect) + var(--false) + var(--faith)',[
      ['The gold version is known to satisfy the rule', 'The alternative also raises TypeError but uses different wording.'],
      ['Detection', 'The check rejects the violation. Acceptance of valid versions still needs testing.'],
      ['Detection with a false alarm', 'A message comparison catches the bug but also rejects a valid alternative.'],
      ['Faithfulness', 'The check catches the violation and accepts every valid version tested.']
    ].map(([name,line],i)=>mid(500,43,name!,29,[accent,accent,bad,good][i],730)+mid(500,90,line!,22,ink,520)))}`
})
