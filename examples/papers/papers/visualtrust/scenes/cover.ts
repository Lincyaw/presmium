import { gsapScene } from '@lincyaw/addon-motion/scene'
import { escape, frame, isDark } from '../../../kit/frame.ts'
import { PAPER_HEADER_CSS } from '../../../kit/paper-header.ts'
import { accent, bad, bg, header, circle, ink, palette, path, yellow } from './paper.ts'

interface Cover { title: string, authors: string[], affiliations: string[], alt: string }

// The empty front arch and the caption pointing to the intact rear tire
// encode the very same disagreement as the first three video frames.
function coupe(alt: string) {
  return `<svg viewBox="0 0 464 328" role="img" aria-label="${escape(alt)}"
      fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${path('M20 152V118H56M408 118H444V152M20 251V285H56M408 285H444V251',accent,6)}
    <path d="M68 173L141 158 207 126H276L332 169 390 183Q412 188 413 211V224H382
      A43 43 0 0 0 296 224H175A43 43 0 0 0 89 224H52V192Z"
      fill="${yellow}" stroke="${ink}" stroke-width="6"/>
    <path d="M158 166L211 138H268L303 166Z" fill="${ink}"/>
    ${path('M231 136V165',yellow,5)}
    ${path('M70 189H94M375 191L402 197M187 208H272',ink,5)}
    ${circle(132,224,32,ink)}${circle(132,224,16,bg)}${circle(132,224,8,ink)}
    <circle cx="339" cy="224" r="32" stroke="${accent}" stroke-width="5.5" stroke-dasharray="7 10"/>
    ${circle(339,224,9,accent)}
    <path d="M97 21H276Q289 21 289 34V78Q289 91 276 91H158L132 118V91H97Q84 91 84 78V34Q84 21 97 21Z" fill="${bad}"/>
    ${path('M115 55H172M192 55H220M246 45L266 65M246 65L266 45',bg,6)}
  </svg>`
}

export default gsapScene(({root,parameters,color,gsap}) => {
  const {title,authors,affiliations,alt} = parameters as unknown as Cover
  const colon = title.indexOf(':') + 1
  frame(root,`
    .cover { position:absolute; inset:0; ${palette(isDark(color))} }
    ${PAPER_HEADER_CSS}
    .front { position:absolute; inset:6cqh 5.55cqw 12cqh; display:grid; grid-template-rows:51cqh 1fr; }
    .top { display:grid; grid-template-columns:50cqw 1fr; align-items:center; }
    .top strong { font:800 7.2cqw/1 var(--pm-font-site); letter-spacing:-.05em; color:var(--c-accent); }
    .top span { display:block; margin-top:2.7cqh; font:660 3.33cqw/1.12 var(--pm-font-site); letter-spacing:-.028em; text-wrap:balance; }
    .top svg { width:100%; }
    .people { align-self:center; }
    .authors { font:610 2.23cqw/1.38 var(--pm-font-sans); text-wrap:balance; }
    .affiliations { margin-top:3.2cqh; display:flex; gap:3cqw; color:var(--c-muted); font:500 1.89cqw/1.2 var(--pm-font-sans); }
  `, `<div class="cover">${header()}<div class="front"><div class="top">
    <div><strong>${escape(title.slice(0,colon))}</strong><span>${escape(title.slice(colon).trim()).replace("On-Screen","On‑Screen")}</span></div>
    ${coupe(alt)}</div>
    <div class="people"><div class="authors">${authors.map(a=>escape(a).replaceAll(' ', '&nbsp;')).join(', ')}</div>
    <div class="affiliations">${affiliations.map(a=>'<span>'+escape(a)+'</span>').join('')}</div></div>
    </div></div>`)
  return gsap.timeline()
})
