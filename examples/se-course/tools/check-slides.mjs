// Checks every page and step of the presentation the way a class sees it: real Chromium, several screen sizes.
//   node tools/check-slides.mjs [--url http://127.0.0.1:4470/slides/] [--sizes 1280x720,1920x1080] [--sections a,b] [--json out.json]
// The live service has no ir.json: --url http://127.0.0.1:4461/testing-basics/slides/ --ir http://127.0.0.1:4470/slides/ir.json
// --interact also clicks every control of each step (up to 40), one after another, and measures again after each.
// Errors (exit 1): a scrollbar, a page that has to shrink below 0.85, text cut off or outside the slide, text over text, a broken picture.
// Warnings: text below 14 px on the 980 px slide.
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { existsSync, readdirSync, writeFileSync } from 'node:fs'

const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : fallback }
const URL_ = arg('url', 'http://127.0.0.1:4470/slides/')
const SIZES = arg('sizes', '1280x720,1920x1080,1366x768,1024x768,1600x900').split(',').map(s => s.split('x').map(Number))
const ONLY = arg('sections', '')?.split(',').filter(Boolean)
const JSON_OUT = arg('json')
const MIN_FIT = Number(arg('min-fit', '0.85'))
const INTERACT = process.argv.includes('--interact')

const REPO = process.env.PRESMIUM_REPO ?? fileURLToPath(new URL('../../..', import.meta.url))
const pnpm = `${REPO}/node_modules/.pnpm`
const dir = readdirSync(pnpm).filter(d => /^playwright@\d/.test(d))[0]
if (!dir) throw new Error(`no playwright in ${pnpm}`)
const { chromium } = createRequire(import.meta.url)(`${pnpm}/${dir}/node_modules/playwright`)

const ir = await (await fetch(arg('ir', new URL('ir.json', URL_).href))).json()
const sections = ir.sections.map(s => ({ id: s.id, steps: (s.stepIds?.length) || s.steps || 1 })).filter(s => !ONLY.length || ONLY.includes(s.id))

// Runs in the page: everything measured in slide pixels (980 wide), the canvas's own scale divided out.
const probe = () => {
  const canvas = document.querySelector('.pm-slide-fit__canvas')
  const slide = canvas?.querySelector('.pm-slide')
  const body = slide?.querySelector('.pm-slide__body')
  if (!canvas || !slide || !body) return { problems: [{ kind: 'no-slide', detail: 'no slide drawn' }] }
  const box = canvas.getBoundingClientRect()
  const k = box.width / canvas.offsetWidth || 1
  const problems = [], add = (kind, detail) => problems.push({ kind, detail })
  const at = r => [(r.left - box.left) / k, (r.top - box.top) / k, (r.right - box.left) / k, (r.bottom - box.top) / k].map(n => Math.round(n * 10) / 10)
  const tr = body.firstElementChild?.style.transform ?? ''
  const fit = Number(/scale\(([\d.]+)\)/.exec(tr)?.[1] ?? 1)
  const scrolls = e => { const c = getComputedStyle(e); return (/(auto|scroll)/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 1) || (/(auto|scroll)/.test(c.overflowX) && e.scrollWidth > e.clientWidth + 1) }
  if (body.classList.contains('pm-slide__body--scrolls')) add('scroll', `slide body scrolls (fit ${fit})`)
  for (const e of slide.querySelectorAll('*')) if (e !== body && scrolls(e)) add('scroll', `${e.tagName.toLowerCase()}.${String(e.className?.baseVal ?? e.className).split(' ')[0]} scrolls`)
  const root = document.scrollingElement
  if (root.scrollHeight > root.clientHeight + 1 || root.scrollWidth > root.clientWidth + 1) {
    const c = getComputedStyle(document.documentElement), d = getComputedStyle(document.body)
    if (!/hidden|clip/.test(c.overflowY + d.overflowY)) add('scroll', `the page scrolls (${root.scrollWidth}x${root.scrollHeight} in ${root.clientWidth}x${root.clientHeight})`)
  }
  const visible = e => { for (let n = e; n && n !== canvas; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none' || c.visibility === 'hidden' || Number(c.opacity) < 0.35) return false } return true }
  const screenReaderOnly = e => { for (let n = e; n && n !== canvas; n = n.parentElement) { const c = getComputedStyle(n); if (/(hidden|clip)/.test(c.overflowX + c.overflowY)) { const q = n.getBoundingClientRect(); if (q.width <= 2.5 * k || q.height <= 2.5 * k) return true } if (/inset\((50%|1px)/.test(c.clipPath) || c.clip !== 'auto' && /rect\(0px, 0px, 0px, 0px\)|rect\(1px/.test(c.clip)) return true } return false }
  // Leaf text with its rectangle on the slide. Line boxes are cut to 70% of their height, about the glyphs.
  const texts = [], range = document.createRange()
  for (const w = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT); w.nextNode();) {
    const n = w.currentNode, host = n.parentElement
    if (!n.data.trim() || !host || host.closest('.pm-slide__footer, .pm-slide__more, .pm-slide__layers, [aria-hidden="true"].pm-sr, script, style')) continue
    if (!visible(host) || screenReaderOnly(host)) continue
    range.selectNodeContents(n)
    for (const r of range.getClientRects()) {
      if (r.width < 1 || r.height < 1) continue
      const svg = host.closest('svg')
      const size = svg && host instanceof SVGElement ? (parseFloat(getComputedStyle(host).fontSize) * (host.getScreenCTM()?.a ?? 1)) / k : parseFloat(getComputedStyle(host).fontSize) * (host.getBoundingClientRect().width / (host.offsetWidth || host.getBoundingClientRect().width)) / k
      texts.push({ host, text: n.data.trim().slice(0, 30), size, r, box: at(r) })
    }
  }
  const outW = 980, outH = canvas.offsetHeight
  const ink = t => { const h = t.box[3] - t.box[1]; return [t.box[0] + 0.5, t.box[1] + h * 0.18, t.box[2] - 0.5, t.box[3] - h * 0.18] }
  for (const t of texts) {
    const [x0, y0, x1, y1] = ink(t)
    if (x0 < -2 || y0 < -2 || x1 > outW + 2 || y1 > outH + 2) add('off-slide', `"${t.text}" [${t.box}]`)
    for (let n = t.host; n && n !== canvas; n = n.parentElement) {
      if (n === slide || n === body) continue
      const c = getComputedStyle(n)
      if (/(hidden|clip|auto|scroll)/.test(c.overflowX + c.overflowY)) {
        const q = n.getBoundingClientRect()
        if (q.width <= 2 * k || q.height <= 2 * k) break // text for screen readers only
        const [l, u, r2, d] = [box.left + ink(t)[0] * k, box.top + ink(t)[1] * k, box.left + ink(t)[2] * k, box.top + ink(t)[3] * k]
        if (l < q.left - 1.5 * k || r2 > q.right + 1.5 * k || u < q.top - 1.5 * k || d > q.bottom + 1.5 * k) { add('clipped', `"${t.text}" cut by ${n.tagName.toLowerCase()}.${String(n.className?.baseVal ?? n.className).split(' ')[0]}`); break }
      }
    }
    if (t.size < 13.95) add('small', `"${t.text}" ${t.size.toFixed(1)} px`)
  }
  // Text over text. A text is not seen when something opaque, drawn above it, holds the other text.
  const opaque = e => { const c = getComputedStyle(e).backgroundColor, m = /rgba?\(([^)]+)\)/.exec(c); return !!m && (m[1].split(',').length < 4 || Number(m[1].split(',')[3]) > 0.9) }
  const covers = (upper, lower) => { for (let n = upper; n && n !== slide && !n.contains(lower); n = n.parentElement) if (n instanceof HTMLElement && opaque(n)) return true; return false }
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
    const a = texts[i], b = texts[j]
    if (a.host === b.host || a.host.contains(b.host) || b.host.contains(a.host)) continue
    const A = ink(a), B = ink(b)
    const w = Math.min(A[2], B[2]) - Math.max(A[0], B[0]), h = Math.min(A[3], B[3]) - Math.max(A[1], B[1])
    if (w <= 1.5 || h <= 1.5) continue
    // The same text drawn twice in the same place (a dim copy under a lit one) reads as one.
    if (a.text === b.text && Math.abs(a.box[0] - b.box[0]) < 3 && Math.abs(a.box[1] - b.box[1]) < 3) continue
    if (w * h <= Math.min((A[2] - A[0]) * (A[3] - A[1]), (B[2] - B[0]) * (B[3] - B[1])) * 0.12) continue
    // `data-behind` marks text an author covers on purpose (a slot under a card).
    if (a.host.closest('[data-behind]') || b.host.closest('[data-behind]') || covers(b.host, a.host) || covers(a.host, b.host)) continue
    add('overlap', `"${a.text}" over "${b.text}" ${w.toFixed(0)}x${h.toFixed(0)} px at [${Math.round((Math.max(A[0], B[0]) + Math.min(A[2], B[2])) / 2)}, ${Math.round((Math.max(A[1], B[1]) + Math.min(A[3], B[3])) / 2)}]`)
  }
  for (const e of slide.querySelectorAll('img')) if (visible(e) && (!e.complete || e.naturalWidth === 0)) add('picture', `broken ${e.getAttribute('src')?.slice(-40)}`)
  for (const e of slide.querySelectorAll('.pm-block--component:not(.pm-hidden) > *')) {
    const r = e.getBoundingClientRect()
    if (r.width < 1 || r.height < 1) continue
    const b = at(r)
    if (b[0] < -2 || b[2] > outW + 2 || b[3] > outH + 2) add('off-slide', `a component reaches [${b}]`)
  }
  return { fit, texts: texts.length, problems }
}

const browser = await chromium.launch()
const found = new Map(), rows = []
for (const [width, height] of SIZES) {
  const page = await browser.newPage({ viewport: { width, height } })
  for (const s of sections) for (let step = 0; step < s.steps; step++) {
    let result
    for (let attempt = 0; attempt < 8; attempt++) {
      // ERR_NETWORK_CHANGED: this machine's network interfaces come and go; try again.
      try { await page.goto(`${URL_}?view=present&section=${encodeURIComponent(s.id)}&step=${step}`) } catch { await page.waitForTimeout(400); continue }
      const state = () => page.evaluate(() => { const p = document.querySelector('.pm-present'); return p && `${p.dataset.section ?? ''}|${p.dataset.step ?? ''}` })
      try {
        await page.waitForFunction(() => document.querySelector('.pm-slide__body'), null, { timeout: 15000 })
        await page.evaluate(() => document.fonts.ready)
        await page.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity), null, { timeout: 12000 }).catch(() => {})
        await page.waitForTimeout(250)
      } catch { continue }
      result = await page.evaluate(probe)
      result.state = await state()
      break
    }
    if (!result) { rows.push({ section: s.id, step, size: `${width}x${height}`, problems: [{ kind: 'load', detail: 'the page did not load' }] }); continue }
    if (result.fit < MIN_FIT) result.problems.push({ kind: 'crowded', detail: `shrinks to ${result.fit}` })
    rows.push({ section: s.id, step, size: `${width}x${height}`, fit: result.fit, problems: result.problems })
    if (INTERACT) {
      const controls = '.pm-slide button, .pm-slide [role=button], .pm-slide a[href], .pm-slide input'
      const count = Math.min(40, await page.locator(controls).count())
      const extra = new Map()
      for (let i = 0; i < count; i++) {
        const target = page.locator(controls).nth(i)
        if (!(await target.isVisible().catch(() => false))) continue
        if (/^(a)$/i.test(await target.evaluate(e => e.tagName).catch(() => 'a'))) continue // links leave the page
        await target.click({ force: true, timeout: 800 }).catch(() => {})
        await page.waitForTimeout(260)
        await page.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity), null, { timeout: 6000 }).catch(() => {})
        await page.waitForTimeout(80)
        const again = await page.evaluate(probe)
        for (const q of again.problems) if (!result.problems.some(p => p.kind === q.kind && p.detail === q.detail)) extra.set(`${q.kind} ${q.detail}`, q)
      }
      if (extra.size) rows.push({ section: s.id, step: `${step}+click`, size: `${width}x${height}`, fit: result.fit, problems: [...extra.values()] })
    }
  }
  await page.close()
}
await browser.close()

const ERRORS = new Set(['scroll', 'crowded', 'off-slide', 'clipped', 'overlap', 'picture', 'load', 'no-slide'])
let errors = 0, warnings = 0
const seen = new Map()
for (const r of rows) for (const p of r.problems) {
  const key = `${ERRORS.has(p.kind) ? 'ERROR' : 'warn '} ${r.section}#${r.step} ${p.kind}: ${p.detail}`
  seen.set(key, [...seen.get(key) ?? [], r.size])
}
for (const [key, sizes] of [...seen].sort()) {
  console.log(`${key}  (${sizes.length === SIZES.length ? 'every size' : sizes.join(', ')})`)
  key.startsWith('ERROR') ? errors++ : warnings++
}
const fits = rows.map(r => r.fit).filter(f => f !== undefined)
console.log(`\n${sections.length} pages, ${[...new Set(rows.map(r => `${r.section}#${r.step}`))].length} states, ${SIZES.length} sizes, lowest fit ${Math.min(...fits)}; ${errors} errors, ${warnings} warnings`)
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(rows, null, 1))
process.exit(errors ? 1 : 0)
