import { scene, txt, mono, icon, box, path, show, swap, ink, muted, good, bad, accent, sample, soft } from './paper.ts'

// Restore the opening call. Wording changes on one path, while the error type stays fixed.
export default scene(['rule','wording','violation','limit'], () => {
  const versions = [
    ['TypeError','Original message','Accept'],
    ['TypeError','Different wording','Accept'],
    ['returns 0','No exception','Reject'],
  ]
  return `${icon('input',72,121,70)}${mono(72,194,'validate(0)',21,sample,'middle')}
    ${box(209,69,285,132,soft,16)}
    ${icon('rule',251,134,53)}${txt(291,124,'Required here',21,ink,580)}${mono(291,164,'TypeError',26,accent)}
    ${path('M125 135H209',accent)}
    ${versions.map(([result,why,verdict],i)=>{
      const y = 46 + 89*i, color = i===2?bad:good
      const phase = ['rule','wording','violation'][i]!
      return `<path d="M494 135C560 135 516 ${y} 592 ${y}" fill="none" stroke="${color}" stroke-width="3.5"
        pathLength="1" stroke-dasharray="1 2" style="stroke-dashoffset:calc(1 - var(--${phase}))"/>
        ${show(`var(--${phase})`,mono(613,y-2,result!,23,ink)+txt(613,y+26,why!,19,muted)+icon(i===2?'fail':'pass',858,y,32,color)+txt(889,y+8,verdict!,24,color,690))}`
    }).join('')}
    ${swap(0,278,'var(--wording) + var(--violation) + var(--limit)',[
      ['Which assertion follows from the rule?', 'A number lies outside the three cases the rule leaves open.'],
      ['A new message is still valid.', 'Checking for specific wording would add an extra requirement.'],
      ['Returning the number is a violation.', 'A finite set of versions can expose an error and still miss others.'],
      ['Which words in the specification justify each assertion?', 'With the gold reference and 80 calls, GLM-5.3 passed 183 of 291 tasks (62.9%).'],
    ].map(([head,line])=>txt(0,50,head!,29,accent,730)+txt(0,99,line!,22,ink,535)))}`
})
