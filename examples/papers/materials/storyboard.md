# Designing research slides with AI agents

## Brief

The audience has a paper, an AI assistant and a set of design rules. The practical question is how to tell whether the draft follows those rules. The opening examines two visible decisions in an earlier draft of this very guide. It makes no claim about how often an agent succeeds. The viewer leaves with a brief, a review procedure and editable examples they can copy.

The design task ties the talk together. Each paper supplies a local example for one task. Learn what to say, draw the objects, place them on the canvas, teach a mechanism, compare evidence and rehearse the movement. Apply the same decisions to the brief at the end.

## Terms and marks

| First slide | Object | Meaning and encoding | Continuity |
| --- | --- | --- | --- |
| 1 | Agent, design skill, source paper | An outlined face draws the draft. A checklist holds the rules. A folded page stands for the source. | Retain each silhouette and name at small sizes. |
| 1 | Draft and review | A small slide is the work under review. A check inside a lens means inspection. | The same sequence appears on slides 3, 5, 13 and 14. |
| 2 | Self-attention and BLEU | Positions can interact directly. BLEU measures overlap with reference translations. The row band marks the question now being answered. | Earlier answers remain legible. The final question bounds the claim. |
| 3 | Grid and stroke | A 64-unit drawing surface establishes scale. The fold, tab and text marks distinguish a paper from a checklist. | Keep the fold when reducing the symbol. |
| 4 | Frame and caption area | The inset is a 16:9 slide. Guides mark 6% side margins. A band across its bottom marks the reserved 12%. | The real caption area stays clear on every step. |
| 6 | Type and color | Hanken Grotesk headings, IBM Plex Sans text, IBM Plex Mono code and Source Serif 4 quotations. Blue marks the active detail. | Use a label or shape as a second cue. Omit vertical quotation bars. |
| 7 | HBM, SRAM, Q, K, V and O | Main memory and fast on-chip memory. Queries and keys produce a local score tile. Scores weight the values to update the output. | The same cells, labels and arrows expand and return. Matrix shading is schematic. |
| 8 | Top-1 error and percentage points | The share of wrong first predictions. Differences between two percentages use percentage points. | Keep the table, common zero and test conditions fixed. |
| 9 | Action and hold | A rising path is one change. Its flat continuation is reading time. | Every click has one destination. The speaker controls when to proceed. |
| 10 | Residual block | Input x takes a shortcut around the learned residual F(x). The plus sign is the addition before activation. | A single drawn path connects the fixed input and addition. |
| 11 | Projected clusters | D3 selects coordinate pairs. Three.js orbits an orthographic camera around fixed 3D points. | Keep the points and their labels attached. Focus on the axes, then the two depth values. |
| 12 | Ray and samples | A ray from the camera corresponds to a pixel. Colored squares mark sample locations. Strip lengths illustrate their weights. | Keep the camera, ray and target fixed as the contributions converge. |

## Click sequence

Each arrow in the table separates two presenter-controlled stops. The first stop establishes context. On each click, one 440 ms transition runs from the previous state and holds indefinitely. Labels and graphics belonging to one operation share its clock. There is no delayed reveal within a click. The narration in [index.pmd](index.pmd) provides the spoken cues.

| Slide | Spoken cue and visible operation, in order | What stays in sight and why |
| --- | --- | --- |
| 1 | Inspect the oversized paper → compare two repeated drafts → give the agent a rule, a demonstration and a check. | Keep the user request and skill visible. The two failures explain why a worked example helps. |
| 2 | Establish translation and the recurrent bottleneck → reveal direct attention → add the measured result → question its scope. | Move the band one row per answer. Retain the question column as a map. |
| 3 | Find the page outline in the source → add the tab and two strokes on the grid → test the symbol beside the skill and the rest of the set. | The page fold connects the drawing at two scales. |
| 4 | Mark margins around the draft → align the revision and its two columns → move the emphasis to 440 ms → locate the caption area. | Compare the delayed and immediate starts in the same inset. The 200 ms delay is a hypothetical error, never part of playback. |
| 5 | Name one object or follow a sequence → add explanation and layers → add comparison and a linked detail. | Earlier pairs move aside as a unit. The audience can still consult all six layouts at the end. |
| 6 | Establish title and body → add the duration in code → give the quotation a distinct typeface → explain the accent and direct labels. | Each specimen appears with its role and size. Widths refer to the full slide. |
| 7 | Ask what crosses the memory boundary → enlarge the copy → inspect local scores → inspect the running update → reunite all three and answer the opening question. | The active diagram borrows space from the others. Each operation moves a single explanation into view. The final drawing matches the first. |
| 8 | Select the 18-layer row → compare 34 layers on the same scale → read down the columns with D3 lines → compare the two distances. | The left table stays fixed as the ECharts and D3 views change. Every view answers a different question. |
| 9 | Trace a 440 ms move and a hold → carry a dot → grow a bar from zero → focus a ring on a point. | A separate gallery example answers each motion question. The timeline stays above the examples. |
| 10 | Browse three gallery examples → choose an edge trace for the story → draw the identity path → check the sum and replay. | The gallery becomes a compact key. Keep the input and learned branch still while the shortcut draws. |
| 11 | Select X and Y → change Y to Z → orbit the cloud → measure the separation. | The points stay at fixed spatial coordinates. The highlights identify each projection in the table. |
| 12 | Trace the camera ray → sample color and density → show how visibility affects weights → collect the contributions at the selected pixel. | Three samples explain the operation. The strip and blended color illustrate the process. |
| 13 | Spot the same split and fade three times → measure the delay → move the draft to review → compare total durations. | Keep the repeated row above the revisions. Never repeat the same layout or animation on consecutive slides. |
| 14 | Locate the source → check legibility and scale → check one action at a time → return to the source row. | Pair each new instruction with a question the reviewer can answer by looking at the result. |

## Source checks

- Slide 2 uses [Vaswani et al., Table 2](https://arxiv.org/pdf/1706.03762) for 28.4 BLEU on WMT 2014 English-to-German. The open question about another domain is a prompt for the audience.
- Slide 7 uses [Dao et al., Section 3](https://arxiv.org/pdf/2205.14135) for tiling and normalization. QKᵀ is the unscaled product. The drawing omits implementation details and focuses on where the score tile lives.
- Slide 8 uses [He et al., Table 2](https://arxiv.org/pdf/1512.03385#page=5) for ImageNet validation with ten-crop testing. Subtract 25.03% from 28.54% at 34 layers to obtain 3.51 percentage points.
- Slide 10 adapts the edge trace in [draw-svg](../../../.agents/skills/presmium-animate/gallery/gsap/scenes/draw-svg.ts) to [He et al., Figure 2](https://arxiv.org/pdf/1512.03385#page=2). Compare against the identity case with equal dimensions. The diagram stops at the sum, before ReLU.
- Slide 11 uses illustrative centers A (2, 2, 1), B (2, 2, 5) and C (5, 4, 3). The difference in Z between A and B is four units. The points in each group are mirrored around their center.
- Slide 12 follows [Mildenhall et al., Section 4](https://arxiv.org/pdf/2003.08934). The three positions, weights and colors are schematic. The copyable templates accept replacement data.

## Review notes

The early draft spread one procedure across many similar slides. The revision groups connected actions. The template command reads examples from the component definitions without a separate catalogue page. A first playback check found hidden states in diagrams using CSS variables. Explicit endpoints restore direct and backward navigation. A second check separated moving lines of explanation so they cannot overlap.

A reviewer followed the gallery of layouts, the changing attention diagram and the two-model comparison from timed captures. The reviewer noticed that a bar at half length already carried the final percentage. The ECharts views show each measurement at full length on a common scale. A wording pass aligned the caption terminology, the source title and the brief. The example distribution now counts slides in this guide.
