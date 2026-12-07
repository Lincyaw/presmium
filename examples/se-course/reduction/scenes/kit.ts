// Shared drawing vocabulary for this lecture. Coordinates are SVG user units.
export const TYPE = { small: 2.8, body: 3.4, lead: 4.4, big: 8 }
export const ROLE = { ink: 'var(--pm-color-ink)', muted: 'var(--pm-color-muted)', line: 'var(--pm-color-line-strong)', accent: 'var(--pm-color-accent)', soft: 'var(--pm-color-accent-soft)', failure: 'var(--pm-color-danger)', pass: 'var(--pm-color-ok)', surface: 'var(--pm-color-surface)', sunk: 'var(--pm-color-sunk)' }
export const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
export const text = (x: number, y: number, s: string, size = TYPE.body, fill = ROLE.ink, extra = '') => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`
export const rect = (x: number, y: number, w: number, h: number, fill = ROLE.surface, stroke = ROLE.line, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.4" fill="${fill}" stroke="${stroke}" stroke-width="0.35" ${extra}/>`
export const arrow = (x1: number, y1: number, x2: number, y2: number, fill = ROLE.muted, extra = '') => `<g ${extra}><path d="M${x1} ${y1}L${x2} ${y2}" fill="none" stroke="${fill}" stroke-width="0.45"/><path d="M-2 -1.2L0 0L-2 1.2" fill="none" stroke="${fill}" stroke-width="0.45" transform="translate(${x2} ${y2}) rotate(${Math.atan2(y2-y1,x2-x1)*180/Math.PI})"/></g>`
export const frame = (body: string) => `<svg class="rd" viewBox="0 0 160 76" role="img" style="display:block;width:100%;height:100%;font-family:var(--pm-font-sans);font-variant-numeric:tabular-nums">${body}</svg>`
export const cellX = (i: number, count = 8) => 8 + i * (120 / count)
export const MONO = 'font-family="var(--pm-font-mono)" xml:space="preserve"'
/** One character per <text>, 0.61 em apart (a fallback mono font is slightly wider than 0.6 em). Kept characters (class `<cls>-k`) are accent, removed ones (`<cls>-r`) muted. */
export const charRow = (cls: string, x: number, y: number, s: string, size: number, kept: (i: number) => boolean = () => true, only?: 'k' | 'r') =>
  [...s].map((ch, i) => only && (only === 'k') !== kept(i) ? '' : `<text class="${cls} ${cls}-${kept(i) ? 'k' : 'r'}" x="${(x + i * size * 0.61).toFixed(2)}" y="${y}" font-size="${size}" fill="${kept(i) ? ROLE.accent : ROLE.muted}" ${kept(i) ? 'font-weight="600"' : 'opacity="0.6"'} ${MONO}>${esc(ch)}</text>`).join('')
/** A block that is kept (solid accent) or removed (sunk). */
export const block = (x: number, y: number, w: number, h: number, label: string, kept: boolean, size = TYPE.small) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="${kept ? ROLE.accent : ROLE.sunk}" stroke="${kept ? ROLE.accent : ROLE.line}" stroke-width="0.3"/>${label ? `<text x="${x + w / 2}" y="${y + h / 2 + size * 0.36}" font-size="${size}" fill="${kept ? ROLE.surface : ROLE.muted}" text-anchor="middle">${esc(label)}</text>` : ''}`
