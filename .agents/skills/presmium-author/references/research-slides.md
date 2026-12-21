# Designing a research talk

Use this guide for a paper, thesis or conference talk advanced by a presenter. Follow the speaker's latest brief and the language of an established series. For a new research talk, default to English throughout the deck, including labels and speaker notes. Keep the official title, names and quoted study material accurate.

Deliver an editable `index.pmd`, its scene files and assets, and a working preview. Keep the reasoning behind the design in `storyboard.md`. Only produce requested deliverables. A paper link supplied for slides does not trigger voice synthesis, an export or a publication workflow.

## 1. Identify the audience and the problem

Write down what the audience knows, the first inference they might miss, and what they should be able to explain at the end. Read the paper, including the appendix, for one case they can inspect without knowing the method. Use the brief and existing work before asking for missing information. If the author wants to discuss the plan, stop at that point. When asked to make the slides, choose and review the plan internally.

Draft the final headings as an argument. Check where the audience will learn each part.

- **Opening and motivation.** Show a concrete failure, observation or current practice and its consequence. In CodeLift, one patch passes more tests while breaking an existing function.
- **Formal problem definition.** Immediately after the opening, give the research problem its own slide. Define the general task before further examples, prior work, methods or results.
- **Background and prior evidence.** Explain what the current approach measures, what earlier work found and what remains unresolved. Keep just the context needed to appreciate the design decision.
- **Method.** Show which object changes, which rule changes it and how to check the result. Introduce the object before giving it a technical name.
- **Experiments.** Identify the comparison, population, metric, denominator and conditions. Let the audience inspect the evidence and how it answers the original problem. Check the actual numbers against the paper.
- **Conclusion.** Finish with a slide that connects the problem, approach, principal finding and outlook.

Keep the cover, opening and problem definition distinct. Combine related reasoning steps within each subsequent argument. Give each complete argument the steps it needs. Keep the same case while tracing a mechanism. Switch cases between sections when a different one makes the next inference easier. Introduce the new context briefly. A tutorial can use its own construction as the main example and other papers for individual techniques.

### From the opening to the formal problem

Read the paper's task definition, introduction and preliminaries. Preserve the scope of the authors' question. If the paper has no formal task section, state the supported research aim in plain language. Avoid adding an optimization target or a formula the paper never claims.

Carry a familiar object from the opening into a general diagram. Name the subject, the given information and constraints, the desired outcome, and how success is judged. State the unresolved part the paper studies in one readable sentence. For empirical research, identify the population, the comparison and the observable outcome. Use notation only when it helps the audience. An empty section divider or a heading like “Problem Definition” leaves the task unstated.

In [CodeLift's worked example](#4-reuse-the-closest-example) the two pandas patches become possible attempts at a repository issue. The goal is to maximize the probability of passing every required test. Both incomplete attempts score zero under the binary rule. The training problem is to derive credit for useful patches and individual edits from test outcomes. Keep the evaluation criterion visible while introducing the training objective. Later slides can now explain which part of the problem each mechanism addresses.

Before continuing, hide the opening example. A reader should still be able to restate what the paper studies, what counts as success, and why the task remains open. Return to this definition when interpreting the experiments.

### Explain unfamiliar terms at first use

Mark the terms a first-time viewer will need to interpret the next change. This includes familiar words that have a special meaning in the paper. On the first frame that uses one, show the object and explain what the term means here. Pair a short, readable phrase with a visible action or a symbol whose meaning is clear from the example. Use the same wording and mark thereafter. Keep secondary detail in the script.

In VisualTrust, keep the same wheel in view. “No claim” means there is no added assertion. An “accurate claim” agrees with the scene. A “misleading claim” contradicts it. The first term still allows words recorded by the camera. Explain each condition when the viewer sees it, before displaying a chart that assumes the distinction. Check that the viewer can identify the condition with the narration off.

### Close the argument

Give the last slide a declarative takeaway, optionally with an inline Conclusion cue. Recall the problem in the terms of the opening, show what the authors did, state the result with its essential comparison or denominator, and connect one remaining limitation to a specific next investigation. Distinguish a proposed test from a measured finding. Use the paper's limitations or a clearly identified open question. Avoid inventing plans for the authors.

For a four-part conclusion, choose a specific visual from earlier in the talk for each part. Bring back the opening case, a decisive method step and the relevant chart. For the outlook, change one condition in a familiar example and make its untested status clear. Show each visual at reading size with a brief explanation. As attention moves on, shrink that same figure into its place in the overview. Finish with all four figures and a short takeaway beside each. A row of icons above four paragraphs loses the connection to the earlier evidence.

In VisualTrust, the missing wheel recalls the problem. The masked exercise video shows how DEAR changes the evidence. The paired accuracy bars give the result. The alarm returns with a proposed caption that gets one fact right and another wrong. See [click-driven conclusions](../../presmium-animate/references/clicks.md#teach-new-terms-and-bring-the-argument-back-together). Check whether someone arriving on the last frame can explain what changed, why it matters and what remains unknown.

### Use section cues sparingly

Add a brief academic cue at the start of a title when it helps a reader notice the shift from an opening case to the purpose of the research, from a diagnosis to the method, or from the method to its evaluation. Choose a term that describes the role of that specific slide. Use `Background` for necessary context and `Motivation` for the reason to pursue the work. Keep the cue inline with the claim, at the same baseline and size. An internal colon separates them. Keep the title free of terminal punctuation.

In CodeLift, three turns use these headings.

- Motivation: training needs a reward for partial progress
- Methodology: CodeLift groups matching outcomes
- Results: CodeLift leads at every attempt budget

The other pages use plain headings. Do not repeat a prefix down a section or add a prefix on every slide. Keep a cue fixed if the claim changes in place. Check the whole title strip in sequence. Remove any cue that adds no orientation, crowds the venue or forces smaller supporting text. The paper kit accepts an optional `sectionCue` without a colon and a separate `title` for the statement.

## 2. Design the components before the pages

First inventory the paper's recurring entities, their states and the operations that connect them. Sketch an icon or small drawing for each important entity and redraw the core mechanism using those parts. Test the smallest meaningful feature at its final size. Use original evidence such as a photograph, an observed defect or a video frame when the viewer needs to inspect the actual observation.

- Share the shapes, chart scales, palette, type scale, highlights and data across scenes. Keep paper-specific details in the paper's own modules. Make reusable variants accept labels, roles and values through parameters.
- Derive a palette from the subject and figures. Give each color a stable meaning and a second cue such as shape, text or line style. Check light and dark backgrounds. A previous talk's blue accent carries no special status.
- Use the kit's type hierarchy consistently. In the paper kit use `--pm-font-site` for headings, `--pm-font-sans` for explanatory text and labels, and `--pm-font-mono` for code. Align comparable numbers with tabular figures. Enlarge a detail or simplify a view if it requires tiny text.
- Start with a dedicated cover. Verify the official title, author order, author-to-affiliation mapping and institutions. Exclude template placeholders and never guess missing identities. Draw one original abstract illustration of this paper's mechanism or tension. Borrow the level of abstraction from a reference and design the composition anew. Place a confirmed venue and year in the shared upper-right header. Leave the upper left free of branding. Begin the first content slide with the problem.

## 3. Plan each canvas

Use [the presentation writing rules](writing.md#5-the-presentation-version) and [click-driven motion](../../presmium-animate/references/clicks.md). In the storyboard record the claim, visible evidence, reading order, object that persists, what each click changes, and the explanation that remains at the end. Use the final headings as a short abstract. Keep a source locator for factual checks in the storyboard.

| Reading task | Layout and action | What remains visible |
|---|---|---|
| Understand an example | Put the drawing on the left and a short explanation at the right when useful. Move the focus to the relevant detail. | The example and why it matters |
| Trace a process | Show the whole path, inspect each stage, then restore the whole with its result. | The input, rule, path and output |
| Explain a design choice | Show a good and bad example together only when the contrast teaches the choice. Mark the consequence of each. | The reason for the better choice |
| Check a measurement | Keep the table at left. Highlight its rows or columns and update the chart at right from those same values. | The comparator, scale, units and implication |
| Locate a failure | Follow a timeline or a sequence of edits. Keep the earlier outcome in place as the cursor moves. | The decisive event and its consequence |

**Size by the reading task.** A huge isolated icon or table can consume the canvas without explaining anything. Put the icon into its mechanism or connect the table to an interpretation. If a label cannot be read, enlarge the useful region, retaining an overview for orientation. Keep evidence and explanation together at the final stop. Remove redundant pages and decorative separators.

**Vary neighboring slides.** Never repeat the same layout or the same animation pattern on consecutive pages. Compare both the reading order and the operation. A table that turns into a chart can be followed by a timeline that traces an edit. Changing only the labels, colors or entrance direction leaves the pattern unchanged. When two pages require the same operation on the same evidence, combine them as steps. Keep header position, object identity and visual meanings stable.

## 4. Reuse the closest example

In the Presmium repository read `examples/papers/materials/README.md` and the relevant scene in `materials/index.pmd` before implementing. From `examples/papers`, run `pnpm material` to list templates and `pnpm --silent material table --schema` to inspect a template. Reuse `kit/paper-header.ts`, `kit/focus.ts` and the applicable chart or diagram helpers. The directory also contains three worked talks under `papers/`.

| Example | Inspect | Adapt |
|---|---|---|
| Visual Kit | Slides 3–7, 8–13 and 14–15 | Icon construction, layouts, typography, linked views, camera and review |
| SpecGuardBench | `specguard-bench/scenes/cover.ts`, `witness.ts`, `results.ts` | Turn a rule into a cover illustration, test it on concrete inputs, connect results to a comparison |
| VisualTrust | `visualtrust/scenes/wheel.ts`, `dear.ts` | Hold visual evidence still while changing a caption, then trace the corrective method |
| CodeLift | `codelift/scenes/problem.ts`, `matrix.ts`, `ranking.ts`, `snapshot.ts` | Define the task, merge equivalent checks, rescore the same patches and recover an earlier fix |

The examples live in the repository. In a standalone project use its own components and the bundled [gallery index](../../presmium-animate/references/gallery-index.md). Keep the paper's facts, terminology and visual choices independent of the example.

## 5. Review as a first-time viewer

1. Compare the draft with **every applicable instruction from the conversation**. Later corrections supersede earlier preferences. Record where each constraint was verified or what remains unresolved. Give collaborators the same list.
2. Read each final frame with captions and narration off. A viewer should be able to name the problem, identify the evidence, and explain why it supports the title. Fix empty finishes, unsupported jumps and overlarge or unreadable figures. Keep short explanations close to the evidence.
3. Inspect neighboring pages in sequence. Check the cover, the dedicated problem slide immediately after the opening, explanations at first use and the four parts of the conclusion. Check left-aligned statement headings, consistent typography, distinct layouts and operations, and the absence of source strips, branding, fine print and decorative rules.
4. Check the start, midpoint, end and backward arrival as specified in [motion review](../../presmium-animate/references/clicks.md#review-the-actual-slides). Verify the longest caption, both themes, and a narrow viewport. Recheck revised steps and their neighbors.
5. Have a fresh reader explain the argument and the mechanism without coaching. Resolve incorrect inferences using the paper. Report what was actually checked, remaining limits and the editable source and preview.
