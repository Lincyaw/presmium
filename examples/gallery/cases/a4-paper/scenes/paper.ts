import { defineScene } from '@lincyaw/addon-motion/scene'
import { layoutFor, type Style, type plates } from '../layout.ts'

type Round = { label: string, scores: number[] }
type Paper = {
  paperStyle?: Style, concepts?: string, figureName?: string, conceptsLabel?: string, keywordsLabel?: string,
  aspect: string, labels: string[], scoreLimit: number, runningHead: string, series: string, title: string[], subtitle: string, byline: string,
  abstract: string[], keywords: string, baseline: string[], process: string[], figure: string,
  headings: string[], body: string[], algorithm: string, code: string[], chart: string[], chartCaption: string,
  lanes: string[], laneCaption: string, notes: string[], tableTitle: string, table: string[][],
  resultsTitle: string, columns: string[], initial: number, rounds: Round[], versions: string[],
  versionCaption: string, takeaway: string, footer: string
}

type Attrs = Record<string, string | number>
function set(node: SVGElement, attrs: Attrs) {
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value))
}
const clamp = (t: number) => Math.max(0, Math.min(1, t))
const ease = (t: number) => t * t * (3 - 2 * t)

export default defineScene(ctx => {
  const { root, parameters, color, durations, at } = ctx
  // Export preloads the reading tabs too. SVG text has no metrics in a hidden panel.
  // SceneView rebuilds the scene when the panel gets its first nonzero size.
  if (!root.clientWidth || !root.clientHeight) return () => {}
  const p = parameters as Paper
  const [abstractLabel, termsLabel, figureLabel, tableLabel, algorithmLabel, takeawayLabel, candidatesLabel] = p.labels
  const ink = color('film-ink'), paper = color('qr-paper')
  const style = p.paperStyle ?? 'original'
  const original = style === 'original', ieee = style === 'ieee', acm = style === 'acm', iclr = style === 'iclr'
  const accent = original ? ink : color(ieee ? 'film-night' : acm ? 'film-board' : 'film-violet')
  const roman = ['I', 'II', 'III', 'IV']
  const serif = '"Times New Roman", var(--pm-font-serif)'
  const sans = 'Arial, var(--pm-font-sans)', mono = 'var(--pm-font-mono)'
  const bold = { 'font-weight': 700 }, italic = { 'font-style': 'italic' }
  const center = { 'text-anchor': 'middle' }, right = { 'text-anchor': 'end' }
  const smallCaps = { 'font-variant': 'small-caps', 'letter-spacing': 0.6 }
  // Keep type and figures at the same scale. Only the gaps grow on the taller sheet.
  const height = p.aspect === '3/4' ? 1440 : 1080 * 297 / 210
  const extra = height - 1440
  const layout = layoutFor(style, extra)
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  set(svg, { 'data-paper-style': style, width: '100%', height: '100%', viewBox: `0 0 1080 ${height}`, fill: ink, 'font-family': serif })
  root.replaceChildren(svg)
  let layer: SVGElement = svg
  function add<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Attrs) {
    const node = document.createElementNS(svg.namespaceURI!, tag) as SVGElementTagNameMap[K]
    set(node, attrs)
    layer.append(node)
    return node
  }
  function band(offset: number, name?: keyof typeof plates) {
    layer = svg
    const transform = name ? layout.plate(name, offset) : `translate(0 ${offset * extra})`
    layer = add('g', { transform, 'data-region': name ?? 'text' })
  }
  const rect = (x: number, y: number, width: number, height: number, attrs: Attrs = {}) =>
    add('rect', { x, y, width, height, ...attrs })
  const path = (d: string, width = 1, attrs: Attrs = {}) =>
    add('path', { d, stroke: ink, 'stroke-width': width, fill: 'none', ...attrs })
  const rule = (x: number, y: number, w: number, weight = 1, opacity = 1) =>
    path(`M${x} ${y}h${w}`, weight, { opacity })
  const dot = (cx: number, cy: number, r: number, attrs: Attrs = {}) => add('circle', { cx, cy, r, ...attrs })
  function text(x: number, y: number, value: string, size: number, attrs: Attrs = {}, limit?: number) {
    const node = add('text', { x, y, 'font-size': size, ...attrs })
    node.textContent = value
    if (limit && node.getComputedTextLength() > limit) set(node, { textLength: limit, lengthAdjust: 'spacingAndGlyphs' })
    return node
  }
  const label = (x: number, y: number, value: string, size = 11, attrs: Attrs = {}, limit?: number) =>
    text(x, y, value, size, { 'font-family': sans, ...center, ...attrs }, limit)

  // Measure in SVG units, independent of browser zoom. Return ranges for the moving abstract underline.
  function paragraph(x: number, y: number, w: number, value: string, size: number, leading: number, rows: number, indent = 0, attrs: Attrs = {}) {
    const probe = text(0, 0, '', size, attrs)
    const lines: { x: number, start: number, end: number }[] = []
    for (;;) {
      let start = 0
      lines.length = 0
      while (start < value.length) {
        const left = x + (start === 0 ? indent : 0)
        let lo = start + 1, hi = value.length
        while (lo < hi) {
          const mid = Math.ceil((lo + hi) / 2)
          probe.textContent = value.slice(start, mid)
          if (probe.getComputedTextLength() <= x + w - left) lo = mid
          else hi = mid - 1
        }
        const space = value.lastIndexOf(' ', lo)
        const end = lo < value.length && space > start && !/[\u3000-\u9fff]/u.test(value[lo]!) ? space : lo
        lines.push({ x: left, start, end })
        start = end + Number(value[end] === ' ')
      }
      if (lines.length <= rows) break
      size -= 0.25
      if (size < 9) throw new Error(`Text exceeds ${rows} lines: ${value.slice(0, 36)}…`)
      set(probe, { 'font-size': size })
    }
    probe.remove()
    return lines.map((line, i) => {
      const node = text(line.x, y + i * leading, value.slice(line.start, line.end), size, attrs)
      if (i + 1 < lines.length) set(node, { textLength: x + w - line.x, lengthAdjust: 'spacing' })
      return { ...line, node }
    })
  }
  function caption(x: number, y: number, width: number, n: number, value: string) {
    const prefix = original || ieee ? `${figureLabel} ${n}.` : `${p.figureName ?? 'Figure'} ${n}.`
    const gap = original || ieee ? 36 : 51
    text(x, y, prefix, 11.8, ieee ? {} : bold, gap - 3)
    paragraph(x, y, width, value, 11.8, 14, width > 500 ? 2 : 3, gap, acm ? bold : {})
  }
  const results = [p.initial], versions = [0]
  const trials = p.rounds.map(({ label, scores }, i) => {
    const best = Math.max(...scores), winner = scores.indexOf(best)
    const gain = Math.max(0, best - results[i]!)
    results.push(results[i]! + gain)
    versions.push(gain > 0 ? i + 1 : versions[i]!)
    return { label, scores, winner, gain }
  })
  const top = Math.max(p.scoreLimit, ...results), count = trials.length
  if (count !== 6 || trials.some(trial => trial.scores.length !== 8) || p.abstract.length !== count) {
    throw new Error('The paper requires six abstract segments and six rounds of eight scores.')
  }
  rect(0, 0, 1080, height, { fill: paper })
  function originalTitle() {
    band(0.1)
    text(66, 39, p.runningHead, 11, { ...italic, opacity: 0.72 }, 450)
    text(1014, 39, p.series, 10, { ...right, opacity: 0.72 }, 450)
    rule(66, 49, 948, 2)
    const marker = rect(0, 70, 0, 47, { rx: 3 })
    const title = p.title.map((part, i) => text(0, 105, part, 44, { ...bold, fill: i === 1 ? paper : ink }))
    const widths = title.map(t => t.getComputedTextLength())
    const totalWidth = widths.reduce((a, b) => a + b, 0) + 40
    const scale = Math.min(1, 940 / totalWidth)
    let left = (1080 - scale * totalWidth) / 2
    title.forEach((node, i) => {
      set(node, { x: left, 'font-size': 44 * scale })
      if (i === 1) set(marker, { x: left - 8, width: widths[i]! * scale + 16, y: 105 - 35 * scale, height: 47 * scale })
      left += (widths[i]! + 20) * scale
    })
    const masthead = layer
    const gleam = add('svg', { x: marker.getAttribute('x')!, y: marker.getAttribute('y')!,
      width: marker.getAttribute('width')!, height: marker.getAttribute('height')!, overflow: 'hidden' })
    layer = gleam
    const stripe = path('M0 0h26l-18 48h-26Z', 0, { fill: paper, opacity: 0.24 })
    layer = masthead
    text(540, 136, p.subtitle, 19, { ...center, ...italic }, 920)
    text(540, 159, p.byline, 13.4, { ...center, opacity: 0.75 }, 920)

    return (glint: number) => {
      set(stripe, { transform: `translate(${-32 + (widths[1]! * scale + 76) * glint} 0)` })
    }
  }

  // The abstract moves with the publication's reading order. Its highlights follow the actual line breaks.
  function frontMatter() {
    const title = p.title.join(' '), summary = p.abstract.join(' ')
    const heading = abstractLabel!.replace(/\.$/, '')
    if (ieee) {
      band(0.08)
      text(540, 75, title, 44, center, 932)
      text(540, 109, p.subtitle, 23, center, 920)
      text(540, 153, p.byline, 16.5, { ...center, ...italic }, 900)
      band(0.17)
      text(66, 199, `${heading}—`, 13.8, { ...italic, ...bold }, 72)
      text(66, 362, `${termsLabel}—`, 13.3, { ...italic, ...bold }, 89)
      paragraph(66, 362, 458, p.keywords, 13.3, 16, 2, 92, bold)
      return paragraph(66, 199, 458, summary, 13.8, 15.6, 10, 74, bold)
    }
    if (acm) {
      band(0.06)
      text(540, 74, title, 43, { ...center, ...bold }, 940)
      text(540, 106, p.subtitle, 21, center, 930)
      text(540, 141, p.byline, 16, center, 900)
      band(0.36)
      text(66, 464, heading, 21, bold)
      text(66, 647, p.conceptsLabel ?? 'CCS Concepts', 19, bold, 458)
      paragraph(66, 669, 458, p.concepts || p.keywords, 14, 16, 2)
      text(66, 711, p.keywordsLabel ?? 'Keywords', 19, bold, 458)
      paragraph(66, 733, 458, p.keywords, 14, 16, 2)
      return paragraph(66, 487, 458, summary, 14.2, 15.8, 9)
    }
    if (iclr) {
      band(0.05)
      text(138, 36, p.runningHead, 14, {}, 510)
      text(942, 36, p.series, 11, { ...right, ...smallCaps }, 280)
      rule(138, 47, 804, 1.5)
      text(138, 99, title, 36, smallCaps, 804)
      text(138, 130, p.subtitle, 18, {}, 804)
      text(138, 165, p.byline, 15.5, bold, 804)
      band(0.17)
      text(540, 204, heading, 19, { ...smallCaps, ...center })
      return paragraph(203, 229, 674, summary, 15, 17.5, 7)
    }
    band(0.2)
    text(108, 189, abstractLabel!, 13.6, { ...italic, ...bold }, 56)
    text(108, 272, termsLabel!, 12.3, { ...italic, ...bold }, 69)
    text(183, 272, p.keywords, 12.3, italic, 785)
    rule(66, 286, 948, 1, 0.22)

    return paragraph(108, 189, 864, summary, 13.6, 16, 5, 60)
  }

  const gleamAt = original ? originalTitle() : undefined
  const abstract = frontMatter()
  let offset = 0
  const underlines = p.abstract.map(sentence => {
    const start = offset
    offset += sentence.length + 1
    return abstract.flatMap(({ x, node, start: a, end: b }) => {
      const from = Math.max(start, a), to = Math.min(offset - 1, b)
      if (from >= to) return []
      const l = node.getStartPositionOfChar(from - a), r = node.getEndPositionOfChar(to - a - 1)
      const line = rule(Math.max(x, l.x), l.y + 3, r.x - l.x, 1.6)
      set(line, { stroke: accent })
      return [{ line, from: from - start, to: to - start }]
    })
  })
  band(0.34, 'flow')
  // One-shot baseline on the left. On the right a single route carries the selected edit back to the start.
  function arrow(d: string, x: number, y: number, angle = 0) {
    const route = path(d, 1.45)
    path('M-7 -3.5L0 0L-7 3.5Z', 0, { fill: ink, transform: `translate(${x} ${y}) rotate(${angle})` })
    return route
  }
  function file(x: number, y: number, s = 1) {
    const transform = `translate(${x} ${y}) scale(${s})`
    const sheet = path('M0 0H16L23 7V30H0Z', 1.2, { transform, fill: paper })
    const lines = path('M16 0V7H23M4 12H18M4 16H18M4 20H14', 1, { transform, opacity: 0.6 })
    return { sheet, lines }
  }
  function box(x: number, y: number, w: number, value: string) {
    if (original) rect(x + 2, y + 2, w, 36, { rx: 3 })
    const face = rect(x, y, w, 36, { rx: ieee ? 0 : iclr ? 10 : 3, fill: paper, stroke: accent, 'stroke-width': 1.5 })
    const name = label(x + w / 2, y + 22, value, 11.6, bold, w - 10)
    return (active: boolean) => {
      set(face, { fill: active ? accent : paper })
      set(name, { fill: active ? paper : ink })
    }
  }
  dot(94, 341, 7, { fill: 'none', stroke: ink, 'stroke-width': 1.6 })
  path('M80 363Q81 349 94 349Q107 349 108 363Z', 1.6)
  arrow('M115 348H141', 141, 348)
  file(149, 329, 1.25)
  arrow('M185 348H218', 218, 348)
  box(224, 330, 136, p.baseline[2]!)
  label(94, 383, p.baseline[0]!, 11, italic, 56)
  label(163, 383, p.baseline[1]!, 11, italic, 74)
  arrow('M292 369V417', 292, 417, 90)
  for (let i = 2; i >= 0; i--) file(275 + 5 * i, 431 - 5 * i)
  label(292, 481, p.baseline[3]!, 11, italic, 124)
  path('M265 445H235V412H217M235 445V471H217', 1.2)
  for (let i = 0; i < 20; i++) {
    rect(81 + i % 5 * 13, 403 + Math.floor(i / 5) * 14, 9, 10, { opacity: i < Math.round(20 * p.initial / top) ? 1 : 0.19 })
  }
  label(176, 414, p.baseline[4]!, 10.6, bold, 67)
  label(176, 474, p.baseline[5]!, 10.6, italic, 67)
  path('M387 307V520', 1, { 'stroke-dasharray': '3 4', opacity: 0.4 })
  text(222, 518, p.baseline[6]!, 12, { ...italic, ...center }, 300)
  text(703, 518, p.process[7]!, 12, { ...italic, ...center }, 540)
  const nodes = [[410, 330, 76], [510, 330, 98], [768, 330, 99], [894, 330, 114],
    [894, 453, 114], [718, 453, 129], [537, 453, 132]] as const
  const focus = nodes.map(([x, y, w], i) => box(x, y, w, p.process[i]!))
  const routes = [
    arrow('M487 348H509', 509, 348), arrow('M609 348H631', 631, 348),
    arrow('M743 348H767', 767, 348), arrow('M868 348H893', 893, 348),
    arrow('M951 368V452', 951, 452, 90), arrow('M893 471H850', 850, 471, 180),
    arrow('M717 471H672', 672, 471, 180), arrow('M536 471H448V369', 448, 369, -90),
  ]
  const packet = dot(0, 0, 3.6, { fill: accent })
  dot(549, 411, 18, { fill: paper, stroke: ink, 'stroke-width': 1.5 })
  const dial = dot(549, 411, 22, { fill: 'none', stroke: accent, 'stroke-width': 2, transform: 'rotate(-90 549 411)', pathLength: 1 })
  const round = label(549, 417, '', 17, bold)
  label(549, 445, p.chart[1]!, 10, italic)
  label(687, 320, candidatesLabel!, 10, italic, 145)
  rule(625, 425, 124)
  const cells = trials[0]!.scores.map((_, i) => {
    const x = 634 + (i % 4) * 28, y = 330 + Math.floor(i / 4) * 20
    const cell = rect(x, y, 24, 16, { rx: 3, stroke: ink, 'stroke-width': 0.8 })
    const id = label(x + 12, y + 11.5, `e${i + 1}`, 9)
    const bar = rect(629 + i * 15, 425, 10, 0, { fill: accent })
    return { cell, id, bar }
  })
  const metric = label(687, 439, '', 10, italic, 170)
  path('M818 368V399H754', 1, { opacity: 0.5, 'stroke-dasharray': '3 3' })
  caption(66, 541, 948, 1, p.figure)
  if (original) rule(66, 569, 948, 1, 0.22)

  // Headings follow each layout’s reading order. Figures keep the same local coordinates and clock.
  const L = 66, R = 556, W = 458
  function section(i: number) {
    const { x, y } = layout.section(i)
    const heading = p.headings[i]!
    if (ieee) {
      text(x + W / 2, y, `${roman[i]}.  ${heading}`, 16.5, { ...center, ...smallCaps }, W)
    } else if (acm || iclr) {
      const attrs = iclr ? smallCaps : bold
      text(x, y, String(i + 1), 19, attrs)
      text(x + 32, y, heading, 19, attrs, (iclr ? 804 : W) - 32)
    } else {
      rect(x, y - 15, 19, 19, { rx: 2 })
      text(x + 9.5, y, String(i + 1), 14, { ...bold, ...center, fill: paper })
      text(x + 28, y, heading, 17, { ...bold, ...smallCaps }, W - 30)
    }
    const body = p.body[i]!
    const first = Array.from(body)[0]
    if (iclr) {
      paragraph(x, y + 23, 804, body, 15.5, 17.5, 3)
    } else if (original && i === 0 && first) {
      rect(x, y + 11, 18, 17)
      text(x + 9, y + 25, first, 16, { ...center, ...bold, fill: paper }, 17)
      paragraph(x, y + 24, W, body.slice(first.length), 13.5, 15.5, 4, 20)
    } else paragraph(x, y + 24, W, body, original ? 13.5 : 14.3, original ? 15.5 : 16, 4, acm ? 0 : 16)
  }
  function table(y: number, number: number, title: string) {
    if (acm || iclr) {
      text(785, y + 12, `${tableLabel} ${number}.  ${title}`, 14, { ...center, ...(acm ? bold : {}) }, W)
    } else {
      text(785, y, `${tableLabel} ${ieee ? roman[number - 1] : number}`, 13, { ...center, ...smallCaps })
      text(785, y + 17, title, 12.5, { ...center, ...smallCaps }, W)
    }
    rule(R, y + 26, W, 1.8)
    rule(R, y + 47, W)
  }
  band(0)
  p.headings.forEach((_, i) => section(i))
  band(0.47, 'scoring')
  table(589, 1, p.tableTitle)
  p.table.forEach((row, i) => row.forEach((v, j) => {
    text(R + [6, 135, 285][j]!, 630 + i * 22, v, 12.7, i === 0 ? italic : {}, [121, 144, 168][j]!)
  }))
  rule(R, 708, W, 1.8)

  band(0.59, 'method')
  rule(L, 781, W, 1.8)
  text(L + 3, 796, `${algorithmLabel} 1`, 12, bold, 69)
  text(L + 77, 796, p.algorithm, 12, {}, W - 82)
  rule(L, 802, W)
  const highlight = (x: number, h: number) => {
    const shade = rect(x, 0, W, h, { opacity: original ? 0.10 : 0.14, fill: accent })
    const edge = rect(x, 0, 3, h, { fill: accent })
    return (y: number, rows = 1) => {
      set(shade, { y, height: h * rows })
      set(edge, { y, height: h * rows })
    }
  }
  const codeLine = highlight(L, 14)
  p.code.forEach((v, i) => {
    text(L + 23, 817 + i * 14, String(i + 1), 10.8, { ...right, opacity: 0.62 })
    text(L + 32, 817 + i * 14, v, 10.9, { 'font-family': mono }, W - 37)
  })
  rule(L, 894, W, 1.8)
  band(0.59, 'results')
  table(838, 2, p.resultsTitle)
  const tableLine = highlight(R, 21)
  const cols = [10, 88, 327, 399], limits = [70, 224, 64, 53]
  p.columns.forEach((v, i) => text(R + cols[i]!, 879, v, 12.5, italic, limits[i]!))
  trials.forEach(({ label, gain }, i) => {
    const row = [String(i + 1), label, String(results[i + 1]), gain > 0 ? `+${gain}` : '0']
    row.forEach((v, j) => text(R + cols[j]!, 900 + 21 * i, v, 12.7, j === 0 ? italic : {}, limits[j]!))
  })
  rule(R, 1013, W, 1.8)

  band(0.7, 'plot')
  const X = (i: number) => 127 + i * 61
  const Y = (n: number) => 1060 - 126 * n / top
  arrow('M108 1060V919', 108, 919, -90)
  arrow('M108 1060H521', 521, 1060)
  label(80, 987, p.chart[0]!, 11.4, { transform: 'rotate(-90 80 987)' }, 138)
  label(310, 1090, p.chart[1]!, 11, italic)
  path(`M108 ${Y(p.initial)}H514`, 1, { opacity: 0.45, 'stroke-dasharray': '4 3' })
  label(512, Math.min(1054, Y(p.initial) + 13), p.chart[4]!, 10, { ...right, ...italic, opacity: 0.7 }, 112)
  dot(123, 917, 3.5, { fill: accent })
  label(132, 921, p.chart[2]!, 10.5, { 'text-anchor': 'start' }, 90)
  dot(238, 917, 3, { opacity: 0.32 })
  label(247, 921, p.chart[3]!, 10.5, { 'text-anchor': 'start' }, 95)
  results.forEach((n, i) => {
    label(X(i), 1076, String(i), 10.4)
    rule(105, Y(n), 3)
    dot(X(i), Y(n), 3, { opacity: 0.32 })
  })
  label(99, Y(0) + 3, '0', 9.5, right)
  label(99, Y(top) + 3, String(top), 9.5, right, 24)
  const segments = trials.map(({ scores, winner }, i) => {
    const x = X(i + 1)
    const marks = scores.map((score, j) => dot(x + (j - 3.5) * 3.4, Y(score), 2.5, { opacity: 0.22 }))
    const d = `M${X(i)} ${Y(results[i]!)}H${x}V${Y(results[i + 1]!)}`
    path(d, 1.6, { opacity: 0.28 })
    const live = path(d, 2.6, { pathLength: 1, stroke: accent })
    const horizontal = (X(i + 1) - X(i)) / live.getTotalLength()
    const point = dot(x, Y(results[i + 1]!), 3.6, { fill: accent })
    return { marks, winner, live, point, horizontal }
  })
  const cursor = dot(0, 0, 5.8, { fill: paper, stroke: accent, 'stroke-width': 2 })
  const value = label(0, 0, '', 11, bold)
  caption(L, 1110, W, 2, p.chartCaption)

  band(0.7, 'history')
  const sheets = versions.map((_, i) => {
    const x = 638 + i * 56
    const { sheet, lines } = file(x - 11, 1043)
    const strike = path(`M${x - 15} 1075l30 -35`, 1.2)
    const name = label(x, 1089, '', 10.4)
    return { sheet, lines, strike, name }
  })
  label(R, 1062, p.versions[0]!, 11.5, { ...italic, 'text-anchor': 'start' }, 62)
  label(R, 1147, p.versions[1]!, 11.5, { ...italic, 'text-anchor': 'start' }, 62)
  path('M625 1097v5h362v-5', 1)
  const pointer = path('', 1.3, { 'stroke-dasharray': '3 2' })
  rect(628, 1131, 373, 26, { rx: 2 })
  rect(625, 1128, 373, 26, { rx: 2, stroke: ink, 'stroke-width': 1.4, fill: paper })
  label(811, 1145, p.versions[2]!, 11.4, bold, 350)
  caption(R, 1178, W, original ? 3 : 4, p.versionCaption)

  band(0.82, 'lanes')
  const laneCells = p.lanes.map((name, row) => {
    const y = 1165 + row * 20
    label(L, y + 10, name, 11.1, { 'text-anchor': 'start' }, 75)
    rule(147, y + 6, 372, 0.7, 0.19)
    return trials.map((_, i) => rect(150 + i * 62 + row * 18, y, 13, 12, { rx: 1.5 }))
  })
  trials.forEach((_, i) => label(174 + i * 62, 1234, String(i + 1), 10))
  const sweep = path('M0 1155V1219M-4 1155H4L0 1161Z', 1.4, { fill: ink })
  label(335, 1249, p.chart[1]!, 11, italic)
  caption(L, 1268, W, original ? 4 : 3, p.laneCaption)
  if (original) {
    band(0.93)
    rule(L, 1324, 149, 1.2)
    p.notes.forEach((note, i) => text(L, 1343 + i * 17, note, 11.1, {}, W))
    rect(R + 3, 1321, W, 53, { rx: 2 })
    rect(R, 1318, W, 53, { rx: 2, fill: paper, stroke: ink, 'stroke-width': 1.5 })
    rect(R, 1318, 5, 53)
    text(R + 16, 1337, takeawayLabel!, 12.6, smallCaps, W - 30)
    text(R + 16, 1359, p.takeaway, 17.7, { ...italic, ...bold }, W - 30)
    band(1)
    rule(L, 1388, 948, 1, 0.24)
    text(L, 1412, p.footer, 11, { ...italic, opacity: 0.65 }, W)
    text(540, 1412, '1', 12, center)
    text(1014, 1412, p.series, 9, { ...right, opacity: 0.65 }, W)
  } else {
    band(1)
    const margin = iclr ? 138 : 66
    if (iclr) rule(margin, 1377, 158, 1)
    else rule(margin, 1362, 948, 1)
    p.notes.forEach((note, i) => text(margin, (iclr ? 1392 : 1381) + 15 * i, note, 11.4, {}, iclr ? 381 : W))
    text(1080 - margin, iclr ? 1398 : 1386, p.takeaway, iclr ? 15 : 16.2, { ...right, ...italic, ...bold, fill: accent }, iclr ? 396 : W)
    if (!iclr) text(margin, 1420, p.footer, 11.5, italic, W)
    text(540, 1420, '1', 13, center)
    if (!iclr) text(1014, 1420, p.series, 10, right, W)
  }

  // One arrow every two beats. Edit query stays active on both sides of the candidate grid.
  const cues = [
    { node: 0, line: 0, lane: 0 }, // Misses
    { node: 1, line: 1, lane: 1 }, // Edit query → candidates
    { node: 1, line: 1, lane: 1 }, // Candidates → score
    { node: 2, line: 2, lane: 2 }, // Score
    { node: 3, line: 3, lane: 2 }, // Keep best
    { node: 4, line: 4, lane: 2 }, // New query
    { node: 5, line: 5, lane: 2 }, // Run search
    { node: 6, line: 5, lane: 2 }, // Read results
  ]
  return ms => {
    // The end of the first pass and the beginning of the replay share a timestamp.
    const step = ms > at(1) || (ms === at(1) && ctx.state === 'replay') ? 1 : 0
    const cueMs = durations[step]! / (count * cues.length)
    const elapsed = Math.max(0, Math.min(ms - at(step), durations[step]!)) / cueMs
    const i = Math.min(count - 1, Math.floor(elapsed / cues.length))
    const time = elapsed - i * cues.length
    const phase = Math.min(cues.length - 1, Math.floor(time))
    const cue = cues[phase]!
    const progressAt = (start: number, length = 1) => clamp((time - start) / length)
    const trial = trials[i]!
    gleamAt?.(progressAt(5))
    // The curve lands, the version changes and the winning row lights up together.
    const selected = time >= 5
    const current = i + Number(selected)
    focus.forEach((show, j) => show(j === cue.node))
    const route = routes[phase]!
    const pos = route.getPointAtLength(route.getTotalLength() * ease(time - phase))
    set(packet, { cx: pos.x, cy: pos.y, opacity: time === cues.length ? 0 : 1 })
    round.textContent = String(i + 1)
    set(dial, { 'stroke-dasharray': `${time / cues.length} 1` })
    const candidate = time >= 4 ? trial.winner : undefined
    const growth = ease(progressAt(3))
    cells.forEach(({ cell, id, bar }, j) => {
      const on = j === candidate
      set(cell, { fill: paper, stroke: on ? accent : ink, 'stroke-width': on ? 2 : 0.8 })
      set(id, { fill: on ? accent : ink, 'font-weight': on ? 700 : 400 })
      const h = 48 * trial.scores[j]! / top * growth
      set(bar, { y: 425 - h, height: h, opacity: on ? 1 : 0.28 })
    })
    metric.textContent = candidate === undefined ? p.chart[0]! : `${p.chart[0]}  ·  ${trial.scores[candidate]}`
    underlines.forEach((lines, j) => {
      const end = i === j ? p.abstract[j]!.length * progressAt(0, 5) : 0
      for (const { line, from, to } of lines) set(line, { pathLength: 1, 'stroke-dasharray': `${clamp((end - from) / (to - from))} 1` })
    })
    codeLine(806 + 14 * cue.line)
    tableLine(885 + (current - 1) * 21, current ? 1 : 0)
    segments.forEach(({ live, point, marks, winner, horizontal }, j) => {
      const progress = j < i ? 1 : j > i ? 0 :
        horizontal * ease(progressAt(0, 4)) + (1 - horizontal) * ease(progressAt(4))
      set(live, { 'stroke-dasharray': `${progress} 1` })
      set(point, { opacity: j < current ? 1 : 0 })
      marks.forEach((mark, k) => {
        const retained = k === winner && j < current && trials[j]!.gain > 0
        set(mark, { opacity: retained ? 0 : j === i && k === candidate ? 1 : 0.22 })
      })
      if (j === i) {
        const pt = live.getPointAtLength(live.getTotalLength() * progress)
        set(cursor, { cx: pt.x, cy: pt.y })
        set(value, { x: pt.x, y: pt.y - 10, opacity: selected ? 1 : 0 })
        value.textContent = String(results[current])
      }
    })
    sheets.forEach(({ sheet, lines, strike, name }, j) => {
      const on = j === current
      set(sheet, { fill: on ? accent : paper, opacity: j < current ? 0.3 : 1 })
      set(lines, { stroke: on ? paper : ink })
      set(strike, { opacity: j < current ? 0.55 : 0 })
      name.textContent = `v${versions[j]}`
    })
    set(pointer, { d: `M${638 + current * 56} 1128v-24` })
    set(sweep, { transform: `translate(${146 + elapsed / cues.length * 62} 0)` })
    laneCells.forEach((row, r) => row.forEach((cell, col) =>
      set(cell, { opacity: col === i && r === cue.lane ? 1 : 0.18 })))
  }
})
