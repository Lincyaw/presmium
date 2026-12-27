import { escape } from './frame.ts'

export interface FocusRegion { x: number, y: number, width: number, height: number }

/** Put the frame behind the SVG marks. One inherited --progress moves and resizes it. */
export function focusFrame(from: FocusRegion, to: FocusRegion = from) {
  const dimensions = (['x', 'y', 'width', 'height'] as const).map(k =>
    `${k}:calc(${from[k]}px + ${to[k] - from[k]}px * var(--progress, 1))`).join(';')
  return `<rect aria-hidden="true" rx="8" style="${dimensions}"
    fill="var(--atom-tone-soft, var(--c-accent-soft))" stroke="var(--atom-tone, var(--c-accent))" stroke-width="2.5"/>`
}

/** A 444 × 173 SVG fragment. The first column names the row. Values share a right edge. */
export function evidenceTable(columns: string[], rows: string[][], from: number, to: number): string {
  if (rows.some(row => row.length !== columns.length)) throw new RangeError('table needs one value per column')
  if (!rows[from] || !rows[to]) throw new RangeError('table.from and table.to must index a row')
  const width = 444 / columns.length, height = 126 / rows.length
  const region = (row: number) => ({ x: 2, y: 46 + height * row, width: 440, height: height - 5 })
  const cells = (values: string[], y: number, header = false) => values.map((value, i) => {
    const x = i ? width * (i + 1) - 13 : 13
    const size = Math.min(header ? 22 : 23, (width - 24) / (0.57 * value.length))
    return `<text x="${x}" y="${y}" text-anchor="${i ? 'end' : 'start'}"
      fill="var(--c-${header ? 'muted' : 'ink'})" font-size="${size}" font-weight="${header ? 610 : 570}">${escape(value)}</text>`
  }).join('')
  return `<g style="font-variant-numeric:tabular-nums">
    ${cells(columns, 28, true)}
    <path d="M2 40H442" stroke="var(--c-line-strong)" stroke-width="2"/>
    ${focusFrame(region(from), region(to))}
    ${rows.map((row, i) => cells(row, 51 + (i + 0.5) * height)).join('')}
  </g>`
}

// The explanation rides the focus transition. A single-line or wrapped note stays in its slot.
export const FOCUS_CSS = `
  .focus-stage { --remaining: 0; --progress: calc(1 - var(--remaining)); height: 100%; display: grid; }
  .focus-stage svg { display: block; width: 100%; height: 100%; }
  .focus-notes { overflow: hidden; }
  .focus-notes > div { height: 100%; display: grid; align-content: center; gap: 1.6cqh; font-size: 2.25cqw;
    line-height: 1.28; transform: translateY(calc(-100% * var(--progress))); text-wrap: pretty; }
  .focus-notes b { font-size: 3cqw; color: var(--atom-tone); }
`

export function focusNotes(before: string, after: string, labels?: [string, string]) {
  return `<div class="focus-notes">${[before, after].map((note, i) =>
    `<div>${labels ? `<b>${escape(labels[i]!)}</b>` : ''}<span>${escape(note)}</span></div>`).join('')}</div>`
}
