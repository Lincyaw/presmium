import { escape } from './frame.ts'

// Line icons for paper-promotion frames: 48-unit boxes drawn in currentColor with a 3-unit round-ended stroke, so an
// icon takes the colour and (through .ic) the size of the text around it. Every icon is a concept (doc, gate, verdict)
// rather than one paper's object, so the same set reads the same way in every film. No fills, no ids, no bitmaps.

export const ICONS = {
  doc: '<path d="M13 6h14l9 9v27H13z"/><path d="M27 6v9h9"/><path d="M19 26h11M19 33h7"/>',
  quote: '<path d="M20 16h-8v10h6c0 4-2 6-5 7"/><path d="M34 16h-8v10h6c0 4-2 6-5 7"/>',
  checklist: '<path d="M8 14l4 4 8-9"/><path d="M25 15h15"/><path d="M8 26l4 4 8-9"/><path d="M25 27h15"/><path d="M8 38l4 4 8-9"/><path d="M25 39h15"/>',
  check: '<path d="M10 25l9 9 19-23"/>',
  cross: '<path d="M13 13l22 22M35 13L13 35"/>',
  gate: '<path d="M8 40V10h32v30"/><path d="M8 18h32"/><path d="M18 40V30h12v10"/>',
  agent: '<rect x="6" y="8" width="36" height="26" rx="4"/><path d="M14 17l6 5-6 5"/><path d="M25 27h9"/><path d="M16 40h16"/>',
  scenario: '<rect x="8" y="10" width="22" height="7" rx="3.5"/><rect x="8" y="21" width="32" height="7" rx="3.5"/><rect x="8" y="32" width="26" height="7" rx="3.5"/>',
  witness: '<path d="M7 24h13"/><path d="M20 24l11-11h10"/><path d="M20 24l11 11h10"/><path d="M36 9l5 4-5 4"/><path d="M36 31l5 4-5 4"/>',
  verdict: '<circle cx="24" cy="22" r="14"/><path d="M17.5 22l4.5 4.5 9-9.5"/><path d="M15 34l-2 10 11-5 11 5-2-10"/>',
  bars: '<path d="M8 40V8"/><path d="M8 40h32"/><path d="M16 40V27M24 40V17M32 40V23"/>',
  funnel: '<path d="M6 10h36L28 25v11l-8 4V25z"/>',
  clock: '<circle cx="24" cy="24" r="16"/><path d="M24 14v10l7 5"/>',
  warning: '<path d="M24 6L44 40H4z"/><path d="M24 18v10"/><path d="M24 34v1"/>',
  question: '<circle cx="24" cy="24" r="16"/><path d="M18 19a6 6 0 1 1 10 4c-2 1.5-4 3-4 6"/><path d="M24 35v1"/>',
  bulb: '<path d="M18 35h12"/><path d="M20 41h8"/><path d="M24 5a13 13 0 0 0-7 24c2 1.5 3 3.5 3 5h8c0-1.5 1-3.5 3-5A13 13 0 0 0 24 5z"/>',
  link: '<path d="M20 28a8 8 0 0 0 11.3 0l6-6a8 8 0 0 0-11.3-11.3l-3 3"/><path d="M28 20a8 8 0 0 0-11.3 0l-6 6a8 8 0 0 0 11.3 11.3l3-3"/>',
  layers: '<path d="M24 6l18 10-18 10L6 16z"/><path d="M6 26l18 10 18-10"/><path d="M6 34l18 10 18-10"/>',
  target: '<circle cx="24" cy="24" r="16"/><circle cx="24" cy="24" r="8"/><circle cx="24" cy="24" r="1.5"/>',
  search: '<circle cx="20" cy="20" r="12"/><path d="M29 29l12 12"/>',
  book: '<path d="M8 10c6 0 11 1 16 4 5-3 10-4 16-4v26c-6 0-11 1-16 4-5-3-10-4-16-4z"/><path d="M24 14v26"/>',
  spark: '<path d="M24 5l4 14 15 5-15 5-4 14-4-14-15-5 15-5z"/>',
  play: '<path d="M16 9l22 15-22 15z"/>',
  arrow: '<path d="M6 24h30"/><path d="M26 12l12 12-12 12"/>',
  split: '<path d="M8 12h10l10 12h12"/><path d="M8 36h10l6-7"/>',
  flip: '<path d="M8 16h30l-7-7"/><path d="M40 32H10l7 7"/>',
  grid: '<rect x="8" y="8" width="32" height="32" rx="4"/><path d="M8 24h32M24 8v32"/>',
  code: '<path d="M18 14l-10 10 10 10"/><path d="M30 14l10 10-10 10"/>',
  data: '<ellipse cx="24" cy="12" rx="14" ry="5"/><path d="M10 12v24c0 3 6 5 14 5s14-2 14-5V12"/><path d="M10 24c0 3 6 5 14 5s14-2 14-5"/>',
  people: '<circle cx="18" cy="17" r="6"/><path d="M5 41c0-7 6-12 13-12s13 5 13 12"/><circle cx="34" cy="20" r="5"/><path d="M33 29c6 1 10 5 10 12"/>',
  shield: '<path d="M24 6l14 5v12c0 9-6 15-14 19-8-4-14-10-14-19V11z"/>',
  flag: '<path d="M13 42V7"/><path d="M13 10h22l-5 7 5 7H13"/>',
  info: '<circle cx="24" cy="24" r="16"/><path d="M24 22v10"/><path d="M24 15v1"/>',
  loop: '<path d="M12 20a12 12 0 0 1 20-8l4 4"/><path d="M36 8v8h-8"/><path d="M36 28a12 12 0 0 1-20 8l-4-4"/><path d="M12 40v-8h8"/>',
  chat: '<path d="M8 10h32v22H22l-10 8v-8H8z"/>',
  list: '<path d="M8 13h2M18 13h22M8 24h2M18 24h22M8 35h2M18 35h22"/>',
} as const

export type IconName = keyof typeof ICONS

/** The named icon as an inline SVG; `.ic` (in ICON_CSS) sizes it to 1em and it takes the colour of its text. */
export function icon(name: IconName, cls = ''): string {
  const body = Object.hasOwn(ICONS, name) ? ICONS[name] : undefined
  if (!body) return ''
  return `<svg class="ic${cls ? ` ${escape(cls)}` : ''}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`
}

export const ICON_CSS = `.ic { width: 1em; height: 1em; flex: none; display: inline-block; vertical-align: -0.12em; }`
