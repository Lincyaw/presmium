import { gsapScene } from '@lincyaw/addon-motion/scene'
import { escape, frame, isDark } from '../../../kit/frame.ts'
import { PAPER_HEADER_CSS } from '../../../kit/paper-header.ts'
import { accent, at, bg, circle, header, ink, palette, path, soft } from './paper.ts'

interface Cover { title: string, authors: string[], affiliations: string[], alt: string }

// Three copies of one passing check share a pan. Two independent passes outweigh them.
function balance(alt:string) {
  const tile = (x:number, y:number, solid=false) => at(x,y,`
    <rect x="-26" y="-26" width="52" height="52" rx="8" fill="${solid?accent:bg}" stroke="${accent}" stroke-width="4"/>
    ${path('M-12 0L-3 9 13 -9',solid?bg:accent,5.5)}`)
  const pan = (x:number,y:number,checks:string) => at(x,y,
    path('M-79 145L0 0 79 145',ink,3.8)+checks+
    `<path d="M-86 146H86L66 168H-66Z" fill="${soft}" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>`+
    circle(0,0,9,ink)+circle(0,0,4,bg))
  return `<svg viewBox="0 0 460 315" role="img" aria-label="${escape(alt)}">
    <path d="M193 288L230 86L267 288Z" fill="var(--c-held)" stroke="${ink}" stroke-width="5" stroke-linejoin="round"/>
    ${path('M152 289H308',ink,7)}
    ${path('M68 43L392 111',ink,8)}
    ${pan(99,49,tile(-11,88)+tile(0,98)+tile(11,108,true))}
    ${pan(361,105,tile(-31,112,true)+tile(31,112,true))}
    ${circle(230,77,18,ink)}${circle(230,77,11,bg)}${circle(230,77,5,accent)}
  </svg>`
}

export default gsapScene(({root,parameters,color,gsap}) => {
  const {title,authors,affiliations,alt} = parameters as unknown as Cover
  const colon = title.indexOf(':') + 1
  frame(root,`
    .cover { position:absolute; inset:0; ${palette(isDark(color))} }
    ${PAPER_HEADER_CSS}
    .front { position:absolute; inset:6cqh 5.55cqw 12cqh; display:grid; grid-template-rows:51cqh 1fr; }
    .top { display:grid; grid-template-columns:49cqw 1fr; align-items:center; }
    .top strong { font:800 7.8cqw/1 var(--pm-font-site); letter-spacing:-.05em; color:var(--c-accent); }
    .top span { display:block; margin-top:2.7cqh; font:660 3.38cqw/1.12 var(--pm-font-site); letter-spacing:-.028em; text-wrap:balance; }
    .top svg { width:100%; }
    .people { align-self:center; }
    .authors { font:610 2.1cqw/1.38 var(--pm-font-sans); text-wrap:balance; }
    .affiliations { margin-top:3.2cqh; display:flex; gap:3cqw; color:var(--c-muted); font:500 1.89cqw/1.2 var(--pm-font-sans); }
  `, `<div class="cover">${header()}<div class="front"><div class="top">
    <div><strong>${escape(title.slice(0,colon))}</strong><span>${escape(title.slice(colon).trim())}</span></div>
    ${balance(alt)}</div>
    <div class="people"><div class="authors">${authors.map(a=>escape(a).replaceAll(' ', '&nbsp;')).join(', ')}</div>
    <div class="affiliations">${affiliations.map(a=>'<span>'+escape(a)+'</span>').join('')}</div></div>
    </div></div>`)
  return gsap.timeline()
})
