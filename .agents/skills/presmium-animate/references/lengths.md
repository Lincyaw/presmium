# Animation by length: 1, 5, 10, 30 and 60 seconds

This is the **timed-film guide**. Its rhythm, duration ranges, stagger and sound design apply only to edited playback. For a presenter-controlled deck follow [Click-driven slides](clicks.md) (extract the operation and bind it to one shared progress value per click).

All reference scenes live in `gallery/lengths/index.pmd` (1 s, 5 s, 10 s pieces and shared `kit/atoms.ts`) and `gallery/films/index.pmd` (composed 30 s and 60 s product/paper films), indexed in [Gallery index](gallery-index.md). Copy `kit/` along with any scene that imports it.

## Rules for timed films

1. **Setup → change → result → hold** on every piece and beat.
2. **One focus at a time**: one thing moves while the rest stays still.
3. **Cause before effect**: the link draws or the click lands before the target reacts.
4. **Keep identity**: move or morph the same object instead of fading in a copy; cut between unrelated worlds.
5. **One spatial convention** per piece (e.g. left = baseline/before, right = ours/after, up = better).
6. **Show, don't write**: shapes, UI and numbers first; at most one short line at a time (≤ 9 汉字 or 20 Latin chars/s, held long enough to read twice).
7. **Hold the payoff**: ≥ 1.5 s on a 5 s result, ≥ 2 s from 10 s up, and 3–8 s on a film's final frame.
8. **Size and measured rhythm**: size elements by what must be read at target resolution. Vary shot lengths ≥ 4× (0.3 s hits beside 2.5 s holds; stddev ≥ 25% of mean), keep ≥ 25% of frames dead still with at least one ≥ 1 s still stretch, and avoid ending consecutive shots the same way.
9. **Be honest with data**: bars start at zero; verify values; state hypothetical inputs once in text or narration.

### Durations and eases

| Move | Duration | Ease |
|---|---|---|
| Press / toggle feedback | 70–120 ms | ease-out |
| Exit | 200–250 ms (shorter than enter) | `power2.in` |
| Enter | 300–450 ms | `expo.out` |
| Move / swap | 500–650 ms | `power3.inOut` |
| Draw line or outline | 400–600 ms | `power2.inOut` |
| Emphasis | 150 ms out + 400 ms back | `power2.out`, then `back.out` |
| Stagger (timed films only) | 20–50 ms UI lists; 60–80 ms cards/words | — |
| Data stage / count-up (`tabular-nums`) | ~1 s stage; 1.2–1.6 s count-up | ease-in-out / `expo.out` |
| Typing / pre-payoff hold | 12–15 chars/s; 0.3–0.75 s hold | linear / — |

Use linear only for typing, loops and constant drifts. Reserve springs for one focal item (damping 1.0 none, 0.7–0.85 crisp, 0.4–0.6 playful; never spring opacity, colour or data values). Start the next item in a sequence when the previous is 30–50% done.

### Polish (all computed purely from time)

1. **Anticipation → action → overshoot → settle**: wind back 3–10% for 15–25% of a big move; overshoot 1–5% (UI) or 5–10% (hero) in one return; never overshoot data.
2. **Overlap properties**: stagger opacity, position, scale (30–60 ms later) and landing colour instead of identical durations.
3. **Speed you can see**: compute smears, directional blur (0.3–0.6 cqw text, 0.8–1 cqw frame) and comet tails from velocity so they vanish at rest.
4. **Masks over fades**: rise from a slot, slide from an edge or uncover via clip.
5. **Impact reactions** within 1–2 frames (squash, ring, sparks, neighbour recoil ~1/3 scale); ≤ 2 slams per film.
6. **One sweep of light**: sheen/glow once at the change (on light pages, deepen accent rather than white).
7. **Single height value** driving scale, shadow, blur and fade together.
8. **One clock, several readouts**: lock head/tail, pointer/tilt and pen/value to one progress.
9. **Meaningful wave origins** (tap, logo, centre) with capped total stagger.
10. **Dead-still holds**: keep landed titles, backgrounds and camera motionless so the next move lands.

## Tiers and film craft

| Tier | Structure | Reference scenes (`gallery-index.md`) |
|---|---|---|
| **1 s atom** | 0–0.15 s before → 0.15–0.7 s one move → 0.7–1 s rest | `lengths` `1s/*`, `fx/<library>/*` (24 polished atoms) |
| **5 s message** | 0–1 s subject → 1–3.5 s one change → 3.5–5 s hold | `lengths` `5s/*` (leaderboard, logo-sting, turntable, feature-click, key-result, attention, kinetic) |
| **10 s claim + evidence** | 0–2 s encoding → 2–7.5 s 2–3 stages (~1 s each) → 7.5–10 s hold | `lengths` `10s/*` (problem-solution, method, data-story, fourier), `catalog/paper-figure` `figure-tour` |
| **30 s short film** | 0–3 s hook (≥ 2 shots in 5 s) → 3–8 s brand/problem → 8–22 s 2–3 beats → 22–27 s proof → 27–30 s CTA/title hold | `films` `s30-product`, `s30-paper` (composed by reusing shorter scenes with new parameters/durations) |
| **60 s promo / paper video** | Same skeleton + extra 30 s on mechanism & evidence in 8–10 s segments, alternating slow mechanism shots with a 1.5 s montage and ≥ 5 s end hold | `films` `s60-product`, `s60-paper` |

- **Carry, don't replace.** At every beat boundary, keep one element alive and morph/scale/push it into the next beat (see `kit/fx/moves.ts` and `catalog/carry` `one-dot`). Unrelated beats replacing each other read as a slideshow. Reserve bare cuts for fast hit bursts (≥ 3 within 1.5 s) and the end card.
- **Transitions have a cause.** Use 3–5 transition types per film, ≤ 1/3 hard cuts, no crossfades between unrelated worlds. Match direction and speed across cuts with mirrored eases (`power3.in` → `power3.out`). Typical recipes: zoom through button 8%→250% in 0.35 s, iris from click in 0.15 s, 40% dip for 3 frames, colour flood in 0.4 s.
- **Operated camera** (`kit/fx/camera.ts`). Key camera only where beats need it (follow ~0.1 s ahead on sine in-out; whip to landing point early on expo in-out); zero drift during holds; keep a faint distant grid/texture so motion reads; interpolate zoom in log space (past ~20× key screen anchor + log zoom).
- **Product screens.** Rebuild UI in HTML from real tokens/components or use crisp screenshots—never crude imitations. Magnify with CSS `zoom` or native target size (3D-transformed layers rasterize blurry). On 1080p: captions ≥ 56 px, readable text ≥ 32 px rendered; non-read text clearly dimmed/blurred; active window 70–80% width; click real element centres; show early outcomes as an inset lens rather than cutting away and back.

## Sound and music

- **When.** Promos/films > 15 s get a music bed; dense teaching explanations get none (`story.md`, Weed). Sound only meaningful moments (~5 effects per 10 s: clicks, pops, landings, ~1 riser/hit and ~2 whooshes per film); keep ~85% of cuts, cursor glides, progress bars and rolling counters silent (one tick on final value). Never synthesise music/tones in code; deliver silent if no track is supplied.
- **Consistency & sources.** One material family per film; every instance of an action gets its sound at a consistent level (4+ takes for repeats, ±1–2 dB); small UI sounds dry and mono. Use the user's track first, or Openverse clips ≤ 4 s (credited in reading view).
- **Beat grid & sync.** Enter music on its strongest bar (first sound ≤ 0.15 s). Fit a line to detected transients (≤ 10 ms error, < 5 ms drift) and compute beat `n` as `round(t(n) × fps)` without accumulating rounded steps. Move whole frame on ≤ 3 peak hits (≥ 16 beats apart); start hit-bound motion 40–190 ms early. Sync offsets: click/impact on contact (10–30 ms early ok), whoosh peaks at max speed, pop at mid-travel, riser ends 30–250 ms before hit. Place sounds only after picture lock, derived from state durations.
- **Levels & Presmium mapping.** Under voice, bed at −18 dB (volume 0.12–0.14) and ducked while speaking; keep effects out of 1–4 kHz under narration. Target −16 to −14 LUFS and −1 dBTP on final MP4 (`ffmpeg -i <file> -af ebur128=peak=true -f null -`; check dead air with `silencedetect=n=-50dB:d=0.3`). Author audio as per-step `production.mediaClips` (see `presmium-author/references/lecture.md`).

## Build and export in Presmium

- **Layout & cuts.** Give standalone pieces slide layout `full` (`layout.renderers.slides.layout`); keep beat notes in a text block with `visible: false` in all steps (reading view only). In films, carry beats inside one scene's states and start a new section only at intentional bare cuts; keep films in their own document re-exporting scenes via one-line files.
- **Silent timing & reuse.** Set `production.defaults` to `{"voiceSource":{"type":"none"},"trailingPauseMs":0}` so silent steps do not gain a 0.5 s gap. Reuse a scene with a new definition (`durations`, `parameters`, or a subset of states—keep all states declared so `at(k)` stays stable). Inline SVGs via `?raw` to inherit tokens; use `<img>` for bitmaps so export waits for decode.
- **Export & measure.** Run `presmium build <deck> --to web,lecture`, then `presmium-lecture export <deck>` (`dist/script.mp4` + `dist/lecture/script/chapters.vtt`). Slice or grab exact frames by frame index (`select=between(n\,a\,b-1),setpts=N/30/TB` or `select=eq(n\,N)`). Measure cuts (`scdet=threshold=6`) and still stretches (`freezedetect=n=-50dB:d=0.5`) against rule 8. Avoid < 15% dark gradients/accents that band or vanish in H.264.
- **Done checklist.** Compelling first 3 s, brand/title by 5 s, one moving focus & cause-before-effect per beat, no moving text meant to be read, ≥ 0.5 s beat holds & ≥ 3 s final hold, exact tier duration, seamless loops (last frame = first), verified numbers and clean edges in light and dark.
