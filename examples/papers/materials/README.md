# Designing Research Presentations

[Open the English tutorial](index.pmd) to turn a paper into a visual argument. A fictional museum guide gives a visitor the wrong closing time. Follow that error from the first reading of the paper to a diagram, an experiment and a final design review. The timetable, search strategies and scores are illustrative.

| Pages | Chapter | What you make |
| --- | --- | --- |
| 1–2 | Opening | A plan for the talk |
| 3–8 | Read for the story | An audience, a claim, its evidence and an ordered storyboard |
| 9–15 | Draw the visual language | Four [reusable symbols](scenes/museum.ts) and a faithful redraw of the method |
| 16–23 | Compose the frame | Margins, alignment, reading order, layout choices, figure sizing and variation across slides |
| 24–31 | Set type and color | Type roles, a scale, units, code, color meanings and a monochrome check |
| 32–44 | Show the research argument | A worked sequence from the visitor’s task through prior approaches, a method, a controlled test and limits |
| 45–54 | Animate the explanation | Click destinations and motion studies for a ray, a model comparison and a memory tile |
| 55–59 | Review the story | A narrower claim, a verified diagram and a silent reading check |
| 60–86 | Paper Visual Kit | 24 copyable templates and reference sheets for type and color, components and icons |

Each lesson pairs a visual with a short principle and a reason. In the appendix, four comparisons address caption overlap, staggered actions, clipped bar axes and a grid without a finding. The template command leaves the guidance and counterexamples out of new talks.

Each click runs one reversible 440 ms transition. The lower 12% of the slide stays clear for captions, which start hidden. The reading view includes the detailed explanations. The [storyboard](storyboard.md) records the design and motion choices.

## Vary the layout and motion between slides

Never repeat the same layout or animation on consecutive slides. Review three thumbnails at a time. Changing the color, title or icon alone still leaves the same arrangement. Slide 23 shows how to replace three identical reveals with a timeline that measures the error, a diagram that follows the selected passage and a chart that compares results.

Keep the object, its name and its meaning consistent. When one operation needs several stages on the same diagram, use successive clicks on that slide. Do not use Markdown block quotes or a vertical rule to the left of explanatory text. Put the explanation near the object it describes.

## Use a template

Run these commands from the papers workspace.

```sh
pnpm material
pnpm --silent material pipeline
pnpm --silent material pipeline --schema
pnpm material --new talk pipeline
pnpm exec presmium check papers/talk
pnpm exec presmium dev papers/talk
```

The first command lists names and states. The next two print copyable JSON for an instance and its parameter schema. The fourth creates a **new** document under `papers/`. Repeating a name creates independent instances. The command never overwrites an existing directory or copies the catalogue narration. The new document targets web and slides. Add your own narration and production settings for video.

For the exercise, change the second node’s label from `Evidence` to `Results` in `papers/talk/index.pmd`. Update its accessible description and text fallback. Advance once and check that Question stays fixed while Results and Answer appear together.

Edit the instance parameters in Studio or in the new document’s `index.pmd`. Replace the title, sample values, page title, accessible `alt`, and the definition’s text fallback. Keep numerical units explicit and cite actual results in the reading text. The gallery omits branding, explanatory subtitles, and source footers by default.

For an existing paper, reuse a component definition already present or copy the matching definition from the catalogue. Add a component block with its own ID and parameters, then show it in the desired steps using the definition’s state IDs. Use a forwarding file in the paper’s `scenes/` directory, for example `scenes/benchmark.ts`.

```ts
export { default } from '../../../kit/templates/benchmark.ts'
```

## Choose a scene

| Purpose | Template | Input |
| --- | --- | --- |
| Title | `hero` | Short title with an optional line break, icon, 2–4 keywords |
| Contributions | `contributions` | 2–4 items with an icon, label and concrete result |
| Headline | `statement` | One question or finding |
| Definition | `definition` | Term, short phrase and icon |
| Key number | `metric` | Value, optional starting value, precision and unit |
| Quotation | `quote` | A short passage |
| Text highlight | `spotlight` | Prefix, focus span and suffix including surrounding spaces |
| Process | `pipeline` | 3–5 ordered nodes |
| Matched example | `contrast` | One input and two labelled outputs |
| Timeline | `timeline` | 3–5 equally spaced milestones |
| Equation | `formula` | 2–4 text symbols with operators and labels, including Unicode subscripts |
| Code change | `diff` | One changed line plus a line above and below |
| Figure detail | `figure` | A rectangular region in image fractions |
| Percentage | `ratio` | Whole-number percentage and complementary labels. Omit `frame` for a 100-cell grid. Supply a heading, side margin and slot count in `frame` for a slide layout with 65–89% main content. |
| Composition | `composition` | 2–5 mutually exclusive groups with positive counts |
| Filtering | `funnel` | 3–5 nonincreasing counts, starting with the full pool |
| Baseline | `benchmark` | 2–4 nonnegative scores, first row as baseline, last row as comparison |
| Trend | `trend` | Two series on 2–8 equally spaced categories |
| Trade-off | `tradeoff` | 2–8 pairs of measurements and a zero-based focus index |
| Heatmap | `heatmap` | 2–5 rows and 2–6 columns, one value per column, zero-based focus indices |
| Ablation | `ablation` | Full score and 2–4 scores with one module removed at a time |
| Scope | `boundary` | 1–4 tested conditions and 1–4 open questions |
| References | `citation` | Authors, venue and up to three short resource addresses |
| Motion | `motion` | Two endpoints, a numeric value and a short unit |

For `benchmark` and `ablation`, the signed difference is measured in the original scale. Use `unit: "%"` and `deltaUnit: "pp"` for percentage points. The templates do not infer a relative percentage change.

### Use a local image

Replace the forwarding file for `figure` with a call to the factory. Import the image so both web and slides resolve it. Supply the width divided by the height. The default synthetic network is only a specimen.

```ts
import crop from '../figures/result.png'
import { figure } from '../../../kit/templates/figure.ts'

export default figure(crop, 1600 / 900)
```

Use `region.x` and `region.y` for the upper left corner and `region.w` and `region.h` for the size. Keep the entire region inside the unit square.

## Compose a scene

[Frame](../kit/frame.ts) defines the type scale and clock. Headings use Hanken Grotesk, labels use IBM Plex Sans, code uses IBM Plex Mono, and quotations use Source Serif 4. Short labels keep numbers and units together. Keep the example and its explanation in the upper 88% of the frame. Reserve the bottom 12% for captions.

[Icons](../kit/icons.ts) provides 36 named glyphs. [Atoms](../kit/atoms.ts) provides `chip`, `definitionChip`, `stat` and the timeline operations. [Parts](../kit/parts.ts) adds `node`, `link`, `mark`, `meter` and `delta`. Include `PART_CSS` once when using these in a custom frame. The [two-step stage](../kit/templates/stage.ts) includes it automatically.

Establish the input, then change one relationship while keeping a visible anchor. In a two-state template, call `beat(0, selector, from)` and `beat(1, selector, from)` once each. Each call starts at the click and lasts at most 500 ms. Use one shared progress value for a coordinated move or crossfade. Avoid delays, stagger and automatic sequences. Check both directions and the midpoint. [Pipeline](../kit/templates/pipeline.ts) shows how to combine nodes, links, and timing in a single template.
