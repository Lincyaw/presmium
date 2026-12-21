import { accent, at, bad, box, ink, mark, mid, move, muted, scene, show, soft, txt } from './paper.ts'
import { binary, comparison } from './pandas.ts'

export default scene(['patches','rule','tie'], ()=>{
  const table=move('170px * (1 - var(--rule))','25px + 23px * var(--rule)',
    '<g style="transform:scale(calc(1.17 - .17 * var(--rule)))">'+comparison()+'</g>')
  const rule=show('var(--rule)',txt(648,40,'Binary reward',25,ink,730)
    +mark(665,98,true,30)+txt(696,106,'All tests pass',22)+mid(966,107,1,28,accent,720)
    +mark(665,151,false,30)+txt(696,159,'Any test fails',22)+mid(966,160,0,28,bad,720))
  const tie=show('var(--tie)',move('0px','16px * (1 - var(--tie))',box(644,197,348,116,soft,10)
    +(['a','b'] as const).map((key,i)=>at(730+177*i,0,
      mid(0,232,'Patch '+key.toUpperCase(),21,muted,620)
      +mid(0,296,binary(key),53,ink,740))).join('')
    +mid(818,287,'=',33,muted,640)))
  // Anchor the incoming rule to the right edge while the table contracts.
  return table+at(1000,210,`<g style="transform:scale(calc(.32 + .68 * var(--rule)))">${at(-1000,-170,rule+tie)}</g>`)
})
