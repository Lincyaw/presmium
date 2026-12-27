import { accent, at, bg, box, circle, ink, muted, path, show, soft, tint, txt } from './diagram.ts'

// An input, an operation and its acceptance check stay recognizable in the closing overview.
export const given = box(-51, -33, 82, 94, soft, 7)
  + `<rect x="-34" y="-55" width="82" height="96" rx="7" fill="${bg}" stroke="${ink}" stroke-width="5"/>`
  + path('M-16 -30H19M-16 -8H30M-16 14H8', accent, 6)
export const operation = path('M-47 -34H-21C8 -34 -8 0 18 0H48M-47 0H18M-47 34H-21C8 34 -8 0 18 0', ink, 5)
  + [-34, 0, 34].map(y => circle(-47, y, 10, accent)).join('') + circle(48, 0, 15, accent)
export const check = circle(0, 0, 54, soft) + path('M-27 0L-7 22L29 -22', accent, 9)
export const pending = `<circle r="51" stroke="${muted}" stroke-width="4" stroke-dasharray="9 9" fill="${bg}"/>`
  + path('M-15 -15C-13 -35 18 -34 17 -15C17 -2 0 -4 0 11', muted, 6) + circle(0, 26, 4, muted)

export interface Comparison {
  rows: { label: string, value: number }[]
  unit?: string
  maximum?: number
}

// Both views measure from zero. In the recap the click variables are absent and the bars stay complete.
export function comparison({ rows, unit = '', maximum }: Comparison, width: number, pitch: number) {
  const limit = Math.max(maximum ?? (unit === '%' ? 100 : 1), ...rows.map(row => row.value))
  const decimals = Math.max(...rows.map(({ value }) => String(value).split('.')[1]?.length ?? 0))
  const numbers = rows.map(({ value }) => (String(value).includes('e') ? String(value) : value.toFixed(decimals)) + unit)
  return rows.map(({ label, value }, i) => {
    const color = i ? accent : muted
    const progress = i ? 'var(--comparison, 1)' : 'var(--baseline, 1)'
    const amount = numbers[i]!
    const right = Math.min(width * 0.45, Math.max(105, amount.length * 24))
    return at(0, i * pitch, show(progress,
      `<g data-width="${width - right - 15}">${txt(0, 0, label, 34, ink, 650)}</g>
       <g data-width="${right}">${txt(width, 0, amount, 37, color, 750, 'end')}</g>
       ${box(0, 22, width, 35, tint, 6)}
       <g style="transform:scaleX(${progress})">${box(0, 22, width * (value / limit), 35, color, 6)}</g>`))
  }).join('')
}
