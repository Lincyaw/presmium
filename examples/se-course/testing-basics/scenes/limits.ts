import { gsapScene } from '@lincyaw/addon-motion/scene'
import { ROLE, TYPE } from './theme.ts'

// Page `limits`: one program, one number line. The line gets its first tests, zooms out until the tests are three dots
// on an endless line, steps back while a second reason is drawn, and is cut into two regions by the program's condition.
// For integers `count` returns 0 when input > 0 and the input otherwise (checked by script over -1000..1000).
// Beats are fractions of their state (`T`); every move is at most 0.9 s (`D`).

const TESTS = [1, 3, 5]
const TRACE = [3, 2, 1, 0]

// The program, top left; it starts in the middle of the layer, where the page opens.
// A character of IBM Plex Mono; it holds at every screen scale only with `text-rendering: geometricPrecision` (below).
const MONO = 0.6 * TYPE.lead
const PROG = { x: 2, y: 2, w: 64, h: 37, opening: 18 }
const LINE_Y = (i: number) => PROG.y + 8 + i * 6.5
const CODE = ['<b>function</b> count(input) {', '  <b>while</b> (input &gt; 0)', '    input--;', '  <b>return</b> input;', '}']
const codeText = (s: string) => s.replaceAll('<b>', '<tspan class="lm-kw">').replaceAll('</b>', '</tspan>')

// The number line.
const AXIS = { y: 60, x0: 80, from: 4, to: 156, near: 8.6, far: 0.85, ticks: 90, labels: 8 }
const near = (i: number) => AXIS.x0 + i * AXIS.near
const far = (i: number) => AXIS.x0 + i * AXIS.far
const CUT = AXIS.x0 + AXIS.far / 2

const R = 72 // the right panel starts here
const RIGHT = 158
const ROW_Y = (j: number) => 11 + j * 9
const CHIP = { w: 9, h: 9, y: 30, x: (i: number) => R + i * 23.5 }
const FORK = { x: 76, y: 27, dx: 12, up: 16, down: 38, box: 114, boxW: 28, boxH: 9 }

const text = (x: number, y: number, body: string, cls = '') => `<text class="${cls}" x="${x}" y="${y}">${body}</text>`
const head = (x: number, y: number, turn = 0) => `<path class="lm-head" transform="translate(${x} ${y}) rotate(${turn})" d="M0 0l-2.4 -1.2v2.4z"/>`
const infinity = (x: number, y: number) => `<path class="lm-inf" transform="translate(${x} ${y})" d="M0 0C1.4 -2.1 3.8 -2.1 3.8 0C3.8 2.1 1.4 2.1 0 0C-1.4 -2.1 -3.8 -2.1 -3.8 0C-3.8 2.1 -1.4 2.1 0 0Z"/>`
const check = (x: number, y: number) => `<path class="lm-check" d="M${x} ${y - 1.5}l1.5 1.6 3 -3.6"/>`
const person = (x: number, y: number) => `<g transform="translate(${x} ${y}) scale(0.82)"><circle class="lm-icon" cx="0" cy="-1.9" r="1.5"/><path class="lm-icon" d="M-2.9 2.8C-2.9 -0.2 2.9 -0.2 2.9 2.8Z"/></g>`
const gear = (x: number, y: number) => `<g transform="translate(${x} ${y}) scale(0.82)">${Array.from({ length: 8 }, (_, i) => `<path class="lm-icon" transform="rotate(${i * 45})" d="M0 -2.2V-3.1"/>`).join('')}<circle class="lm-icon" r="2.1"/><circle class="lm-icon" r="0.7"/></g>`

export default gsapScene(({ root, gsap, at, durations, color }) => {
  const integers = (n: number) => Array.from({ length: 2 * n + 1 }, (_, i) => i - n)
  const ticks = integers(AXIS.ticks).map(i => `<path class="lm-tick" d="M${near(i)} ${AXIS.y - 1.3}v2.6"/>`).join('')
  const labels = integers(AXIS.labels).map(i => text(near(i), AXIS.y + 6.6, i < 0 ? `−${-i}` : `${i}`, `lm-small lm-mid lm-label${i === 0 ? ' lm-zero' : ' lm-far'}`)).join('')
  const rows = TESTS.map((t, j) => `<g class="lm-row"><g class="lm-call">${text(R, ROW_Y(j), 'count(', 'lm-code')}${text(R + 7 * MONO, ROW_Y(j), ')', 'lm-code')}</g>
    <g class="lm-result">${text(R + 26, ROW_Y(j), 'returns', 'lm-body lm-muted')}${text(R + 41, ROW_Y(j), '0', 'lm-code')}</g>${check(R + 48, ROW_Y(j) - 0.2)}</g>`).join('')
  const flying = TESTS.map(t => `<g class="lm-fly" data-behind><text class="lm-code">${t}</text></g>`).join('')
  const trace = TRACE.map((v, i) => `<g class="lm-step"><rect class="lm-chip" x="${CHIP.x(i)}" y="${CHIP.y}" width="${CHIP.w}" height="${CHIP.h}" rx="1.4"/>${text(CHIP.x(i) + CHIP.w / 2, CHIP.y + 6, `${v}`, 'lm-code lm-mid')}</g>`
    + (i === 0 ? '' : `<g class="lm-dec">${text(CHIP.x(i) - 7.3, CHIP.y + 3, 'input--', 'lm-mono lm-mid')}<path class="lm-arrow" d="M${CHIP.x(i) - 13.4} ${CHIP.y + 5.4}H${CHIP.x(i) - 2.4}"/>${head(CHIP.x(i) - 1, CHIP.y + 5.4)}</g>`)).join('')
  const outX = CHIP.x(3) + CHIP.w / 2
  const branch = (y: number, name: string, cls: string) => `<g class="${cls}"><path class="lm-path" d="M${FORK.x + FORK.dx + 18} ${FORK.y}h3.4V${y}H${FORK.box}"/>${cls === 'lm-off' ? head(FORK.box - 0.2, y) : ''}
    <rect class="lm-box" x="${FORK.box}" y="${y - FORK.boxH / 2}" width="${FORK.boxW}" height="${FORK.boxH}" rx="1.4"/>${text(FORK.box + FORK.boxW / 2, y + 1.1, name, 'lm-mono lm-mono-body lm-mid')}</g>`
  const regionText = (x: number, cond: string, ret: string, cls: string) => `<g class="lm-region ${cls}">${text(x, AXIS.y - 8.8, cond, 'lm-code lm-mid')}${text(x, AXIS.y + 12.4, ret, 'lm-lead lm-mid')}</g>`

  root.innerHTML = `
    <style>
      .lm { display: block; width: 100%; height: 100%; max-width: none; font-family: var(--pm-font-sans); font-variant-numeric: tabular-nums; text-rendering: geometricPrecision; }
      .lm svg { max-width: none; }
      .lm text { fill: ${ROLE.ink}; }
      .lm .lm-small { font-size: ${TYPE.small}px; fill: ${ROLE.muted}; }
      .lm .lm-body { font-size: ${TYPE.body}px; }
      .lm .lm-lead { font-size: ${TYPE.lead}px; }
      .lm .lm-strong { font-size: ${TYPE.lead}px; font-weight: 600; }
      .lm .lm-code { font: ${TYPE.lead}px var(--pm-font-mono); white-space: pre; }
      .lm .lm-mono { font: ${TYPE.small}px var(--pm-font-mono); fill: ${ROLE.muted}; white-space: pre; }
      .lm .lm-mono-body { font-size: ${TYPE.body}px; fill: ${ROLE.ink}; }
      .lm .lm-kw { fill: var(--pm-color-syntax-keyword); }
      .lm .lm-mid { text-anchor: middle; }
      .lm .lm-end { text-anchor: end; }
      .lm .lm-muted { fill: ${ROLE.muted}; }
      .lm .lm-ok { fill: ${ROLE.pass}; }
      .lm-panel { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.4; }
      .lm-mark { fill: ${ROLE.sunk}; }
      .lm-cond { fill: none; stroke: ${ROLE.outline}; stroke-width: 0.7; }
      .lm-chip { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.4; }
      .lm-out { stroke: ${ROLE.outline}; stroke-width: 0.6; }
      .lm-arrow, .lm-path { fill: none; stroke: ${ROLE.muted}; stroke-width: 0.4; }
      .lm-head { fill: ${ROLE.muted}; stroke: none; }
      .lm-axis { fill: none; stroke: ${ROLE.input}; stroke-width: 0.4; }
      .lm-axis-head { fill: ${ROLE.input}; }
      .lm-tick { fill: none; stroke: ${ROLE.input}; stroke-width: 0.25; }
      .lm-inf { fill: none; stroke: ${ROLE.ink}; stroke-width: 0.55; }
      .lm-disc { fill: ${ROLE.chosen}; }
      .lm-ripple { fill: none; stroke: ${ROLE.chosen}; stroke-width: 0.5; opacity: 0; }
      .lm-check { fill: none; stroke: ${ROLE.pass}; stroke-width: 0.8; stroke-linecap: round; stroke-linejoin: round; }
      .lm-lead-line { fill: none; stroke: ${ROLE.muted}; stroke-width: 0.25; }
      .lm-box { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.4; }
      .lm-off .lm-path, .lm-off .lm-box { stroke-dasharray: 1.2 1; }
      .lm-run-path { fill: none; stroke: ${ROLE.chosen}; stroke-width: 0.8; }
      .lm-run-box { fill: none; stroke: ${ROLE.chosen}; stroke-width: 0.7; }
      .lm-diamond { fill: ${ROLE.surface}; stroke: ${ROLE.input}; stroke-width: 0.4; stroke-linejoin: round; }
      .lm-rule { fill: none; stroke: var(--pm-color-line); stroke-width: 0.25; }
      .lm-left { fill: var(--pm-color-category-5-soft); stroke: var(--pm-color-category-5); stroke-width: 0.4; }
      .lm-right { fill: var(--pm-color-category-7-soft); stroke: var(--pm-color-category-7); stroke-width: 0.4; }
      .lm-cut { fill: none; stroke: ${ROLE.outline}; stroke-width: 0.6; }
      .lm-icon { fill: none; stroke: ${ROLE.muted}; stroke-width: 0.5; stroke-linecap: round; stroke-linejoin: round; }
    </style>
    <svg class="lm" viewBox="0 0 160 76" aria-hidden="true">
      <g class="lm-line">
        <rect class="lm-left" x="${CUT}" y="${AXIS.y - 5}" width="0" height="10" rx="0"/>
        <rect class="lm-right" x="${CUT}" y="${AXIS.y - 5}" width="0" height="10" rx="0"/>
        <g class="lm-scale"><svg x="${AXIS.from + 4}" y="0" width="${AXIS.to - AXIS.from - 8}" height="76" viewBox="${AXIS.from + 4} 0 ${AXIS.to - AXIS.from - 8} 76">${ticks}${labels}</svg></g>
        <path class="lm-axis" d="M${AXIS.from + 1.6} ${AXIS.y}H${AXIS.to - 1.6}"/>
        <g class="lm-axis-heads"><path class="lm-axis-head" d="M${AXIS.to} ${AXIS.y}l-2.8 -1.4v2.8z"/><path class="lm-axis-head" d="M${AXIS.from} ${AXIS.y}l2.8 -1.4v2.8z"/></g>
        <path class="lm-cut" d="M${CUT} ${AXIS.y - 10}V${AXIS.y + 9}"/>
        ${TESTS.map(t => `<g class="lm-test"><circle class="lm-ripple" cx="${near(t)}" cy="${AXIS.y}" r="1.6"/><circle class="lm-disc" cx="${near(t)}" cy="${AXIS.y}" r="0"/></g>`).join('')}
        <g class="lm-tested"><path class="lm-lead-line" d="M${far(3)} ${AXIS.y - 1.6}V${AXIS.y - 7.4}h2"/>${text(far(3) + 2.8, AXIS.y - 6.4, '3 tested', 'lm-body')}</g>
        <g class="lm-ends">${infinity(10, AXIS.y - 9.6)}<path class="lm-inf" d="M3.2 ${AXIS.y - 9.6}h2"/>${infinity(150, AXIS.y - 9.6)}</g>
        <g class="lm-many">${text(AXIS.x0, AXIS.y + 13, 'infinitely many possible inputs', 'lm-lead lm-mid')}</g>
        <g class="lm-sides">${text(CUT - 1.4, AXIS.y + 8.4, '0', 'lm-small lm-end')}${text(CUT + 1.4, AXIS.y + 8.4, '1', 'lm-small')}</g>
        ${regionText((AXIS.from + CUT) / 2, 'input &lt;= 0', 'returns input', 'lm-region-left')}
        ${regionText((AXIS.to + CUT) / 2, 'input &gt; 0', 'returns 0', 'lm-region-right')}
      </g>

      <g class="lm-prog">
        <rect class="lm-panel" x="${PROG.x}" y="${PROG.y}" width="${PROG.w}" height="${PROG.h}" rx="1.6"/>
        ${[1, 2, 3].map(i => `<rect class="lm-mark" x="${PROG.x + 1.4}" y="${LINE_Y(i) - 4.7}" width="${PROG.w - 2.8}" height="6.4" rx="0.8"/>`).join('')}
        ${CODE.map((c, i) => `<text class="lm-code" x="${PROG.x + 3.4}" y="${LINE_Y(i)}">${codeText(c)}</text>`).join('')}
        <path class="lm-cond" d="M${PROG.x + 3.4 + 9 * MONO} ${LINE_Y(1) + 1.7}h${9 * MONO}"/>
      </g>

      <g class="lm-run">
        <g class="lm-in">${text(CHIP.x(0), CHIP.y - 2.4, 'input', 'lm-small')}</g>
        ${trace}
        <g class="lm-return"><path class="lm-arrow" d="M${outX} ${CHIP.y + CHIP.h + 1}V${CHIP.y + 18.4}"/>${head(outX, CHIP.y + 20, 90)}${text(outX - 2, CHIP.y + 15.6, 'return input', 'lm-mono lm-end')}</g>
        <g class="lm-output"><rect class="lm-chip lm-out" x="${CHIP.x(3)}" y="${CHIP.y + 21}" width="${CHIP.w}" height="${CHIP.h}" rx="1.4"/>${text(outX, CHIP.y + 27, '0', 'lm-code lm-mid')}${text(CHIP.x(3) - 2, CHIP.y + 26.6, 'output', 'lm-small lm-end')}</g>
      </g>

      <g class="lm-rows">${rows}<g class="lm-sum">${text(R, ROW_Y(2) + 9.6, '3 tests, 3 pass', 'lm-lead lm-ok')}</g></g>
      ${flying}

      <g class="lm-claim">${text(R, 19, 'Testing cannot prove that a program', 'lm-strong')}${text(R, 26, 'does not have bugs', 'lm-strong')}</g>

      <g class="lm-fork">
        <text class="lm-mono lm-mono-body" x="${R}" y="7">value <tspan class="lm-kw">?</tspan> getResult1() <tspan class="lm-kw">:</tspan> getResult2()</text>
        ${text(FORK.x - 4, FORK.y - 4.4, 'one test', 'lm-small')}
        <path class="lm-path" d="M${FORK.x + 1.8} ${FORK.y}H${FORK.x + FORK.dx}"/>
        ${branch(FORK.up, 'getResult1()', 'lm-on')}${branch(FORK.down, 'getResult2()', 'lm-off')}
        ${text(FORK.x + FORK.dx + 20, FORK.up - 1.6, 'true', 'lm-small lm-end')}${text(FORK.x + FORK.dx + 20, FORK.down + 2.6, 'false', 'lm-small lm-end')}
        <path class="lm-run-path" d="M${FORK.x} ${FORK.y}H${FORK.x + FORK.dx}"/>
        <path class="lm-run-path" d="M${FORK.x + FORK.dx + 18} ${FORK.y}h3.4V${FORK.up}H${FORK.box}"/>
        <rect class="lm-run-box" x="${FORK.box}" y="${FORK.up - FORK.boxH / 2}" width="${FORK.boxW}" height="${FORK.boxH}" rx="1.4"/>
        <circle class="lm-disc lm-walker" cx="${FORK.x}" cy="${FORK.y}" r="1.6"/>
        <path class="lm-diamond" d="M${FORK.x + FORK.dx} ${FORK.y}l9 -6.4l9 6.4l-9 6.4z"/>${text(FORK.x + FORK.dx + 9, FORK.y + 1, 'value', 'lm-mono lm-mid')}
        <g class="lm-ran">${text(FORK.box + FORK.boxW + 2, FORK.up + 1, 'run', 'lm-small')}</g><g class="lm-notran">${text(FORK.box + FORK.boxW + 2, FORK.down + 1, 'not run', 'lm-small')}</g>
      </g>

      <g class="lm-sym">${text(R, 8.2, 'Analysis', 'lm-strong')}<path class="lm-rule" d="M${R} 11.2H${RIGHT}"/></g>
      <g class="lm-kind">${text(R, 16.8, 'symbolic execution is one kind', 'lm-lead')}</g>
      <g class="lm-cover">${text(R, 22.8, 'two regions cover every integer input', 'lm-lead')}</g>
      <g class="lm-who">${gear(R + 3.2, 29.2)}${text(R + 9, 30.4, 'automated:', 'lm-body lm-muted')}${text(R + 28, 30.4, 'program analysis', 'lm-strong')}</g>
      <g class="lm-who">${person(R + 3.2, 36.8)}${text(R + 9, 37.9, 'manual:', 'lm-body lm-muted')}${text(R + 28, 37.9, 'code reviews', 'lm-strong')}</g>
    </svg>`

  const q = (s: string) => [...root.querySelectorAll<SVGElement>(s)]
  const T = (k: number, f: number) => (at(k) + f * durations[k]!) / 1000
  const D = (k: number, f: number) => Math.min(0.9, f * durations[k]! / 1000)
  const tl = gsap.timeline()
  const ease = 'power3.inOut'

  gsap.set(q('.lm-prog, .lm-mark, .lm-cond, .lm-in, .lm-step, .lm-dec, .lm-return, .lm-output, .lm-scale, .lm-axis-heads, .lm-call, .lm-result, .lm-sum, .lm-fly, .lm-claim, .lm-fork, .lm-ran, .lm-notran, .lm-run-box, .lm-tested, .lm-ends, .lm-many, .lm-region, .lm-cut, .lm-sides, .lm-left, .lm-right, .lm-sym, .lm-kind, .lm-cover, .lm-who, .lm-axis, .lm-walker, .lm-check'), { opacity: 0 })
  gsap.set(q('.lm-prog'), { y: PROG.opening })
  gsap.set(q('.lm-axis'), { drawSVG: '50% 50%' })
  gsap.set(q('.lm-run-path, .lm-check'), { drawSVG: '0%' })
  gsap.set(q('.lm-fly'), { svgOrigin: '0 0' })

  const show = (s: string | SVGElement, k: number, f: number, from: { x?: number, y?: number } = {}, d = 0.12) =>
    tl.fromTo(typeof s === 'string' ? q(s) : s, { opacity: 0, ...from }, { opacity: 1, x: 0, y: 0, duration: D(k, d), ease: 'power2.out', immediateRender: false }, T(k, f))
  const hide = (s: string, k: number, f: number, d = 0.1) => tl.to(q(s), { opacity: 0, duration: D(k, d), ease: 'power1.in' }, T(k, f))
  const fade = (s: string | SVGElement, k: number, f: number, opacity: number, d = 0.08) => tl.to(typeof s === 'string' ? q(s) : s, { opacity, duration: D(k, d) }, T(k, f))

  // 0 code. The program runs once: each turn of the loop makes the next value.
  {
    const k = 0
    tl.to(q('.lm-prog'), { opacity: 1, duration: D(k, 0.14) }, T(k, 0.02))
    const steps = q('.lm-step'), decs = q('.lm-dec'), marks = q('.lm-mark')
    show('.lm-in', k, 0.18, {}, 0.1)
    show(steps[0]!, k, 0.18, { x: -3 }, 0.12)
    for (let i = 1; i < TRACE.length; i++) {
      const f = 0.3 + 0.14 * (i - 1)
      tl.to(marks.slice(0, 2), { opacity: 1, duration: D(k, 0.03) }, T(k, f))
      fade(decs[i - 1]!, k, f + 0.03, 1, 0.05)
      tl.to(steps[i]!, { opacity: 1, duration: D(k, 0.06) }, T(k, f + 0.06))
      tl.to(marks.slice(0, 2), { opacity: 0, duration: D(k, 0.03) }, T(k, f + 0.11))
    }
    fade(marks[2]!, k, 0.74, 1, 0.04)
    show('.lm-return', k, 0.77, { y: -2 }, 0.1)
    show('.lm-output', k, 0.83, { y: -3 }, 0.1)
    fade(marks[2]!, k, 0.95, 0, 0.04)
  }

  // 1 tests. The line draws; each tested input goes into a call of the program and comes back as a pass.
  {
    const k = 1
    hide('.lm-in, .lm-step, .lm-dec, .lm-return, .lm-output', k, 0, 0.08)
    tl.to(q('.lm-prog'), { y: 0, duration: D(k, 0.2), ease }, T(k, 0.04))
    tl.to(q('.lm-axis'), { opacity: 1, duration: 0.01 }, T(k, 0.16))
    tl.to(q('.lm-axis'), { drawSVG: '0% 100%', duration: D(k, 0.16), ease: 'power2.inOut' }, T(k, 0.16))
    fade('.lm-axis-heads', k, 0.29, 1, 0.04)
    tl.to(q('.lm-scale'), { opacity: 1, duration: D(k, 0.1) }, T(k, 0.26))
    TESTS.forEach((t, j) => {
      const f = 0.36 + 0.17 * j
      const [ripple, disc] = [...q('.lm-test')[j]!.children]
      const row = q('.lm-row')[j]!
      tl.to(disc!, { attr: { r: 1.6 }, duration: 0.24, ease: 'back.out(3)' }, T(k, f))
      tl.fromTo(ripple!, { opacity: 0.8, attr: { r: 1.6 } }, { opacity: 0, attr: { r: 4.4 }, duration: 0.36, ease: 'power2.out', immediateRender: false }, T(k, f))
      fade(row.querySelector<SVGElement>('.lm-call')!, k, f + 0.02, 1, 0.05)
      tl.set(q('.lm-fly')[j]!, { opacity: 1 }, T(k, f + 0.03))
      tl.fromTo(q('.lm-fly')[j]!, { x: near(t) - 0.8, y: AXIS.y - 2.8, scale: 0.64 }, { x: R + 6 * MONO, y: ROW_Y(j), scale: 1, duration: D(k, 0.17), ease, immediateRender: false }, T(k, f + 0.03))
      fade(row.querySelector<SVGElement>('.lm-result')!, k, f + 0.19, 1, 0.06)
      tl.to(row.querySelector('.lm-check')!, { opacity: 1, duration: 0.01 }, T(k, f + 0.23))
      tl.to(row.querySelector('.lm-check')!, { drawSVG: '100%', duration: D(k, 0.05) }, T(k, f + 0.23))
      tl.to(disc!, { fill: color('ok'), duration: D(k, 0.05) }, T(k, f + 0.22))
    })
    show('.lm-sum', k, 0.92, {}, 0.07)
  }

  // 2 infinite. The line zooms out: what was tested is three dots.
  {
    const k = 2
    hide('.lm-call, .lm-result, .lm-check, .lm-fly, .lm-sum', k, 0, 0.1)
    fade('.lm-far', k, 0.06, 0, 0.1)
    const zoom = { duration: D(k, 0.34), ease: 'power2.inOut' }
    q('.lm-tick').forEach((tick, n) => tl.to(tick, { x: far(n - AXIS.ticks) - near(n - AXIS.ticks), ...zoom }, T(k, 0.1)))
    q('.lm-far').forEach((label, n) => { const i = n - AXIS.labels + (n >= AXIS.labels ? 1 : 0); tl.to(label, { x: far(i) - near(i), ...zoom }, T(k, 0.1)) })
    q('.lm-test').forEach((test, j) => {
      tl.to(test, { x: far(TESTS[j]!) - near(TESTS[j]!), ...zoom }, T(k, 0.1))
      tl.to(test.lastElementChild!, { attr: { r: 0.72 }, ...zoom }, T(k, 0.1))
    })
    show('.lm-tested', k, 0.46, { y: 1.5 }, 0.12)
    show('.lm-ends', k, 0.56, {}, 0.1)
    show('.lm-many', k, 0.6, {}, 0.12)
    show('.lm-claim', k, 0.76, { x: -2 }, 0.18)
  }

  // 3 branch. A second reason: one test takes one of the two branches.
  {
    const k = 3
    hide('.lm-claim', k, 0, 0.1)
    fade('.lm-prog', k, 0.04, 0.3, 0.14)
    tl.to(q('.lm-line'), { opacity: 0.3, duration: D(k, 0.14) }, T(k, 0.04))
    tl.to(q('.lm-fork'), { opacity: 1, duration: D(k, 0.16) }, T(k, 0.16))
    const walker = q('.lm-walker'), [first, second] = q('.lm-run-path')
    tl.to(walker, { opacity: 1, duration: D(k, 0.06) }, T(k, 0.34))
    const go = (f: number, d: number, to: { x?: number, y?: number }, e = 'none') => tl.to(walker, { ...to, duration: d * durations[k]! / 1000, ease: e }, T(k, f))
    const join = FORK.x + FORK.dx + 21.4 - FORK.x, up = FORK.up - FORK.y
    tl.to(first!, { drawSVG: '100%', duration: 0.1 * durations[k]! / 1000, ease: 'none' }, T(k, 0.42))
    go(0.42, 0.1, { x: FORK.dx })
    go(0.52, 0.1, { x: FORK.dx + 18 })
    // The walk along the branch: 3.4 right, 11 up, 14.2 right, each at the same speed.
    const legs = [3.4, -up, FORK.box - FORK.x - join], whole = legs.reduce((a, b) => a + b, 0), part = (l: number) => 0.24 * l / whole
    tl.to(second!, { drawSVG: '100%', duration: 0.24 * durations[k]! / 1000, ease: 'none' }, T(k, 0.62))
    go(0.62, part(legs[0]!), { x: join })
    go(0.62 + part(legs[0]!), part(legs[1]!), { y: up })
    go(0.62 + part(legs[0]! + legs[1]!), part(legs[2]!), { x: FORK.box - FORK.x })
    fade('.lm-run-box', k, 0.86, 1, 0.04)
    fade('.lm-ran', k, 0.88, 1, 0.05)
    fade('.lm-notran', k, 0.93, 1, 0.05)
  }

  // 4 analysis. The condition of the program cuts the line into two regions.
  {
    const k = 4
    hide('.lm-fork', k, 0, 0.1)
    fade('.lm-prog', k, 0.06, 1, 0.12)
    tl.to(q('.lm-line'), { opacity: 1, duration: D(k, 0.12) }, T(k, 0.06))
    hide('.lm-many', k, 0.06, 0.08)
    show('.lm-sym', k, 0.12, { x: -2 }, 0.08)
    fade('.lm-zero', k, 0.2, 0, 0.06)
    fade('.lm-cond', k, 0.2, 1, 0.08)
    tl.set(q('.lm-cut'), { opacity: 1 }, T(k, 0.28))
    tl.fromTo(q('.lm-cut'), { drawSVG: '0%' }, { drawSVG: '100%', duration: D(k, 0.12), ease: 'power2.inOut', immediateRender: false }, T(k, 0.28))
    fade('.lm-sides', k, 0.36, 1, 0.06)
    const widen = (cls: string, f: number, x: number, width: number) => {
      tl.set(q(cls), { opacity: 1 }, T(k, f))
      tl.to(q(cls), { attr: { x, width }, duration: D(k, 0.18), ease: 'power2.out' }, T(k, f))
    }
    widen('.lm-right', 0.38, CUT, AXIS.to - CUT)
    show('.lm-region-right', k, 0.46, {}, 0.1)
    widen('.lm-left', 0.54, AXIS.from, CUT - AXIS.from)
    show('.lm-region-left', k, 0.62, {}, 0.1)
    show('.lm-kind', k, 0.72, { x: -2 }, 0.07)
    show('.lm-cover', k, 0.78, { x: -2 }, 0.07)
    q('.lm-who').forEach((w, i) => show(w, k, 0.85 + 0.06 * i, { x: -2 }, 0.08))
  }
  return tl
})
