# Test Case Reduction: production storyboard

## A. Brief
English classroom lecture for software-engineering students familiar with testing and program inputs. Browser slides and a reading page come from one index.pmd. Source: Reduction.pdf, Pinjia He, CUHK Shenzhen, 44 pages. The PDF is the factual source, Testing Basics is a visual/operation reference. This is an independent lecture in se-course/reduction.

Author requirements: (1) “参考…se-course/SOP.md和制作动画的准则和已有的例子”; (2) “一开始要先思考一下整体故事…页面怎么规划…再…sub agent 并发”; (3) record the selected PDF to avoid concurrent-agent collisions; (4) “内容写到se-course里…不同的文档…一节课”. Claim recorded at progress/reduction.json before production.

## B. Claim and story
A smaller input that preserves the same failure exposes relevant changes. Binary splitting works when failure survives in one half; delta debugging tests subsets and complements and refines the partition when it does not. At singleton granularity its stopping condition gives 1-minimality.
ABT: a failing input reproduces a bug, but irrelevant material obscures it; therefore remove material while re-testing the same failure.
Three acts: a real crash and binary reduction (1–5), the change-set model and minimality (6–10), algorithm, cost and hands-on transfer (11–16). Opening supplies the central example; page 1 maps these acts with short keywords rather than an agenda page.

## C. Central pictures and reference operations
| Reference | Meaning/operation | Continuity | Adaptation |
|---|---|---|---|
| testing-basics/scenes/strategies.ts | candidates selected from a fixed input grid | same points, same coordinates | input characters/cells persist while removals become gaps |
| testing-basics/scenes/limits.ts | inputs travel into a program, results follow | cause first, readout after arrival | candidate → test → P/F, no verdict before test |
| testing-basics/components/EquivalenceGrid.tsx | predict before revealing classes | question state holds without answer | two-halves question and lab default show question first |
Timed reference output was not available when planning; source timelines inspected. No claim of having watched reference playback.

Shared picture: 160×76 SVG, input/changes left, test at right; retained material accent, removed material muted/gap, failure danger, passing ok, unresolved muted with ?. See scenes/kit.ts. Shared exact HTML string and insertion characters are in scenes/data.ts. Binary and algorithm/lab examples are explicitly illustrative, not measured Mozilla executions.

## D. Terms, roles, space
| Term | First page | Definition | Avoid |
| reduction | 1 | simplifying a failure-inducing input while preserving the same failure | optimization, repair |
| candidate | 3 | input currently proposed for testing | solution |
| subset Δᵢ / complement ∇ᵢ | 5 | one partition / all current changes except that partition | switching meanings of blue/gray |
| change δ | 7 | mapping R → R transforming one input into another | fault (a change need not be a fault) |
| elementary change | 8 | one atomic operation in a chosen decomposition | globally atomic |
| test(c) | 9 | outcome of applying c to rP: P, F or ? | F for any crash |
| global minimum | 10 | smallest failing subset among all subsets | minimal as smallest |
| 1-minimal | 10 | removing any one retained change no longer gives F | global minimum |
| delta debugging | 5 | simplify by testing subsets/complements and refining | binary search as general guarantee |

Colours use design tokens through ROLE: accent=current retained/candidate; danger=same failure F; ok=pass P; muted=removed/unresolved (always labelled); ink=structure; surface=background. Spatial convention: left input, right observation; horizontally ordered changes preserve original order. No animation conveying a causal order invented from the original PDF.

## E. Common rules and operation design
One concept per page, one change per step. Labels not paragraphs. 160/76 aspect, TYPE.small=2.8 so screen labels exceed 14 px. Narration/reading text in index.pmd; one coordinator owns it. Builders own only assigned scenes/components. Public @lincyaw/addon-motion/scene API; no callbacks/timers to draw. Explicit GSAP initial states, relative .ts imports. Any step reconstructs by direct/backward selection. All labels in one WORDS object per scene where practical. At most ~55 character titles, no multi-line slide titles. Full readable HTML can use two lines rather than shrinking text.

| Object | Meaning | Start → end | Operation | Evidence |
| cells/characters | input parts in original order | all retained → selected removed | move removed group down into discard lane, retain surviving cells in place | PDF 8–16; binary/lab cells illustrative |
| candidate/test/verdict | a test of one input | candidate before verdict | candidate moves into test lane; then F/P appears, holds | PDF 20, 23–26 |
| partition boundaries | granularity n | n=2 → n=4 → singleton | existing region borders subdivide, cells do not swap | PDF 21–22, 40–41 |
| change insertion | ten elementary edits | r1 → rF | letters inserted sequentially at fixed gap | PDF 31–33 |
| deletion neighborhood | 1-minimality | retained set → each one-deletion variant | remove one cell, test, restore before next | PDF 37 |

Motion budget: states typically 3200 ms, visible moves 400–900 ms; cause reaches destination before verdict reveal; payoff holds ≥1200 ms. A composed operation occupies 0.12–0.65 of its state; rest is stable. New unrelated pages cut; within-page the same objects persist. Builders design exact semantic beat fractions per operation and report them. No paid speech or narrated film requested.

## F. Ownership and verification
Coordinator: index.pmd, kit.ts, data.ts, storyboard, progress, source extraction, final checks/builds and review.
Agent opening: scenes/motivation.ts, mozilla.ts, binary.ts, halves.ts, partitions.ts (pages 1–5).
Agent model: scenes/html-trace.ts, changes.ts, elementary.ts, oracle.ts, minimality.ts (pages 6–10).
Agent algorithm: scenes/naive.ts, ddmin.ts, control.ts, complexity.ts, summary.ts, components/ReductionLab.tsx (pages 11–16; read actual index order).
No agent commits, edits shared files or starts services. Build coordinator only. Isolated scratch: .presmium/reduction-work/<owner>.
Check saved document, build web/slides, existing check-slides across sizes and transitions twice, native captures if a suitable service exists; otherwise built-artifact browser captures using the repository tools (do not drive an unrelated connected MCP workspace). Review light/dark desktop/mobile, direct/backward states and lab interactions. Never run a repository test suite. Fresh cold reviewer sees only manifest+images+narration. Final report distinguishes facts/layout/runtime/motion and unverified physical devices.

## G. Pages and state tables
State IDs and narration are canonical in index.pmd. This table gives operations, sources and constraints.

| # / key | Title / source | States in order (rest frame; operation) |
|---|---|---|
| 1 motivation | Keep the failure, shrink the input / 2–3 | input: large input + failure; reduce: remove irrelevant parts, failure remains; benefits: small result + communication/debugging/duplicates, 3-act keywords |
| 2 mozilla | One line can preserve a browser crash / 4–6,17–18 | report: July 1999 / 370+ open bugs; crash: HTML → File → Print → Segfault; shrink: 896 lines → 1 line / 57 tests; result: exact SELECT string; credit source, no fabricated reconstruction of 896 lines |
| 3 binary | Test a half before discarding the rest / 7–16 | original, half, quarter, pair, single: 16 illustrative cells, trigger index 5 zero-based; 16→8→4→2→1 with tests and retained positions; at pair test first singleton (P), then other (F), retained trigger 6 label; always say illustrative single-trigger oracle |
| 4 halves | What if both halves pass? / 19–20 | whole F; question: two halves, no outcomes yet; outcomes: each P while whole F, preserve interaction; no answer in question frame |
| 5 partitions | Refine the partition when neither half fails / 21–22 | split n=2; subsets Δᵢ; complements ∇ᵢ; refine n=4 after no F; tiny bands indicate excluded vs retained with clear legend |
| 6 html-trace | Remove the middle, keep the failure / 23–27,29 | original F; halves P/P; quarter deletion candidates; middle removal (exact source r1) F; result <SELECT> after further tests (omit invented test count for 40→8 trace). Original highlighted orange regions mean deletion; show explicit before/after strings instead of requiring colour inference |
| 7 changes | Describe an input by changes to a baseline / 28,30–31,34 | baseline rP and failing rF in R; δ: R→R; insert ten shared characters into r1 to obtain full HTML; cF set applied to rP gives rF |
| 8 elementary | Decompose one edit into elementary changes / 32–33 | gap at position10; δ1 inserts M; δ2 inserts E; remaining characters insert to form full string, δ1…δ10; zero-based position 10 as source example; composition visual ordered, avoid ambiguous mathematical convention |
| 9 oracle | Test for the same failure / 35 | apply c to rP; test returns P/F/?; example candidate F confirms target failure; ? means unresolved, never treat as P or F |
| 10 minimality | 1-minimal does not mean globally smallest / 36–37 | goal global smallest; singleton-deletion neighborhood; illustrative oracle F iff {a,b} subset or {c,d,e} subset; cde 1-minimal (all deletions P); ab globally smaller (2 versus3). Illustrative definition explicitly in reading/narration |
| 11 naive | Try one deletion at a time / 37–38 | full illustrative 5 changes a–e, required b,d; remove a→F keep; remove b→P restore; delete c,e→F; bd terminal, each deletion P; distinguish tests from retained-set size |
| 12 ddmin | Test subsets, complements, then refine / 39–41 | 8 illustrative cells, target failure iff b and g retained; halves each P; refine n=4; delete first partition containing b→P; delete second (cd)→F and retain abefgh; carry objects and show n updates per p41, avoid claiming final 1-minimal before singleton check |
| 13 control | Three outcomes control the next partition / 40–41 | subset F: keep Δᵢ,n=2; complement F: keep ∇ᵢ,n=max(2,n−1); no F: n=min(2n,size); singleton/no F:1-minimal. n bounds are execution safeguards for valid partitions, not added performance claims |
| 14 complexity | Fast reductions depend on the failure structure / 38,42 | single-trigger halving log N; singleton deletion worst-case N+(N−1)+… quadratic; global minimum search potentially exponential (36). Schematic growth, no benchmark chart or invented timing |
| 15 lab | Which changes can you remove? / transfer of 37,40–41 | predict: 8-cell illustrative input, oracle F iff b,g both retained, controls; reduce: preset bg, one deletion at a time can be tried; verify: both necessary, reset. Shared state and keyboard, no clicks required for default states; label illustrative |
| 16 summary | Preserve the failure while removing changes / 43–44 | central loop candidate→test→keep/refine; stopping condition1-minimal; domain tools HDD,C-Reduce,Perses,SMT/SQL (names only from source, no new claims about current status) |

## H1. Review decisions (takes precedence)
Production decision: binary/single has a 6000 ms budget to show two separate tests (5 → P, 6 → F), then hold the result. Other default states remain 3600 ms. Pending rendered review. PDF body is largely raster images; rendered every page with pdfjs and inspected six source contact sheets plus detailed pages20,25–27,31,33,41. No claim that text extraction alone captured its body.

## H2. Independent review fixes (takes precedence)
Code review approved the complete course. Timed Chromium confirmed three initial-frame flashes; initial hidden states now include Mozilla report, halves F and partition n=2. Static review found opaque halves boxes covering moving characters (SVG order corrected), a second-row y-coordinate error in the subset grid (corrected), and a wrapping complexity title (shortened).
A cold viewer read all16 rest sheets,16 dark finals and7 matching-bound timed sequences without source/storyboard. P1: naive/restore-b retained an old P beside a restored failing candidate; the P now clears after restoration and the explicit P→restore-b explanation remains. P2: elementary card backgrounds now disappear early in flight so glyphs cannot be covered; motivation's Same failure and naive's Removed labels have extra separation from box strokes. No P0 was found. Localized changes require new affected-page layout/transition/seek evidence and coherent final captures; prior evidence remains labelled by its source/codeBundle.

## H3. Timed-operation review (takes precedence)
Full-course transition runs checked61 boundaries twice and found character collisions in html-trace splitting/restoration, the middle-deletion label, elementary insertion, and oracle token/result labels; the naive discard label also crossed the first removed glyph. Repairs follow one staging rule: horizontal and vertical legs are separate; labels appear after the moving objects clear their path; replaced test labels are explicitly hidden. The HTML half/restore states and complete insertion have4800ms budgets; the two-halves prediction state has6000ms. Remaining insertion glyphs compact below the code before rising into the reserved gap. No findings were suppressed with data-behind. Existing full-course runs remain initial diagnostics; changed pages receive two final scoped transition runs.

## H4. Verification interpretation
The original full-course layout pass checked16pages62states at5sizes and found only4 small-text warnings on the original complexity title; shortening it removed all4. Final localized layout runs for all changed pages are0errors/0warnings with lowestfit0.987395. Reading checked1280/390px in light/dark, no horizontal overflow or pageerrors. Lab Test/Reset,keyboard Enter,PageDown/PageUp and two-window state propagation were exercised.
Direct/backward comparisons of59scene states found58 navigable backwardpairs:34byte-identical,24 edge rasterization differences with maxchannel delta7/255; no missing/different-state content or pageerrors observed. Terminal summary state has no successor; direct versusforward was checked separately, not described as backward. Changed-page comparisons are rerun against final delivery candidate. Normal-motion evidence consists of actual-playback timed PNG samples and two transition scans, not a claim to have watched continuous video. No repository test suite was run.

## H5. Final acceptance
A fresh viewer examined the accepted candidate's page4/8 rest frames and timed samples,1/11 spacing/results and corresponding dark finals. No P0/P1/P2 remained. The final character coordinates use one trayX function; coordinate start and movement offsets cannot drift independently. First/Second half labels appear only after both rows land. Final elementary transitions checked twice:4 changes each,0findings/0unchecked. Detailed verified/unverified scope is in reviews/verification.md.
