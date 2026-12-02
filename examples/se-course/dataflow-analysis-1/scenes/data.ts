import { arrow, group, rect, text, TYPE, ROLE } from './kit.ts'
export const PROGRAM = ['x = 10;', 'y = -1;', 'z = 0;', 'a = x + y;', 'b = z / y;', 'c = a / b;', 'p = arr[y];', 'q = arr[a];']
export const BRANCH = ['x = 1;', 'if (input)', '  y = 10;', 'else', '  y = -1;', 'z = x + y;']
export const SIGNS = ['+', '−', '0', '⊤', '⊥']
export const code = (lines: string[], x=7, y=12, lineHeight=7, cls='') => group(cls, lines.map((s,i)=>text(x,y+i*lineHeight,s,`df-mono code-${i}`,TYPE.body)).join(''))
export const CFG = {start:{x:116,y:11},positive:{x:91,y:32},negative:{x:141,y:32},join:{x:116,y:55}}
export const cfg = (prefix='cfg') => {
 const node=(x:number,y:number,label:string,c:string,w=30)=>group(`${prefix}-${c}`,rect(x-w/2,y-5,w,10)+text(x,y+1.3,label,'df-mono',TYPE.small,'middle'))
 return group(`${prefix}-edges`,arrow('M116 16L91 27',91,27,`${prefix}-left`)+arrow('M116 16L141 27',141,27,`${prefix}-right`)+arrow('M91 37L116 50',116,50,`${prefix}-in-left`)+arrow('M141 37L116 50',116,50,`${prefix}-in-right`))+
 node(116,11,'x = 1','start')+node(91,32,'y = 10','positive')+node(141,32,'y = -1','negative')+node(116,55,'z = x + y','join',40)+
 group(`${prefix}-conditions`,text(94,21,'true','df-muted',TYPE.small)+text(136,21,'false','df-muted',TYPE.small))
}
