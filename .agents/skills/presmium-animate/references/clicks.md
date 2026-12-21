# Click-driven slides

Use these rules for speaker-controlled presentations, including academic talks, tutorials and slides that also have speaker notes. The speaker controls reading time. A narrated film has a separate [timeline](timeline.md). Use [research slides](../../presmium-author/references/research-slides.md) for the paper workflow.

## Plan research scenes from the argument

Start with the [paper's challenges and contribution](../../presmium-author/references/research-slides.md#build-the-first-half-around-understanding). Decide what viewers should understand at each stop before browsing the gallery. Keep the evidence for the problem and the whole approach early enough to explain the paper by the midpoint.

- **Challenges.** Show the baseline, then reveal each obstacle with its evidence and consequence. When a distribution matters, keep the original scales and curves. Move the focus to the relevant region and leave each finding visible for the comparison.
- **Overview.** Start with the named parts, their jobs and enough input to orient the viewer. Extend the path one operation at a time or guide attention through an existing overview with a moving highlight. Restore the whole path with a one-sentence definition of the contribution. A viewer should understand it without watching the detailed scenes.
- **Detail.** Carry a part from that overview into a worked example and bring the result back to the same place. In the [CodeLift plan](../../presmium-author/references/research-slides.md#worked-plan-for-codelift), establish both parts before animating a matrix inside Behavior Balancing. If the matrix adds little for this audience, show how the score changes and move on.

### Link a case to the evidence

When a paper explains a pattern with both an example and a population study, plan the [successive uses of the case](../../presmium-author/references/research-slides.md#plan-a-case-across-slides) before animating it.

1. Keep the example recognizable across pages. Preserve identities, test outcomes and reading order as a table contracts into a comparison or a pair of rows returns from a task diagram. Change the reading task and layout at the page boundary.
2. On a diagnostic slide, keep the case at left and give the relevant original figure or faithful redraw room at right. A click selects one observation. Move the highlight, update its named challenge and show the matching panel on the same clock. If the consequence is still unclear, add one short explanation beside the evidence. Keep shared objects stable and let the presenter pause.
3. Use the example to explain the mechanism and the chart to establish its scale. Give each view its actual population, axes and units. If the samples differ, link them by the concept. A direct line to a plotted point implies a measured correspondence and requires that observation in the data.
4. When comparison matters, use one final click to fit the panels together. Retain their names and decisive marks. Remove the individual walkthroughs and any footer that repeats the comparison. Bring the original case back when the method changes its outcome. Change cases when a new inference needs different observations.

For CodeLift, show the binary tie before introducing pass counts. Highlight repeated warning checks, new versus preserved behavior, then checks every attempt passes. Pair each selection with one Figure 2 distribution. See the [worked sequence and evidence limits](../../presmium-author/references/research-slides.md#worked-plan-for-codelift).

## One action per click

- Start from a readable state. Show the object and the context needed to interpret it. Add one meaningful block or perform one operation on each advance. Hold the completed state until the next advance.
- A click may add **no text**. Keep explanatory fields optional in scene parameters and templates. Bind a necessary explanation to the steps where its evidence is in focus. In CodeLift, the first NumPy checkpoint can show the edit and passing tests alone. Wait for the later rewrite to compare scores. Introduce the credit calculation when the credit bars appear.
- **Default to 440 ms and never exceed 500 ms per click.** Set `metadata.presmium["presmium.motion"].stateDuration` to `440` for a new deck. Check inherited and page-level values in [timing](timing.md). Use the same nominal duration for new click scenes so their preview matches. Stationary frames need no filler animation.
- Drive every part of that operation with one progress value over the full interval. A table outline, the chart for that selection and its label may update together. Do not stagger, delay entrances, queue a follow-up, subdivide into time windows or let an independent renderer run after the stop. If the viewer must follow a second operation, give it a separate click on the same page.
- Preserve the identity of every shared object. Interpolate its position, size, shape or color. Use a gentle fade for genuinely entering or leaving information. A full-frame dissolve loses the path. Keep text legible and anchor labels to their objects. If labels would collide, change the route or switch their text at a single threshold.
- If a [section cue](../../presmium-author/references/research-slides.md#use-section-cues-sparingly) marks a major transition, keep it on the title baseline while the observation becomes the claim. It requires no extra entrance or click. Different cues on adjacent slides can mark distinct turns in the argument.
- Derive the drawing from the selected step and its time. Seeking must restore the title, focus, chart, labels, data and camera without running previous steps. Clear inactive canvas layers and dispose of resources when the scene unmounts.

## Teach new terms and bring the argument back together

At [first use](../../presmium-author/references/research-slides.md#explain-unfamiliar-terms-at-first-use), show the meaning beside the object being changed. For example, keep the video fixed and change the on-screen claim. Pair each condition's name with a mark showing agreement or conflict. Add a short definition if the mark is ambiguous. Drive the mark and the claim from the same progress value. Keep the meaning clear at rest. Avoid transient popups, tiny legends and definitions available only in narration.

For the [conclusion](../../presmium-author/references/research-slides.md#close-the-argument), recall the opening object, method, measured outcome and a concrete remaining test. Use the earlier diagrams, photos and data at a readable scale. Simplify the drawings for reuse so a reduced view keeps its essential mark, unit and comparison. Avoid shrinking a screenshot of an entire slide.

In a two-by-two layout, plan four detailed views and a combined view. Hold each explanation until the presenter advances. On that click, move and scale the same figure into its quadrant while the next takes focus on the same clock. Keep completed figures in place. On the final click, shrink the fourth figure and leave all four with brief takeaways. In the example workspace, see `kit/paper-conclusion.ts` and the two `scenes/conclusion.ts` examples in SpecGuardBench and VisualTrust.

Inspect the transfer paths and small labels, including intermediate frames. Test the first appearance of each term and the complete final frame with captions off, then seek backwards to check that each explanation leaves with its object.

## Pick an operation before a library

1. **Browse** the [gallery](gallery-index.md) and the project's reusable examples. Read the nearest scene and identify the object, what it does and the result a viewer can check.
2. **Choose** the simplest operation that explains this specific relationship. Use the [library guide](libraries.md#pick-by-the-picture) and the available project dependencies.
3. **Draw** the subject's objects and bind their parameters to the actual data. Reuse the operation. Remove the example's timing sequences, branding, credits, source labels and explanatory footers. Map each action to a named state.
4. **Check** the change against the source and replay it in both directions. If a silent reader loses the thread, clarify the motion or highlight first. Add a local explanation only for the remaining gap.

| What the audience needs to track | Operation | Implementation |
|---|---|---|
| From an example to a research task | On the next slide generalize the familiar objects, expose the success criterion and show where training or evaluation falls short | CodeLift's issue, agent, patch and tests form a path. The feedback arrow returns to the edits. |
| One part in a process | Show the whole, focus successive parts, return to the whole with the result | GSAP or Anime.js moves the same focus frame along the path |
| A change in a value or threshold | Interpolate the value and its marker at the same rate | Motion or a single scene progress value |
| An exact result and its interpretation | Keep the table visible and move the highlight as the chart changes | ECharts for standard views, D3 for a custom scale, trace or paired marks |
| A group of matching rows | Place matches adjacent, then merge them locally. Keep other row identities stable | GSAP with SVG, or D3 geometry with a seekable scene |
| A relationship hidden by projection | Project the same points in two dimensions, then turn the camera to expose depth | D3 for the flat views and Three.js for the spatial view |

For instance, illustrate a residual connection by first showing the learned branch, shortcut and sum. On one click, trace the unchanged input along the shortcut. Keep both endpoints fixed. On the next click, show how it combines with the learned output. Return to the full block with both contributions visible. A new reading task on the following slide calls for a different layout and a different operation.

## A shared clock in practice

In a GSAP scene, build one timeline. Bind each change to its own named progress property. For a transition into state `k`, initialize the property and add one tween at that state's start. Both the table and the plot can use the same CSS variable.

```ts
timeline.fromTo(target, { '--selection': 0 }, {
  '--selection': 1, duration: durations[k] / 1000,
  ease: 'power2.inOut', immediateRender: true,
}, at(k) / 1000)
```

For a drawing function use a clamped fraction of the current state. Evaluate all positions, emphasis and opacity from that fraction. Disable library autoplay, independent chart animations and continuous camera loops. Compressing a multi-beat film to 440 ms still leaves multiple beats. Extract the single operation first.

For multiple views of the same measurements, compute all views from the same rows, use common units and keep the scale stable when comparing values. Use a highlight around the current subject and move it with the selection. When changing the metric, change its units and explanation together. Use side-by-side views only when they make a relationship easier to verify.

In 3D, project points, bounds, labels and focus with the same camera and viewport. Account for display scaling once. Keep points inside the intended volume. A return to a flat view must remove every spatial mark, including any separately rendered canvas. Inspect the fallback when WebGL is unavailable.

## Review the actual slides

For research talks, [check the order](../../presmium-author/references/research-slides.md#check-the-order-of-the-argument) across actual frames, then do the [first-half check](../../presmium-author/references/research-slides.md#5-review-as-a-first-time-viewer) before showing the reader the later walkthroughs or conclusion. Check that a long sequence of clicks has not delayed the overview past the midpoint.

1. Run the [deletion test](../../presmium-author/references/writing.md#deletion-test) at every stop. Check that each explanation enters with its evidence, leaves when no longer needed and returns correctly on rewind. The first stop establishes context. The final comparison should stand alone in silence. Verify that no adjacent slides repeat the layout or the animation pattern.
2. Check each operation at the start, midpoint and end. For a 440 ms state, use `run capture/slides` with direct arrival and `at: [0, 220, 440]` when the capture uses the same clock. If nominal and playback lengths differ, sample the actual capture clock and verify the click duration in the live viewer. Inspect joins, clipping and reading order. Reserve room for the highlight stroke on both sides as groups change width. Check its inner padding and clearance from adjacent marks throughout the move.
3. In a separate call use `arrive: "backward"` without `at`. Compare the resting state with direct arrival. Jump across nonadjacent steps and replay. Check that there are no stale marks or delayed changes. Timed forward frames alone cannot verify reverse arrival.
4. Keep all meaningful content and motion in the upper 88%. Leave the next 2% clear and the bottom 10% for live captions. Check the longest caption at presentation size, with a narrow viewport and in both themes. [Caption settings](../../presmium-author/references/lecture.md) change the overlay within that band.
5. Reconcile each instruction from the current conversation with the observed result. Verify facts separately from layout, playback and comprehension. A reader should identify what changed and why it mattered.
