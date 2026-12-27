import { gsapScene } from '../scene.ts'
import { escape, frame, isDark } from './frame.ts'
import { PAPER_HEADER_CSS, paperHeader } from './paper-header.ts'
import { accent, at, bg, circle, ink, paperTheme, path, soft } from './diagram.ts'
import type { Palette, Theme } from './diagram.ts'

interface Cover extends Theme {
  title: string
  authors: string[]
  affiliations: string[]
  motif?: 'balance' | 'branch' | 'focus'
}

// Three copies of one passing check share a pan. Two independent passes outweigh them.
export function balance(alt:string) {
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

// One written rule, one reusable check. The middle implementation takes a
// different route to the same result. The last one violates the rule.
export function branch(alt: string, good = 'var(--pm-color-ok)', bad = 'var(--pm-color-danger)', sample = 'var(--pm-color-warn)') {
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

// A lens isolates the outlier without severing it from the original sequence.
function focus(alt: string) {
  return `<svg viewBox="0 0 450 300" role="img" aria-label="${escape(alt)}">
    ${path('M28 153H416', ink, 5)}
    ${[42, 94, 146, 342, 394].map(x => circle(x, 153, 11, ink)).join('')}
    ${path('M293 197L365 269', ink, 22)}
    ${circle(225, 124, 105, ink)}${circle(225, 124, 96, bg)}${circle(225, 124, 88, soft)}
    ${path('M135 153H165L226 82L284 153H315', accent, 7)}
    ${circle(165,153,11,accent)}${circle(284,153,11,accent)}
    ${circle(226,82,20,accent)}${circle(226,82,9,bg)}
  </svg>`
}

export function paperCover(art?: (alt: string) => string, header?: ReturnType<typeof paperHeader>, palette?: Palette) {
  return gsapScene(({ root, parameters, color, gsap, durations }) => {
    const p = parameters as unknown as Cover
    const { title, authors, affiliations, motif } = p
    const draw = art ?? (motif === 'balance' ? balance : motif === 'branch' ? branch : focus)
    const cut = title.search(/[:：]/u) + 1
    const short = cut && cut <= 20 ? title.slice(0, cut) : ''
    const subtitle = title.slice(short.length).trim()
    const long = subtitle.length > 64
    const el = frame(root, `
      .cover { position:absolute; inset:0; ${palette ? palette(isDark(color)) : paperTheme(p)} }
      ${PAPER_HEADER_CSS}
      .front { position:absolute; inset:7cqh 5.55cqw 12cqh; display:grid; grid-template-rows:48cqh minmax(0,1fr); gap:2cqh; }
      .top { display:grid; grid-template-columns:${long ? 54 : 50}cqw minmax(0,1fr); align-items:center; }
      .cover-copy { font-size:1cqw; overflow-wrap:anywhere; text-wrap:balance; max-height:47cqh; }
      .top strong { display:block; font:800 ${short ? long ? 6.25 : 7.2 : 4.25}em/1.04 var(--pm-font-site);
        letter-spacing:-.045em; color:var(--c-accent); }
      .top span { display:block; margin-top:2.6cqh; font:660 ${long ? 3 : 3.35}em/1.12 var(--pm-font-site); letter-spacing:-.025em; }
      .art { margin-top:5cqh; }
      .top svg { display:block; width:100%; max-height:41cqh; }
      .people { align-self:center; font-size:1cqw; max-height:30cqh; overflow-wrap:anywhere; }
      .authors { font:610 2.16em/1.35 var(--pm-font-sans); text-wrap:balance; }
      .affiliations { margin-top:2.8cqh; display:flex; flex-wrap:wrap; gap:.7cqh 2.4cqw; color:var(--c-muted);
        font:490 1.87em/1.28 var(--pm-font-sans); }
    `, `<div class="cover">${(header ?? paperHeader(p.venue ?? ''))()}<div class="front">
      <div class="top">
        <div class="cover-copy"><strong>${escape(short || title)}</strong>${short ? `<span>${escape(subtitle)}</span>` : ''}</div>
        <div class="art">${draw(p.alt ?? title)}</div>
      </div>
      <div class="people">
        <div class="authors">${authors.map(a => escape(a).replaceAll(' ', '&nbsp;')).join(', ')}</div>
        <div class="affiliations">${affiliations.map(a => `<span>${escape(a)}</span>`).join('')}</div>
      </div>
    </div></div>`)
    // Titles and institution lists have different lengths. Fit them independently.
    for (const area of el.querySelectorAll<HTMLElement>('.cover-copy, .people')) {
      const height = parseFloat(getComputedStyle(area).maxHeight)
      for (let size = 0.95; area.scrollHeight > height + 1 && size > 0.25; size -= 0.05) {
        area.style.fontSize = size + 'cqw'
      }
    }
    return gsap.timeline().from('.art', { opacity: 0, scale: 0.95, duration: Math.min(0.5, durations[0]! / 1000), ease: 'power2.inOut' })
  })
}
