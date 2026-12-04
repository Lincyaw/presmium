import { gsapScene } from '@lincyaw/addon-motion/scene'

// Riddle Me This, a two-minute narrated paper video in one scene. A cover opens it (cover): the paper's title, authors and a
// small riddle reply; the title then flies into the corner mark. One object carries the rest: the agent's reply from the
// paper's Figure 1. Its five spans pull lookup lines (s1); it shrinks into one cryptic dot among many sessions (s2);
// the cryptic dots line up and split by wording vs context (s3); they gather back into the reply, which a "more detail"
// prompt makes worse on the meter (s4); UnRiddler's shared state rewrites it line by line (s5); the clear reply becomes
// the UnRiddler bar of Table 2 (s6), and that bar becomes the title's underline (s7).
//
// Positions are in container units (cqw, cqh) through CSS variables, so GSAP tweens plain numbers; the SVG layer is
// 160 × 90 units across the frame. What must be read stays above 75% of the height, clear of two caption lines.

const TYPE = { tiny: 1.2, small: 1.45, label: 1.65, body: 1.85, lead: 2.5, title: 3.6, hero: 5.6 }

const C = {
  dev: '#3a7bd5',
  word: '#e07a1f',
  ctx: '#d1495b',
  look: '#c99200',
  clear: '#2f9e6e',
}

const vx = (cqw: number) => cqw * 1.6
const vy = (cqh: number) => cqh * 0.9

function clock(at: (k: number) => number, durations: readonly number[]) {
  const T = (k: number, f = 0) => at(k) / 1000 + f * ((durations[k] ?? 0) / 1000)
  return T
}

function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// ---- The reply (paper, Figure 1: a constructed example) -----------------------------------------------------------

const QUESTION = 'What changed in the cache adapter? Can I merge it?'
const SPANS = [
  { cat: 'Opaque wording', color: C.word, old: 'The fallback leg still bites.', clear: 'The fallback still fails on empty input.', src: 1, state: 4 },
  { cat: 'Unclear relation', color: C.ctx, old: 'Cache is local. Lock stays. Safe now.', clear: 'The cache is now per-request, but the shared queue still needs its lock.', src: 0, state: 2 },
  { cat: 'Ambiguous reference', color: C.ctx, old: 'Move it before that, then rerun.', clear: 'Move the empty-input check before the retry loop.', src: 0, state: 1 },
  { cat: 'Unspecified scope', color: C.ctx, old: 'Ledger: 15/15 green.', clear: '15 unit tests pass; integration tests have not run.', src: 2, state: 3 },
  { cat: 'Inconsistent naming', color: C.ctx, old: 'The bridge is done.', clear: 'The cache adapter is updated.', src: 1, state: 1 },
]
const CARD = { l: 5, t: 24, w: 46, h: 50 }
const ROW0 = 6.2, ROWH = 8.7
const rowMid = (i: number) => CARD.t + ROW0 + i * ROWH + 5.4
const SOURCES = [
  { name: 'Chat history', t: 14 },
  { name: 'Code search', t: 33 },
  { name: 'Test records', t: 52 },
]
const SRC_L = 71, SRC_W = 23, SRC_H = 13

// ---- The sessions (illustrative layout at the paper's rates) ------------------------------------------------------

const N_SESSIONS = 48, N_REPLIES = 317, N_CRYPTIC_SESSIONS = 15, N_CRYPTIC = 34, N_WORD = 11
const COLS = 6, F_X = 5, F_COL = 8.6, F_Y = 12, F_ROW = 7.4, DOT = 0.72

const sessions = (() => {
  const r = rng(11)
  const lens = Array.from({ length: N_SESSIONS }, () => 2 + Math.floor(r() * 10))
  let sum = lens.reduce((a, b) => a + b, 0)
  while (sum !== N_REPLIES) {
    const i = Math.floor(r() * N_SESSIONS)
    if (sum < N_REPLIES && lens[i]! < 11) { lens[i]!++; sum++ }
    else if (sum > N_REPLIES && lens[i]! > 2) { lens[i]!--; sum-- }
  }
  const picked = new Set<number>()
  while (picked.size < N_CRYPTIC_SESSIONS) picked.add(Math.floor(r() * N_SESSIONS))
  const red = new Map<number, number>([...picked].map(i => [i, 1]))
  let extra = N_CRYPTIC - N_CRYPTIC_SESSIONS
  while (extra > 0) {
    const i = [...picked][Math.floor(r() * N_CRYPTIC_SESSIONS)]!
    if (red.get(i)! < Math.min(lens[i]!, 4)) { red.set(i, red.get(i)! + 1); extra-- }
  }
  return lens.map((len, i) => {
    const col = i % COLS, row = Math.floor(i / COLS)
    const x0 = F_X + col * F_COL + 0.6, y = F_Y + row * F_ROW + 3.3
    const slots = Array.from({ length: len }, (_, k) => k)
    const reds = new Set<number>()
    while (reds.size < (red.get(i) ?? 0)) reds.add(slots[Math.floor(r() * len)]!)
    return { len, x0, y, reds: [...reds].sort((a, b) => a - b) }
  })
})()
const dots = sessions.flatMap((s, si) => Array.from({ length: s.len }, (_, k) => ({ si, x: vx(s.x0 + k * DOT), y: vy(s.y), red: s.reds.includes(k) })))
const reds = dots.filter(d => d.red)
const cardCx = vx(CARD.l + CARD.w / 2), cardCy = vy(CARD.t + CARD.h / 2)
// The dot the reply shrinks into: the first cryptic reply of the cryptic session nearest the card's centre.
const hero = reds.reduce((best, d, i) => (Math.hypot(d.x - cardCx, d.y - cardCy) < Math.hypot(reds[best]!.x - cardCx, reds[best]!.y - cardCy) ? i : best), 0)
// s3: one row, the cryptic replies with opaque wording on the left, the others on the right.
const LINE_Y = vy(37)
const lineX = (i: number) => (i < N_WORD ? vx(10 + i * 2.1) : vx(41 + (i - N_WORD) * 2.1))

// ---- Table 2 (overall cryptic-response rate, 300 replay turns, three models) ---------------------------------------

const TABLE = [
  { name: 'Detailed prompt', v: 19.13 },
  { name: 'Caveman', v: 15.29 },
  { name: 'Humanizer', v: 14.54 },
  { name: 'Vanilla', v: 14.29 },
  { name: 'Karpathy skill', v: 12.51 },
  { name: 'ELI5 prompt', v: 12.18 },
  { name: 'UnRiddler', v: 9.98 },
]
const VAN = 3, DET = 0, UNR = 6
// s6 layout: rows down the frame, bars from x = 30, 2.1 cqw per point.
const B6 = { x: 30, k: 2.1, y: (i: number) => 13 + i * 7.6, h: 4.4 }
// s4 layout (the meter beside the reply): only Vanilla and Detailed, 1 cqw per point.
const B4 = { x: 72, k: 1.0, y: (i: number) => (i === VAN ? 30 : 39), h: 4.4 }

const PANEL = [
  { key: 'Goal', val: 'merge the cache-adapter fix' },
  { key: 'Objects', val: 'bridge = cache adapter' },
  { key: 'Constraint', val: 'shared queue keeps its lock' },
  { key: 'Status', val: '15 unit tests pass · integration not run' },
  { key: 'Risk check', val: 'jargon · object change · scope · status' },
]
// Which panel row rewrites which line, in the order they are rewritten.
const REWRITES = [0, 1, 2, 3, 4].map(i => ({ line: i, row: SPANS[i]!.state }))

const pos = (l: number, t: number, w?: number) => `--l:${l};--t:${t};${w === undefined ? '' : `--w:${w};`}`

export default gsapScene(({ root, gsap, at, durations }) => {
  const clk = clock(at, durations)
  // State 0 is the cover; the film's states s0–s7 follow it.
  const C0 = (f = 0) => clk(0, f)
  const T = (k: number, f = 0) => clk(k + 1, f)

  root.innerHTML = `<div class="fx"><style>
    .fx { position: absolute; inset: 0; container-type: size; overflow: hidden; font-family: var(--pm-font-sans);
      color: var(--pm-color-ink); background: var(--pm-color-surface); line-height: 1.3; }
    @scope {
      * { box-sizing: border-box; }
      .p { position: absolute; left: calc(var(--l) * 1cqw); top: calc(var(--t) * 1cqh); }
      .muted { color: var(--pm-color-muted); }
      .note { font-size: ${TYPE.tiny}cqw; color: var(--pm-color-muted); white-space: nowrap; }
      svg.layer { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
      .brand { position: absolute; left: 2.4cqw; top: 2.6cqh; font-size: ${TYPE.small}cqw; white-space: nowrap; color: var(--pm-color-muted); }
      .brand b { color: var(--pm-color-ink); margin-right: 0.8cqw; font-weight: 800; }

      .bubble { width: 46cqw; height: 11.5cqh; display: flex; gap: 1.2cqw; align-items: center; padding: 0 1.4cqw;
        border-radius: 1cqw; background: color-mix(in srgb, ${C.dev} 10%, var(--pm-color-surface));
        border: 0.12cqw solid color-mix(in srgb, ${C.dev} 45%, var(--pm-color-surface)); font-size: ${TYPE.body}cqw; }
      .avatar { flex: none; width: 3.2cqw; height: 3.2cqw; border-radius: 50%; background: ${C.dev}; color: var(--pm-color-surface);
        display: grid; place-items: center; font-weight: 800; font-size: ${TYPE.small}cqw; }
      .ask { position: absolute; left: 31cqw; top: 18.6cqh; padding: 0.35cqw 1cqw; border-radius: 99cqw; white-space: nowrap;
        font-size: ${TYPE.small}cqw; font-weight: 650; background: var(--pm-color-surface); border: 0.12cqw solid var(--pm-color-line-strong); }

      .card { width: ${CARD.w}cqw; height: ${CARD.h}cqh; border-radius: 1cqw; background: var(--pm-color-surface);
        border: 0.14cqw solid var(--pm-color-line-strong); transform-origin: 50% 50%; }
      .card__ring { position: absolute; inset: -0.14cqw; border-radius: 1cqw; border: 0.28cqw solid ${C.clear}; }
      .card__h { position: absolute; left: 2cqw; right: 2cqw; top: 1.6cqh; display: flex; align-items: center; gap: 0.8cqw;
        font-size: ${TYPE.label}cqw; font-weight: 700; }
      .plus { color: ${C.clear}; }
      .cnt { margin-left: auto; display: flex; align-items: center; gap: 0.6cqw; font-size: ${TYPE.small}cqw; font-weight: 650;
        padding: 0.25cqw 0.9cqw; border-radius: 99cqw; color: ${C.look}; background: color-mix(in srgb, ${C.look} 14%, var(--pm-color-surface)); }
      .cnt__n { position: relative; display: inline-block; width: 1.1cqw; height: 1.2em; }
      .cnt__n b { position: absolute; inset: 0; text-align: center; font-variant-numeric: tabular-nums; }
      .row { position: absolute; left: 2cqw; width: 42cqw; height: ${ROWH}cqh; }
      .old, .new { position: absolute; left: 0; top: 0; width: 100%; }
      .lab { font-size: ${TYPE.tiny}cqw; font-weight: 700; white-space: nowrap; height: 2.6cqh; }
      .txt { position: relative; display: inline-block; font-size: ${TYPE.body}cqw; white-space: nowrap; }
      .ul { position: absolute; left: 0; right: 0; bottom: -0.25cqh; height: 0.45cqh; border-radius: 99cqw; transform-origin: 0 50%; }
      .new { top: 0.6cqh; font-size: ${TYPE.label}cqw; padding-left: 1cqw; border-left: 0.35cqw solid ${C.clear}; line-height: 1.25; }

      .src { width: ${SRC_W}cqw; height: ${SRC_H}cqh; border-radius: 0.8cqw; padding: 1.2cqh 1cqw; background: var(--pm-color-surface);
        border: 0.14cqw solid color-mix(in srgb, ${C.look} 55%, var(--pm-color-surface)); transform-origin: 0 50%; }
      .src__t { font-size: ${TYPE.small}cqw; font-weight: 700; }
      .src i { display: block; height: 1cqh; margin-top: 1.4cqh; border-radius: 99cqw; background: var(--pm-color-line); }

      .stat { display: flex; align-items: baseline; gap: 1cqw; white-space: nowrap; }
      .stat b { font-size: ${TYPE.title}cqw; font-variant-numeric: tabular-nums; }
      .stat span { font-size: ${TYPE.body}cqw; }

      .big { font-size: ${TYPE.title}cqw; font-weight: 800; white-space: nowrap; }
      .cap { font-size: ${TYPE.body}cqw; white-space: nowrap; }
      .chip { display: inline-block; padding: 0.35cqw 1cqw; border-radius: 99cqw; white-space: nowrap; font-size: ${TYPE.label}cqw;
        font-weight: 650; color: ${C.ctx}; background: color-mix(in srgb, ${C.ctx} 12%, var(--pm-color-surface)); }

      .bl { width: 18cqw; text-align: right; font-size: ${TYPE.small}cqw; white-space: nowrap; }
      .bb { height: calc(var(--h, ${B6.h}) * 1cqh); width: calc(var(--w) * 1cqw); border-radius: 0 0.4cqw 0.4cqw 0; background: var(--pm-color-line-strong); }
      .bv { font-size: ${TYPE.small}cqw; font-weight: 700; white-space: nowrap; font-variant-numeric: tabular-nums;
        padding: 0 0.3cqw; margin-left: -0.3cqw; background: var(--pm-color-surface); }
      .vline { position: absolute; width: 0; border-left: 0.18cqw dashed var(--pm-color-ink); }

      .panel { width: 39cqw; }
      .ph { display: flex; align-items: baseline; gap: 1cqw; white-space: nowrap; }
      .ph b { font-size: ${TYPE.lead}cqw; color: ${C.clear}; }
      .pr { position: absolute; left: 0; width: 39cqw; min-height: 7cqh; display: flex; gap: 1cqw; align-items: center; padding: 0.6cqh 1cqw;
        border-radius: 0.6cqw; }
      .pr__hl { position: absolute; inset: 0; border-radius: 0.6cqw; background: color-mix(in srgb, ${C.clear} 16%, var(--pm-color-surface)); }
      .pr__k { position: relative; flex: none; width: 9cqw; font-size: ${TYPE.small}cqw; font-weight: 700; color: ${C.clear}; }
      .pr__v { position: relative; font-size: ${TYPE.small}cqw; line-height: 1.25; }
      .rule { position: absolute; left: 0; width: 39cqw; height: 0; border-top: 0.12cqw solid var(--pm-color-line); }
      .ok { display: inline-block; padding: 0.35cqw 1cqw; border-radius: 99cqw; font-size: ${TYPE.label}cqw; font-weight: 700;
        color: ${C.clear}; background: color-mix(in srgb, ${C.clear} 14%, var(--pm-color-surface)); white-space: nowrap; }

      .center { position: absolute; left: 0; width: 100cqw; text-align: center; }

      .cv-k { font-size: ${TYPE.small}cqw; font-weight: 700; letter-spacing: 0.12em; color: ${C.clear}; white-space: nowrap; }
      .cv-t { font-size: 6.4cqw; font-weight: 800; line-height: 1.3; white-space: nowrap; transform-origin: 0 0; }
      .cv-s { font-size: ${TYPE.lead}cqw; line-height: 1.3; white-space: nowrap; }
      .cv-a { font-size: ${TYPE.body}cqw; white-space: nowrap; }
      .cv-f { font-size: ${TYPE.small}cqw; white-space: nowrap; color: var(--pm-color-muted); }
      .cv-m { width: 31cqw; height: 46cqh; border-radius: 1.2cqw; background: var(--pm-color-surface);
        border: 0.14cqw solid var(--pm-color-line-strong); box-shadow: 0 1.2cqh 3cqh color-mix(in srgb, var(--pm-color-ink) 10%, transparent); }
      .cv-m__h { position: absolute; left: 2cqw; top: 2.4cqh; font-size: ${TYPE.label}cqw; font-weight: 700; }
      .cv-r { position: absolute; left: 2cqw; height: 1.6cqh; border-radius: 99cqw; background: var(--pm-color-line); }
      .cv-u { position: absolute; left: 0; right: 0; bottom: -1.2cqh; height: 0.5cqh; border-radius: 99cqw; transform-origin: 0 50%; }
      .cv-q { position: absolute; right: -2cqw; top: -3cqh; width: 6cqw; height: 6cqw; border-radius: 50%; display: grid; place-items: center;
        font-size: 3.6cqw; font-weight: 800; color: var(--pm-color-surface); background: ${C.look}; }
    }
  </style>
    <div class="brand"><b class="brand__t">Riddle Me This</b><span class="brand__a">Liang, Zhong, Chen, He · CUHK-Shenzhen</span></div>

    <div class="p cv-k" style="${pos(7, 27)}">A PAPER IN TWO MINUTES</div>
    <div class="p cv-t" style="${pos(7, 31)}">Riddle Me This</div>
    <div class="p cv-s" style="${pos(7, 46)}">When Developers Must Decipher<br>LLM-Agent Responses</div>
    <div class="p cv-a" style="${pos(7, 63)}">Linxi Liang · Zhiqing Zhong · Mingyu Chen · Pinjia He</div>
    <div class="p cv-f" style="${pos(7, 68)}">The Chinese University of Hong Kong, Shenzhen · preprint, December 2026</div>
    <div class="p cv-m" style="${pos(62, 28)}">
      <div class="cv-m__h">Agent</div>
      ${[70, 84, 62, 46, 56].map((w, i) => `<div class="cv-r cv-r${i}" style="top:${11 + i * 6.6}cqh;width:${w * 0.27}cqw"><i class="cv-u cv-u${i}" style="background:${SPANS[i]!.color}"></i></div>`).join('')}
      <div class="cv-q">?</div>
    </div>

    <svg class="layer" viewBox="0 0 160 90">
      ${SPANS.map((s, i) => {
        const x1 = vx(CARD.l + CARD.w), y1 = vy(rowMid(i))
        const src = SOURCES[s.src]!
        const off = SPANS.slice(0, i).filter(o => o.src === s.src).length * 3 - 1.5
        const x2 = vx(SRC_L), y2 = vy(src.t + SRC_H / 2 + off)
        return `<path class="look look${i}" d="M${x1},${y1} C${x1 + 12},${y1} ${x2 - 12},${y2} ${x2},${y2}" fill="none" stroke="${C.look}" stroke-width="0.45" stroke-linecap="round"/>`
      }).join('')}
      ${sessions.map((s, i) => `<rect class="sess${s.reds.length ? ' sess--c' : ''}" x="${vx(s.x0 - 0.5)}" y="${vy(s.y - 2)}" width="${vx((s.len - 1) * DOT + 1)}" height="${vy(4)}" rx="1" fill="none" stroke="${s.reds.length ? C.ctx : 'none'}" stroke-width="0.35"/>`).join('')}
      ${dots.map(d => `<circle class="gd" cx="${d.x}" cy="${d.y}" r="0.42" fill="var(--pm-color-line-strong)"/>`).join('')}
      ${reds.map((d, i) => `<circle class="rd rd${i}" cx="${d.x}" cy="${d.y}" r="0.42" fill="${C.ctx}"/>`).join('')}
    </svg>

    <div class="p bubble" style="${pos(5, 9.5)}"><span class="avatar">Dev</span><span>${QUESTION}</span></div>
    <div class="ask">+ “Explain in more detail.”</div>

    ${SOURCES.map((s, i) => `<div class="p src src${i}" style="${pos(SRC_L, s.t)}"><div class="src__t">${s.name}</div><i style="width:80%"></i><i style="width:55%"></i></div>`).join('')}

    <div class="p card" style="${pos(CARD.l, CARD.t)}">
      <div class="card__ring"></div>
      <div class="card__h"><span>Agent</span><span class="plus">+ UnRiddler</span>
        <span class="cnt">Lookups <span class="cnt__n">${[0, 1, 2, 3, 4, 5].map(n => `<b class="cn cn${n}">${n}</b>`).join('')}</span></span></div>
      ${SPANS.map((s, i) => `<div class="row row${i}" style="top:${ROW0 + i * ROWH}cqh">
        <div class="old old${i}"><div class="lab lab${i}" style="color:${s.color}">${i + 1} · ${s.cat}</div>
          <span class="txt">${s.old}<i class="ul ul${i}" style="background:${s.color}"></i></span></div>
        <div class="new new${i}">${s.clear}</div>
      </div>`).join('')}
    </div>

    <div class="p stat s2a" style="${pos(61, 15)}"><b style="color:${C.ctx}">10.6%</b><span>of replies are cryptic</span></div>
    <div class="p stat s2b" style="${pos(61, 28)}"><b style="color:${C.ctx}">31.3%</b><span>of sessions have at least one</span></div>
    <div class="p stat s2c" style="${pos(61, 41)}"><b style="color:${C.ctx}">59%</b><span>for the highest-rate models</span></div>
    <div class="p note s2n" style="${pos(61, 55)}">each strip is one session (illustrative layout)</div>

    <div class="p s3a" style="${pos(10, 20)}"><div class="big" style="color:${C.word}">31.7%</div><div class="cap">opaque wording</div></div>
    <div class="p s3b" style="${pos(41, 20)}"><div class="big" style="color:${C.ctx}">68.3%</div><div class="cap">no opaque wording</div></div>
    ${['which object?', 'which tests?', 'why?'].map((w, i) => `<div class="p chip s3c s3c${i}" style="${pos(41 + i * 13, 45)}">${w}</div>`).join('')}
    <div class="p note s3n" style="${pos(41, 53)}">relations · references · scope · naming (C2–C5)</div>

    <div class="vline" style="left:${B6.x + TABLE[VAN]!.v * B6.k}cqw; top:${B6.y(0) - 4}cqh; height:${B6.y(6) - B6.y(0) + 8}cqh"></div>
    ${TABLE.map((r, i) => `
      <div class="p bl bl${i}" style="${pos(B6.x - 19, B6.y(i))}${i === UNR ? `color:${C.clear};font-weight:700` : ''}">${r.name}</div>
      <div class="p bb bb${i}" style="${pos(B6.x, B6.y(i), r.v * B6.k)}${i === UNR ? `background:${C.clear}` : i === DET ? `background:${C.ctx}` : i === VAN ? 'background:var(--pm-color-ink)' : ''}"></div>
      <div class="p bv bv${i}" style="${pos(B6.x + r.v * B6.k + 0.8, B6.y(i))}${i === UNR ? `color:${C.clear}` : i === DET ? `color:${C.ctx}` : ''}">${r.v.toFixed(2)}%</div>`).join('')}
    <div class="p m4t" style="${pos(59, 21)}"><span class="cap" style="font-weight:700">Cryptic replies</span></div>
    <div class="p chip m4d" style="${pos(72, 46)}">+4.84 pts</div>
    <div class="p t6m" style="${pos(80, 13)}">
      <div class="cap" style="font-weight:700;margin-bottom:1.6cqh">Per model</div>
      ${[['GPT-5.6-sol', '8.22', '3.44'], ['Fable 5.0', '17.52', '9.96'], ['Opus 4.8', '17.13', '16.53']].map(([m, a, b]) =>
        `<div style="margin-bottom:2.2cqh"><div style="font-size:${TYPE.small}cqw">${m}</div><div style="font-size:${TYPE.label}cqw;font-weight:700;font-variant-numeric:tabular-nums">${a} → <span style="color:${C.clear}">${b}</span></div></div>`).join('')}
    </div>

    <div class="p panel" style="${pos(57, 9.5)}">
      <div class="ph ph0"><b>UnRiddler</b><span class="note">an agent skill · fixed weights</span></div>
      <div class="note ph1" style="margin-top:1.2cqh">SHARED STATE, KEPT FROM THE DIALOGUE</div>
      ${PANEL.map((r, k) => `<div class="pr pr${k}" style="top:${(k < 4 ? 9 + k * 8.4 : 45.5)}cqh"><div class="pr__hl hl${k}"></div><span class="pr__k">${r.key}</span><span class="pr__v">${r.val}</span></div>`).join('')}
      <div class="rule pr-rule" style="top:44.2cqh"></div>
      <div class="ok nofit" style="position:absolute;top:56cqh;left:0">no fine-tuning · no rewrite pass</div>
    </div>

    <div class="center ttl" style="top:27cqh;font-size:${TYPE.hero}cqw;font-weight:800">Riddle Me This</div>
    <div class="center sub" style="top:39cqh;font-size:${TYPE.lead}cqw">When Developers Must Decipher LLM-Agent Responses</div>
    <div class="center auth" style="top:53cqh;font-size:${TYPE.body}cqw">Linxi Liang · Zhiqing Zhong · Mingyu Chen · Pinjia He</div>
    <div class="center aff muted" style="top:58.5cqh;font-size:${TYPE.small}cqw">The Chinese University of Hong Kong, Shenzhen · preprint, December 2026</div>
  </div>`

  const q = (s: string) => root.querySelectorAll(s)
  const tl = gsap.timeline()

  // Everything starts hidden; each state brings in its own.
  gsap.set(['.bubble', '.ask', '.card', '.card__ring', '.plus', '.old', '.new', '.lab', '.src', '.look', '.sess', '.gd', '.rd',
    '.stat', '.s2n', '.s3a', '.s3b', '.s3c', '.s3n', '.vline', '.bl', '.bb', '.bv', '.m4t', '.m4d', '.t6m',
    '.ph0', '.ph1', '.pr', '.pr__hl', '.pr-rule', '.nofit', '.ttl', '.sub', '.auth', '.aff', '.cn',
    '.brand', '.cv-k', '.cv-t', '.cv-s', '.cv-a', '.cv-f', '.cv-m', '.cv-r', '.cv-q'], { autoAlpha: 0 })
  gsap.set('.cv-u', { scaleX: 0 })
  gsap.set('.cnt', { autoAlpha: 0 })
  gsap.set('.ul', { scaleX: 0 })
  gsap.set('.look', { drawSVG: '0%' })
  gsap.set('.cn0', { autoAlpha: 1 })
  gsap.set(['.bl', '.bb', '.bv'], { yPercent: -50 })
  gsap.set('.bb', { '--h': B6.h })

  const count = (from: number, to: number, t: number) => {
    tl.set(`.cn${from}`, { autoAlpha: 0 }, t)
    tl.set(`.cn${to}`, { autoAlpha: 1 }, t)
    tl.fromTo('.cnt', { scale: 1.18 }, { scale: 1, duration: 0.35, ease: 'back.out(2)', immediateRender: false }, t)
  }

  // Cover: the series line, the title, the subtitle and authors; a small reply whose lines get underlined, and a "?".
  tl.to('.cv-k', { autoAlpha: 1, duration: 0.35 }, C0(0.03))
  tl.fromTo('.cv-t', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'expo.out', immediateRender: false }, C0(0.06))
  tl.fromTo('.cv-s', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'expo.out', immediateRender: false }, C0(0.16))
  tl.to(['.cv-a', '.cv-f'], { autoAlpha: 1, duration: 0.4, stagger: 0.12 }, C0(0.28))
  tl.fromTo('.cv-m', { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.55, ease: 'expo.out', immediateRender: false }, C0(0.24))
  tl.to('.cv-r', { autoAlpha: 1, duration: 0.25, stagger: 0.06 }, C0(0.32))
  tl.to('.cv-u', { scaleX: 1, duration: 0.35, ease: 'power2.out', stagger: 0.1 }, C0(0.44))
  tl.fromTo('.cv-q', { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.45, ease: 'back.out(2.2)', immediateRender: false }, C0(0.62))

  // s0: the cover clears and its title flies into the corner mark; the developer asks; the reply arrives line by line.
  tl.to(['.cv-k', '.cv-s', '.cv-a', '.cv-f'], { autoAlpha: 0, duration: 0.3 }, T(0))
  tl.to('.cv-m', { autoAlpha: 0, scale: 0.92, duration: 0.3, ease: 'power2.in' }, T(0))
  tl.to('.cv-t', { '--l': 2.4, '--t': 2.6, scale: 1.45 / 6.4, duration: 0.6, ease: 'power3.inOut' }, T(0) + 0.05)
  // On landing the title becomes the corner mark in one frame; the authors beside it follow.
  tl.set('.cv-t', { autoAlpha: 0 }, T(0) + 0.65)
  tl.set('.brand', { autoAlpha: 1 }, T(0) + 0.65)
  tl.fromTo('.brand__a', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3, immediateRender: false }, T(0) + 0.65)
  tl.fromTo('.bubble', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'expo.out', immediateRender: false }, T(0) + 0.8)
  tl.fromTo('.card', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'expo.out', immediateRender: false }, T(0, 0.24))
  tl.fromTo('.old', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'expo.out', stagger: 0.28, immediateRender: false }, T(0, 0.34))

  // s1: each span is marked, then its lookup line runs to where the developer must look; the counter keeps the tally.
  tl.fromTo('.src', { autoAlpha: 0, x: 20 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'expo.out', stagger: 0.08, immediateRender: false }, T(1, 0.02))
  tl.to('.cnt', { autoAlpha: 1, duration: 0.3 }, T(1, 0.06))
  SPANS.forEach((s, i) => {
    const t = T(1, 0.1 + i * 0.13)
    tl.to(`.lab${i}`, { autoAlpha: 1, duration: 0.25 }, t)
    tl.to(`.ul${i}`, { scaleX: 1, duration: 0.35, ease: 'power2.out' }, t)
    tl.to(`.look${i}`, { autoAlpha: 1, duration: 0.01 }, t + 0.3)
    tl.to(`.look${i}`, { drawSVG: '100%', duration: 0.5, ease: 'power2.inOut' }, t + 0.3)
    tl.fromTo(`.src${s.src}`, { scale: 1 }, { scale: 1.05, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out', immediateRender: false }, t + 0.8)
    count(i, i + 1, t + 0.8)
  })

  // s2: the reply shrinks into one cryptic dot; the sessions fill in around it.
  const h = `.rd${hero}`
  tl.to(['.src', '.look', '.bubble'], { autoAlpha: 0, duration: 0.3 }, T(2))
  tl.to('.card', { scale: 0.04, autoAlpha: 0, duration: 0.55, ease: 'power3.in' }, T(2))
  tl.fromTo(h, { autoAlpha: 0, attr: { cx: cardCx, cy: cardCy, r: 2.2 } }, { autoAlpha: 1, duration: 0.15, immediateRender: false }, T(2) + 0.45)
  tl.to(h, { attr: { cx: reds[hero]!.x, cy: reds[hero]!.y, r: 0.42 }, duration: 0.7, ease: 'power3.inOut' }, T(2) + 0.6)
  const rows = Math.ceil(N_SESSIONS / COLS)
  for (let r = 0; r < rows; r++) {
    const els = dots.flatMap((d, k) => (Math.floor(d.si / COLS) === r ? [q('.gd')[k]!] : []))
    tl.fromTo(els, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, stagger: 0.004, immediateRender: false }, T(2, 0.14) + r * 0.11)
  }
  tl.to(reds.map((_, i) => `.rd${i}`).filter(s => s !== h), { autoAlpha: 1, duration: 0.25, stagger: 0.03 }, T(2, 0.2))
  tl.fromTo('.s2a', { autoAlpha: 0, x: 16 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'expo.out', immediateRender: false }, T(2, 0.28))
  tl.to('.sess--c', { autoAlpha: 1, duration: 0.3, stagger: 0.05 }, T(2, 0.4))
  tl.fromTo('.s2b', { autoAlpha: 0, x: 16 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'expo.out', immediateRender: false }, T(2, 0.44))
  tl.fromTo('.s2c', { autoAlpha: 0, x: 16 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'expo.out', immediateRender: false }, T(2, 0.62))
  tl.to('.s2n', { autoAlpha: 1, duration: 0.3 }, T(2, 0.3))

  // s3: the cryptic replies leave their sessions, line up, and split: opaque wording on the left, missing context right.
  tl.to(['.gd', '.sess', '.stat', '.s2n'], { autoAlpha: 0, duration: 0.3 }, T(3))
  reds.forEach((_, i) => tl.to(`.rd${i}`, { attr: { cx: i < N_WORD ? vx(25) : vx(66), cy: LINE_Y, r: 0.8 }, duration: 0.6, ease: 'power3.inOut' }, T(3, 0.03) + i * 0.012))
  reds.forEach((_, i) => tl.to(`.rd${i}`, { attr: { cx: lineX(i), r: 1.05 }, duration: 0.5, ease: 'power3.out' }, T(3, 0.15) + (i % 12) * 0.015))
  tl.to(reds.slice(0, N_WORD).map((_, i) => `.rd${i}`), { attr: { fill: C.word }, duration: 0.3 }, T(3, 0.15))
  tl.fromTo('.s3a', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'expo.out', immediateRender: false }, T(3, 0.25))
  tl.fromTo('.s3b', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.4, ease: 'expo.out', immediateRender: false }, T(3, 0.52))
  tl.fromTo('.s3b .big', { scale: 1 }, { scale: 1.1, duration: 0.15, yoyo: true, repeat: 1, transformOrigin: '0% 70%', immediateRender: false }, T(3, 0.56))
  tl.fromTo('.s3c', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'expo.out', stagger: 0.35, immediateRender: false }, T(3, 0.62))
  tl.to('.s3n', { autoAlpha: 1, duration: 0.3 }, T(3, 0.56))

  // s4: the cryptic replies gather back into the reply; "explain in more detail" raises the meter.
  tl.to(['.s3a', '.s3b', '.s3c', '.s3n'], { autoAlpha: 0, duration: 0.3 }, T(4))
  tl.to('.rd', { attr: { cx: cardCx, cy: cardCy, r: 0.3 }, duration: 0.5, ease: 'power3.in' }, T(4))
  tl.to('.rd', { autoAlpha: 0, duration: 0.15 }, T(4) + 0.45)
  tl.fromTo('.card', { scale: 0.04, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.55, ease: 'expo.out', immediateRender: false }, T(4) + 0.45)
  tl.to('.bubble', { autoAlpha: 1, duration: 0.35 }, T(4) + 0.5)
  for (const i of [VAN, DET]) {
    tl.set([`.bl${i}`, `.bb${i}`, `.bv${i}`], { '--t': B4.y(i) }, T(4))
    tl.set(`.bl${i}`, { '--l': B4.x - 19 }, T(4))
    tl.set(`.bb${i}`, { '--l': B4.x }, T(4))
    tl.set(`.bv${i}`, { '--l': B4.x + TABLE[i]!.v * B4.k + 0.8 }, T(4))
  }
  tl.to('.m4t', { autoAlpha: 1, duration: 0.3 }, T(4, 0.44))
  tl.to([`.bl${VAN}`, `.bb${VAN}`], { autoAlpha: 1, duration: 0.25 }, T(4, 0.46))
  tl.fromTo(`.bb${VAN}`, { '--w': 0 }, { '--w': TABLE[VAN]!.v * B4.k, duration: 0.7, ease: 'power2.out', immediateRender: false }, T(4, 0.46))
  tl.to(`.bv${VAN}`, { autoAlpha: 1, duration: 0.3 }, T(4, 0.46) + 0.6)
  tl.fromTo('.ask', { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.8)', immediateRender: false }, T(4, 0.1))
  tl.to([`.bl${DET}`, `.bb${DET}`], { autoAlpha: 1, duration: 0.25 }, T(4, 0.74))
  tl.fromTo(`.bb${DET}`, { '--w': 0 }, { '--w': TABLE[DET]!.v * B4.k, duration: 0.9, ease: 'power2.out', immediateRender: false }, T(4, 0.74))
  tl.to(`.bv${DET}`, { autoAlpha: 1, duration: 0.3 }, T(4, 0.74) + 0.8)
  tl.fromTo('.m4d', { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'expo.out', immediateRender: false }, T(4, 0.88))

  // s5: UnRiddler's shared state fills in from the dialogue; each row it needs rewrites one line; the lookups go to 0.
  tl.to(['.ask', '.m4t', '.m4d', `.bl${VAN}`, `.bb${VAN}`, `.bv${VAN}`, `.bl${DET}`, `.bb${DET}`, `.bv${DET}`], { autoAlpha: 0, duration: 0.3 }, T(5))
  tl.to('.ph0', { autoAlpha: 1, duration: 0.35 }, T(5) + 0.35)
  tl.to('.ph1', { autoAlpha: 1, duration: 0.35 }, T(5) + 0.5)
  tl.fromTo(['.pr0', '.pr1', '.pr2', '.pr3'], { autoAlpha: 0, x: 14 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'expo.out', stagger: 0.45, immediateRender: false }, T(5, 0.34))
  tl.to('.pr-rule', { autoAlpha: 1, duration: 0.3 }, T(5, 0.56))
  tl.fromTo('.pr4', { autoAlpha: 0, x: 14 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'expo.out', immediateRender: false }, T(5, 0.58))
  REWRITES.forEach(({ line, row }, n) => {
    const t = T(5, 0.62 + n * 0.06)
    tl.to(`.hl${row}`, { autoAlpha: 1, duration: 0.2 }, t)
    tl.to(`.old${line}`, { autoAlpha: 0, y: -8, duration: 0.25, ease: 'power2.in' }, t + 0.2)
    tl.fromTo(`.new${line}`, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'expo.out', immediateRender: false }, t + 0.4)
    count(5 - n, 4 - n, t + 0.45)
    tl.to(`.hl${row}`, { autoAlpha: 0, duration: 0.2 }, t + 0.7)
  })
  tl.to(['.card__ring', '.plus'], { autoAlpha: 1, duration: 0.35 }, T(5, 0.94))
  tl.fromTo('.nofit', { autoAlpha: 0, scale: 0.9 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.8)', immediateRender: false }, T(5, 0.76))

  // s6: Table 2. The previous page clears first; the clear reply shrinks into UnRiddler's bar; only then the Vanilla
  // line and the baselines grow above it, and the UnRiddler value lands last.
  const t6 = T(6)
  tl.to(['.panel', '.ph0', '.ph1', '.pr', '.pr-rule', '.nofit', '.bubble'], { autoAlpha: 0, duration: 0.3 }, t6)
  for (const i of [VAN, DET]) {
    tl.set([`.bl${i}`, `.bb${i}`, `.bv${i}`], { '--t': B6.y(i) }, t6)
    tl.set(`.bl${i}`, { '--l': B6.x - 19 }, t6)
    tl.set(`.bb${i}`, { '--l': B6.x }, t6)
    tl.set(`.bv${i}`, { '--l': B6.x + TABLE[i]!.v * B6.k + 0.8 }, t6)
  }
  tl.to('.card', { '--l': B6.x - 18, '--t': B6.y(UNR) - CARD.h / 2, scale: 0.1, duration: 0.55, ease: 'power3.in' }, t6 + 0.15)
  tl.to('.card', { autoAlpha: 0, duration: 0.12 }, t6 + 0.6)
  tl.to([`.bl${UNR}`, `.bb${UNR}`], { autoAlpha: 1, duration: 0.15 }, t6 + 0.65)
  tl.fromTo(`.bb${UNR}`, { '--w': 0 }, { '--w': TABLE[UNR]!.v * B6.k, duration: 0.6, ease: 'power2.out', immediateRender: false }, t6 + 0.65)
  const base = TABLE.map((_, i) => i).filter(i => i !== UNR)
  tl.to('.vline', { autoAlpha: 1, duration: 0.3 }, t6 + 1.3)
  base.forEach((i, n) => {
    const t = t6 + 1.35 + n * 0.12
    tl.to([`.bl${i}`, `.bb${i}`], { autoAlpha: 1, duration: 0.2 }, t)
    tl.fromTo(`.bb${i}`, { '--w': 0 }, { '--w': TABLE[i]!.v * B6.k, duration: 0.6, ease: 'power2.out', immediateRender: false }, t)
    tl.to(`.bv${i}`, { autoAlpha: 1, duration: 0.25 }, t + 0.5)
  })
  tl.fromTo(`.bv${UNR}`, { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2)', immediateRender: false }, t6 + 2.7)
  tl.fromTo('.t6m', { autoAlpha: 0, x: 14 }, { autoAlpha: 1, x: 0, duration: 0.4, ease: 'expo.out', immediateRender: false }, Math.max(t6 + 3.2, T(6, 0.6)))

  // s7: the title card; UnRiddler's bar becomes the title's underline.
  tl.to(['.vline', '.bl', '.bv', '.t6m', '.brand', ...base.map(i => `.bb${i}`)], { autoAlpha: 0, duration: 0.3 }, T(7))
  tl.to(`.bb${UNR}`, { '--l': 30, '--t': 48, '--w': 40, '--h': 0.9, duration: 0.7, ease: 'power3.inOut' }, T(7, 0.03))
  tl.fromTo('.ttl', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'expo.out', immediateRender: false }, T(7, 0.12))
  tl.fromTo('.sub', { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'expo.out', immediateRender: false }, T(7, 0.18))
  tl.to(['.auth', '.aff'], { autoAlpha: 1, duration: 0.4, stagger: 0.1 }, T(7, 0.26))
  tl.set({}, {}, T(8))
  return tl
})
