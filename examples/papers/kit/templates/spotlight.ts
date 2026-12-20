import { escape } from '../frame.ts'
import { mark } from '../parts.ts'
import { icon } from '../icons.ts'
import { stage } from './stage.ts'

// passage → focus. The annotation points at an explicit span, even when the same words recur.
interface Passage { prefix: string, focus: string, suffix: string, note?: string }

export default stage<Passage>((p, { draw, tone, beat }) => {
  draw(`
    .stage { --arrival: 1; --offset: calc(1 - var(--arrival)); }
    .stage-title { opacity: var(--arrival); }
    .stage-body { --focus: 1; }
    .part-mark { color: color-mix(in srgb, var(--atom-tone) calc(var(--focus) * 100%), var(--c-ink)); }
    .part-mark i { transform-origin: left; transform: skewX(-8deg) scaleX(var(--focus)); }
    .annotation { opacity: var(--focus); }
    .passage { transform: translate(calc(-3.4cqw * var(--offset)), calc(20.5cqh * var(--offset))) scale(calc(1 + 0.079 * var(--offset)));
      transform-origin: left; font-family: var(--pm-font-serif); font-size: ${p.prefix.length + p.focus.length + p.suffix.length > 72 ? 2.8 : 3.8}cqw; padding-top: 3cqh; font-weight: 600; line-height: 1.32; text-wrap: balance; }
    .passage .ic { font-size: 4cqw; margin-right: 1cqw; color: var(--atom-tone);
      transform: translate(calc(6.05cqw * var(--offset)), calc(-12.2cqh * var(--offset))) scale(calc(1 + 0.62 * var(--offset))); }
    .passage::before { content: ''; position: absolute; left: 13.75cqw; top: -4.7cqh;
      width: 9.3cqw; height: 0.17cqw; background: var(--atom-tone); opacity: var(--offset); }
    .annotation { display: flex; align-items: center; gap: 1cqw; position: absolute; bottom: 1cqh;
      padding-left: 1.3cqw; border-left: 0.32cqw solid currentColor; font-size: 2.25cqw; color: var(--atom-tone); font-weight: 700; }
  `, `<div class="passage">${icon('quote')}<span>${escape(p.prefix)}</span>${mark(p.focus, tone)}<span>${escape(p.suffix)}</span></div>
    ${p.note ? `<div class="annotation">${escape(p.note)}</div>` : ''}`)
  beat(0, '.stage', { '--arrival': 0 })
  beat(1, '.stage-body', { '--focus': 0 })
})
