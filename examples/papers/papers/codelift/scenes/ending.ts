import { conclusionSteps, paperConclusion, type Conclusion } from '../../../kit/paper-conclusion.ts'
import { accent, arrow, at, box, gold, ink, mark, mid, muted, path, scene, tint, txt } from './paper.ts'
import { checkpoints, outcomes, weightBars, credits } from './matrix.ts'
import { count, suite } from './pandas.ts'
import { benchmarks } from './data/evaluation.json'

function repairs() {
  return (['a','b'] as const).map((key,i)=>at(0,64+i*119,
    txt(0,12,key.toUpperCase(),38,ink,750)
    +suite.flatMap(r=>Array(r.count).fill(r[key])).map((pass,j)=>mark(59+j*35,0,pass,31)).join('')
    +txt(448,12,count(key)+'/9',35,ink,690,'end'))).join('')
    +path('M41 94v9h106v-9',gold,5)+path('M41 152v-9h106v9',gold,5)
}

const rule = at(92,64,outcomes('1'))+arrow(181,64,258)+at(351,64,weightBars('1'))
  +path('M351 124v20m-9 -9 9 9 9-9',gold,4)
  +at(92,199,checkpoints('1'))+arrow(200,199,245)+at(351,199,credits('1'))

// Show the Verified estimates on the same scale as each other, with full precision.
const verified = benchmarks[0]!
const comparison = [verified.binary[0]!,verified.codelift[0]!].map((score,i)=>{
  const color = i?accent:muted
  return at(0,48+i*121,txt(0,0,i?'CodeLift':'Binary',35,ink,670)
    +txt(448,0,score.toFixed(2)+'%',37,color,740,'end')
    +box(0,20,448,35,tint,5)+box(0,20,448*score/100,35,color,5))
}).join('')

function repo(label:string,known:boolean) {
  return path('M-78 -46H-16L-1 -30H78V51H-78ZM-78 -16H78',ink,5)
    +(known?mark(0,18,true,46):mid(0,35,'?',50,gold,740))
    +mid(0,109,label,34,ink,640)
}
const transfer = at(90,107,repo('Python',true))+arrow(187,111,256,muted)+at(353,107,repo('Other',false))

export default scene<{recap:Conclusion}>(conclusionSteps,p=>
  paperConclusion(p.recap,[repairs(),rule,comparison,transfer]))
