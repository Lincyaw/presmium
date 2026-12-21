import { gsapScene } from '@lincyaw/addon-motion/scene'
import { escape, frame, isDark } from '../../../kit/frame.ts'
import { PAPER_HEADER_CSS } from '../../../kit/paper-header.ts'
import { accent, bad, bg, header, good, ink, palette, sample } from './paper.ts'

interface Cover {
  title: string
  authors: string[]
  affiliations: string[]
  alt: string
}

// One written rule, one reusable check. The middle implementation takes a
// different route to the same result. The last one violates the rule.
function harness(alt: string) {
  const branches = [56,150,244].map((y,i) => {
    const verdict = i === 2 ? bad : good
    return `<path d="M102 150C169 150 126 ${y} ${i === 1 ? 161 : 187} ${y}" stroke="${ink}" stroke-width="4.5"/>
      <path d="M${i === 1 ? 421 : 395} ${y}H429" stroke="${ink}" stroke-width="4.5"/>
      <g transform="translate(458 ${y})" stroke="${verdict}">
        <circle r="29" stroke-width="5"/>
        <path d="${i === 2 ? 'M-10 -10 10 10M-10 10 10 -10' : 'M-14 0 -4 10 15 -10'}" stroke-width="6"/>
      </g>`
  }).join('')
  const brace = 'M224 13C202 13 200 27 200 48V109C200 137 190 147 174 150C190 153 200 163 200 191V252C200 273 202 287 224 287'
  return `<svg viewBox="0 0 500 300" role="img" aria-label="${escape(alt)}"
      fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${branches}
    <path d="M8 87H73L104 118V213H8Z" stroke="${accent}" stroke-width="7" fill="${bg}"/>
    <path d="M73 87V118H104M29 136H79M29 156H69M29 176H55" stroke="${accent}" stroke-width="7"/>
    <circle cx="104" cy="150" r="9" fill="${sample}"/>
    <g stroke="${accent}" stroke-width="8">
      <path d="${brace}"/><path d="${brace}" transform="translate(582 0) scale(-1 1)"/>
    </g>
    <g stroke="${ink}" stroke-width="6">
      <path d="M237 56H345"/>
      <path d="M237 150H251C270 150 264 124 286 124H296C318 124 312 150 331 150H345"/>
      <path d="M237 244H271"/>
    </g>
    <g fill="${bg}" stroke="${ink}" stroke-width="5.5">
      <circle cx="291" cy="56" r="11"/><circle cx="291" cy="124" r="11"/>
    </g>
    <path d="M271 244C295 244 283 269 308 269H331" stroke="${bad}" stroke-width="6"/>
    <circle cx="331" cy="269" r="11" fill="${bad}"/>
  </svg>`
}

export default gsapScene(({root, parameters, color, gsap}) => {
  const {title,authors,affiliations,alt} = parameters as unknown as Cover
  const colon = title.indexOf(':') + 1
  frame(root, `
    .cover { position:absolute; inset:0; ${palette(isDark(color))} }
    ${PAPER_HEADER_CSS}
    .front { position:absolute; inset:7cqh 5.55cqw 12cqh; display:grid; grid-template-rows: 46cqh 1fr; gap:4cqh; }
    .top { display:grid; grid-template-columns:54cqw 1fr; align-items:center; }
    .top strong { display:block; font:800 6.3cqw/1 var(--pm-font-site); letter-spacing:-.05em; color:var(--c-accent); }
    .top span { display:block; margin-top:3.1cqh; font:650 3cqw/1.17 var(--pm-font-site); letter-spacing:-.023em; text-wrap:balance; }
    .top svg { display:block; width:100%; }
    .people { align-self:center; }
    .authors { font:610 2.28cqw/1.38 var(--pm-font-sans); text-wrap:balance; }
    .affiliations span:nth-child(2) { grid-column:2 / -1; }
    .affiliations { margin-top:2.8cqh; display:grid; grid-template-columns:max-content max-content 1fr; gap:.7cqh 2.4cqw; color:var(--c-muted); font:480 1.87cqw/1.32 var(--pm-font-sans); }
  `, `<div class="cover">${header()}<div class="front">
    <div class="top">
      <div><strong>${escape(title.slice(0,colon))}</strong><span>${escape(title.slice(colon).trim())}</span></div>
      ${harness(alt)}
    </div>
    <div class="people">
      <div class="authors">${authors.map(a=>escape(a).replaceAll(' ', '&nbsp;')).join(', ')}</div>
      <div class="affiliations">${affiliations.map(a=>`<span>${escape(a)}</span>`).join('')}</div>
    </div>
  </div></div>`)
  return gsap.timeline()
})
