# Verification: Dataflow Analysis 4

The source PDF has 75 pages. The lecture has 17 pages, 67 states and 17 GSAP scenes. The coordinator planned the whole story before three builders drew separate parts. The editable content, reading paragraphs and 67 narration entries are in `index.pmd`; the source page ranges appear on each reading page.

## Facts and source coverage

All 75 source pages were read as text and page images. Adjacent PDFs establish that this lecture follows live variables and precedes lattice theory. Decorative source-slide art is omitted.

`node verify-facts.mjs` independently executes the statement-level kill/generate rules. The expression order is p−1, z/5, 2*y, e⁷*x, y+3. The first sweep gives OUT values 10000, 01010, 00011, 01110, 01010 for B1–B5. IN[B5] is 00010. The second sweep changes IN[B2] to 00000 while all OUT values remain unchanged. All assertions pass. Reading paragraphs match their static fallback descriptions.

## Layout and runtime

- `presmium check` reports zero errors, warnings and information findings. The source CLI builds this lecture's web and slides forms. The repository layering check passes.
- All 67 states pass the five slide sizes: 1280×720, 1920×1080, 1366×768, 1024×768, 1600×900. The final classroom configuration passes all 335 combinations with minimum fit 0.987395 and zero errors/warnings.
- All 67 resting states were inspected in light and dark. Reading layout was inspected at 1280 and 390 widths in both appearances.
- Two full real-browser runs examine all 66 forward transitions, each with zero errors and zero unexamined changes. Later fixes to reuse/paths are checked twice in their affected scopes; the final paths target correction passes twice with zero errors.
- Direct/backward captures cover all 67 states. The compared captures have matching document source and code-bundle identities. At channel-difference threshold 8, the largest difference is 14 of 537,900 pixels (0.00261%); no state or position difference was found. Exact raster equality is not claimed.
- The resting checker uses reduced motion to measure settled states. Transition checks allow the previous state to settle for 4.2 seconds, then inspect five seconds of real playback. These adaptations are confined to ignored scratch copies of the existing tools.
- Negative controls work: displacing the diagram produces 59 layout errors; two intentionally overlapping labels produce three transition findings. Production files are unchanged by these controls.

## Independent review and explanatory motion

Fresh readers inspected all 67 resting frames and the corresponding narration. Review rounds closed misleading condition labels, the distinction between semantic reuse and syntactic availability, missing fixed intersection inputs, a hidden kill token, the assignment-target highlight, labels crossing edges and an accidental omission of x=… during temporary substitution.

Dynamic review covers five core operations with 38 timed frames: killing and regenerating a fact, assignment transfer, initialization meet, bitwise intersection, and the second sweep. Readers explained the tracked objects, operation, causal result and predictions for changed inputs. A later four-frame paths check closes its incorrect right-token target: both expression-token tops measure 364.7 slide pixels at rest, with the path label fixed.

The class-name audit was repeated against the actual SVG DOM for all 17 scenes after discovering that shared diamond labels and fact tokens reused two names. The fixed fact classes are `ru-right-fact` and `pa-right-fact`; no further semantic class collision was found. The three-column comparison intentionally has shared classes.

Real playback sampling covers all 67 steps, 11 samples per step over 0–5 seconds. Sheets are reviewed by page; revised reuse/paths samples replace their earlier scope. No new reversed cause/result sequence, unintended disappearance or sampled flicker was found. These are 500-millisecond samples, not a claim of frame-perfect video smoothness.

The live-classroom production defaults now set `captionVisible:false`. The script remains in Presenter View and PowerPoint notes. This resolves a full-paragraph caption overlay that covered bottom labels. Even a native `captions:true` capture of the final configuration leaves the diagram complete. The three affected pages (B5, comparison and summary) pass all five sizes with minimum fit 0.987395; a reader also inspected their replacement playback sheets and closed the overlay finding.

## Outputs and evidence

The PowerPoint and PDF are derived from the final native browser canvases. PowerPoint has 67 picture slides and 67 corresponding step scripts in speaker notes. PDF has 67 pages with a picture on each page. ZIP integrity, page counts and every notes-to-source association are checked. Representative PDF pages 1, 17, 35 and 67 were reopened visually.

Outputs are generated in `dist/Dataflow-Analysis-4.pptx` and `dist/Dataflow-Analysis-4.pdf`, not maintained as another content source. Local serving uses static port 4515; the editing service listens only on localhost at 4514. Evidence and scratch checks are under `.presmium/course-work/dataflow-analysis-4/`, including the capture manifests, layout/transition reports, playback sheets, source digests and export verification.

## Scope limits

No repository test suites, full demo build, Firefox/WebKit, physical projector/clicker, touch or screen-reader checks were run. The lecture uses explicit steps and no custom interactive controls. No speech was synthesized and no narrated video was produced. PowerPoint/PDF preserve each step's still; the browser version carries the animation.
