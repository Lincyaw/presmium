import { escape } from '../frame.ts'
import { icon } from '../icons.ts'
import { stage } from './stage.ts'

// identity → resources. The cover is a typographic placeholder, never a fabricated paper screenshot.
interface Citation { venue: string, authors: string, resources: { name: string, value: string }[] }

export default stage<Citation>((p, { draw, a, T }) => {
  draw(`
    .reference { display: grid; grid-template-columns: 30% 65%; gap: 5%; height: 100%; align-items: center; }
    .volume { position: relative; width: 18cqw; height: 39cqh; margin-left: 3cqw; border-radius: 0.4cqw 1.1cqw 1.1cqw 0.4cqw;
      background: var(--atom-tone-soft); color: var(--atom-tone); border-left: 0.72cqw solid currentColor;
      display: grid; place-items: center; align-content: center; gap: 3cqh; font-weight: 800; font-size: 2cqw; }
    .volume .ic { font-size: 8cqw; }
    .authors { font-size: 2.4cqw; font-weight: 750; margin-bottom: 2cqh; }
    .resource { display: flex; gap: 1.4cqw; align-items: center; font-size: 1.72cqw; padding: 1.6cqh 0;
      border-top: 0.1cqw solid var(--c-line); }
    .resource b { color: var(--atom-tone); min-width: 7cqw; }
  `, `<div class="reference"><div class="volume">${icon('book')}${escape(p.venue)}</div>
    <div><div class="authors">${escape(p.authors)}</div>${p.resources.map(r =>
      `<div class="resource"><b>${escape(r.name)}</b><span class="mono">${escape(r.value)}</span></div>`).join('')}</div></div>`)
  a.enter('.volume', T(0, 0.02), { from: 'left' })
  a.enter('.authors', T(0, 0.15))
  a.reveal('.resource', T(1, 0.05))
})
