// The museum example uses a 64-unit drawing grid. The glyphs can also be used without the lesson frame.
const outlines = {
  question: `<path d="M14 9H50Q59 9 59 18V39Q59 48 50 48H30L15 58V48H14Q5 48 5 39V18Q5 9 14 9Z"/>
    <path d="M25 24C25 15 40 15 40 24C40 30 32 29 32 34"/><circle cx="32" cy="41" r="2" fill="currentColor" stroke="none"/>`,
  passage: `<path d="M11 6H41L54 19V58H11Z M41 6V19H54"/>
    <path d="M20 18H30V25H20Z" fill="currentColor" stroke="none"/><path d="M20 35H45M20 45H37"/>`,
  gate: `<rect x="6" y="11" width="52" height="45" rx="7"/><path d="M6 24H58M18 6V16M46 6V16"/>
    <path d="M18 31H46L36 41V47L29 50V41Z" fill="currentColor" stroke="none"/>`,
  answer: `<circle cx="32" cy="32" r="26"/><path d="M32 16V32L43 39"/><circle cx="32" cy="32" r="3" fill="currentColor" stroke="none"/>`,
}

export type MuseumKind = keyof typeof outlines

export function museum(kind: MuseumKind, x: number, y: number, size: number, color = 'var(--c-ink)'): string {
  return `<g transform="translate(${x - size / 2} ${y - size / 2}) scale(${size / 64})"
    color="${color}" fill="none" stroke="currentColor" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round"
    aria-hidden="true">${outlines[kind]}</g>`
}
