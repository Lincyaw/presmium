import { chip } from '../atoms.ts'
import { escape, TYPE } from '../frame.ts'
import { icon, type IconName } from '../icons.ts'
import { stage } from './stage.ts'

interface Hero { topic?: string, icon: IconName, keywords: string[] }

// topic → keywords. Each label sits on the endpoint of its own spoke.
export default stage<Hero>(({ title, topic, icon: name, keywords }, { draw, tone, a, T, D }) => {
  const spokes = keywords.map((keyword, i) => {
    const offset = keywords.length === 3 ? 0 : Math.PI / 4
    const angle = i * 2 * Math.PI / keywords.length + offset
    const x = Math.sin(angle), y = -Math.cos(angle)
    return {
      line: `<path d="M${50 + 21 * x} ${50 + 21 * y} L${50 + 42 * x} ${50 + 42 * y}"/>`,
      label: `<div class="keyword" style="left:${50 + 42 * x}%;top:${50 + 42 * y}%">
        ${chip(keyword, { tone, size: 1.85 })}</div>`,
    }
  })
  // Preserve the authored headline break on every canvas, including phone previews.
  const longest = Math.max(...title.split('\n').map(line => Array.from(line).length))
  const size = longest <= 10 ? 8.1 : longest <= 12 ? 6.4 : TYPE.hero
  draw(`
    .stage-title { top: 21cqh; right: 48cqw; height: 32cqh; align-content: center; white-space: pre;
      font: 800 ${size}cqw/0.97 var(--pm-font-site); letter-spacing: -0.045em; color: var(--atom-tone); }
    .stage-title::first-line { color: var(--c-ink); }
    .stage-context { top: 56cqh; right: 48cqw; font-size: ${TYPE.body}cqw; }
    .topic { position: absolute; top: -12cqh; color: var(--atom-tone); display: flex; align-items: center;
      gap: 1cqw; font-size: ${TYPE.small}cqw; letter-spacing: 0.12em; text-transform: uppercase; font-weight: 700; }
    .topic::before { content: ''; width: 4cqw; height: 0.35cqw; background: currentColor; }
    .orbit { position: absolute; width: 55cqh; aspect-ratio: 1; right: 4cqw; top: -10cqh;
      color: var(--atom-tone); display: grid; place-items: center; }
    .orbit > svg { width: 100%; position: absolute; inset: 0; }
    .subject { width: 42%; aspect-ratio: 1; display: grid; place-items: center; background: var(--atom-tone-soft);
      border-radius: 50%; font-size: 8cqw; }
    .keyword { position: absolute; transform: translate(-50%, -50%); }
  `, `${topic ? `<div class="topic">${escape(topic)}</div>` : ''}
    <div class="orbit">
      <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="0.6" aria-hidden="true">
        <circle cx="50" cy="50" r="42" stroke-dasharray="1 2" stroke-opacity="0.45"/>
        ${spokes.map(s => s.line).join('')}
      </svg>
      <div class="subject">${icon(name)}</div>
      ${spokes.map(s => s.label).join('')}
    </div>`)
  a.enter('.subject', T(0, 0.02), { from: 'scale' })
  if (topic) a.enter('.topic', T(0, 0.04), { from: 'fade' })
  a.enter('.stage-title, .stage-context', T(0, 0.1), { stagger: D(0) * 0.09 })
  a.enter('.orbit > svg circle', T(0, 0.2), { from: 'fade' })
  const stagger = D(1) * 0.5 / keywords.length
  a.draw('.orbit > svg path', T(1, 0.03), { duration: D(1) * 0.19, stagger })
  a.enter('.keyword .atom-chip', T(1, 0.17), { from: 'scale', stagger })
})
