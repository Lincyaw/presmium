import { escape } from '../frame.ts'
import { stage } from './stage.ts'

interface Change { above: string, before: string, after: string, below: string, note?: string }

// original → revision. Slide the unchanged context down by one line to open space for the insertion.
export default stage<Change>((p, { draw, a, T, tl }) => {
  const line = (cls: string, sign: string, code: string) =>
    `<div class="line ${cls}"><b>${sign}</b><span>${escape(code)}</span></div>`
  draw(`
    .listing { background: var(--c-sunk); padding: 1.6cqh 0; border-radius: 1cqw; }
    .line { display: flex; align-items: center; height: 6.8cqh; font: 1.92cqw var(--pm-font-mono); white-space: pre; }
    .line b { width: 5cqw; text-align: center; }
    .insert { color: var(--pm-color-ok); background: var(--pm-color-ok-soft); }
    .note-line { display: flex; align-items: center; margin-top: 2.3cqh; font-size: 2cqw; color: var(--atom-tone); font-weight: 700; }
  `, `<div class="listing">${line('above', '', p.above)}${line('remove', '−', p.before)}
    ${line('insert', '+', p.after)}${line('below', '', p.below)}</div>
    ${p.note ? `<div class="note-line">${escape(p.note)}</div>` : ''}`)
  a.enter('.listing', T(0, 0.02))
  tl.from('.below', { yPercent: -100, duration: 0.42 }, T(1, 0.02))
  tl.to('.remove', { backgroundColor: 'var(--pm-color-danger-soft)', color: 'var(--pm-color-danger)', duration: 0.32 }, T(1, 0.02))
  a.enter('.remove b', T(1, 0.03), { from: 'fade' })
  a.reveal('.insert', T(1, 0.17))
  if (p.note) a.enter('.note-line', T(1, 0.42))
})
