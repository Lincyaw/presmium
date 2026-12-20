# Paper Visual Kit

[Open the catalogue](index.pmd) to browse 24 scenes and three reference pages for type and color, icons, and components. All examples use illustrative data. Start with the visual relationship you want a reader to see.

## Use a template

Run these commands from the papers workspace.

```sh
pnpm material
pnpm --silent material benchmark
pnpm --silent material benchmark --schema
pnpm material --new short-talk hero pipeline benchmark boundary
pnpm exec presmium check papers/short-talk
pnpm exec presmium dev papers/short-talk
```

The first command lists names and states. The next two print copyable JSON for an instance and its parameter schema. The fourth creates a **new** document under `papers/`. Repeating a name creates independent instances. The command never overwrites an existing directory or copies the catalogue narration. The new document targets web and slides. Add your own narration and production settings for video.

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
| Percentage | `ratio` | Whole-number percentage and complementary labels |
| Composition | `composition` | 2–5 mutually exclusive groups with positive counts |
| Filtering | `funnel` | 3–5 nonincreasing counts, starting with the full pool |
| Baseline | `benchmark` | 2–4 nonnegative scores, first row as baseline, last row as comparison |
| Trend | `trend` | Two series on 2–8 equally spaced categories |
| Trade-off | `tradeoff` | 2–8 pairs of measurements and a zero-based focus index |
| Heatmap | `heatmap` | 2–5 rows and 2–6 columns, one value per column, zero-based focus indices |
| Ablation | `ablation` | Full score and 2–4 scores with one module removed at a time |
| Scope | `boundary` | 1–4 tested conditions and 1–4 open questions |
| References | `citation` | Authors, venue and up to three short resource addresses |
| Motion | `motion` | Two labels, a focus term and a target count |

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

[Frame](../kit/frame.ts) defines the type scale and clock. Headings use Hanken Grotesk, labels use IBM Plex Sans, code uses IBM Plex Mono, and quotations use Source Serif 4. Short labels keep numbers and units together. Reserve the bottom 23% of the frame for captions.

[Icons](../kit/icons.ts) provides 36 named glyphs. [Atoms](../kit/atoms.ts) provides `chip`, `definitionChip`, `stat` and the timeline operations. [Parts](../kit/parts.ts) adds `node`, `link`, `mark`, `meter` and `delta`. Include `PART_CSS` once when using these in a custom frame. The [two-step stage](../kit/templates/stage.ts) includes it automatically.

Use the first state to establish the input and the second to show the change. Place actions with `T(step, fraction)`. Keep a result visible when seeking backward by using timeline tweens and sets. [Pipeline](../kit/templates/pipeline.ts) shows how to combine nodes, links, and timing in a single template.
