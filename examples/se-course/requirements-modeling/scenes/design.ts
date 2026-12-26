import { gsapScene } from '@lincyaw/addon-motion/scene'
import { frame, text, card, tile, code, verbs, TYPE, ROLE } from './kit.ts'

// Page 8: system design (components joined by connectors), detailed design inside one component, then the map
// example: the lookup's code, the two lookups that both give null, and the design alternatives for that case.
const COMP = [
  { name: 'filter', x: 8, y: 16 }, { name: 'database', x: 62, y: 16 }, { name: 'layer', x: 35, y: 50 },
]
const CW = 30, CH = 13
const CONN = [
  { label: 'pipe', d: 'M38.5 22.5H61.5', lx: 50, ly: 20.4 },
  { label: 'method call', d: 'M77 29.5V56.5H65.5', lx: 79, ly: 46 },
  { label: 'event', d: 'M34.5 56.5H23V29.5', lx: 21, ly: 46 },
]
const CODE = [
  'class HashMap<K,V> … {', '  V get( Object key ) { … }', '  V put( K key, V value ) { … }', '}',
  'HashMap<String, String> m =', '  new HashMap<String, String>( );', 'm.put( "key", null );', 'String r1 = m.get( "key" );', 'String r2 = m.get( "no key" );',
]
const LINE = (i: number) => 2 + 2.4 + 4.6 * (i + 0.72)
const QUESTIONS = ['null as a value?', 'iteration · stable order?', 'thread-safe?']
const PERMIT = ['Java: get returns null; containsKey is false', 'C# Dictionary: indexer throws', 'C# Dictionary: TryGetValue returns false', 'C++ map: find returns end()']
const FORBID = ['put throws an exception', 'put does nothing']

export default gsapScene(({ root, gsap, at, durations }) => {
  const head = (x: number, y: number, s: string, cls = '') => `<g class="${cls}">${text(x, y, s, 'accent bold', TYPE.body)}</g>`
  const opt = (x: number, y: number, w: number, s: string, cls: string) => `<g class="${cls}">${card(x, y, w, 6.6)}${text(x + 2.4, y + 4.6, s, '', TYPE.small)}</g>`
  root.innerHTML = frame('rm-design', `
    <g class="dg-system"><rect class="dg-frame" x="2" y="4" width="98" height="68" rx="2"/>${text(5, 10, 'system design', 'muted bold', TYPE.small)}
      ${CONN.map((c, i) => `<g class="dg-conn dg-conn-${i}"><path class="rm-edge dg-wire" d="${c.d}"/>${text(c.lx, c.ly, c.label, 'muted', TYPE.small, i === 2 ? 'end' : i === 1 ? 'start' : 'middle')}</g>`).join('')}
      ${COMP.map((c, i) => `<g class="dg-comp dg-comp-${i}">${card(c.x, c.y, CW, CH, `dg-comp-card dg-comp-card-${i}`, 'system')}<circle class="dg-port" cx="${c.x + CW / 2}" cy="${c.y}" r="1.1"/>${text(c.x + CW / 2, c.y + 8.2, c.name, 'bold', TYPE.body, 'middle')}</g>`).join('')}</g>
    <g class="dg-legend">${tile(106, 10, 52, 22, 'components', ['computational units', 'with specified interface'], 'dg-legend-0', 'system')}${tile(106, 38, 52, 22, 'connectors', ['interactions', 'between components'], 'dg-legend-1')}</g>
    <g class="dg-zoom"><path class="dg-cone" d="M92 16L106 8M92 29L106 66"/>${card(106, 8, 52, 58, '', 'accent')}${text(110, 15, 'detailed design', 'accent bold', TYPE.body)}
      ${['data structures', 'algorithms', 'subclass hierarchies'].map((s, i) => `<g class="dg-detail dg-detail-${i}">${card(110, 21 + i * 14, 44, 10)}${text(132, 27.4 + i * 14, s, 'bold', TYPE.body, 'middle')}</g>`).join('')}</g>
    ${code(2, 2, 72, CODE, 'dg-code')}
    <g class="dg-marks">${[7, 8].map(i => `<rect class="dg-mark dg-mark-${i}" x="3" y="${LINE(i) - 3.6}" width="70" height="4.8" rx="0.6"/>`).join('')}</g>
    <g class="dg-questions">${QUESTIONS.map((s, i) => opt(2, 52 + i * 7.6, 72, s, `dg-q dg-q-${i}`)).join('')}</g>
    <g class="dg-results">${[7, 8].map((i, k) => { const y = k === 0 ? 20 : 34, cy = y + 4; return `<g class="dg-result dg-result-${k}"><path class="rm-edge dg-pointer" d="M74.5 ${LINE(i) - 1.1}C88 ${LINE(i) - 1.1} 86 ${cy} 99.5 ${cy}"/>${card(100, y, 22, 8, '', 'accent')}${text(111, y + 5.5, 'null', 'rm-mono bold', TYPE.body, 'middle')}${text(125, y + 5.5, k === 0 ? 'value is null' : 'key is missing', 'muted', TYPE.small)}</g>` }).join('')}
      <g class="dg-same">${text(100, 53, 'containsKey("key") → true', 'accent bold', TYPE.body)}${text(100, 60, 'containsKey("no key") → false', 'accent bold', TYPE.body)}</g></g>
    <g class="dg-alts">${head(80, 6, 'Missing key when null is allowed', 'dg-alt-head-0')}${PERMIT.map((s, i) => opt(80, 9 + i * 7.6, 78, s, `dg-alt dg-alt-0-${i}`)).join('')}
      ${head(80, 48, 'null values not permitted', 'dg-alt-head-1')}${FORBID.map((s, i) => opt(80, 51 + i * 7.6, 78, s, `dg-alt dg-alt-1-${i}`)).join('')}</g>
  `, `
    .rm-design .dg-frame{fill:none;stroke:${ROLE.line};stroke-width:.4;stroke-dasharray:1.4 1}
    .rm-design .dg-wire{stroke:${ROLE.ink};stroke-width:.5}
    .rm-design .dg-port{fill:${ROLE.surface};stroke:${ROLE.system};stroke-width:.4}
    .rm-design .dg-cone{fill:none;stroke:${ROLE.accent};stroke-width:.3;stroke-dasharray:1 .8}
    .rm-design .dg-mark{fill:none;stroke:${ROLE.accent};stroke-width:.4}
    .rm-design .dg-pointer{stroke:${ROLE.accent}}
  `)
  const { q, tl, T, D, show, hide, draw, to, hidden } = verbs(root, gsap, at, durations)
  hidden('.dg-system,.dg-comp,.dg-conn,.dg-legend,.dg-legend-0,.dg-legend-1,.dg-zoom,.dg-detail,.dg-code,.dg-marks,.dg-mark,.dg-questions,.dg-q,.dg-results,.dg-result,.dg-same,.dg-alts,.dg-alt,.dg-alt-head-0,.dg-alt-head-1')
  gsap.set(q('.dg-wire,.dg-pointer'), { drawSVG: '0%' })
  // 0 architecture: the system as components; connectors join them; the two terms.
  show('.dg-system', 0, 0.02)
  COMP.forEach((_, i) => show(`.dg-comp-${i}`, 0, 0.08 + i * 0.08, { y: 2 }))
  CONN.forEach((_, i) => draw(`.dg-conn-${i}`, 0, 0.34 + i * 0.1, 0.08))
  tl.set(q('.dg-legend'), { opacity: 1 }, T(0, 0.62))
  show('.dg-legend-0', 0, 0.62, { x: 3 })
  show('.dg-legend-1', 0, 0.76, { x: 3 })
  // 1 detail: the legend gives way; one component opens into its detailed design.
  hide('.dg-legend', 1, 0.02)
  to('.dg-comp-0, .dg-comp-2, .dg-conn', 1, 0.08, { opacity: 0.35 }, 0.06)
  show('.dg-zoom', 1, 0.16, { x: -3 })
  ;[0, 1, 2].forEach(i => show(`.dg-detail-${i}`, 1, 0.3 + i * 0.14, { x: 3 }))
  // 2 map: the architecture leaves; the map's code; two lookups give the same null; the design questions.
  hide('.dg-system, .dg-zoom', 2, 0.02)
  show('.dg-code', 2, 0.1, { y: 2 })
  tl.set(q('.dg-results, .dg-marks'), { opacity: 1 }, T(2, 0.3))
  ;[0, 1].forEach(k => {
    show(`.dg-mark-${7 + k}`, 2, 0.3 + k * 0.16)
    draw(`.dg-result-${k}`, 2, 0.32 + k * 0.16, 0.07)
    show(`.dg-result-${k}`, 2, 0.32 + k * 0.16)
  })
  show('.dg-same', 2, 0.66, { x: -2 })
  tl.set(q('.dg-questions'), { opacity: 1 }, T(2, 0.74))
  QUESTIONS.forEach((_, i) => show(`.dg-q-${i}`, 2, 0.74 + i * 0.06, { y: 2 }))
  // 3 choices: the results give way to the alternatives, permitted null first.
  hide('.dg-results', 3, 0.02)
  tl.set(q('.dg-alts'), { opacity: 1 }, T(3, 0.1))
  show('.dg-alt-head-0', 3, 0.1)
  PERMIT.forEach((_, i) => show(`.dg-alt-0-${i}`, 3, 0.16 + i * 0.08, { x: 3 }))
  show('.dg-alt-head-1', 3, 0.56)
  FORBID.forEach((_, i) => show(`.dg-alt-1-${i}`, 3, 0.62 + i * 0.1, { x: 3 }))
  void D
  return tl
})
