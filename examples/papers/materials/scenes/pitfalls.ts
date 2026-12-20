// A static counterexample keeps the click available for the live demonstration.
const ink = 'var(--c-ink)'
const muted = 'var(--c-muted)'
const accent = 'var(--c-accent)'
const danger = 'var(--pm-color-danger)'

function diagram(label: string, body: string) {
  return `<svg viewBox="0 0 340 96" width="100%" height="100%" role="img" aria-label="${label}"
    font-family="var(--pm-font-sans)" font-size="17" font-weight="600" fill="${ink}" text-anchor="middle">
    ${body}</svg>`
}

function heatmap() {
  const scores = [[72, 65, 39, 54], [82, 91, 68, 72], [88, 77, 76, 68]]
  const cells = scores.map((row, i) => row.map((v, j) => {
    const picked = i === 1 && j === 1
    return `<g transform="translate(${113 + 33 * j} ${17 + 18 * i})">
      <rect width="32" height="17" rx="1" fill="${accent}" fill-opacity="${(v - 30) / 145}"
        stroke="${picked ? accent : 'none'}" stroke-width="1.4"/>
      <text x="16" y="11" font-weight="${picked ? 800 : 500}">${v}%</text></g>`
  }).join('')).join('')
  return diagram('A slide displays only a large matrix with the 91 percent cell outlined.', `
    <rect x="87" y="1.3" width="166" height="93.4" fill="var(--c-surface)" stroke="var(--c-line-strong)"/>
    <g font-size="8">
      ${['A', 'B', 'C', 'D'].map((s, i) => `<text x="${129 + i * 33}" y="14">Task ${s}</text>`).join('')}
      ${['A', 'B', 'C'].map((s, i) => `<text x="100" y="${28 + 18 * i}">${s}</text>`).join('')}
      ${cells}
    </g>`)
}

const label = (x: number, y: number, text: string, color = ink, size = 18) =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${color}">${text}</text>`

export function pitfall(key: string): string {
  switch (key) {
    case 'benchmark':
      return diagram('The bar axis begins at 60 percent and exaggerates the gap.', `
        <g text-anchor="end"><text x="84" y="27">Baseline</text><text x="84" y="59">Method B</text></g>
        <rect x="98" y="11" width="35.7" height="19" fill="${muted}"/>
        <rect x="98" y="43" width="141.1" height="19" fill="${accent}"/>
        <text x="298" y="27">64.2%</text><text x="298" y="59">76.6%</text>
        <path d="M98 6V69H268" fill="none" stroke="${muted}" stroke-width="1.5"/>
        <text x="98" y="88" fill="${danger}">60%</text><text x="268" y="88">80%</text>`)
    case 'heatmap':
      return heatmap()
    case 'ratio':
      return diagram('Labels overlap the bottom caption strip.', `<rect x="14" y="3" width="160" height="90" fill="none" stroke="${muted}"/>
        ${[43, 94, 145].map(x => `<rect x="${x - 15}" y="27" width="30" height="30" rx="6" fill="${muted}" opacity=".25"/>`).join('')}
        <path d="M58 42h21m30 0h21" stroke="${muted}" stroke-width="2"/>
        <rect x="14" y="82.2" width="160" height="10.8" fill="${danger}" fill-opacity=".32"/>
        ${[43, 94, 145].map((x, i) => label(x, 89, ['Ask', 'Test', 'Tell'][i]!, ink, 16)).join('')}
        <path d="M174 87H192L222 49" stroke="${danger}" stroke-width="2" fill="none"/>
        ${label(263, 45, 'Captions', danger)}`)
    case 'motion':
      return diagram('One click starts three staggered animations.', `${label(43, 54, '1 click')}<path d="M85 5v86" stroke="${muted}" stroke-width="2"/>
        ${['Fade', 'Move', 'Zoom'].map((name, i) =>
          `<rect x="${87 + 82 * i}" y="${5 + 30 * i}" width="79" height="26" rx="4" fill="var(--c-accent-soft)"/>
          ${label(127 + 82 * i, 24 + 30 * i, name, accent, 16)}`).join('')}`)
    default: throw new Error('No counterexample for ' + key)
  }
}
