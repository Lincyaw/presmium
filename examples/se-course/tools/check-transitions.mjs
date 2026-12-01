// Checks what a class sees while a step changes: rests at the step before, presses ArrowRight, and looks at every frame.
// Step 0 of a page is reached from the last step of the page before it.
//   node tools/check-transitions.mjs [--url http://127.0.0.1:4470/slides/] [--sections a,b] [--ms 5000] [--json out.json]
// The live service has no ir.json: --url http://127.0.0.1:4461/testing-basics/slides/ --ir http://127.0.0.1:4470/slides/ir.json
// Exit 1: findings. Exit 2: a step change could not be checked (the run proves nothing about it).
// Findings, each only when both parts are at least 40% opaque for 40 ms or longer (a shorter one is not reported):
//   overlap  a text over another text        covered  an opaque element over a text that is still leaving
//   flip     a text that changes its words while it fades out (a counter that jumps to 0 before it is gone)
// `data-behind` marks text that is covered or crossed on purpose. Judge each finding by looking (tools/film.mjs): a text
// that travels across another one is reported too. SVG shapes over text are not looked at.
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { readdirSync, writeFileSync } from 'node:fs'
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d }
const URL_ = arg('url', 'http://127.0.0.1:4470/slides/'), MS = Number(arg('ms', 5000)), ONLY = arg('sections', '').split(',').filter(Boolean), JSON_OUT = arg('json')
const REPO = process.env.PRESMIUM_REPO ?? fileURLToPath(new URL('../../..', import.meta.url))
const dir = readdirSync(`${REPO}/node_modules/.pnpm`).filter(d => /^playwright@\d/.test(d))[0]
const { chromium } = createRequire(import.meta.url)(`${REPO}/node_modules/.pnpm/${dir}/node_modules/playwright`)
const ir = await (await fetch(arg('ir', new URL('ir.json', URL_).href))).json()
const pages = ir.sections.map(s => ({ id: s.id, steps: s.stepIds?.length || s.steps || 1 })).filter(p => !ONLY.length || ONLY.includes(p.id))

// Runs in the page. `arm()` before the key press takes the state of rest; the sampler then runs on every frame.
const arm = ms => {
  // Asked for again on every frame: a page change replaces the slide.
  let slide, canvas
  const current = () => { slide = document.querySelector('.pm-slide-fit__canvas .pm-slide'); canvas = slide?.closest('.pm-slide-fit__canvas'); return !!slide }
  current()
  const range = document.createRange()
  const texts = () => {
    const box = canvas.getBoundingClientRect(), k = box.width / canvas.offsetWidth || 1, alpha = new Map(), list = []
    const opacity = e => { if (!e || e === canvas) return 1; let v = alpha.get(e); if (v === undefined) { const c = getComputedStyle(e); v = c.display === 'none' || c.visibility === 'hidden' ? 0 : Number(c.opacity) * opacity(e.parentElement); alpha.set(e, v) } return v }
    for (const w = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT); w.nextNode();) {
      const n = w.currentNode, host = n.parentElement
      if (!n.data.trim() || !host || host.closest('.pm-slide__footer, .pm-slide__more, .pm-slide__layers, script, style, [aria-live]')) continue
      range.selectNodeContents(n)
      let r = null
      for (const q of range.getClientRects()) if (q.width >= 2 && q.height >= 2) { r = q; break }
      const o = opacity(host)
      const b = r && [(r.left - box.left) / k, (r.top - box.top) / k, (r.right - box.left) / k, (r.bottom - box.top) / k]
      // Ink: the middle 64% of the line box; text clipped away to nothing (screen reader only) has no box worth looking at.
      list.push({ n, host, o, text: n.data.trim().slice(0, 28), ink: b && [b[0] + .5, b[1] + (b[3] - b[1]) * .18, b[2] - .5, b[3] - (b[3] - b[1]) * .18] })
    }
    return { list, opacity, box, k }
  }
  const opaque = e => { const m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(e).backgroundColor), p = m && m[1].split(',').map(Number); return !!p && (p.length < 4 || p[3] > .9) }
  const hit = (a, b) => { const w = Math.min(a[2], b[2]) - Math.max(a[0], b[0]), h = Math.min(a[3], b[3]) - Math.max(a[1], b[1]); return w > 2 && h > 2 ? w * h / Math.min((a[2] - a[0]) * (a[3] - a[1]), (b[2] - b[0]) * (b[3] - b[1])) : 0 }
  const before = new Map(texts().list.filter(t => t.ink && t.o >= .4).map(t => [t.n, { data: t.n.data, o: t.o, host: t.host }]))
  const spans = new Map(), changed = new Map()
  const note = (key, kind, t, at) => { const s = spans.get(key) ?? { kind, what: at, from: t, to: t, worst: 0 }; s.to = t; spans.set(key, s) }
  let start = 0
  const frame = () => {
    const t = performance.now() - start
    if (t > ms) { window.__done = true; return }
    if (!current()) return void requestAnimationFrame(frame)
    const { list, opacity, box, k } = texts()
    const seen = list.filter(x => x.ink && x.o >= .4 && x.host.closest('[data-behind]') === null)
    for (let i = 0; i < seen.length; i++) for (let j = i + 1; j < seen.length; j++) {
      const a = seen[i], b = seen[j]
      if (a.host === b.host || a.host.contains(b.host) || b.host.contains(a.host) || a.host.parentElement === b.host.parentElement && a.host.parentElement.tagName === 'text') continue
      if (a.text === b.text && Math.abs(a.ink[0] - b.ink[0]) < 3 && Math.abs(a.ink[1] - b.ink[1]) < 3) continue
      if (hit(a.ink, b.ink) > .12) note(`o|${a.text}|${b.text}`, 'overlap', t, `"${a.text}" over "${b.text}"`)
    }
    // Opaque HTML elements drawn later than the text and lying over it.
    const solid = [...slide.querySelectorAll('button, [role=button], .pm-block--component div')].filter(e => opacity(e) >= .4 && opaque(e)).map(e => ({ e, r: e.getBoundingClientRect() })).filter(x => x.r.width > 2)
    for (const x of seen) if (before.has(x.n)) for (const { e, r } of solid) {
      if (e.contains(x.host) || x.host.contains(e) || !(x.host.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)) continue
      const R = [(r.left - box.left) / k, (r.top - box.top) / k, (r.right - box.left) / k, (r.bottom - box.top) / k]
      const w = Math.min(x.ink[2], R[2]) - Math.max(x.ink[0], R[0]), h = Math.min(x.ink[3], R[3]) - Math.max(x.ink[1], R[1])
      if (w > 3 && h > 3 && w * h / ((x.ink[2] - x.ink[0]) * (x.ink[3] - x.ink[1])) > .12) note(`c|${x.text}|${e.textContent.slice(0, 20)}`, 'covered', t, `"${x.text}" under "${e.textContent.trim().slice(0, 20) || e.className}"`)
    }
    for (const x of list) { const b = before.get(x.n); if (b && b.data !== x.n.data && x.o >= .4) { const c = changed.get(x.n) ?? { from: t, to: t, was: b.data.trim(), now: x.n.data.trim(), host: x.host }; c.to = t; changed.set(x.n, c) } }
    requestAnimationFrame(frame)
  }
  window.__done = false
  window.__result = () => {
    const out = [...spans.values()].filter(s => s.to - s.from >= 40 && !(s.kind === 'covered' && s.to > ms - 60)) // covered at rest: check-slides.mjs judges it
      .map(s => ({ kind: s.kind, detail: `${s.what}, ${Math.round(s.from)}-${Math.round(s.to)} ms` }))
    const now = new Map(texts().list.map(t => [t.n, t.o]))
    // A changed text counts only when it is gone at rest: it was on its way out.
    for (const [n, c] of changed) if (!n.isConnected || (now.get(n) ?? 0) < .1) if (c.to - c.from >= 40) out.push({ kind: 'flip', detail: `"${c.was}" became "${c.now}" while leaving, ${Math.round(c.from)}-${Math.round(c.to)} ms` })
    return out
  }
  window.addEventListener('keydown', () => { start = performance.now(); requestAnimationFrame(frame) }, { capture: true, once: true })
  return before.size
}

const browser = await chromium.launch(), rows = []
const all = ir.sections.map(s => ({ id: s.id, steps: s.stepIds?.length || s.steps || 1 }))
const before = (p, k) => { if (k > 0) return { id: p.id, step: k - 1 }; const i = all.findIndex(a => a.id === p.id); return i > 0 ? { id: all[i - 1].id, step: all[i - 1].steps - 1 } : undefined }

async function change(p, k, from) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
  try {
    await page.goto(`${URL_}?view=present&section=${encodeURIComponent(from.id)}&step=${from.step}`)
    await page.waitForSelector('.pm-slide__body', { timeout: 10000 }); await page.evaluate(() => document.fonts.ready)
    await page.waitForTimeout(700)
    await page.waitForFunction(() => document.getAnimations().every(a => a.playState !== 'running' || a.effect?.getComputedTiming().iterations === Infinity), null, { timeout: 12000 }).catch(() => {})
    await page.waitForTimeout(1500)
    const texts = await page.evaluate(arm, MS)
    await page.keyboard.press('ArrowRight')
    await page.waitForFunction(() => window.__done, null, { timeout: MS + 15000 })
    const problems = await page.evaluate(() => window.__result())
    const now = await page.evaluate(() => { const e = document.querySelector('.pm-present'); return `${e?.dataset.section ?? ''}#${e?.dataset.step ?? ''}` })
    const [section, step] = now.split('#')
    if (step && step !== String(k) || section && section !== p.id) throw new Error(`ArrowRight led to ${now}`)
    return { section: p.id, step: k, texts, problems }
  } finally { await page.close() }
}
for (const p of pages) for (let k = 0; k < p.steps; k++) {
  const from = before(p, k)
  if (!from) continue // the first step of the deck has nothing before it
  let row
  for (let i = 0; i < 5 && !row; i++) try { row = await change(p, k, from) } catch (e) { if (i === 4) row = { section: p.id, step: k, problems: [], failed: String(e.message).split('\n')[0] }; else await new Promise(r => setTimeout(r, 600)) }
  rows.push(row)
}
await browser.close()
let n = 0
for (const r of rows) for (const q of r.problems) { n++; console.log(`ERROR ${r.section}#${r.step} ${q.kind}: ${q.detail}`) }
const failed = rows.filter(r => r.failed)
for (const r of failed) console.log(`NOT CHECKED ${r.section}#${r.step}: ${r.failed}`)
console.log(`\n${pages.length} pages, ${rows.length} step changes, ${n} errors, ${failed.length} not checked`)
if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(rows, null, 1))
process.exit(failed.length ? 2 : n ? 1 : 0)
