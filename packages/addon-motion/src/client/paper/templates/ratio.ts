import { stat } from '../atoms.ts'
import { escape } from '../frame.ts'
import { stage } from './stage.ts'

interface Ratio {
  percent: number
  label: string
  remainder: string
  frame?: { heading: string, margin: number, slots: number }
}

// grid → share. Each cell is one percentage point. The two readouts use the same integer as the fill.
export default stage<Ratio>(({ percent, label, remainder, frame }, { draw, tone, beat }) => {
  // A frame can show the same ratio spatially, using the slide's own aspect ratio.
  if (frame && percent >= 65 && percent <= 89) {
    const slots = Array.from({ length: frame.slots }, (_, i) => `<span>${i+1}</span>`).join('')
    draw(`
      .plan { --split: 1; display: flex; justify-content: space-between; align-items: center; height: 100%; }
      .canvas { position: relative; width: 45cqw; aspect-ratio: 16/9; outline: 0.15cqw solid var(--c-line-strong); }
      .inset { position: absolute; inset: 9% ${Number(frame.margin)}% ${100-percent}%; border-inline: 0.12cqw dashed var(--c-line-strong);
        padding: 0 1.15cqw; font: 750 2.1cqw/1.1 var(--pm-font-site); }
      .slots { display: flex; justify-content: space-around; align-items: center; height: 72%; }
      .slots span { display: grid; place-items: center; width: 5cqw; height: 5cqw; color: var(--c-muted);
        background: var(--c-sunk); border-radius: 1.3cqw; font: 600 1.65cqw/1 var(--pm-font-mono); }
      .reserve { position: absolute; bottom: 0; width: 100%; height: ${100-percent}%; background: var(--atom-tone-soft);
        color: var(--atom-tone); font-size: 1.7cqw; display: grid; place-items: center;
        opacity: var(--split); transform: translateY(calc((1 - var(--split)) * 35%)); }
      .measure { width: 36cqw; display: grid; gap: 2.5cqh; }
      .measure div { display: flex; align-items: baseline; font-size: 2cqw; }
      .measure b { width: 13cqw; font: 780 3.4cqw/1.15 var(--pm-font-site); }
      .measure div:last-child { color: var(--atom-tone); opacity: var(--split); }
    `, `<div class="plan"><div class="canvas">
      <div class="inset">${escape(frame.heading)}<div class="slots">${slots}</div></div><div class="reserve">${escape(remainder)}</div>
      </div><div class="measure">
        <div><b>16:9</b>Canvas</div><div><b>${Number(frame.margin)}%</b>Side margins</div>
        <div><b>${Number(percent)}%</b>${escape(label)}</div><div><b>${100-percent}%</b>${escape(remainder)}</div>
      </div></div>`)
    beat(0, '.plan', { opacity: 0.35, yPercent: 5 })
    beat(1, '.plan', { '--split': 0 })
    return
  }
  const cells = Array.from({ length: 100 }, (_, i) =>
    `<i>${i < percent ? '<b></b>' : ''}</i>`).join('')
  draw(`
    .unknown { opacity: calc(1 - var(--share)); transform: translateY(calc(-100% * var(--share))); }
    .answer { transform: translateY(calc(100% - 100% * var(--share))); }
    .waffle b, .answer, .rest b { opacity: var(--share); }
    .ratio { --share: 1; display: grid; height: 100%; grid-template-columns: 43% 1fr; gap: 5cqw; align-items: center; }
    .waffle { width: 39cqh; aspect-ratio: 1; justify-self: center; display: grid;
      grid-template-columns: repeat(10, 1fr); grid-template-rows: repeat(10, 1fr); gap: 0.28cqw; }
    .waffle i, .key::before { border-radius: 0.36cqw; background: var(--c-line); }
    .waffle b { display: block; height: 100%; background: var(--atom-tone); border-radius: inherit; }
    .key { display: flex; align-items: center; gap: 0.9cqw; font-size: 2.45cqw; font-weight: 650; }
    .key::before { content: ''; width: 1.55cqw; height: 1.55cqw; }
    .main::before { background: var(--atom-tone); }
    .reading { display: grid; overflow: hidden; margin-block: 0.5cqh 1.7cqh; }
    .reading > * { grid-area: 1 / 1; }
    .rest { color: var(--c-muted); font-size: 2.05cqw; padding-top: 1.7cqh; border-top: 0.1cqw solid var(--c-line); }
  `, `<div class="ratio">
    <div class="waffle" aria-hidden="true">${cells}</div>
    <div>
      <div class="key main">${escape(label)}</div>
      <div class="reading">
        ${stat({ value: '?', unit: '%', size: 4.2, tone: 'muted', cls: 'unknown' })}
        ${stat({ value: percent, unit: '%', size: 4.2, tone, cls: 'answer' })}
      </div>
      <div class="key rest">${escape(remainder)}<b>${100 - percent}%</b></div>
    </div>
  </div>`)
  beat(0, '.ratio', { autoAlpha: 0 })
  beat(1, '.ratio', { '--share': 0 })
})
