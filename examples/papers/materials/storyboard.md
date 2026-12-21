# Designing research slides with AI agents

## Brief

The viewer is preparing a research talk with an AI agent. In the opening exercise, a new lab member understands classification error and has never seen ResNet. The agent knows the design rules but introduces shortcuts before explaining why a deeper network might do worse. The draft is illustrative. Slide 15 returns to the same reader and asks what they can explain from the evidence.

The design task ties the talk together. Each paper supplies a local example for one task. Learn what to say, draw the objects, place them on the canvas, teach a mechanism, compare evidence and rehearse the movement. Apply the same decisions to the brief at the end.

## Terms and marks

| First slide | Object | Meaning and encoding | Continuity |
| --- | --- | --- | --- |
| 1 | Agent, design skill, plain networks | An outlined face represents the agent. A checklist stands for its instructions. Each mark in a stack represents a layer. | Keep the skill visible as the missing problem appears. Return to the same models on slides 8 and 15. |
| 3 | Draft and review | A small slide is the work under review. A check inside a lens means inspection. | Reuse these symbols on slides 5, 14 and 15. |
| 2 | Self-attention and training time | During training, self-attention compares positions in parallel. The band marks the question being answered. | Keep the hardware beside the duration. End with the missing baseline. |
| 3 | Grid and stroke | A 64-unit drawing surface establishes scale. The fold, tab and text marks distinguish a paper from a checklist. | Keep the fold when reducing the symbol. |
| 4 | Frame and caption area | The inset is a 16:9 slide. Guides mark 6% side margins. A band across its bottom marks the reserved 12%. | The real caption area stays clear on every step. |
| 6 | Type and color | Hanken Grotesk headings, IBM Plex Sans text, IBM Plex Mono code and Source Serif 4 quotations. This tutorial uses blue for focus. Choose a new palette from each paper’s figures. | Assign each color a role. Use a label or shape as a second cue. Omit vertical quotation bars. |
| 7 | Memory, Q, K, V and O | Main memory and fast on-chip memory. Queries and keys produce a local score tile. Softmax turns scores into weights for the values. | The same cells, labels and arrows expand and return. Matrix shading is schematic. |
| 8 | Top-1 error and percentage points | The share of wrong first predictions. Differences between two percentages use percentage points. | Keep the table, common zero and test conditions fixed. |
| 9 | ECharts views | The line and radar plot show percentages. Cells and ribbons represent counts. | The same ten fox images populate the highlighted cell and ribbon. The denominator changes with the question. |
| 10 | Action and hold | A rising path is one change. Its flat continuation is reading time. | Every click has one destination. The speaker controls when to proceed. |
| 11 | Residual block | Input x takes a shortcut around the learned residual F(x). The plus sign is the addition before activation. | A single drawn path connects the fixed input and addition. |
| 12 | Projected clusters | D3 selects coordinate pairs. Three.js orbits an orthographic camera around fixed 3D points. | Keep the points and their labels attached. Focus on the axes, then the two depth values. |
| 13 | Ray and samples | A ray from the camera corresponds to a pixel. Colored squares mark sample locations. Strip lengths illustrate their weights. | Keep the camera, ray and target fixed as the contributions converge. |

## Click sequence

Each arrow in the table separates two presenter-controlled stops. The first stop establishes context. On each click, one 440 ms transition runs from the previous state and holds indefinitely. Labels and graphics belonging to one operation share its clock. There is no delayed reveal within a click. The narration in [index.pmd](index.pmd) provides the spoken cues.

| Slide | Spoken cue and visible operation, in order | What stays in sight and why |
| --- | --- | --- |
| 1 | Read an agent’s solution-first draft → discover that the deeper plain model makes more errors → plan the guide. | The original request and the skill remain visible. The missing question explains the need for a worked example. |
| 2 | Choose a starting question for the audience and locate the bottleneck → introduce parallel training → give the measured duration → ask what comparison is missing. | Keep the questions in place and move the focus with each answer. |
| 3 | Find the page outline in the source → add the tab and two strokes on the grid → test the symbol beside the skill and the rest of the set. | The page fold connects the drawing at two scales. |
| 4 | Mark margins around the draft → align the revision and its two columns → move the emphasis to 440 ms → locate the caption area. | Compare the delayed and immediate starts in the same inset. The 200 ms delay is a hypothetical error, never part of playback. |
| 5 | Name one object or follow a sequence → add explanation and layers → add comparison and a linked detail. | Earlier pairs move aside as a unit. The audience can still consult all six layouts at the end. |
| 6 | Establish title and body → add the duration in code → give the quotation a distinct typeface → explain the accent and direct labels. | Each specimen appears with its role and size. Widths refer to the full slide. |
| 7 | Ask what crosses the memory boundary → enlarge the copy → inspect local scores → inspect the running update → reunite all three and answer the opening question. | The active diagram borrows space from the others. Each operation moves a single explanation into view. The final drawing matches the first. |
| 8 | Select the 18-layer row → compare 34 layers on the same scale → plot the four D3 marks → trace both models on fixed axes → compare the two distances. | The left table stays fixed as the ECharts and D3 views change. Every view answers a different question. |
| 9 | Read validation accuracy over time → compare conditions → locate the largest off-diagonal count → follow it into the predicted class. | A single marker follows the chart type. Both classification charts use the same matrix. |
| 10 | Trace a 440 ms move and a hold → carry a dot → grow a bar from zero → focus a ring on a point. | A separate gallery example answers each motion question. The timeline stays above the examples. |
| 11 | Browse the gallery → connect the ResNet measurements in D3 → turn the Three.js camera to separate overlapping groups → choose a GSAP edge trace for the story → draw the identity path → set the residual to zero as a check and replay. | The dots stay fixed as D3 connects them. The camera rotates around fixed groups. The gallery becomes a compact key. Keep the input and learned branch still while the shortcut draws. A zero residual leaves the sum equal to the input. |
| 12 | Select X and Y → change Y to Z → orbit the cloud → measure the separation. | The points stay at fixed spatial coordinates. The highlights identify each projection in the table. |
| 13 | Trace the camera ray → sample color and density → show how visibility affects weights → collect the contributions at the selected pixel. | Three samples explain the operation. The strip and blended color illustrate the process. |
| 14 | Spot the same split and fade three times → measure the delay → move the draft to review → compare total durations. | Keep the repeated row above the revisions. Never repeat the same layout or animation on consecutive slides. |
| 15 | Recover the opening puzzle → compare the two designs at 34 layers → check the small gap at 18 layers → return to 34 layers and calculate the larger gap. | The brief and the original table stay visible. The outline moves from a column to a row and then follows the evidence for each answer. |

## Source checks

- Slide 2 uses [Vaswani et al., Section 5.2](https://arxiv.org/pdf/1706.03762#page=7) for the reported 3.5 days on eight NVIDIA P100 GPUs for the big models. A speedup claim would need a comparable baseline.
- Slide 7 uses [Dao et al., Section 3](https://arxiv.org/pdf/2205.14135) for tiling and normalization. QKᵀ is the unscaled product. The drawing omits implementation details and focuses on where the score tile lives.
- Slides 1, 8, 11 and 15 share the [same measurements](scenes/resnet.ts) from [He et al., Table 2](https://arxiv.org/pdf/1512.03385#page=5) for ImageNet validation with ten-crop testing. Subtract 25.03% from 28.54% at 34 layers to obtain 3.51 percentage points.
- Slide 9 uses illustrative data. Of 50 fox images, 10 were classified as dogs. The predicted Dog column contains 6 + 42 + 10 = 58 images.
- Slide 11 compares [D3 line-draw](../../../.agents/skills/presmium-animate/gallery/d3/scenes/line-draw.ts) and [Three.js clusters](../../../.agents/skills/presmium-animate/gallery/three/scenes/clusters.ts) before it adapts the edge trace in [draw-svg](../../../.agents/skills/presmium-animate/gallery/gsap/scenes/draw-svg.ts) to [He et al., Figure 2](https://arxiv.org/pdf/1512.03385#page=2). Compare against the identity case with equal dimensions. The diagram stops at the sum, before ReLU.
- The point-cloud previews on slides 11 and 12 use illustrative centers A (2, 2, 1), B (2, 2, 5) and C (5, 4, 3). The difference in Z between A and B is four units. The points in each group are mirrored around their center.
- Slide 13 follows [Mildenhall et al., Section 4](https://arxiv.org/pdf/2003.08934). The three positions, weights and colors are schematic. The copyable templates accept replacement data.

## Review notes

The early draft spread one procedure across many similar slides. The revision groups connected actions. The template command reads examples from the component definitions without a separate catalogue page. A first playback check found hidden states in diagrams using CSS variables. Explicit endpoints restore direct and backward navigation. A second check separated moving lines of explanation so they cannot overlap.

A reviewer followed the gallery of layouts, the changing attention diagram and the two-model comparison from timed captures. The reviewer noticed that a bar at half length already carried the final percentage. The ECharts views show each measurement at full length on a common scale. A wording pass aligned the caption terminology, the source title and the brief. The example distribution now counts slides in this guide.

The opening and the final check use the same audience and data. A draft that named the shortcut first left its purpose unexplained. The opening now supplies the missing comparison. Slide 11 shows how a zero residual preserves the input at the sum. The closing exercise keeps the original table on screen so readers can check both differences without leaving the slide.

The review also checked whether claims matched the evidence. A hardware-specific duration on slide 2 needs a matched baseline before it can support a speedup claim. Slide 7 names the weights and explains which memory transfers the method avoids. Alignment and spacing replace decorative separators. Lines remain where they convey a relationship or measurement.

A playback check found that the original gallery only demonstrated the GSAP example. The gallery now lets the viewer try D3 and Three.js before selecting GSAP. Slide 8 holds the chart still during the line draw. Slide 12 shares the camera and the lit point cloud with the reusable Three.js example.
