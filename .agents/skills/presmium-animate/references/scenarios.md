> Document authority: `index.pmd` uses normalized entities; scene implementations below are project code. Bind scenes through `definitions`, component blocks and declared step states.

# Teaching scenarios and how to animate them

Each entry: what the viewer should see change, step by step, and how to build it. Every gallery scene is indexed in [Gallery index](gallery-index.md) (`gallery/<group>/scenes/<name>.ts`, including all 82 reusable `catalog/` templates). Scenes require `@lincyaw/addon-motion` in document `metadata.plugins` and a definition in `definitions` (see `SKILL.md` section 6 and `presmium-author/references/document.md`). The tables below describe visual outcomes, not an extra authoring syntax.

For speaker-controlled presentations use [one action per click](clicks.md). A sequence in the gallery may need several clicks. Apply only the motion that explains the current change. The durations in the promotion section are for films.

## 1. Pacing and attention (usually no scene)

| Scenario | Do | Notes |
|---|---|---|
| Points appear one by one | Text block reveal with ordered item IDs | One step per item; narration paragraph per item |
| A diagram built up piece by piece | Explicit block visibility for each declared step | Static pieces don't need a scene; use a scene only when pieces *move* |
| Replace a result with the next one (before → after, wrong → right) | Two content blocks, each visible on its intended step | Reversible, no code |
| Look here | Structured spot, point or ink narration cues targeting a stable block ID | The cue target is an explicit block ID; never infer it from a nearby block. `ink` circles with a marker; `spot` dims the rest |
| Show where to click in a UI or a component | A cursor component with declared states and a structured click cue | `<action>` is one of the actions the component names (a component's author declares them; see the presmium-develop skill) |
| Learner guesses first, then sees | A prediction component followed by a block visible on the answer step | The scene's first step is the answer |
| Draw on the slide live | The pen of `@lincyaw/addon-stage` (key `d`) | Strokes are saved in the document's `.presmium/drawings/` when `presmium dev` or `presmium serve` serves the page; a static site does not save them |

Write a scene when something must **move, morph, grow or be computed** between states. Otherwise blocks and cues are lighter and work in every form.

## 2. Code

| Scenario | Do | Notes |
|---|---|---|
| Walk through a function part by part | Code origin references with explicit per-step highlights | Highlight moves per step, narration per part |
| Code evolving: refactor, fix, add a feature | Code variants with explicit source/value references | Lines move to their new places (Shiki Magic Move); honours reduced motion |
| Line-by-line execution with variables | A step-execution component definition (Python) | The learner can step it themselves in the document view |
| Show it runs | Code execution settings; an explicit playground component definition | Output recorded at build |
| The data structure behind the code changing (array, pointers, stack, tree) | Code block + a **GSAP** scene in the same section; narration cues a spot cue targeting the code block with lines 3–4 at the moment the scene moves | Gallery: gsap `keyframes` (binary search), `nested` (selection sort); the last section of `gallery/timeline/index.pmd` (scene `bubble` beside its code, with the cues) |
| Typing code as if live or showing terminal output | GSAP `text-plugin` (`preserveSpaces: true`), Remotion `typewriter`, catalog/data-code `code-typing`, `terminal-run` | Prefer real code blocks when learners must copy it |
| Code diff, morphing versions or focusing lines | catalog/data-code `code-diff`, `code-morph`, `code-focus` | Parameterized scenes ready for video or slide comparisons |

## 3. Algorithms and data structures (GSAP first)

Run the algorithm in plain JS while building the scene, record its events (compare, swap, visit, push), and emit one tween per event at its step. The scene then replays a precomputed trace, which keeps it a function of the time.

| Scenario | Each step shows | Build | Gallery |
|---|---|---|---|
| Sorting | Compare (highlight pair) → swap (move, arc) → settled (color) | GSAP keyframes for arcs; Motion `x` tracks | gsap `swap-arc`, `nested`; anime `bubble-swap`; motion `reorder`; remotion `swap` |
| Searching | Pointers move, range narrows | GSAP keyframes, Motion `steps()` for discrete hops | gsap `keyframes`; motion `scan` |
| Graph traversal, shortest path | Visit node (fill), traverse edge (draw), frontier per level | GSAP DrawSVG or Anime `createDrawable` on overlay edges | gsap `draw-svg`; anime `graph-bfs`; d3 `force-path` |
| Trees: insert, grow, recursion trees | Node pops in, edge draws to parent, level by level | Motion springs; D3 `hierarchy` + tree layout for positions | motion `spring-tree`; d3 `tree-morph` |
| Merge / split / combine items (BPE, union-find, Huffman) | Two items highlight → collapse into one → new item appears elsewhere | GSAP collapse + `set` text | gsap `merge` |
| Grids and tables | One row, column or frontier per click | Move a shared highlight. Use a timed wave only in a film. | gsap `stagger-grid`; anime `grid-ripple`; motion `ripple` |
| Search with candidates (beam search, top-k) | Candidates scored, losers leave, winners move to slots | GSAP `Flip.fit` vars; Remotion reverse spring | gsap `flip-fit`; remotion `beam-prune` |
| Clustering, iterative refinement | Points recolor, centroids move, repeat | Seeded data; one round per step | gsap `seeded`; anime `kmeans-seeded`; d3 `voronoi-lloyd` |
| Spatial structures (quadtree, Voronoi, nearest neighbour) | Structure rebuilt as points arrive; a probe queries | D3 recomputed per frame | d3 `quadtree-find`, `voronoi-lloyd` |

## 4. Mathematics

| Scenario | Build | Gallery |
|---|---|---|
| Function graph drawn, a point riding the curve, its tangent | D3 scales + `pathLength` dash, or SVG + Anime/GSAP drawing | d3 `line-draw`, `axis-zoom`; anime `draw-curve`; remotion `path-draw` |
| Approximation converging (Taylor, Fourier partial sums) | Morph one curve into the next | anime `taylor-morph`; gsap `morph-svg`; motion `morph` |
| Zooming into a limit or a detail | Interpolate the scale domain, redraw axes | d3 `axis-zoom`, `pack-zoom` |
| Area under a curve, accumulation | D3 `area` filling; a CSS variable or tweened value drives the bound | d3 `line-draw` (area) |
| Linear maps, bases, determinants | Interpolate matrix entries, move a grid and î, ĵ | three `matrix`; motion `matrix` |
| Vectors, projections, dot products | ArrowHelper, dashed projection, live readout | three `projection` |
| Surfaces, gradients, optimisation | Displaced plane, precomputed descent path | three `descent`, `surfaces`; anime `descent-canvas`; motion `canvas` |
| Solids of revolution, cross-sections, convex hulls | Lathe sweep, clipping plane, hull edges | three `lathe`, `hull` |
| Probability by simulation (Monte Carlo, sampling, histograms) | Seeded samples arrive, estimate updates | remotion `monte-carlo`; d3 `histogram`, `contour-density` |
| Easing and rates of change compared | Same motion with different curves side by side | anime `easing-lanes`; motion `easings`; remotion `easing` |
| **Formulas and derivations** | **Typeset in the page**, not in a scene: typed math blocks with explicit step visibility, one line of the derivation per step, with a structured ink cue on the changing term. A scene cannot typeset LaTeX yet; plain-text formulas (`σ(x) = 1 / (1 + e⁻ˣ)`) work as labels. Morphing one formula into the next (Manim's `TransformMatchingTex`) and handwriting a formula are not available | gsap `morph-svg` labels show the plain-text style |

## 5. Data and statistics

When the reader needs exact figures, keep a highlighted table visible and show the corresponding chart beside it. See [ECharts](libraries.md#echarts) for standard views, [D3](libraries.md#d3) for custom marks and [click-driven slides](clicks.md) for linked selections.

| Scenario | Build | Gallery |
|---|---|---|
| A chart whose data changes (before/after, over time) | Motion bars (one track per bar), or D3 interpolating values | motion `bars`; remotion `bar-chart`; d3 `bar-race` |
| Ranking over time | Interpolate values and ranks in short slices | d3 `bar-race` |
| Composition, shares, parts of a whole | Pie angles interpolated; stacked areas → streamgraph | d3 `pie-arcs`, `stack-stream`; gsap `css-vars` |
| Distributions, binning, density | `d3.bin` re-binned per frame; KDE curve | d3 `histogram`, `contour-density` |
| Matrices and correlations | Cells colored by a scale; scale switched | d3 `heatmap-scales`; anime `attention-heat`; motion `heatmap` |
| Hierarchies and proportions | Treemap, pack, sunburst; zoom into a node | d3 `treemap-tiling`, `pack-zoom`, `sunburst-zoom` |
| Flows between groups | Chord ribbons opening | d3 `chord` |
| Data entering and leaving (joins, filters) | Join once over every state, place by time | d3 `data-join` |
| Big counts and growth | Counter with easing, log-scale bar | gsap `counter`; anime `param-counter`; motion `counter`; remotion `counter` |

## 6. Machine learning and AI

| Scenario | Gallery |
|---|---|
| Tokenization (BPE merges, splitting text into tokens) | gsap `merge`; anime `token-split` |
| Attention weights and masks | anime `attention-heat`; motion `heatmap` |
| Embeddings and clusters in space | three `clusters` |
| Forward pass through layers | anime `nn-sync`; motion `flow` (pulses forward, then backward) |
| Training curves, overfitting | motion `draw`, `morph` |
| Gradient descent, momentum, loss surfaces | three `descent`; anime `descent-canvas`; motion `canvas` |
| Softmax and temperature | gsap `css-vars`; remotion `bar-chart` |
| Decoding: beam search, sampling | remotion `beam-prune`; gsap `flip-fit` |
| Activation functions | gsap `morph-svg` |

## 7. Systems, networks and architecture

| Scenario | Build | Gallery |
|---|---|---|
| Request/response, packets on a link, protocol handshakes | Motion path or `times` keyframes per leg; one step per message | gsap `motion-path`; anime `packet-path`; motion `packet`; remotion `loop-pulse` |
| Pipelines and architecture diagrams assembling | Boxes drawn then filled, links drawn, outputs fan out | anime `draw-fill` |
| Signal or data flowing through a network | Dash pulses along edges (`pathOffset`) | motion `flow` |
| State machines and protocols | SVG states; active state recolored, transition edge drawn; MorphSVG when a state changes kind | gsap `draw-svg`, `morph-svg`; static version: `mermaid` |
| Bits, counters, registers | Discrete `set` changes per tick | anime `binary-set`; motion `scan` |
| Hashes and avalanche effects | Pure scramble from a hash of position and frame | anime `hash-scramble` |
| Routes on a map, distances on a sphere | Orthographic globe, great-circle route | d3 `globe` (no bundled map data) |

## 8. Physics and natural sciences

| Scenario | Gallery |
|---|---|
| Projectiles, gravity, freezing a moment to add vectors | gsap `physics`; remotion `freeze` |
| Oscillations and waves | anime `wave-loop`; remotion `wobble` |
| Bouncing, squash and stretch, collisions (kinematics feel) | anime `ball-keyframes`; gsap `emphasis` |
| Chaotic and dynamical systems, trajectories in 3D | three `lorenz` |
| Particle systems, galaxies, fields | three `galaxy` |
| Light, shadow, materials, the time of day | three `shadows`, `materials` |
| Molecules or lattices | three `clusters` (instancing); remotion `wobble` (lattice vibration) |

## 9. Language, text and argument

| Scenario | Gallery |
|---|---|
| Read along: words highlighted as they are said | remotion `word-highlight` (time each word to the narration's step) |
| Emphasis on a key term or claim | remotion `kinetic-type`; gsap `split-text`; motion `emphasis` |
| A quote or definition appearing | gsap `split-text`; anime `token-split` |
| Comparing two versions of a text or correcting a claim | motion `wipe`; remotion `wipe`; catalog/text-captions `strike-replace`, `versus-cards`; or two content blocks toggled across steps |
| Concept cards: term on the front, meaning on the back | gsap `flip-3d`; anime `flip-cards`; motion `flip` |
| Marking up content: pen circles, callouts, spotlight, whiteboard sketch | catalog/annotate-cursor `pen-annotate`, `keyword-marks`, `callout`, `spotlight`, `speech-bubble`, `sketch-checklist`, `sketch-flow`; catalog/motion-showcase `outline-callout`, `whiteboard-sketch` |

## 10. Structure, camera moves, transitions and product UI

| Scenario | Do | Gallery |
|---|---|---|
| Title card, chapter opener, kinetic headline | Remotion or catalog/text-captions | remotion `spring-pop`; catalog/text-captions `title-card`, `glyph-slam`, `slot-swap`, `weight-wave`, `scramble-reveal` |
| Speaker name, caption bar, camera caption | Remotion or catalog/text-captions | remotion `lower-third`; catalog/text-captions `lower-third`, `captions`, `camera-caption` |
| Panels replacing each other (wipe, slide, iris, flip, match cut) | Remotion `Series`, catalog/transitions-camera or separate blocks toggled per step | remotion `series-transition`, `wipe`; catalog/transitions-camera `slide-wipe`, `fade-through`, `grid-wipe`, `iris`, `flip`, `whip-pan`, `velocity-cut`, `match-cut`; catalog/text-captions `text-match-cut` |
| Camera moves (push in, pull back, dolly zoom, rack focus, split compare) | Operated camera scene | catalog/transitions-camera `push-in`, `pull-back`, `dolly-zoom`, `rack-focus`, `zoom-through`, `pan-stations`, `split-compare`; catalog/carry `one-dot` |
| Product UI, cursors, clicks, device frames, chat/AI streaming | Parameterized UI scenes | catalog/annotate-cursor `click-trail`, `text-select`, `agent-cursor`; catalog/product-ui `cursor-zoom`, `device-frame`, `device-splay`, `screen-flow`, `before-after`, `settings-toggle`, `signup-form`, `context-menu`, `drag-drop`, `notification-stack`, `chat-thread`, `ai-answer`, `onboarding-stepper`, `modal-morph`, `testimonial` |
| Hub-and-spokes, card grids, carousels, checklists, 3D rings | Structure & showcase scenes | catalog/motion-showcase `hub-spokes`, `surround`, `card-grid`, `carousel`, `checklist`; catalog/shader-3d-bg `figure-ring`, `sample-sphere` |
| A process in stages with a timer | Remotion `measureSpring` chain | remotion `spring-chain` |
| Existing footage or a screen recording | Media block (video/embed with captions and poster) or image block | — |
| Static or step-edited diagrams | Editable `PmFigure` (`presmium-figure`) or static Mermaid / custom SVG; no animation needed | — |

## 11. Promotion: products, papers and benchmarks

Pieces with a fixed length (1, 5, 10, 30 or 60 s), exported as video. What each second shows and how to compose the longer ones from the shorter: `lengths.md` (this folder). The gallery document is `gallery/lengths/index.pmd` (every animation once; its scenes are under `gallery/lengths/scenes/`); the films built from them are `gallery/films/index.pmd`.

| Scenario | Length | Gallery |
|---|---|---|
| Polished one-second moves: odometer, comet stroke, neon trace, gooey split, shockwave, border beam, tilt and glare, impact slam, whip pan, particle logo… | 1–2 s | lengths `fx/<library>/` (all 24 in the table of `lengths.md`) |
| Logo sting, brand opener or closer | 5 s | lengths `5s/logo-sting` |
| Product hero loop for a landing page | 5 s | lengths `5s/turntable` |
| One feature, one click | 5 s | lengths `5s/feature-click` |
| A new entry joins a leaderboard (benchmark announcement) | 5 s | lengths `5s/leaderboard` |
| A paper's key number against its baseline | 5 s | lengths `5s/key-result` |
| Project-page teaser loop | 5 s | lengths `5s/attention` |
| Problem → solution without words | 10 s | lengths `10s/problem-solution` |
| A method in one figure | 10 s | lengths `10s/method` |
| The paper's own figure, one region at a time, with marks in its coordinates | 2–3 s a shot | data `pf-figure-tour` (catalog/paper-figure `figure-tour`; crop with its `tools/figure.py`) |
| One chart insight | 10 s | lengths `10s/data-story` |
| Any outline drawn by circles (Fourier series, epicycles), the error falling as circles are added, ending in a vector path | 10 s | lengths `10s/fourier` |
| Product spot, paper teaser | 30 s | films sections `s30-product`, `s30-paper` (their shot lists: the same sections of lengths) |
| Product explainer, paper video | 60 s | films sections `s60-product`, `s60-paper` |

## When nothing here fits

Pick by the picture with [Libraries](libraries.md), search all 239 scenes and shared kits in [Gallery index](gallery-index.md), and keep the rules in `SKILL.md`. Things not available today: LaTeX inside scenes and formula morphing; handwriting text along its strokes; images, audio and video inside Remotion scenes; real map data (bring your own GeoJSON in the document); interactive controls inside a scene (scenes follow the step and the narration; learners interact through interactive component blocks such as code runners, step execution, predictions and quizzes—see `presmium-author/references/code.md` and `presmium-author/references/classroom.md`).
