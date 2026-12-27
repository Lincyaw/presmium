# Designing a research talk

Use this guide for a paper, thesis or conference talk advanced by a presenter. Follow the speaker's latest brief and the language of an established series. For a new research talk, default to English throughout the deck, including labels and speaker notes. Keep the official title, names and quoted study material accurate.

Deliver an editable `index.pmd`, its scene files and assets, and a working preview. Keep the reasoning behind the design in `storyboard.md`. Only produce requested deliverables. A paper link supplied for slides does not trigger voice synthesis, an export or a publication workflow.

## 1. Extract the research argument before planning slides

Identify the audience, what they already know, the first inference they might miss and what they should remember. Use the brief and existing work before asking for missing information. If the author wants to discuss the plan, stop after planning. When asked to make the slides, review the plan internally.

Read the abstract and introduction for the authors' claims. Check them against the task definition, prior work, method overview, original figures, experiments, ablations, limitations and relevant appendices. Before choosing an example, heading, template or animation, fill in the following at the start of `storyboard.md`. Use short answers in your own words and keep source locations here for verification. Decide where to place slide breaks later.

| Extract | What to record |
|---|---|
| Problem and stakes | Who faces the problem, what they are given, what counts as success and why the outcome matters |
| Current practice | How the relevant baseline works, what it achieves and where it fails |
| Challenges | For each central obstacle, its name in the paper, cause, consequence and the observation or argument that establishes it |
| Insight and contribution | What the authors noticed and how it changes the approach. Complete “X is a … that … by …” in language the audience understands |
| Whole approach | Input, named parts, each part's responsibility, what passes between them and the resulting output |
| Evidence and scope | What would test each claim, what was compared, the finding under those conditions, its limits and the open question |

For each challenge, trace **cause → consequence → design response → supporting evidence**. A design choice can address several challenges. Record gaps in the evidence and distinguish your interpretation from the authors' claims. Preserve the paper's distinctions without inventing a taxonomy. For an empirical study, explain how the population, comparison and measurement answer the question. For a benchmark, explain what it tests, how cases are built and how performance is assessed.

### Trace the argument in order

Read the abstract sentence by sentence. For each turn, use the introduction to recover any missing premise. Words such as “however”, “therefore” and “a natural alternative” can mark a shift. In `storyboard.md`, write a short sequence in the authors’ terms. At each transition record what the reader knows, what remains unresolved and why the next idea follows. Keep source locations here for verification.

For a methods paper this often runs from current practice through a limitation, a plausible alternative, what it improves, its remaining failure, the authors’ diagnosis and the proposed remedy. Let the paper determine which steps exist. For an empirical study the transition may instead run from an observation to competing explanations and a measurement that separates them. Preserve the dependencies when simplifying the prose or moving background earlier. A paper sentence can take several clicks and several premises may fit one slide.

### Plan a case across slides

Look in the main text, appendix and case studies for a concrete example that supports several successive inferences. Before laying out pages, record each use in the storyboard. One row per change is enough.

| What the viewer already knows | Object and the next change | What the case establishes | Wider evidence and its scope | What still needs explaining |
|---|---|---|---|---|
| Two incomplete repairs both score zero | Keep the repairs and replace binary scores with pass fractions | The fractions separate the attempts | The case shows one comparison | Does the higher fraction reflect more useful work? |

Keep the same data, IDs and visual meanings while the question changes. Defer later scores, labels and verdicts until their rules are understood. For each challenge, distinguish a direct observation, an illustration of a concept and a claim requiring independent evidence. Name the relevant figure, population and denominator. If the case cannot support a step, use the paper's other evidence or introduce a better case and say what new information it supplies.

### Build the first half around understanding

Write a short spoken summary from the answers above. It should explain why the problem matters, why it is difficult, what the authors contributed and what the evidence supports. If it depends on a particular example or a calculation, explain the general idea first. Use that summary to plan the talk top down. Budget by speaking time and the effort of following each reveal. A single slide with many calculations can consume most of a short talk.

1. **Opening and problem.** After the cover, establish the first unresolved issue with a brief observation, case or description of current practice. Reserve a striking failure of a later alternative for the point where the audience understands why someone would try it. Follow it immediately with a [dedicated problem slide](#from-the-opening-to-the-formal-problem).
2. **Challenges.** Give this section a visible place between the problem and the solution. Establish the relevant baseline and prior findings. Name each central obstacle on screen, show why it arises and explain what goes wrong. End with the obstacles visible together so the audience can distinguish them. A case can illustrate a failure. The paper's analysis establishes how general it is.
3. **Insight and overview.** Explain what the diagnosis suggests doing differently. State what the contribution is in one readable sentence on screen. Show the whole approach with the named parts, their jobs and how they connect. Point each part back to the problem it addresses. Say what improvement the audience should look for in the evaluation.

By the midpoint, the audience should be able to explain the work even if the talk ends there. Run the [first-half check](#5-review-as-a-first-time-viewer) on the plan and again on the rendered talk. These are reasoning steps. Combine related ones on a canvas when that helps, and avoid empty section dividers.

### Choose the details that earn their time

Keep a detail in the main talk if it explains a consequential design choice, makes the new idea intelligible or lets the audience judge a claim. With limited time, move calculation walkthroughs, secondary variants and implementation settings to the notes or omit them first. Protect the diagnosis, the whole approach and decisive evidence. For specialists, go deeper where the novelty depends on the details.

Introduce each method example by locating it in the overview. Trace one input through the relevant part, then return to the whole and show what changed. Keep the case while tracing a dependency. Switch cases between sections when a different one makes the next inference easier. A tutorial can use its own construction as the main example.

Organize experiments by the claims they test. Show the comparison, population, metric, denominator and conditions. Check the numbers against the paper. Separate evidence for the overall outcome from evidence about why a particular choice helped. Return to the original task when interpreting the result, then [close the argument](#close-the-argument).

### From the opening to the formal problem

Read the paper's task definition, introduction and preliminaries. Preserve the scope of the authors' question. If the paper has no formal task section, state the supported research aim in plain language. Avoid adding an optimization target or a formula the paper never claims.

Carry a familiar object from the opening into a general diagram. Name the subject, the given information and constraints, the desired outcome, and how success is judged. State the unresolved part the paper studies in one readable sentence. For empirical research, identify the population, the comparison and the observable outcome. Use notation only when it helps the audience. An empty section divider or a heading like “Problem Definition” leaves the task unstated.

As a review exercise, cover the example. A reader should still be able to restate what the paper studies, what counts as success, and why the task remains open. Return to this definition when interpreting the experiments.

### Worked plan for CodeLift

**Opening.** In the pandas example, A adds deprecation warnings and breaks block construction. B fixes the namespace and preserves construction, but misses the warnings. Both fail at least one test. Introduce the pass-all rule, then show two zeros. Hold back the pass counts. The audience now has a reason to seek partial credit.

**Problem and alternative.** Generalize to a coding agent repairing a repository issue. Evaluation requires every hidden test to pass. Training needs to distinguish incomplete patches and credit useful edits. Bring A and B back under the same rule, then change only the rule to PassRate. The tie breaks at 7/9 versus 6/9. Once the benefit is clear, highlight the working function that A broke. The count alone can mislead.

**Challenges.** Keep the pandas outcomes at left. For each focus change, show the matching R2E-Gym curve from Figure 2 at right. The appendix case describes two of eight sampled patches. The curves describe a separate population. When highlighting A's warning and constructor rows, mark the local changes `+3` and `−1` beside those rows. Keep the population and threshold on the curve. When the three curves come together, keep their names and decisive comparisons. Drop the case commentary and any summary that repeats the title.

| Challenge | Highlight in pandas | What the paper establishes beyond the case |
|---|---|---|
| Multiplicity imbalance | Three tests repeat one warning behavior. Two other behaviors get one test each. | The left curve shows how unevenly tests are distributed across parameterized families. |
| Progress–regression imbalance | Contrast adding warnings with keeping an existing constructor working. This illustrates the two roles. | The middle curve establishes the imbalance. In 79.3% of issues the ratio of initially failing tests to already passing checks is at most 0.1. The pandas rows alone cannot establish this ratio. |
| Difficulty imbalance | Four checks pass on all eight sampled patches. They cannot distinguish these attempts. | The right curve shows that 84.5% of tests pass on at least 90% of attempts. |

**Insight and overview.** Outcomes across sampled patches reveal which tests behave alike and which remain difficult. Define CodeLift as a reinforcement learning method for coding agents that turns test outcomes into adaptive rewards for patches and intermediate edits. Introduce both jobs and their inputs together, reveal each operation in turn, then restore the whole diagram.

- **Behavior Balancing** addresses all three weighting imbalances. Group tests and patches with matching outcomes and weight test groups by current difficulty. Return to A and B and compare the three rules in order. Their CodeLift rewards are 0.375 and 0.625 using weights from all eight patches. The ranking changes while both repairs remain incomplete.
- **Snapshot Slicing** reuses that rule at intermediate checkpoints. Switch to the NumPy example here because its recorded edits show a successful fix followed by a regression. A pair of final patches cannot show when the fix occurred.

**Evidence.** Among final patches that changed code, the ratio of mean regression penalty to mean progress reward fell from 3.71 with raw pass rate to 1.08 with CodeLift. This tests the balance of incentives. Use the task results to establish success on repository issues and the ablation to assess each component's contribution.

### Explain unfamiliar terms at first use

Mark the terms a first-time viewer will need to interpret the next change. This includes familiar words that have a special meaning in the paper. On the first frame that uses one, show the object and explain what the term means here. A visible action or an unambiguous symbol can define it. Add a short phrase if needed. Reuse the name and mark thereafter. Keep secondary detail in the script.

In VisualTrust, keep the same wheel in view. “No claim” means there is no added assertion. An “accurate claim” agrees with the scene. A “misleading claim” contradicts it. The first term still allows words recorded by the camera. Explain each condition when the viewer sees it, before displaying a chart that assumes the distinction. Check that the viewer can identify the condition with the narration off.

### Close the argument

Give the last slide a declarative takeaway, optionally with an inline Conclusion cue. Recall the problem in the terms of the opening, show what the authors did, state the result with its essential comparison or denominator, and connect one remaining limitation to a specific next investigation. Distinguish a proposed test from a measured finding. Use the paper's limitations or a clearly identified open question. Avoid inventing plans for the authors.

For a four-part conclusion, choose a specific visual from earlier in the talk for each part. Bring back the opening case, a decisive method step and the relevant chart. For the outlook, change one condition in a familiar example and make its untested status clear. Show each visual at reading size. As attention moves on, retire the detailed explanation and shrink that same figure into its place in the overview. Finish with all four figures and a short takeaway beside each. A row of icons above four paragraphs loses the connection to the earlier evidence.

In VisualTrust, the missing wheel recalls the problem. The masked exercise video shows how DEAR changes the evidence. The paired accuracy bars give the result. The alarm returns with a proposed caption that gets one fact right and another wrong. See [click-driven conclusions](../../presmium-animate/references/clicks.md#teach-new-terms-and-bring-the-argument-back-together). Check whether someone arriving on the last frame can explain what changed, why it matters and what remains unknown.

### Use section cues sparingly

Add a brief academic cue at the start of a title when it helps a reader notice the shift from an opening case to the purpose of the research, from a diagnosis to the method, or from the method to its evaluation. Choose a term that describes the role of that specific slide. Use `Background` for necessary context and `Motivation` for the reason to pursue the work. Keep the cue inline with the claim, at the same baseline and size. An internal colon separates them. Keep the title free of terminal punctuation.

Possible headings at different turns in the CodeLift plan include the following.

- Motivation: training needs a reward for partial progress
- Challenges: three imbalances distort pass-rate rewards
- Methodology: CodeLift rewards patches and intermediate edits
- Results: CodeLift improves solve rates across attempt budgets

Distinct cues can appear on successive slides when each marks a real turn, as in Motivation → Challenges → Methodology. Use plain headings within each section and on most slides. Keep a cue fixed if the claim changes in place. Check the whole title strip in sequence. Remove any cue that adds no orientation, crowds the venue or forces smaller supporting text. The paper kit accepts an optional `sectionCue` without a colon and a separate `title` for the statement.

## 2. Design the components before the pages

Once the argument is clear, inventory the paper's recurring entities, their states and the operations that connect them. Sketch an icon or small drawing for each important entity and redraw the core mechanism using those parts. Test the smallest meaningful feature at its final size. Use original evidence such as a photograph, an observed defect or a video frame when the viewer needs to inspect the actual observation.

Prefer the original figure when its shape, scale, tails or comparisons carry the argument. Enlarge relevant panels or redraw faithfully from verified data, preserving axes, units, encodings and reference points. In CodeLift, three isolated percentages discard the distribution shapes that explain the challenges. Keep the curves and highlight the relevant regions.

- Share the shapes, chart scales, palette, type scale, highlights and data across scenes. Keep paper-specific details in the paper's own modules. Make reusable variants accept labels, roles and values through parameters.
- Derive a palette from the subject and figures. Give each color a stable meaning and a second cue such as shape, text or line style. Check light and dark backgrounds. A previous talk's blue accent carries no special status.
- Use the kit's type hierarchy consistently. In the paper kit use `--pm-font-site` for headings, `--pm-font-sans` for explanatory text and labels, and `--pm-font-mono` for code. Align comparable numbers with tabular figures. Enlarge a detail or simplify a view if it requires tiny text.
- Start with a dedicated cover. Verify the official title, author order, author-to-affiliation mapping and institutions. Exclude template placeholders and never guess missing identities. Draw one original abstract illustration of this paper's mechanism or tension. Borrow the level of abstraction from a reference and design the composition anew. Place a confirmed venue and year in the shared upper-right header. Leave the upper left free of branding. Begin the first content slide with the problem.

## 3. Plan each canvas

Use [the presentation writing rules](writing.md#5-the-presentation-version) and [click-driven motion](../../presmium-animate/references/clicks.md). In the storyboard record the claim, visible evidence, reading order, object that persists, what each click changes and what viewers can infer at the end. Keep the reasoning in the plan even when the figure alone conveys it on screen. Use the final headings as a short abstract. Keep a source locator for factual checks in the storyboard.

| Reading task | Layout and action | What remains visible |
|---|---|---|
| Diagnose the challenges | Establish the baseline. [Link a case to each applicable finding](../../presmium-animate/references/clicks.md#link-a-case-to-the-evidence) and its consequence. | The distinct reasons the baseline falls short |
| Understand the contribution | Orient the reader with the parts and their jobs. Reveal one operation at a time and show what passes between parts. | A one-sentence definition and the complete path to the output |
| Understand an example | Put the drawing on the left and a short explanation at the right when useful. Move the focus to the relevant detail. | The example and why it matters |
| Trace a process | Show the whole path, inspect each stage, then restore the whole with its result. | The input, rule, path and output |
| Explain a design choice | Show a good and bad example together only when the contrast teaches the choice. Mark the consequence of each. | The reason for the better choice |
| Check a measurement | Keep the table at left. Highlight its rows or columns and update the chart at right from those same values. | The comparator, scale, units and implication |
| Locate a failure | Follow a timeline or a sequence of edits. Keep the earlier outcome in place as the cursor moves. | The decisive event and its consequence |

**Size by the reading task.** Judge density by the evidence the audience can use. Put an isolated icon into its mechanism or highlight the rows that establish a comparison. If a label cannot be read, enlarge the useful region, retaining an overview for orientation. Leave room around the evidence instead of filling gaps with commentary. Remove redundant pages and decorative separators.

**Vary neighboring slides.** Never repeat the same layout or the same animation pattern on consecutive pages. Compare both the reading order and the operation. A table that turns into a chart can be followed by a timeline that traces an edit. Changing only the labels, colors or entrance direction leaves the pattern unchanged. When two pages require the same operation on the same evidence, combine them as steps. Keep header position, object identity and visual meanings stable.

## 4. Reuse the closest example

In the editor, use the [streaming instructions](assistance.md) and the bundled `presmium.paper.*` templates. Start from the intended reading task. For example, use `outcomes` for group weights, `gate` for a single case alongside two population rates, and `sensitivity` for paired changes. For work in the Presmium repository read `examples/papers/materials/README.md` and the relevant template in `packages/addon-motion/src/client/paper/templates`. From `examples/papers`, run `pnpm material` to list templates and `pnpm --silent material table --schema` to inspect a template. Reuse `kit/paper-header.ts`, `kit/focus.ts` and the applicable chart or diagram helpers. The directory also contains three worked talks under `papers/`.

| Example | Inspect | Adapt |
|---|---|---|
| Visual Kit | Slides 3–7, 8–13 and 14–15 | Icon construction, layouts, typography, linked views, camera and review |
| SpecGuardBench | `specguard-bench/scenes/cover.ts`, `witness.ts`, `results.ts` | Turn a rule into a cover illustration, test it on concrete inputs, connect results to a comparison |
| VisualTrust | `visualtrust/scenes/wheel.ts`, `dear.ts` | Hold visual evidence still while changing a caption, then trace the corrective method |
| CodeLift | `codelift/scenes/pandas.ts`, `problem.ts`, `skew.ts`, `ranking.ts`, `snapshot.ts` | Keep two repairs in view across scoring rules, connect them to population curves, then switch to an edit history |

Reuse individual scenes for their visual operations. Derive the order and coverage of the talk from the current paper. The [CodeLift plan](#worked-plan-for-codelift) illustrates how to organize the argument around those scenes. In a standalone project use its own components and the bundled [gallery index](../../presmium-animate/references/gallery-index.md).

## 5. Review as a first-time viewer

### Check the order of the argument

Run this check before assigning scenes and again on the slides with captions off. Read the final headings in order, then replay the opening one click at a time, including titles that change. Compare the first visible appearance of each idea with the [reasoning in the abstract](#trace-the-argument-in-order).

- At each page boundary, what did the last frame establish and why is the next step needed? Could a reader make that connection without seeing a later slide?
- Before a critique, has the viewer seen the rule, why someone would use it and what it improves? Move an early verdict or revealing graphic to the step that earns it.
- For each challenge, can a viewer point to the relevant mark, distinguish the case from the broader evidence and connect the finding to a design choice? Use a separate example when the data require it.

If the plan says Binary → PassRate but the opening already ranks patches by pass count, revise the opening and its transition. A later explanation of Binary cannot supply the missing premise at first viewing.

### Check coverage and comprehension

**Check coverage against the paper.** Match each central challenge and contribution to its first visible explanation and to the evidence that supports it. Check the paper's overview against the talk's overview. If a named part appears only in a late ablation, or its purpose exists only in notes, repair the opening sequence before polishing individual scenes.

**Check understanding by the midpoint.** Read just the planned headings through the overview and try to answer the questions below. On the rendered talk, stop at the overview before the first detailed walkthrough, or at the midpoint of speaking time if earlier. Give a fresh reader only the opening through that stop, without the paper, notes, later slides or hints about the expected answer. Ask for a 30-second explanation in their own words. Check it against these questions after they answer.

- What is the task, why does it matter and what counts as success?
- Why did each alternative become necessary? What did it improve and what still failed?
- Can the reader distinguish the central challenges, their consequences and the evidence for each?
- What did the authors contribute? Can the reader define it in one sentence, explain the roles of its parts and say how they work together?
- What evidence would show that the proposed response worked?

If the reader recalls cases or calculations but misses the research contribution, revise the diagnosis and overview, shorten the detour and repeat the check. A clear conclusion cannot repair a missing introduction. Then review the full talk.

1. Compare the draft with **every applicable instruction from the conversation**. Later corrections supersede earlier preferences. Record where each constraint was verified or what remains unresolved. Give collaborators the same list.
2. Run the [deletion test](writing.md#deletion-test) at every stop. Check the final frame independently with captions and narration off. A viewer should be able to identify the evidence and explain why it supports the title. Fix empty finishes, unsupported jumps and overlarge or unreadable figures.
3. Inspect neighboring pages in sequence. Check the cover, the dedicated problem slide immediately after the opening, explanations at first use and the four parts of the conclusion. Check left-aligned statement headings, consistent typography, distinct layouts and operations, and the absence of source strips, branding, fine print and decorative rules.
4. Check the start, midpoint, end and backward arrival as specified in [motion review](../../presmium-animate/references/clicks.md#review-the-actual-slides). Verify the longest caption, both themes, and a narrow viewport. Recheck revised steps and their neighbors.
5. Have a fresh reader explain the argument and the mechanism without coaching. Resolve incorrect inferences using the paper. Report what was actually checked, remaining limits and the editable source and preview.
