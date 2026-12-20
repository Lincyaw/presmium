import { gsapScene } from '@lincyaw/addon-motion/scene'
import { chip, definitionChip, stat, type Tone } from '../../kit/atoms.ts'
import { clicks } from '../../kit/templates/stage.ts'
import { escape, frame, TYPE } from '../../kit/frame.ts'
import { delta, link, mark, meter, node, PART_CSS } from '../../kit/parts.ts'

const tones: Tone[] = ['accent', 'ink', 'muted', 'ok', 'warn', 'danger', 'ours', 'held']
const specimen = (label: string, html: string) =>
  `<div class="specimen${label === 'node' || label === 'link' ? ' chosen' : ''}"><div>${html}</div><span class="mono">${label}</span></div>`

export default gsapScene(({ root, parameters: p, gsap, at, durations }) => {
  const roles: Record<Tone, string> = {
    accent: 'Focus', ink: 'Text', muted: 'Baseline', ok: 'Success',
    warn: 'Caution', danger: 'Error', ours: 'Proposed', held: 'Held out',
  }
  const swatches = tones.map(tone => `<div class="swatch atom-tone-${tone}"><i></i>${roles[tone]}</div>`).join('')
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
    specimen('chip', chip(String(p.tag), { icon: 'question', size: 1.9 })),
    specimen('definitionChip', definitionChip({ icon: 'question', term: String(p.term), phrase: String(p.phrase), size: 1.95 })),
    specimen('stat', stat({ value: 24, size: 1.9 })),
    specimen('node', node({ icon: 'question', label: String(p.tag) })),
    specimen('link', link('accent')),
    specimen('mark', mark(String(p.term))),
    specimen('meter', meter(88, 100)),
    specimen('delta', delta(64.2, 76.6, String(p.unit), 1, 'accent')),
  ].join('')
  const styles = p.variant === 'styles'
  frame(root, `${PART_CSS}
    .name { position: absolute; left: 6cqw; top: 6cqh; font: 780 4.2cqw/1.15 var(--pm-font-site); letter-spacing: -0.025em; }
    .guidance { position: absolute; top: 16.5cqh; left: 6cqw; font-size: 1.95cqw; }
    .samples { position: absolute; inset: 25cqh 6cqw 15cqh; display: grid; align-items: center; }
    .styles { grid-template-columns: 1.65fr 1fr; gap: 3cqw; }
    .scale { display: flex; align-items: center; gap: 1cqw; line-height: 1.16; padding: 0.65cqh 0; }
    .mono { font-size: 1.4cqw; color: var(--c-muted); }
    .scale .mono { width: 13cqw; flex: none; white-space: nowrap; }
    .scale:nth-child(-n+2) b { font-weight: 780; letter-spacing: -0.035em; }
    .tones { display: grid; grid-template-columns: repeat(2, 1fr); gap: 2cqh 1.6cqw; }
    .swatch { background: var(--atom-tone-soft); color: var(--atom-tone); padding: 1.3cqw; border-radius: 0.8cqw;
      font-size: 1.8cqw; font-weight: 650; display: flex; align-items: center; gap: 0.7cqw; }
    .swatch i { width: 1em; height: 1em; background: currentColor; border-radius: 50%; }
    .parts { grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(2, 1fr); gap: 1cqw; }
    .specimen { display: grid; justify-items: center; gap: 1cqh; font-weight: 600; }
    .chosen { --emphasis: 100%; background: color-mix(in srgb, var(--c-accent-soft) var(--emphasis), transparent);
      border-radius: 1.2cqw; padding-bottom: 1cqh; }
    .chosen .mono { color: var(--c-accent); font-weight: 650; }
    .specimen > div { display: grid; height: 19cqh; align-items: center; justify-items: center; font-size: 2.9cqw; }
    .specimen .part-link, .specimen .part-meter { width: 12cqw; }
  `, `<div class="name">${escape(String(p.title))}</div>
    <div class="guidance">${escape(String(p.guidance))}</div>
    ${styles ? `<div class="samples styles"><div>${sizes}</div><div class="tones">${swatches}</div></div>`
      : `<div class="samples parts">${parts}</div>`}`)
  const tl = gsap.timeline()
  const beat = clicks(tl, at, durations)
  if (styles) beat(0, '.tones', { opacity: 0, xPercent: -15 })
  else beat(0, '.chosen', { '--emphasis': '0%', scale: 0.85 })
  return tl
})
