// Reusable scene fragments. Include PART_CSS once in frame(), or use the template stage.
import { ATOM_CSS, type Tone } from './atoms.ts'
import { escape } from './frame.ts'
import { icon, type IconName } from './icons.ts'

export const PART_CSS = `${ATOM_CSS}
  .part-node { display: grid; justify-items: center; gap: 1cqh; text-align: center; }
  .part-node .ic { font-size: 4.6cqw; color: var(--atom-tone); padding: 1.35cqw; box-sizing: content-box;
    background: var(--atom-tone-soft); border-radius: 32%; }
  .part-node b { font-size: 2.35cqw; }
  .part-node span { font-size: 1.7cqw; color: var(--c-muted); }
  .part-link { width: 100%; height: auto; display: block; color: var(--atom-tone); }
  .part-mark { position: relative; isolation: isolate; display: inline-block; color: var(--atom-tone); }
  .part-mark i { position: absolute; inset: 52% -0.06em 0; z-index: -1; background: var(--atom-tone-soft); transform: skewX(-8deg); }
  .part-meter { height: 2.2cqw; background: var(--c-sunk); border-radius: 0.4cqw; overflow: hidden; }
  .part-meter i { display: block; height: 100%; background: var(--atom-tone); transform-origin: left; }
  .part-delta { display: inline-flex; gap: 0.4em; align-items: baseline; font-weight: 750; color: var(--atom-tone);
    font-variant-numeric: tabular-nums; white-space: nowrap; }
  .part-delta small { font-weight: 600; font-size: 0.55em; }
`

export interface NodeLabel { icon: IconName, label: string, detail?: string }

export function node({ icon: name, label, detail }: NodeLabel, tone: Tone = 'accent') {
  return `<div class="part-node atom-tone-${escape(tone)}">${icon(name)}<b>${escape(label)}</b>${detail ? `<span>${escape(detail)}</span>` : ''}</div>`
}

export function link(tone: Tone = 'muted') {
  return `<svg class="part-link atom-tone-${escape(tone)}" viewBox="0 0 60 16" fill="none" stroke="currentColor"
    stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 8H57M50 1L57 8L50 15"/></svg>`
}

export function mark(text: string, tone: Tone = 'accent') {
  return `<span class="part-mark atom-tone-${escape(tone)}"><i></i>${escape(text)}</span>`
}

export function meter(value: number, max: number, tone: Tone = 'accent') {
  const percent = max > 0 ? 100 * Math.max(0, Math.min(1, value / max)) : 0
  return `<div class="part-meter atom-tone-${escape(tone)}"><i style="width:${percent}%"></i></div>`
}

/** Absolute change. The unit is explicit so a percentage point is never inferred from a percent. */
export function delta(from: number, to: number, unit: string, decimals = 1, tone: Tone = 'accent') {
  const n = Number((to - from).toFixed(decimals))
  return `<span class="part-delta atom-tone-${escape(tone)}">${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(n).toFixed(decimals)}<small>${escape(unit)}</small></span>`
}
