import { arrow, card, group, rect, text, TYPE } from './kit.ts'
export const PROGRAM = ['x = 10;', 'y = -1;', 'z = 0;', 'a = x + y;', 'b = z / y;', 'c = a / b;', 'p = arr[y];', 'q = arr[a];']
export const BRANCH = ['x = 1;', 'if (input)', '  y = 10;', 'else', '  y = -1;', 'z = x + y;']
export const SIGNS = ['+', '−', '0', '⊤', '⊥']
export const code = (lines: string[], x=7, y=12, lineHeight=7, cls='', size=TYPE.body) => group(cls, lines.map((s,i)=>text(x,y+i*lineHeight,s,`df-mono code-${i}`,size)).join(''))
// One CFG for flow, merge, anatomy and summary: start at top, true to the left, false to the right, merge below.
export const CFG = {start:{x:116,y:9},positive:{x:90,y:33},negative:{x:142,y:33},join:{x:116,y:57}}
export const NODE = { w: 30, h: 11, joinW: 40 }
export const cfg = (prefix='cfg') => {
 const node=(x:number,y:number,label:string,c:string,w=NODE.w)=>group(`${prefix}-${c}`,rect(x-w/2,y-NODE.h/2,w,NODE.h)+text(x,y+1.2,label,'df-mono',TYPE.body,'middle'))
 return group(`${prefix}-edges`,arrow('M110 14.5L94 27.5',94,27.5,`${prefix}-left`)+arrow('M122 14.5L138 27.5',138,27.5,`${prefix}-right`)+arrow('M90 38.5L110 51.5',110,51.5,`${prefix}-in-left`)+arrow('M142 38.5L122 51.5',122,51.5,`${prefix}-in-right`))+
 node(CFG.start.x,CFG.start.y,'x = 1','start')+node(CFG.positive.x,CFG.positive.y,'y = 10','positive')+node(CFG.negative.x,CFG.negative.y,'y = -1','negative')+node(CFG.join.x,CFG.join.y,'z = x + y','join',NODE.joinW)+
 group(`${prefix}-conditions`,text(100.5,20.5,'true','df-muted',TYPE.small,'end')+text(131.5,20.5,'false','df-muted',TYPE.small))
}
// The branch program in a card at the left of the CFG pages.
export const BRANCH_LINE = (i: number) => 16 + i * 8
export const branchCard = (cls: string) => group(cls, card(4, 7, 54, 51) + code(BRANCH, 9, BRANCH_LINE(0), 8, '', TYPE.lead))
