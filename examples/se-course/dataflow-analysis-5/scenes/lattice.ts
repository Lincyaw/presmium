import { group, rect, ROLE, text, TYPE } from './kit.ts'

export const SETS = ['∅','{a}','{b}','{c}','{a,b}','{a,c}','{b,c}','{a,b,c}']
export const MASKS = [0,1,2,4,3,5,6,7]
// Fixed right-hand picture; coordinates express order, not a numerical distance.
export const POS = [{x:116,y:66},{x:88,y:48},{x:116,y:48},{x:144,y:48},{x:88,y:28},{x:116,y:28},{x:144,y:28},{x:116,y:9}]
export const EDGES = MASKS.flatMap((a,i)=>MASKS.flatMap((b,j)=>a!==b&&(a&b)===a&&((a^b)&((a^b)-1))===0?[[i,j]]:[]))
export const lattice = (prefix='ps', opts: {omit?: number[], x?: number, y?: number, scale?: number}={}) => {
 const omit=opts.omit??[], present=(i:number)=>!omit.includes(i)
 const edges=EDGES.filter(([i,j])=>present(i!)&&present(j!)).map(([i,j])=>{const a=POS[i!]!,b=POS[j!]!;return `<path class="${prefix}-e-${i}-${j}" d="M${a.x} ${a.y-4}L${b.x} ${b.y+4}" stroke="${ROLE.line}" stroke-width=".35" fill="none"/>`}).join('')
 const nodes=SETS.map((s,i)=>{if(!present(i))return '';const p=POS[i]!;return group(`${prefix}-n-${i}`,rect(p.x-12,p.y-4,24,8,`${prefix}-box-${i}`)+text(p.x,p.y+1.2,s,'',TYPE.small,'middle'))}).join('')
 return `<g class="${prefix}" transform="translate(${opts.x??0} ${opts.y??0}) scale(${opts.scale??1})">${group(`${prefix}-edges`,edges)}${nodes}</g>`
}
export const ring = (index:number,cls:string,role=ROLE.accent) => {const p=POS[index]!;return `<rect class="${cls}" x="${p.x-12.7}" y="${p.y-4.7}" width="25.4" height="9.4" rx="2.5" fill="none" stroke="${role}" stroke-width=".75"/>`}
