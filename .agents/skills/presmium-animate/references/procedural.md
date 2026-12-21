# Motion from mathematics

Some motion is better computed than keyframed: inverse kinematics, constrained chains, ropes, Bézier constructions, signed distance fields, flocks and L-systems.

The rule underneath everything: **closed form when there is one; otherwise simulate at build with a fixed seed and a fixed timestep, store the result, and look it up by time** so arbitrary seeks, backward stepping and frame-by-frame export remain exact. Examples in the gallery: `gallery/lengths/scenes/10s/fourier.ts` (closed form, math in `scenes/kit/fourier.ts`) and `gallery/story` (simulation baked offline into JSON).

## Techniques

Costs measured in Node 22 for a 20 s piece at 30 fps (600 frames) in Float32:

| Technique | Core math | Best for | Seekable how | Typical cost |
|---|---|---|---|---|
| Distance-constraint chain | `p₀ = target`; `pᵢ = pᵢ₋₁ + L·dir`, angle clamped ±a | Inertia, follow-through, tails | Pre-simulate on scripted head path (or closed-form arc-length `s(t) − i·L`) | 14 ms, 122 KB |
| Body outline from joint radii | `pᵢ ± rᵢ·nᵢ` joined into smooth closed curve | Skeleton → organic body | Closed form per frame (`kit/fx/paths.ts` `smoothPath`) | ~32-pt path/frame |
| Procedural stepping | Foot steps on lifted arc once rest target > d; diagonal pairs alternate | Goal-directed walking | Precompute trigger times; draw arcs in closed form | Negligible |
| FABRIK (IK) | Backward pass pins tip, forward pass pins root | Reaching, fast convergence | Fixed iterations from fixed pose = closed form; warm-start = precompute | Median 2 rounds (6 bones) |
| CCD (IK) | Rotate each joint from tip to root toward target | Showing greedy curling/stalls | Same as FABRIK | Median 4 rounds |
| Two-bone IK | Law of cosines `cos θ₂ = (x²+y²−d₁²−d₂²)/(2d₁d₂)`; negate θ₂ to flip | Limbs, triangles, two solutions | Closed form in target | Trivial |
| Verlet / PBD constraints | `x' = 2x − x_prev + a·dt²`; resolve stick lengths | Ropes, cloth, soft bodies | Pre-simulate with substeps; store per frame | Rope(40): 29 ms / 188 KB |
| Damped spring | `x'' + 2ζωx' + ω²x = 0` | Stability, overshoot vs damping | Closed form (`kit/fx/time.ts` `spring01`, `wobble`) | 0.02 ms / 1000 evals |
| Second-order dynamics | `y + k₁y' + k₂y'' = x + k₃x'` (speed f, damping ζ, response r) | Follower character (`r < 0` anticipates) | Closed form on piecewise-constant target, else pre-simulate | Trivial |
| Bézier (de Casteljau) | Recursive lerps of control polygon | Curves from lines, arc-length spacing | Closed form + one arc-length table | Trivial |
| Spline continuity | C0 point, G1 aligned handles, C1 velocity, C2 acceleration; centripetal Catmull-Rom | Continuity & curvature combs | Closed form | Trivial |
| Shape morphing | Resample both outlines to N points by arc length; minimize rotation offset | Identity through change | Match once at build (`kit/fx/sample.ts`) | Trivial |
| SDF & smooth min | Union `min(a,b)`; quadratic `smin` adds fillet k | Melting shapes, capsules | Closed form via `d3.contours` or fragment shader | 161×91 grid: ~2 ms/frame |
| Metaballs / marching squares | `f = Σ rᵢ²/‖p − pᵢ‖²`, contour `f = 1` | Merging/splitting blobs | Closed form in ball positions | ~2.3 ms/frame |
| Noise & flow fields | Seeded noise angle + Poisson-disc streamlines | Wind, currents, fields | Closed form (`kit/fx/noise.ts`); trace once, reveal via `pathLength` | Trivial |
| Boids | Separation, alignment, cohesion within radius | Emergent flocking | Pre-simulate short runs (chaotic) | 300 boids: 110 ms / 2.1 MB |
| L-systems | Parallel string rewrite drawn by turtle | Branching growth from tiny rules | Closed form per generation; reveal by depth | 32k segments: 4 ms |
| Reaction–diffusion (Gray–Scott) | Coupled diffusion equations | Turing spots/stripes/mazes | Pre-simulate with periodic checkpoints + forward seek | 320×180: 2.1 s / 11 MB |
| Cellular automata | Next row from local rule table (Rule 30/110, Life) | Emergence, time as space | Exact integer precompute; reveal row by row | Trivial |

Render tens to a few hundred elements in SVG (merge homogeneous sets into one `<path>`), thousands in 2D Canvas, and per-pixel fields in a Three.js shader.

## Turning interaction into steps

Interactive explainers let readers drag; slides and videos script the manipulation cleanly one variable at a time:

1. **Drag → scripted target path.** Key a visible pointer (`pointer-fill`, `pointer-stroke`) that arrives, presses (70–120 ms), drags and releases so cause precedes effect.
2. **Slider → one parameter value per state.** Closed-form scenes tween the parameter live; simulations precompute one run per value from the same start and cut/morph between runs.
3. **Draw the control.** Show a slider or dial whose thumb moves alongside a live readout.
4. **Exploration → enumeration + overlay.** Show the 3–5 insightful values one state each (e.g. ζ = 0.2, 1, 2; out-of-reach target), then overlay them in the final state to climb the ladder of abstraction.
5. **Meaningful scrubber.** Map scene time directly to a domain parameter (de Casteljau `t`, FABRIK round, Fourier circle count) so the reading page scrubber acts as a slider.
6. **External sandbox.** Put real learner sandboxes in interactive blocks *outside* the scene on the reading page, never inside slides/video.
7. **Perturb the input.** Colour, rotate or ripple the input space and let the output inherit the change to expose a learned mapping (`gallery/story`).

## Assets and sources

- **Paper figures from arXiv source (never low-res screenshots).** Fetch `https://arxiv.org/e-print/<id>` to get the original figure PDFs beside the `.tex`, then crop and extract every word/tick bounding box using the bundled tool:
  ```sh
  uv run --no-project --with pymupdf python -I gallery/catalog/paper-figure/tools/figure.py <figure.pdf> <out.png> --words
  uv run --no-project --with pymupdf python -I gallery/catalog/paper-figure/tools/figure.py <figure.pdf> <out.png> --crop x0,y0,x1,y1
  ```
  `--words` prints PDF-point boxes (origin top-left); `--crop` writes a 2,400 px PNG plus `<out>.json` with word boxes as crop fractions. Import both in the scene: two tick labels establish an axis and legend boxes anchor rings (see `catalog/paper-figure` `figure-tour` and `scenes/lib/{figure,tour}.ts`). Verify one known data point (y-label ascent/descent can offset slightly; outlined PDFs have no selectable words). Match the figure's legend colours and pick a distinct token for overlays.
- **Images in scenes.** Import statically (`import figure from '../figures/x.png'`), never via `new URL(..., import.meta.url)`; imported PNG/JPEG ≥ 48 KB are published as WebP (≤ 2,400 px wide).
- **Already in `gallery/lengths/scenes/kit/`**: `mulberry32`, `hash`, `noise1`/`noise2`, `spring01`, `wobble`, `shake`, `smoothPath`, `samplePath`, `trail`, `fourier.ts` (`bezierPath`), `camera.ts`, `moves.ts`, `uid()`.
- **Reusable external assets.** Stroke icons (draw via `pathLength`, recolour with tokens): Lucide, Tabler, Phosphor, Simple Icons. Logos: theSVG, org GitHub avatar or favicon—never redraw a brand mark. Stroke-order/writing data: Make Me a Hanzi, KanjiVG, Quick, Draw!, Hershey fonts. Sound & music: see [Lengths](lengths.md#sound-and-music). Note asset origins in working/reading notes (never print source strips on slides/video frames).
- **External runtimes.** Rive linear timelines and Lottie (`goToAndStop`) are seekable, but neither is a built-in Presmium scene library today.

## Pitfalls

- **Cross-engine math drift.** `Math.sin`/`cos`/`exp`/`atan2`/`hypot` vary slightly across JS engines while `Math.sqrt` and `+ − × /` are exact; use `Math.sqrt(dx*dx + dy*dy)` inside simulation loops and tabulate scripted sines once.
- **Chaos diverges fast.** A 10⁻¹² delta barely moves a Verlet rope over 20 s but diverges 300 boids by 700 px in 15 s. Keep chaotic runs short, start each state from the stored end of the last, or bake deterministic runs to JSON on the CPU (never rely on GPU simulations for frame-exact export).
- **Numerical stability.** Explicit Euler adds energy; prefer substeps over extra constraint passes; fix simulation `dt` independently of display fps; convert per-frame `lerp(a)` demos to `1 − exp(−k·dt)`.
- **Fixed iteration counts**, never tolerance loops, so per-frame cost is deterministic (watch collinear starts in CCD).
- **Angle wrapping**: wrap angles and interpolate stored angles along the shortest arc.
- **Rest-frame jitter**: blend simulations into their exact target pose over the last ~300 ms and round stored coordinates (0.01 px) so strokes never shimmer at rest.
- **Time grid**: sample at fixed rate, place every state boundary on an exact stored sample, and store discrete events (footsteps, splits) as timestamps drawn in closed form.
- **Build-time cost**: memoize module-scope simulations by parameters, simulate in fixed stage units (`1280 × 720`) rather than CSS pixels, and bake anything > ~1 s offline (storage = `frames × points × 8` bytes; for 2D fields, checkpoint every ~1 s and simulate forward on seek).
- **Physical overshoot**: unlike data charts (`lengths.md`), overshoot in a spring or rope *is* the phenomenon—label it clearly.
