// Shared geometry and source data. Coordinator-owned.
export const TYPE = { small: 2.8, body: 3.2, lead: 4.2, big: 7 }
export const ROLE = { ink: 'var(--pm-color-ink)', muted: 'var(--pm-color-muted)', surface: 'var(--pm-color-surface)', sunk: 'var(--pm-color-sunk)', line: 'var(--pm-color-line-strong)', current: 'var(--pm-color-accent)', concrete: 'var(--pm-color-category-1)', symbolic: 'var(--pm-color-category-2)', pass: 'var(--pm-color-ok)', error: 'var(--pm-color-danger)', warning: 'var(--pm-color-warn)' }
export const PROGRAM = ['int foo(int v) { return 2*v; }', 'void test_me(int x, int y) {', '  int z = foo(y);', '  if (z == x)', '    if (x > y + 10)', '      ERROR;', '}']
export const SEEDS = [{ x: 22, y: 7, z: 14 }, { x: 2, y: 1, z: 2 }, { x: 30, y: 15, z: 30 }]
export const esc = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
export const text = (x: number, y: number, s: string, cls = '', size = TYPE.body) => `<text x="${x}" y="${y}" class="${cls}" font-size="${size}">${esc(s)}</text>`
export const box = (x: number, y: number, w: number, h: number, cls = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.6" class="se-box ${cls}"/>`
export const edge = (d: string, cls = '') => `<path d="${d}" class="se-edge ${cls}"/>`
export const codePanel = (lines = PROGRAM, x = 2, y = 10, w = 64) => `<g class="se-program">${box(x, y, w, lines.length * 6.4 + 6)}${lines.map((s, i) => text(x + 3, y + 6 + i * 6.4, s, `se-code se-line-${i}`, TYPE.small)).join('')}</g>`
export const frame = (body: string, name: string) => `<style>
.se-${name}{display:block;width:100%;height:100%;max-width:none;font-family:var(--pm-font-sans);font-variant-numeric:tabular-nums}
.se-${name} text{fill:${ROLE.ink}} .se-${name} .se-box{fill:${ROLE.surface};stroke:${ROLE.line};stroke-width:.3}
.se-${name} .se-edge{fill:none;stroke:${ROLE.line};stroke-width:.45;stroke-linecap:round;stroke-linejoin:round}
.se-${name} .se-code{font-family:var(--pm-font-mono);white-space:pre}
.se-${name} .se-muted{fill:${ROLE.muted}} .se-${name} .se-accent{fill:${ROLE.current}}
.se-${name} .se-concrete{fill:${ROLE.concrete}} .se-${name} .se-symbolic{fill:${ROLE.symbolic}}
.se-${name} .se-ok{fill:${ROLE.pass}} .se-${name} .se-danger{fill:${ROLE.error}}
.se-${name} .se-warn{fill:${ROLE.warning}} .se-${name} .se-mid{text-anchor:middle}
.se-${name} .se-end{text-anchor:end} .se-${name} .se-bold{font-weight:600}
</style><svg class="se-${name}" viewBox="0 0 160 76" role="img" aria-label="${name.replaceAll('-', ' ')}">${body}</svg>`
