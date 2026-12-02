# Verification of Test Case Reduction

16 pages, 62 steps, 15 scene pages and 1 interactive page, derived from the44-page source PDF. Storyboard fixed before three independent production groups started.

## Observed results

| Scope | Result |
|---|---|
| Source facts | All 44 PDF pages rendered and inspected; exact40/30/10-character insertion verified; illustrative oracle examples recomputed |
| Document and code | Source CLI check:0 errors,0 warnings; real web+slides build:no problems; final check also run on Node24.22.3 |
| Layout | All 62 states at1280×720,1920×1080,1366×768,1024×768,1600×900. Initial 4 small-text warnings on complexity resolved by shortening its heading. All modified pages rechecked at all 5 sizes:0 errors/0 warnings,lowest fit 0.987395 |
| Appearance | Every light rest state and all 16 dark final states inspected; light/dark mobile slides sampled at 390 px. Reading checked1280/390 px in both appearances:no horizontal overflow or browser errors |
| Transitions |61 real forward boundaries inspected twice initially. Every reported collision was corrected. Relevant scopes were rechecked twice: html-trace,oracle,naive final0 findings; halves final0 in two 7-change scans; elementary final0 in two 4-change scans. No findings hidden with data-behind |
| Interaction |3 lab stages,real Test/Reset, with/without b/g, Enter, PageDown/PageUp, backward state and two-window synchronization; existing --interact checker0 errors/0 warnings |
| Seeking |59 scene states,58 navigable backward pairs; 34 byte-identical and 24 raster-only differences(maximum channel difference 7/255),no browser errors. The changed 6 pages and 23 states additionally compared: 8 exact, 15 raster-only, maximum channel difference 7/255 |
| First frames |Mozilla report,whole-inputF and partition n=2 transparent at 0/40/100 ms: 9 direct timed samples,no capture problems |
| Independent review |Code review approved. Full cold read:16 rest sheets, 16 dark finals, 7 timed sequences. Final fresh acceptance of repaired pages 4/8 plus 1/11:no P0/P1/P2 |

Transition checking includes cross-page arrivals and samples through 6500 ms, covering the 6000 ms states. Timed explanatory review used actual-playback PNG sampling and native direct-time sampling; it is not described as watching a continuous video. Source/code binding and every PNG are retained locally under `.presmium/reduction-work/accepted/capture.json`; prior candidates remain separately identified.

PowerPoint is a derived image export with one slide per step and narration as notes. The final archive contains 62 slides, 62 embedded canvas images and 62 note pages (3,208,833 bytes); embedded images from the opening, partition and elementary-change pages were extracted and inspected. Native full-deck export produced title-only GSAP pages, including after removing text fallbacks, so the delivered file was assembled from the verified normal-browser canvas captures. The accepted canonical source retains its fallbacks. Browser slides preserve animations and classroom controls. No paid speech or final narrated video was generated.

The deployed Pages URL was opened in Chromium after deployment: HTTP 200, title Test Case Reduction, halves/step2, scene ready, no browser errors.

## Reproduce

Use Node24.22.3 or a supported newer version. In `examples/se-course/`:

```sh
pnpm exec presmium check reduction --json
pnpm exec presmium build reduction --to web,slides
pnpm exec sirv reduction/dist --port 4493
node tools/check-slides.mjs --url http://127.0.0.1:4493/slides/
node tools/check-slides.mjs --url http://127.0.0.1:4493/slides/ --sections lab --sizes 1280x720 --interact
node tools/check-transitions.mjs --url http://127.0.0.1:4493/slides/ --ms 6500
```

Not run: repository test suites, pnpm test, pnpm verify, full example builds; Firefox/Safari, real projector/clicker, touchscreen and screen reader.
