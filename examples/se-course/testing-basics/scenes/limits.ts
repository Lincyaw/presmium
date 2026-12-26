import { gsapScene } from '@lincyaw/addon-motion/scene'
import { clicks } from './clicks.ts'
import { ROLE, TYPE } from './theme.ts'

// Keep the three passing tests in view when adding the counterexample.
const tests = [1, 3, 5, -1]
const atInput = (n: number) => 80 + 11 * n
const label = (n: number) => String(n).replace('-', '−')
const program = ['function count(input) {', '  while (input &gt; 0)', '    input--;', '  return input;', '}']

export default gsapScene(ctx => {
  const rows = tests.map((n, i) => {
    const result = n > 0 ? 0 : n
    const pass = result === 0
    const y = 18 + i * 8
    const tone = pass ? ROLE.pass : ROLE.failure
    return `<g class="${pass ? 'lm-pass' : 'lm-fail'}">
      <text x="76" y="${y}">count(${label(n)})</text>
      <text x="116" y="${y}">${label(result)}</text>
      <text x="138" y="${y}" fill="${tone}" font-weight="600">${pass ? 'Pass' : 'Fail'}</text>
      <circle cx="${atInput(n)}" cy="60" r="2" fill="${tone}"/>
    </g>`
  }).join('')
  ctx.root.innerHTML = `
    <svg viewBox="0 0 160 76" width="100%" height="100%" fill="${ROLE.ink}" font-family="var(--pm-font-sans)" font-size="${TYPE.lead}" aria-hidden="true">
      <rect x="2" y="3" width="68" height="42" rx="2" fill="${ROLE.sunk}"/>
      <rect class="lm-guard" x="6" y="14" width="54" height="7" rx="1" fill="var(--pm-color-accent-soft)"/>
      <g font-family="var(--pm-font-mono)" style="white-space:pre">${program.map((line, i) =>
        `<text x="7" y="${11 + i * 7.3}">${line}</text>`).join('')}</g>
      <text x="76" y="8" font-weight="600">Expected: 0 for every integer</text>
      <g class="lm-trace">
        <text x="76" y="23" fill="${ROLE.muted}">count(3)</text>
        <text x="76" y="36" font-size="${TYPE.big}">3 → 2 → 1 → 0</text>
      </g>
      <g class="lm-axis">
        <path d="M4 60H156m-3 -1.5 3 1.5 -3 1.5M7 58.5 4 60 7 61.5" stroke="${ROLE.muted}" stroke-width=".45" fill="none"/>
        ${Array.from({ length: 13 }, (_, i) => `<path d="M${atInput(i - 6)} 59v2" stroke="${ROLE.muted}" stroke-width=".4"/>
          <text x="${atInput(i - 6)}" y="67" text-anchor="middle" font-size="${TYPE.body}">${label(i - 6)}</text>`).join('')}
      </g>
      <g class="lm-missing">
        <path d="M9 55v-2h75v2" stroke="${ROLE.chosen}" stroke-width=".55" fill="none"/>
        <text x="46" y="51" text-anchor="middle" fill="${ROLE.chosen}">No tests at or below 0</text>
      </g>
      <g class="lm-regions" text-anchor="middle">
        <path d="M85.5 48v22" stroke="${ROLE.ink}" stroke-width=".5"/>
        <text x="43" y="53">input ≤ 0 → return input</text>
        <text x="122" y="53">input &gt; 0 → return 0</text>
      </g>
      ${rows}
    </svg>`
  const { tl, swap, show } = clicks(ctx)
  swap(1, '.lm-trace', '.lm-pass')
  show(1, '.lm-axis')
  show(2, '.lm-missing')
  swap(3, '.lm-missing', '.lm-fail')
  show(4, '.lm-guard, .lm-regions')
  return tl
})
