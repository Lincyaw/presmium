import { scene, txt, mid, mono, icon, path, box, show, swap, ink, muted, good, bad, accent, sample, fade, soft, paleBad } from './paper.ts'

// A single new call travels along both routes. Neither original test result changes.
export default scene(['suite','zero','decision'], () => {
  const branches = ['Original version','Modified version'].map((label,i)=>{
    const y = 158 + i * 94
    return `${path(`M179 205 C232 205 226 ${y} 285 ${y}`,'var(--c-line-strong)')}
      <path d="M179 205 C232 205 226 ${y} 285 ${y}" stroke="${sample}" stroke-width="4"
        fill="none" pathLength="1" stroke-dasharray="1 1" style="stroke-dashoffset:calc(1 - var(--zero))"/>
      ${icon('code',312,y,37,muted)}${txt(345,y+8,label,24,ink,650)}
      ${show('var(--suite)',icon('pass',596,y,33,good)+txt(621,y+8,'Pass',23,good,670))}
      ${fade('var(--zero)',mono(776,y+8,i?'returns 0':'TypeError',25,i?bad:good))}
    `
  }).join('')
  return `${box(0,0,1000,81,soft)}${icon('rule',39,41,49)}
    ${mono(80,33,'default_cosmology.validate(value)',20,accent)}
    ${txt(80,63,'Raise TypeError unless the value is None, a string or a Cosmology instance.',22,ink,590)}
    ${txt(573,117,'Original tests',19,muted,620)}
    ${show('var(--zero)',mono(776,117,'validate(0)',20,sample))}
    ${show('var(--decision)',box(754,218,239,69,paleBad))}
    ${fade('1 - var(--zero)',box(753,122,242,164,'var(--c-sunk)')+mid(874,158,'Inputs tested here',20,muted,640)+mid(874,203,'A class object',21)+mid(874,241,'Cosmology instances',20))}
    ${branches}
    ${swap(0,140,'var(--zero)',[
      icon('check',88,47,59)+mid(88,105,'Test suite',21),
      icon('input',88,47,64)+mid(88,105,'New input',21,sample)
    ])}
    ${swap(0,303,'var(--zero) + var(--decision)',[
      mid(500,39,'Astropy accepts several kinds of input',29,ink,700)+mid(500,78,'The tests exercise class objects and instances but skip numbers.',22,muted),
      mid(500,39,'Zero exposes the difference',29,ink,700)+mid(500,78,'A number falls outside all three allowed categories.',22,muted),
      mid(500,39,'Returning 0 breaks the rule',29,bad,720)+mid(500,78,'A reliable check must catch this error and still accept valid alternatives.',22,ink)
    ])}`
})
