// One 64-unit drawing grid for the five objects in this guide.
const drawings = {
  brief: `<path d="M11 6H41L54 19V58H11Z M41 6V19H54"/>
    <path d="M20 18H30V25H20Z" fill="currentColor" stroke="none"/><path d="M20 35H45M20 45H37"/>`,
  skill: `<rect x="10" y="9" width="44" height="49" rx="6"/>
    <path d="M19 24l4 4 7-9M19 43l4 4 7-9M36 24h9M36 43h9"/>`,
  agent: `<rect x="7" y="16" width="50" height="39" rx="10"/>
    <path d="M32 7V16M21 30v5M43 30v5M25 44h14"/><circle cx="32" cy="6" r="2"/>`,
  slide: `<rect x="4" y="11" width="56" height="42" rx="5"/>
    <path d="M13 21h27M14 43V34M23 43V28M32 43V37M42 32h9M42 40h6"/>`,
  check: `<circle cx="27" cy="27" r="21"/><path d="M43 43L57 57M15 27l8 8 16-17"/>`,
}

export type SymbolKind = keyof typeof drawings
export function symbol(kind: SymbolKind, x: number, y: number, size: number, color = 'var(--c-ink)') {
  return `<g transform="translate(${x-size/2} ${y-size/2}) scale(${size/64})" color="${color}" fill="none"
    stroke="currentColor" stroke-width="3.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${drawings[kind]}</g>`
}
