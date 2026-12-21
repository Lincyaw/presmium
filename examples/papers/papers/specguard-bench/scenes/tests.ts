import { scene, txt, mono, swap, ink, muted, good, bad, accent, sample, soft, show, box } from './paper.ts'

const cases = [
  ['Original', 'TypeError', '“...string or Cosmology...”'],
  ['Modified', 'returns 0', 'No exception'],
  ['Alternative', 'TypeError', '“Invalid input type”'],
] as const

// A narrow assertion is sufficient. The extra wording is an imagined constraint.
export default scene(['missing','detect','other','narrow'], () => {
  const rows = cases.map(([label,result,message],i) => {
    const y = 111 + i*69
    const verdict = (accept:boolean,correct:boolean) => {
      const color = correct ? good : bad
      return txt(0,8,accept?'Correct acceptance':correct?'Correct rejection':'False rejection',21,color,680)
    }
    return show(i===2?'var(--other)':'1', txt(6,y+8,label,22,ink,650)
      + mono(178,y+8,result,21,i===1?bad:accent) + txt(363,y+8,message,21,muted)
      + show('var(--detect)',swap(789,y,i===2?'var(--narrow)':'0',
        i===2?[verdict(false,false),verdict(true,true)]:[verdict(i===0,true)])))
  }).join('')
  return mono(6,34,'validate(0)',21,sample) + txt(178,34,'Outcome',22,muted,620)
    + txt(363,34,'Message',22,muted,620) + txt(789,34,'Decision',22,muted,620)
    + show('var(--detect)', '<rect x="161" y="78" rx="10" fill="'+soft+'" stroke="'+accent+'" stroke-width="2.5" style="stroke-opacity:max(0, 1 - 6 * var(--narrow), 6 * var(--narrow) - 5);width:calc(599px - 431px * var(--narrow));height:calc(135px + 69px * var(--other))"/>')
    + rows
    + swap(0,315,'var(--detect) + var(--other) + var(--narrow)',[
      txt(5,22,'Exploration',27,sample,720) + txt(5,70,'The original suite skipped numbers. Adding zero exposes the bad return.',23),
      txt(5,22,'Detection',27,accent,720) + txt(5,70,'Suppose a test copies the original error text. It still catches the bug.',23),
      txt(5,22,'False alarm',27,bad,720) + txt(5,70,'Imagine a shorter message. The test rejects code that still follows the rule.',23),
      box(0,-19,993,99,soft) + txt(19,18,'Exploration',24,sample,710) + txt(19,55,'Try inputs such as zero.',22)
        + txt(410,18,'Faithfulness',24,accent,710) + txt(410,55,'Require TypeError. Ignore the wording.',22),
    ])
})
