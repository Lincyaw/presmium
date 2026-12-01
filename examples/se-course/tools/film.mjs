// Films the real playback of each step: arrives at step k-1, presses ArrowRight, and takes a picture every `--every` ms.
// One contact sheet per page (a row per step). For judging motion; look at every sheet.
//   node tools/film.mjs [--url http://127.0.0.1:4470/slides/] [--sections a,b] [--out dir] [--every 250] [--frames 12]
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { mkdirSync, readdirSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
const arg = (n, d) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : d }
const URL_ = arg('url', 'http://127.0.0.1:4470/slides/'), OUT = arg('out', 'film'), EVERY = Number(arg('every', 250)), N = Number(arg('frames', 12))
const ONLY = arg('sections', '').split(',').filter(Boolean)
const REPO = process.env.PRESMIUM_REPO ?? fileURLToPath(new URL('../../..', import.meta.url))
const pw = readdirSync(`${REPO}/node_modules/.pnpm`).filter(d => /^playwright@\d/.test(d))[0]
const { chromium } = createRequire(import.meta.url)(`${REPO}/node_modules/.pnpm/${pw}/node_modules/playwright`)
const ir = await (await fetch(new URL('ir.json', URL_))).json()
const pages = ir.sections.map(s => ({ id: s.id, steps: s.stepIds?.length || s.steps || 1 })).filter(p => !ONLY.length || ONLY.includes(p.id))
mkdirSync(OUT, { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 980, height: 551 } })
const go = async u => { for (let i = 0; i < 8; i++) { try { await page.goto(u); await page.waitForSelector('.pm-slide__body', { timeout: 10000 }); await page.evaluate(() => document.fonts.ready); return } catch { await page.waitForTimeout(400) } } throw new Error(u) }
for (const p of pages) {
  const files = []
  for (let k = 0; k < p.steps; k++) {
    await go(`${URL_}?view=present&section=${p.id}&step=${k === 0 ? 0 : k - 1}`)
    await page.waitForTimeout(k === 0 ? 0 : 900)
    if (k > 0) { await page.keyboard.press('ArrowRight') }
    const t0 = Date.now()
    for (let n = 0; n < N; n++) {
      await page.waitForTimeout(Math.max(0, n * EVERY - (Date.now() - t0)))
      const f = `${OUT}/_${p.id}-${String(k).padStart(2, '0')}-${String(n).padStart(2, '0')}.png`
      await page.screenshot({ path: f }); files.push(f)
    }
  }
  execFileSync('montage', [...files, '-tile', `${N}x`, '-geometry', '230x129+2+2', '-background', '#888', `${OUT}/${p.id}.png`])
  console.log(p.id, p.steps)
}
await browser.close()
