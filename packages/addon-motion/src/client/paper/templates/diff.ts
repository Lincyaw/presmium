import { escape } from '../frame.ts'
import { stage } from './stage.ts'

interface Change { above: string, before: string, after: string, below: string, note?: string }

// original → revision. Slide the unchanged context down by one line to open space for the insertion.
export default stage<Change>((p, { draw, beat }) => {
  const line = (cls: string, sign: string, code: string) =>
    `<div class="line ${cls}"><b>${sign}</b><span data-fit-line>${escape(code)}</span></div>`
  draw(`
    .stage-body { --revision: 1; }
    .listing { background: var(--c-sunk); padding: 1.6cqh 0; border-radius: 1cqw; }
    .line { display: flex; align-items: center; height: 6.8cqh; font: 1.92cqw var(--pm-font-mono); white-space: pre; }
    .line b { flex: 0 0 5cqw; text-align: center; }
    .line span { min-width: 0; white-space: pre; margin-right: 1cqw; }
    .remove { color: color-mix(in srgb, var(--pm-color-danger) calc(var(--revision) * 100%), var(--c-ink));
      background: color-mix(in srgb, var(--pm-color-danger-soft) calc(var(--revision) * 100%), transparent); }
    .remove b, .note-line { opacity: var(--revision); }
    .insert { color: var(--pm-color-ok); background: var(--pm-color-ok-soft); height: calc(var(--revision) * 6.8cqh);
      overflow: hidden; opacity: var(--revision); }
    .note-line { display: flex; align-items: center; margin-top: 2.3cqh; font-size: 2cqw; color: var(--atom-tone); font-weight: 700; }
  `, `<div class="listing">${line('above', '', p.above)}${line('remove', '−', p.before)}
    ${line('insert', '+', p.after)}${line('below', '', p.below)}</div>
    ${p.note ? `<div class="note-line">${escape(p.note)}</div>` : ''}`)
  beat(0, '.listing', { autoAlpha: 0, yPercent: 5 })
  beat(1, '.stage-body', { '--revision': 0 })
})
