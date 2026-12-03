# Dataflow Analysis 5 verification

Candidate: 24 pages, 97 steps, 24 GSAP scenes. `index.pmd` is the sole content source. Source PDF: 137 pages. Story and all page operations were planned before three builders worked on separate scene files.

## Facts and reading

- All source text and all 137 page layouts were reviewed. Per-page source references are in the reading text.
- `node verify-facts.mjs` recomputed all 64 powerset pairs, 27 ordered pairs, joins/meets, the missing lower bound, substring comparisons, product operations and all four fixed points of the illustrative map.
- The first cold reader viewed all 97 light rest frames and all narration, then separately checked the revised 21 frames affected by their findings. A new final viewer independently reviewed all 97 final light frames, dark sheets/details and 54 current-version timed samples. Both reviews have no open findings. Code review is approved.
- Fixed review findings: open-path default fills on the two proof pages; a framework box covering the bottom element; a misleading poset subtitle; two wrapped headings; meet markers separating instead of converging; a fixed-point result appearing before the return operation ended; initial emphasis-frame flashes.

## Layout and runtime

| Check | Observed result |
|---|---|
| Presmium document check | 0 errors, 0 warnings, 0 info findings |
| Actual web and slides build | Both built; no document problems |
| Final resting-state layout | 97 states × 5 sizes: 1280×720, 1920×1080, 1366×768, 1024×768, 1600×900. 0 errors, 0 warnings; minimum fit 0.987395 |
| Layout negative control | Translating the first scene outside the slide produced 48 errors; document files were unchanged |
| Light and dark | 97 final rest frames in each theme; inspected final overview sheets, with individual frames checked by reviewers |
| Reading layouts | Powerset and least-fixed-point pages at 1280 and 390 CSS pixels in both themes; no capture problems or cropped sections |
| Backward navigation | All 97 states captured through actual backward arrival and compared with direct arrival |
| First settled transition pass | 96 transitions, including cross-page boundaries; 0 errors, 0 not checked |
| Second settled transition pass | 96 transitions; 0 errors, 0 not checked |
| Native timed samples | 54 same-candidate samples: tuple, return loop, coordinatewise meet, monotone mapping, convergence, least/greatest proof, and input merge |
| Real keyboard playback film | 6 core pages, 27 states, 540 samples at 200 ms intervals; inspected sequence sheets and relevant native detailed samples |

The final layout run used the existing checker with reduced motion so that it measured resting states. The transition run used the existing sampler after a 3.5-second settle in addition to its initial 0.7-second wait: the original settle could finish before this course’s 3.2-second operation window. The sampler observes each new transition for five seconds. These adaptations are in ignored work files, not changes to the shared course tools.

For backward comparison, 27 PNG pairs are byte-identical. Remaining differences are small edge-rasterization variations: at most 1,070 of 538,450 pixels differ; at most 9 pixels per pair have a channel difference above 20. The worst pairs were visually inspected and retain the same words, object positions and results. This is visual equivalence, not a claim that all PNG hashes match.

## Capture identity

All final native samples share source `e476b5077adb340b5aab`, fingerprint `cd730c5fc48ea13c` and code bundle suffix `33d8edbc553b5310-6090e74b/document.js`.

- Light overview: `2026-12-03T00-55-29-140Z-b7d72cbd-14dc-4d8c-b7e5-db2568461072`.
- Dark overview: `2026-12-03T00-56-18-679Z-808516c0-604a-49db-879a-d2824e950fdd`.
- The light overview reported one `ERR_NETWORK_CHANGED` resource event; all 97 frames were drawn and reviewed. The dark overview and reading captures reported no problems. An earlier capture invalidated by an edit was retired.
- Detailed capture receipts, backward comparisons, layout measurements, two transition passes and playback manifests are under `.presmium/course-work/dataflow-analysis-5/`. Native retained captures stay in the service cache; they are local evidence, not published course assets.

## Delivered files

`dist/Dataflow-Analysis-5.pptx` and `dist/Dataflow-Analysis-5.pdf` were assembled from the 97 reviewed final browser PNGs. The PowerPoint contains 97 slides and 97 notes, each checked against the corresponding narration. All 97 embedded PNGs exactly match their reviewed capture bytes. The PDF has 97 pages, each containing its corresponding picture; the beginning, a product-lattice page and the ending were opened and inspected.

The native PDF exporter produced textual scene fallbacks in this environment, so that output was replaced. Export formats share a temporary directory and must run sequentially. The delivered PowerPoint uses slide images and speaker notes; continuous animations play in the browser version.

## Limits

Repository test suites were not run, and no new tests were added. Firefox, Safari, screen readers, touch interaction, real projection hardware, native PowerPoint/Keynote playback and speech synthesis were not verified. Reading paragraphs work at phone width; the full diagram scales down with the page and may need zoom for its small labels. Actual playback was sampled on the six core pages, rather than manually watching every intermediate frame of all 24 pages.

For the next course: explicitly set `fill="none"` on open SVG paths, reset hidden markers before reusing them, choose intermediate sampling times that include the actual operation, and inspect exported files instead of accepting a successful export receipt as proof of matching visuals.
