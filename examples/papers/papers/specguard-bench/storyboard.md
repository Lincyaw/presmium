# SpecGuardBench

## A. Brief

An English, speaker-controlled research talk for developers and researchers who can read a Python exception but have never evaluated an agent-written checker. They know how it feels to get a green test run. They should leave able to construct a counterexample to an overly strict check, interpret the reported rates and explain why supplying better inputs has limits.

The paper is *SpecGuardBench: Can Coding Agents Construct Reliable Validation Harnesses from Natural Language Specifications?* The paper was accepted at ICLR 2027. The supplied manuscript includes the revised eight-agent evaluation and appendices. The presenter can stop or reverse at each state. The editable narration, custom parameters and step bindings live in [index.pmd](index.pmd). The speaker advances manually using the embedded English script.

## B. Argument before layout

Read the abstract in order with the Introduction, Related Work on test generation and the complete task in the Task Interface appendix. The audience already uses tests. The research question is whether the agent can build the evidence for its own code.

| Established | Unresolved inference | Next evidence or design choice |
| --- | --- | --- |
| Passing a suite gives evidence about the calls it exercises. | Does the implementation satisfy the written requirement elsewhere? | Astropy S16 and the original test coverage in the appendix. |
| A new input exposes an error. | Who finds such inputs, and what should count as correct on each one? | Ask the agent to explore scenarios and encode a reusable judgment. |
| A property can separate a faulty version from a fixed one. | Could the property just copy something incidental about the fix? | Related Work on PBT-Bench. Try a second valid behavior. Broader exploration alone cannot resolve a bad assertion. |
| Coverage and accepting all permitted behavior are separate concerns. | How can an evaluator observe both? | SpecGuardBench evaluates agent-written validation harnesses. Replay the checks on violating and satisfying versions and measure coverage separately. See Task Formulation and Construction. |
| One successful harness proves feasibility on one task. | How well do agents generalize, and where do they fail? | Table 1 covers eight agents on 291 tasks. Compare detection with faithfulness. Then hold the check fixed for witness replay and vary the reference on the Lite Set. Neither experiment proves universal conformance. |

### Case continuity

| Known | Change and mark | Local inference | Scope and next question |
| --- | --- | --- | --- |
| Both versions pass | Send 0 to both branches | Returning 0 violates S16 | Appendix observations. What must an agent supply? |
| One untested input matters | Separate the amber input from the written TypeError rule | Finding the case and judging it are different jobs | Task formulation. How can either go wrong? |
| A check detects the bad return | Add an imagined valid message, then shrink the highlighted assertion to the exception type | Copying the wording can reject valid code | The wording change is hypothetical. It illustrates the comparison missing from a single fixed version. |
| A rule can apply to many calls | Follow 0 from the submitted generator, then test the check on the witness 2.5 | A single check works beyond its own inputs | The appendix lists 2.5 in the witness set and omits it from the generator. No claim that the evaluator replayed this particular combination in the main experiment. |
| The real submission passes S16 | Replay its verdicts on the task's versions | Detection can be measured separately from faithfulness | Table 1 supplies prevalence. The hypothetical message is never attributed to this submission. |

Spoken throughline. An existing suite can miss behavior. The agent must find useful cases and judge them by the rule. A check can expose a defect yet reject a valid implementation. SpecGuardBench measures both kinds of decisions and measures exploration separately. The comparison across agents and the controlled replays localize failures.

| Reference | Object and operation | Space, reading order and camera | Carry forward |
| --- | --- | --- | --- |
| [Design tutorial](../../materials/README.md), slide 8 | A table selection drives a bar comparison, a D3 trace and paired marks | Read the row at left, then the aligned chart at right. The scale holds during the trace. | Use one indexed set of per-agent values and keep the selection attached to the data. |
| Tutorial 7 and 11 | Inspect one stage and reconnect the path | Read the whole operation before following an input through a fixed route. | Return to the full harness with its component identities intact. |
| Task formulation and construction figures | One rule, repository and reference produce two deliverables. Cross-check candidate versions against neighboring rules. | Redraw as a route and a matrix so a single decision can change on a click. | Keep the three versions distinct. The agent sees just one reference. |
| Task Interface, complete example | The same zero goes to both versions of Astropy. | Read the original tests, then the two outcomes. | The exception type is required. The wording comparison is illustrative. |

## C. Visual language

Keep all frames free of source lines and editorial footers. Use the kit’s white or dark surface, Hanken Grotesk headings, IBM Plex Sans explanations and monospaced Python. Keep content in the upper 88%, leave a 2% gap and reserve the bottom 10% for subtitles. Hide captions on the cover so narrow screens still show all five affiliations. Retain the opening script in the speaker notes. The construction figure uses a violet branch for one rule, amber for another witness and teal checks next to coral crosses. Carry those cues into the new diagrams. Plum names the rule or current focus, amber follows the input and graphite identifies the reference code. Teal marks a correct judgment and coral a violation or a mistaken judgment. Use lighter strokes on dark surfaces and a faint warm tint on the light canvas. Pair color with marks and words. Use lines only for drawn objects, routes or axes. Keep every adjacent layout and transition distinct. Each press drives exactly one reversible 440 ms change. Attached labels use the same progress, with no delayed events.

## D. Terms and evidence

| First page | Term | What it means here |
| --- | --- | --- |
| 2 | Specification | A written requirement on what the code must do. S16 concerns only values outside three named categories. |
| 3 | Scenario, check, reference implementation | An input, a reusable judgment and code the agent can inspect, with no guarantee that it follows the written rule. |
| 4 | False alarm | Rejecting an implementation permitted by the target rule. The alternate message is an illustration. |
| 5 | Validation harness | One call’s arguments, an executable judgment reusable across calls, and the generator plus the checks together. |
| 6 | Gold, violation, valid alternative | A satisfying baseline, a version breaking the target, and different code still satisfying that target. |
| 4–6 | Detection, faithfulness | Catch the violation. For faithfulness also accept every satisfying version tested on that task. |
| 7 | Atomic specification, differential witness | A requirement that can be broken independently, and an input revealing the difference from gold. |
| 8 | Verification logic | What property a check must observe, such as bin edges or call order. |
| 9 | Edge coverage | Share of relevant control-flow edges executed by the scenarios. Rates in Table 1 use the full 291-task set. |
| 10 | Persistent miss | A check still accepts the violating implementation on a compatible witness replay. |
| 11 | Lite Set | A stratified sample of 100 tasks with at least one per feature. Compare both references on this subset. |
| 12 | Budget | Maximum number of model calls per task. Only stopped, unfaithful runs are retried without limits. |

[Source data](scenes/data/derive.py) transcribes the reported aggregates. Use Table 1 for full-set rates and Table 2 for the paired Lite Set experiment. Use the two panels of the failure figure separately. Its first denominator is failures with a runnable harness, its second is compatible missed violations. Counts of test inputs on screen are examples. The eight named logic types cover 289 tasks and the appendix assigns two others to “other”. Omit pipeline counts that appear only in commented-out manuscript text.

## E. Element design

| ID | Visual form and role | Entry and evidence |
| --- | --- | --- |
| rule | Plum folded sheet with a check and the text of S16 | Astropy example_spec.txt |
| value | Zero in a bracketed amber input token | example_witness_factory.py and example_harness.py |
| version | A code branch, then rows labeled gold, alternative and violation | Task formulation and example_observations.txt |
| judge | Test marks, then an executable check with a branching route | example_harness.py. Alternate error wording is hypothetical. |
| scope | Overlapping rules and shared code, then a count and a distribution | Benchmark Construction and Verification Logic |
| rates | An eight-row table with a moving highlight, then paired dots | Main results, exact percentage-point differences from printed rates |
| replay | A replacement input travels to a fixed check. Bars split at the share repaired. | Failure analysis, figure source miss_anatomy.tex |
| swap | One reference slot changes. The endpoints of eight paired marks follow. | Reference ablation, 100 tasks only |
| retry | A finite group of stopped tasks and recovered outcomes | Appendix Step Budget, 291-task denominator |
| return | The original exception and a second message | S16 plus a hypothetical example, then limits from Conclusion |

## F. Direction and handoffs

Problem separates exploration from judgment, Challenge reveals the limits of detection, Methodology opens the benchmark overview, Results marks the comparison across agents and Conclusion returns to the rule. Introduce each term with the first decision it describes.

Frame coordinates are 1000 by 410 below the left-aligned title. On the opening example the heading changes from the observation to the conclusion when zero reveals the error. Use data, variable names and the highlighted object to carry the eye through changes. Keep the first state informative, the last one readable without speech. Start an operation when the corresponding step is selected, ease on a single clock and hold its result after 440 ms. Direct selection and reverse navigation must reproduce the same frame. Use the native motion scene API, the kit frame, focus outline and chart layers. Draw bin boundaries, sample paths and the exception check for this paper.

## G. Rest frames and operation plan

Each row lists the spoken cue, visible action and result. The object named first persists through the action.

| Page and step | Cue and operation → result held |
| --- | --- |
| 1.0 | Title and authors → a single rule accepts two valid implementations and rejects a violation. |
| 2.0 | Rule and original tests → both versions pass. |
| 2.1 | Send the same 0 down the two branches → TypeError versus a returned 0. |
| 2.2 | Identify the broken rule → ask whether an agent can write the check. |
| 3.0 | Give the coding agent a written rule, repository and one unverified implementation. |
| 3.1 | Follow the scenario branch to 0. Exercise code that existing calls skip. |
| 3.2 | Follow the check branch to TypeError. Keep both jobs visible. |
| 4.0 | Recap the missing input and the gap in exploration. |
| 4.1 | Compare original and violating versions. Both the narrow check and a wording check can detect the bug. |
| 4.2 | Add a hypothetical alternative. The extra requirement produces a false alarm. |
| 4.3 | Narrow the assertion and keep both validation challenges in view. |
| 5.0 | Define SpecGuardBench and show what one task requires, its scale and the two outputs. |
| 5.1 | Inspect the reference. The agent receives no correctness label. |
| 5.2 | Inspect build_cases. The actual submission generates 0. |
| 5.3 | Feed 0 into check_case. The rule determines the required exception. |
| 5.4 | Restore the harness and apply its check to 2.5. |
| 6.0 | Separate the reference shown to the agent from the versions used to score it. |
| 6.1 | Reject the violation to establish detection. |
| 6.2 | Accept gold and valid alternatives, establishing faithfulness on this task. |
| 6.3 | Compare detection with faithfulness on all 291 tasks and ask where valid alternatives come from. |
| 7.0 | Split features in 13 Python repositories → independently testable rules. |
| 7.1 | Inject one violation → original tests still pass, witness diverges. |
| 7.2 | Check neighboring rules → a violation for one can serve as an alternative for another. |
| 7.3 | Keep tasks with an alternative → 291 tasks and the human audit. |
| 8.0 | Put three integer observations into Seaborn bins → half-unit boundaries. |
| 8.1 | Shift only the inner boundaries → a range check misses the change. |
| 8.2 | Compare each edge to its target → the return-value check catches it. |
| 8.3 | Locate that property among the eight types → show counts and exceptions. |
| 9.0 | Table 1 → trace detection for GPT-5.6-sol. |
| 9.1 | Extend the selection to faithful tasks → show the difference on the same scale. |
| 9.2 | Follow the focus to GLM-5.3 → similar faithfulness, different false alarms. |
| 9.3 | Draw paired endpoints for all agents → the gap spans 11.3 to 25.4 points. |
| 9.4 | Follow Kimi K3 → high edge coverage coexists with false alarms. |
| 10.0 | Restrict to runnable failures, then separate false alarms from misses → only misses need the input intervention. |
| 10.1 | Replace generated inputs with compatible witnesses → hold the checks fixed. |
| 10.2 | Split each bar by the replay verdict → six agents still miss a majority. |
| 11.0 | Hold 100 tasks fixed → start with the gold reference. |
| 11.1 | Swap the reference for the violation → leave the written specification fixed. |
| 11.2 | Move endpoints → all eight faithfulness rates fall. |
| 11.3 | Inspect the gold rejection rate → describe how faithful behavior can be lost. |
| 12.0 | Select the stopped failures → show the four agents studied. |
| 12.1 | Lift both limits → mark the recovered tasks. |
| 12.2 | Restore the full denominator → compute the change in overall faithfulness. |
| 13.0 | Revisit the same number → establish the required exception. |
| 13.1 | Vary the message → preserve both permitted outcomes. |
| 13.2 | Keep the actual violation → expose the limits of a finite set. |
| 13.3 | State the practical question → which exact requirement warrants each assertion? |
| 14.0 | Problem → recall the two results for zero that the original tests failed to distinguish. |
| 14.1 | Approach → shrink the zero diagram into the upper left as the valid and violating paths from the problem slide take focus. |
| 14.2 | Result → settle the three paths at upper right. Compare GLM-5.3 detection and faithfulness under the main experiment’s correct reference and standard budget. |
| 14.3 | Outlook → reduce the chart into the lower left. Add two untested paths to the diagram of valid variants. |
| 14.4 | Overview → place the expanded test set at lower right. All four figures keep a short takeaway. |

## H. Review

Read decisions as correct rejections or false rejections. The same check can do both. Never label either decision with an unexplained check or cross.

### H1. What the first reading changed

This section takes precedence over the initial shot plan. A reader could see all eight rates but could not reconstruct the denominator of the failure plot. The figure source restricts panel (a) to failures with runnable harnesses. Panel (b) uses compatible replays of missed violations. Keep the Astropy replay between them. The gold-reference subset on page 11 has 100 tasks. The budget check on page 12 returns to all 291.

The first chart transition let moving marks align with unrelated rows. The final design keeps model labels fixed, fades the two views in place, and lowers the contrast of the focus outline while it crosses rows. The two bin boundaries still move to reveal the error, while their labels change in place. The reference swap leaves the original scores as hollow dots. The final Astropy example separates a required exception from an illustrative message change.

### H2. Acceptance checks

- **Evidence.** Check the full-set ranges and retry counts with the derivation script. The largest main-experiment score of 62.9% corresponds to 183 tasks. The 66.7% after selective retries belongs to a different condition. The eight named categories plus two unclassified tasks total 291.
- **Layout.** Inspect all resting states and the dark final frames. The bottom 12% stays clear. The narration introduces the hypothetical messages and histogram inputs. The warm canvas and semantic palette adapt to the viewer’s appearance.
- **Runtime.** Inspect direct start, midpoint and end frames. Check backward arrival separately, with a direct hold for the last frame of the last page. Replay the table, chart and witness transitions with arrow keys at desktop and narrow widths. The talk is speaker-controlled and contains English notes.
- **Explanation.** A second reader followed the detection gap, the switch to compatible replays and the two ablations from the images and script. The failure figure explicitly labels the persistent category as checks that accept the violation. The mark on page 10 follows that definition.
