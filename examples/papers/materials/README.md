# Designing research slides with AI agents

[Open the 15-slide tutorial](index.pmd). An agent can follow a design skill and still leave out the question that makes a paper worth reading. Try explaining ResNet to a new lab member who understands error rates. Would they know why the network needs a shortcut? The guide starts with that gap, shows how to plan and illustrate a talk, and ends by asking the reader to explain the result.

| Slides | What you do | Worked example |
| --- | --- | --- |
| 1–2 | Decide what the audience should understand. Ask about the task, motivation, prior work, method, evidence and limits. | Diagnose the draft, then turn [Attention Is All You Need](https://arxiv.org/abs/1706.03762) into five questions. |
| 3–5 | Draw [symbols](scenes/symbols.ts) for the paper, test them at label size and choose a layout for each reading task. | Redraw a source page, align a timing comparison and try six layouts. |
| 6 | Give type and color consistent roles. | Add code and a quotation to a two-level text hierarchy. |
| 7–8 | Redraw the mechanism and check a comparison against its source. | Inspect [FlashAttention](https://arxiv.org/abs/2205.14135) in three stages. Trace the D3 lines for both models in [ResNet, Table 2](https://arxiv.org/pdf/1512.03385#page=5). |
| 9 | Match an ECharts view to the question. | Inspect learning over time, compare test conditions, then trace the same classification error through a matrix and a flow diagram. |
| 10–11 | Choose motion by what the viewer needs to track. | Draw a trend with D3, orbit a point cloud in Three.js and adapt a GSAP path to the ResNet shortcut. |
| 12–13 | Use depth when a projection hides a relationship. | Orbit a point cloud in Three.js, then follow one [NeRF](https://arxiv.org/abs/2003.08934) ray to a pixel. |
| 14–15 | Vary the layout and give the agent a brief you can verify. | Replace three identical reveals and rehearse the corrected comparison. |

## Choose a palette for the paper

Start with the paper’s figures. Pick out the objects a reader needs to follow, then assign each a stable color and a second cue such as a shape or label. The blue focus in this tutorial is one example. Adapt the palette to each paper and check both light and dark backgrounds.

Open a paper talk with its full title, authors, affiliations and one illustration of the central question. In the [SpecGuardBench cover](../papers/specguard-bench/scenes/cover.ts), a single rule branches into three code paths. Two take different routes and pass. The third breaks the rule and fails. The next slide makes that distinction concrete with a Python example.

In [SpecGuardBench](../papers/specguard-bench/index.pmd), the construction diagram inspired plum for a written rule, amber for a witness input and graphite for the reference code. Teal checks and coral crosses show whether the judgment is correct. The result table, ECharts bars and D3 marks inherit the same [scene palette](../papers/specguard-bench/scenes/paper.ts).

## Give the research problem its own slide

After a concrete example, a short opening or a description of current practice, dedicate the next slide to the general problem. Check the paper's own formulation. Keep a familiar object, then show the inputs, constraints, target and criterion for success. Give the open research question a declarative heading. A reader should be able to explain the task without retelling the opening story.

[CodeLift](../papers/codelift/scenes/problem.ts) connects the pandas example to the general training objective. An agent edits a repository to resolve an issue. A complete patch must pass all required tests. The diagram sends the test outcomes back to the edits to show where the learning signal is needed. The following slides investigate why counting passed tests can mislead training.

## Keep one case through a change of rule

Compare the actual reveal order with the abstract. In CodeLift the same incomplete repairs first tie under binary rewards. Passing fractions separate them. Only then does the broken constructor show why a higher count can mislead. Keep the patches recognizable while the reading task changes.

On the challenge slide, focus one part of the example at a time and pair it with the relevant population curve. The constructor illustrates what a regression means. The distribution across issues establishes how often existing checks outnumber tests for the requested change. Return to the same two patches to show how the proposed method changes their ranking.

## Mark a change in the argument

Use an occasional inline prefix when a reader needs help recognizing a transition. CodeLift moves from a pandas example to “Motivation: training needs a reward for partial progress”. The next two pages introduce Challenges and Methodology. These consecutive cues mark distinct turns in the argument. Leave most titles plain.

In [the shared header](../../../packages/addon-motion/src/client/paper/paper-header.ts), pass `sectionCue: 'Motivation'` and `title: 'training needs a reward for partial progress'`. The cue stays fixed while the title changes. Check the title on one line alongside the venue. Remove the cue if the heading already makes the change clear.

## Decide what each click should reveal

Use the first frame to establish what the viewer needs to understand next. A highlight or change of position can carry an entire step. Keep explanations optional when adapting a template. Add one beside the drawing only for a missing inference. When the whole diagram returns, remove the step commentary and keep enough evidence to read it without narration.

- **Build a diagram in steps** when each part depends on the previous one. On slide 13 the ray establishes the path. Samples, weights and a single pixel follow on separate clicks.
- **Keep the data visible** when the audience needs to verify a detail. Slide 8 holds the source table in place. Follow the outline to see which rows or columns produced the chart.
- **Show the whole, inspect the parts, restore the whole** when order matters. Slide 7 enlarges one stage at a time. It then returns to the same diagram to explain why the process works.

Use one reversible action per click, at most 500 ms. This guide uses 440 ms. A move and its labels share one progress value. Avoid delays, staggered entrances and automatic follow-up actions. Hold until the presenter advances. Check the start, midpoint, end and backward arrival. See the [storyboard](storyboard.md) for the intended result at each stop.

## Adapt a gallery scene to a paper

Slide 11 shows all four steps on one canvas. From the opening gallery, advance once to draw the D3 line and once more to rotate the Three.js camera. The next three clicks select GSAP, trace the ResNet shortcut and check the sum.

1. **Browse** the [animation gallery](../../../.agents/skills/presmium-animate/gallery). Inspect the operation in [GSAP draw-svg](../../../.agents/skills/presmium-animate/gallery/gsap/scenes/draw-svg.ts), [D3 line-draw](../../../.agents/skills/presmium-animate/gallery/d3/scenes/line-draw.ts) and [Three.js clusters](../../../.agents/skills/presmium-animate/gallery/three/scenes/clusters.ts).
2. **Choose** by the question. [ResNet, Figure 2](https://arxiv.org/pdf/1512.03385#page=2) shows an identity shortcut. An edge trace lets viewers follow the unchanged input from its source to the sum.
3. **Draw** the [residual block](scenes/shortcut.ts). Replace the gallery tree with the input, learned branch and addition. Borrow the path operation and assign one 440 ms click to the shortcut.
4. **Check** the endpoints and the order of operations against the source. The inputs meet before the activation. Rewind, advance and pause halfway. The path should shorten or extend while its endpoints stay fixed.

## Review a draft from the reader’s seat

1. **Name the audience.** Write down what they know and the first inference they might miss. Start with the problem they can recognize. Slide 2 gives a newcomer and a specialist different openings to the same story.
2. **Follow the argument.** What did previous work leave unresolved? Which part of the new design addresses it? What does the experiment establish, and where does the evidence stop? A training time alone cannot establish a speedup.
3. **Run the [deletion test](../../../.agents/skills/presmium-author/references/writing.md#deletion-test).** At each stop, hide the captions and cover each explanation in turn. Remove any line the viewer can infer from the heading and picture. Check the final evidence and answer together in silence, then turn captions on to catch repetition.
4. **Check the canvas.** Use the upper 88% for content, leave a 2% gap and reserve the bottom 10% for live captions throughout the move. Check the smallest meaningful detail at presentation size. Crop to a useful region when labels merge. Use alignment, weight and spacing for groups. Reserve lines for information such as axes, connections and alignment guides. Omit corner branding, Markdown block quotes and vertical rules beside prose.
5. **Watch neighboring slides in sequence.** Never repeat the same layout or animation on consecutive slides. Slide 14 demonstrates the problem and the correction together. Change the reading task while preserving the object, its name and its meaning.
6. **Replay the proof.** Go back one step and advance again. Check the same focus, numbers and labels at both stops. Ask the reader to explain the problem, the proposed change and the evidence in their own words.

## Link the chart to its source

[Slide 8](scenes/research.ts) uses the same measurements in four views. First select the 18-layer row, then the 34-layer row. The [ECharts bars](../../../packages/addon-motion/src/client/paper/templates/echarts.ts) use one zero-based scale. The third stop plots the four measurements. The next click connects the dots in each model column with D3 while the axes hold still. Finally, compare each row using the distance between [paired dots](../../../packages/addon-motion/src/client/paper/templates/dumbbell.ts). A longer line between the two dots indicates a larger difference.

[Slide 9](scenes/chart-choice.ts) follows an illustrative image classifier. Use a line for equally spaced training checkpoints and a radar chart for conditions on the same scale. The heatmap and Sankey diagram reuse one confusion matrix. Read across the Fox row to find 10 errors in 50 fox images. Follow the blue ribbon into Dog to find those same 10 images among 58 dog predictions.

[Slide 12](scenes/point-views.ts) uses three illustrative point groups. D3 projects their coordinates onto XY and XZ. Three.js then rotates an orthographic camera around the same 96 points. The highlighted cells show why two centers coincide in one projection and differ by four units in depth.

Use [focusFrame](../../../packages/addon-motion/src/client/paper/focus.ts) behind SVG content. Pass two rectangles in the same coordinate system and animate the parent’s `--progress` from 0 to 1. [highlight](../../../packages/addon-motion/src/client/paper/templates/highlight.ts) uses this outline for a process. [table](../../../packages/addon-motion/src/client/paper/templates/table.ts) uses it for rows. Each updates its explanation on the same click.

Studio and the `material` command share a [template catalogue](../../../packages/kernel/src/paper.ts). Each template provides a parameter schema, editable example values and ordered states. A document stores the definitions it uses. The [tutorial](index.pmd) keeps its own worked examples.

## Reuse the ECharts, D3 and Three.js examples

For `echarts-line` and `echarts-radar`, supply one nonnegative value per label. Both default to accuracy in percent. To compare latency, for instance, set `metric` to `Latency` and `unit` to `ms`. If you set `max`, choose a positive number at least as large as every observation.

For `echarts-heatmap` and `echarts-sankey`, use the same class order on both axes and set `counts[i][j]` to the number of items from class i predicted as class j. Each view highlights the largest off-diagonal count. Ties follow row order, then column order.

[The D3 template](../../../packages/addon-motion/src/client/paper/templates/d3.ts) starts with two points, draws both series at the same pace, then moves the table highlight to the last row. Replace the rows, series names, unit and precision. For percentages the changes are expressed in percentage points.

[The Three.js template](../../../packages/addon-motion/src/client/paper/templates/three.ts) shares slide 12’s renderer. Replace the centers of groups A, B and C to test a new projection. Try matching X and Y for A and B while varying Z. The camera and the depth measurement follow the data. Where WebGL is unavailable, SVG marks follow the same Three.js camera.

## Use a template

Run these commands from the papers workspace.

```sh
pnpm material
pnpm --silent material pipeline
pnpm --silent material pipeline --schema
pnpm material --new talk pipeline
pnpm material --new study cover problem method evidence conclusion
pnpm material --new results highlight table echarts dumbbell
pnpm material --new charts d3 three
pnpm material --new classifier echarts-line echarts-radar echarts-heatmap echarts-sankey
pnpm exec presmium dev papers/charts --to slides
pnpm exec presmium check papers/talk
pnpm exec presmium dev papers/talk
```

The first command lists names and states. The next two print copyable JSON for an instance and its parameter schema. Each command with `--new` creates a **new** document under `papers/`. Repeating a name creates independent instances. The command never overwrites an existing directory or copies tutorial narration. The new document targets web and slides. Add your own narration and production settings for video.

For the exercise, change the second node’s label from `Evidence` to `Results` in `papers/talk/index.pmd`. Update its accessible description in `alt`. Advance once and check that Question stays fixed while Results and Answer appear together.

Edit the instance parameters in Studio or in the new document’s `index.pmd`. Replace the example values and page title. Update the accessible `alt` to describe the new content. Keep numerical units explicit. Check the example against the measurements. Keep source lines, footnotes, section numbers and editorial labels off the slides. Explain essential conditions in the main text or narration.

To add a page to an existing paper in Studio, ask the assistant to use a template by name. For example, ask it to compare two success rates, 64% and 76%, using `benchmark`, with a separate click for the second bar. The assistant can send these operations to the open document.

```json
[
  { "op": "page", "id": "results", "title": "Success rate" },
  {
    "op": "component", "id": "scores", "definitionId": "presmium.paper.benchmark", "state": "baseline",
    "parameters": {
      "title": "Success rose by 12 percentage points",
      "alt": "Success rose from 64% to 76%.",
      "rows": [{ "label": "Baseline", "value": 64 }, { "label": "New method", "value": 76 }],
      "unit": "%", "deltaUnit": "pp", "decimals": 0, "max": 100
    }
  },
  { "op": "step", "id": "compare", "title": "Compare", "states": { "scores": "comparison" } }
]
```

A streamed component uses its final state when you omit `state` on a new instance. The CLI creates a step for each declared state. Both resolve the same built-in definition, so a generated paper needs only its `index.pmd`.

## Choose a scene

| Purpose | Template | Input |
| --- | --- | --- |
| Paper cover | `cover` | Full title, authors, affiliations and an optional visual motif |
| Problem | `problem` | Input, task, success criterion and open question |
| Method | `method` | Three stages with a label and a detail each |
| Evidence | `evidence` | Metric and two comparable measurements, with an optional condition and shared scale |
| Grouped outcomes | `outcomes` | Two candidates and 2–5 groups. Each passed group contributes its count to the raw score and its weight once to the weighted score. |
| Acceptance decisions | `gate` | 2–4 cases and their decisions, plus two rates for the same population |
| Sensitivity | `sensitivity` | 2–4 before-and-after pairs, a shared metric, and optional units for the values and changes |
| Closing overview | `conclusion` | Problem, approach, result and outlook, optionally with the two measurements |
| Title | `hero` | Short title with an optional line break, icon, 2–4 keywords |
| Contributions | `contributions` | 2–4 items with an icon, label and concrete result |
| Headline | `statement` | One question or finding |
| Definition | `definition` | Term, short phrase and icon |
| Key number | `metric` | Value, optional starting value, precision and unit |
| Quotation | `quote` | A short passage |
| Text highlight | `spotlight` | Prefix, focus span and suffix including surrounding spaces |
| Move focus | `highlight` | 3–4 labels, two zero-based indices, before and after explanations |
| Inspect a table | `table` | 2–4 columns and 2–4 rows of short strings, two row indices and two explanations |
| ECharts bars | `echarts` | 2–4 nonnegative values, labels, unit, decimal places and optional maximum |
| ECharts line | `echarts-line` | 4–6 ordered labels and nonnegative values |
| ECharts radar | `echarts-radar` | 4–6 labels and nonnegative values on one scale |
| ECharts heatmap | `echarts-heatmap` | 2–4 class labels and a square matrix of counts from 0 to 999 |
| ECharts Sankey | `echarts-sankey` | The same matrix, read from actual to predicted class |
| D3 line chart | `d3` | 2–4 ordered, equally spaced categories with two measurements each, series names, unit and decimals |
| Three.js point cloud | `three` | Three centers in A, B, C order. Each x, y and z coordinate is an integer from 1 through 5. |
| D3 paired dots | `dumbbell` | 2–4 pairs with labels, two series names, a shared unit and decimal places |
| Process | `pipeline` | 3–5 ordered nodes |
| Matched example | `contrast` | One input and two labelled outputs |
| Timeline | `timeline` | 3–5 equally spaced milestones |
| Equation | `formula` | 2–4 text symbols with operators and labels, including Unicode subscripts |
| Code change | `diff` | One changed line plus a line above and below |
| Figure detail | `figure` | A rectangular region and an optional graph in normalized coordinates |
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

For `benchmark` and `echarts`, an explicit `max` must cover every bar. For `evidence` and `conclusion`, use `maximum` for the same purpose.

For `benchmark` and `ablation`, the signed difference is measured in the original scale. Use `unit: "%"` and `deltaUnit: "pp"` for percentage points. The templates do not infer a relative percentage change.

### Focus on a graph or image

The built-in `figure` shows a sample network. To draw your own network, set `graph.nodes` to 2–16 points with `x`, `y` and an optional short `label`. Supply up to 32 edges in `graph.edges`. Each edge connects two distinct zero-based node indices using `from` and `to`. Use the same 0–1 coordinates for the points and camera. The region starts at `region.x`, `region.y` and extends by `region.w`, `region.h`. Keep the entire region inside the unit square.

For an imported image, create a custom file scene such as `scenes/detail.ts` in the paper. Supply the image width divided by its height.

```ts
import crop from '../figures/result.png'
import { figure } from '@lincyaw/addon-motion/paper/templates/figure'

export default figure(crop, 1600 / 900)
```

Give the scene its own definition ID and a file implementation with path `scenes/detail.ts`. Use the same `overview` and `detail` states and region parameters as `figure`. Keep image imports in the scene code.

## Compose a scene

[Frame](../../../packages/addon-motion/src/client/paper/frame.ts) defines the type scale and clock. Headings use Hanken Grotesk, labels use IBM Plex Sans, code uses IBM Plex Mono, and quotations use Source Serif 4. Short labels keep numbers and units together. Keep the example and its explanation in the upper 88% of the frame. Leave a 2% gap above the bottom 10% reserved for live captions.

[Icons](../../../packages/addon-motion/src/client/paper/icons.ts) provides 36 named glyphs. [Atoms](../../../packages/addon-motion/src/client/paper/atoms.ts) provides `chip`, `definitionChip`, `stat` and the timeline operations. [Parts](../../../packages/addon-motion/src/client/paper/parts.ts) adds `node`, `link`, `mark`, `meter` and `delta`. Include `PART_CSS` once when using these in a custom frame. The [two-step stage](../../../packages/addon-motion/src/client/paper/templates/stage.ts) includes it automatically.

Establish the input, then change one relationship while keeping a visible anchor. In a two-state template, call `beat(0, selector, from)` and `beat(1, selector, from)` once each. Each call starts at the click and lasts at most 500 ms. Use one shared progress value for a coordinated move or crossfade. Avoid delays, stagger and automatic sequences. Check both directions and the midpoint. [Pipeline](../../../packages/addon-motion/src/client/paper/templates/pipeline.ts) shows how to combine nodes, links, and timing in a single template.
