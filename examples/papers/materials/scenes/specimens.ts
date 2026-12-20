import { gsapScene } from '@lincyaw/addon-motion/scene'
import { chip, definitionChip, stat, type Tone } from '../../kit/atoms.ts'
import { clicks } from '../../kit/templates/stage.ts'
import { escape, frame, TYPE } from '../../kit/frame.ts'
import { delta, link, mark, meter, node, PART_CSS } from '../../kit/parts.ts'

const tones: Tone[] = ['accent', 'ink', 'muted', 'ok', 'warn', 'danger', 'ours', 'held']
const specimen = (label: string, html: string) =>
  `<div class="specimen"><div>${html}</div><span class="mono">${label}</span></div>`

export default gsapScene(({ root, parameters: p, gsap, at, durations }) => {
  const swatches = tones.map(tone => `<div class="swatch atom-tone-${tone}"><i></i>${tone}</div>`).join('')
  const families: Record<string, [string, string]> = {
    hero: ['site', 'Hanken Grotesk'], body: ['sans', 'IBM Plex Sans'],
    lead: ['serif', 'Source Serif 4'], label: ['mono', 'IBM Plex Mono'],
  }
  const sizes = Object.entries(TYPE).reverse().map(([key, size]) => {
    const [font, text] = families[key] ?? ([key === 'title' ? 'site' : 'sans', String(p.sample)] as const)
    return `<div class="scale"><span class="mono">${key} · ${size}</span>
      <b style="font-size:${size}cqw;font-family:var(--pm-font-${font})">${escape(text)}</b></div>`
  }).join('')
  const parts = [
    specimen('chip', chip(String(p.tag), { icon: 'flag', size: 1.9 })),
    specimen('definitionChip', definitionChip({ icon: 'target', term: String(p.term), phrase: String(p.phrase), size: 1.95 })),
    specimen('stat', stat({ value: 86, unit: '%', size: 1.9 })),
    specimen('node', node({ icon: 'data', label: String(p.tag) })),
    specimen('link', link('accent')),
    specimen('mark', mark(String(p.term))),
    specimen('meter', meter(70, 100)),
    specimen('delta', delta(70, 78, String(p.unit), 0, 'ok')),
  ].join('')
  const styles = p.variant === 'styles'
  frame(root, `${PART_CSS}
    .name { position: absolute; left: 5cqw; top: 7cqh; font: 780 ${TYPE.title}cqw/1.15 var(--pm-font-site); font-weight: 800; }
    .samples { position: absolute; inset: 20cqh 5cqw 24cqh; display: grid; align-items: center; }
    .styles { grid-template-columns: 1.65fr 1fr; gap: 3cqw; }
    .scale { display: flex; align-items: center; gap: 1cqw; line-height: 1.22; padding: 0.65cqh 0; }
    .mono { font-size: 1.4cqw; color: var(--c-muted); }
    .scale .mono { width: 13cqw; flex: none; white-space: nowrap; }
    .scale:nth-child(-n+2) b { font-weight: 780; letter-spacing: -0.035em; }
    .tones { display: grid; grid-template-columns: repeat(2, 1fr); gap: 2cqh 1.6cqw; }
    .swatch { background: var(--atom-tone-soft); color: var(--atom-tone); padding: 1.3cqw; border-radius: 0.8cqw;
      font-size: 1.9cqw; display: flex; align-items: center; gap: 0.7cqw; }
    .swatch i { width: 1em; height: 1em; background: currentColor; border-radius: 50%; }
    .parts { grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, 1fr); gap: 1cqw; }
    .specimen { display: grid; justify-items: center; gap: 1cqh; font-weight: 600; }
    .specimen > div { display: grid; height: 19cqh; align-items: center; justify-items: center; font-size: 2.9cqw; }
    .specimen .part-link, .specimen .part-meter { width: 12cqw; }
  `, `<div class="name">${escape(String(p.title))}</div>
    ${styles ? `<div class="samples styles"><div>${sizes}</div><div class="tones mono">${swatches}</div></div>`
      : `<div class="samples parts">${parts}</div>`}`)
  const tl = gsap.timeline()
  clicks(tl, at, durations)(0, '.samples', { opacity: 0.3, yPercent: 5 })
  return tl
})
