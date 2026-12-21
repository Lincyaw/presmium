# CodeLift at ICLR 2027

## A. Audience and argument

The audience understands a failing unit test. They may never have trained a coding agent. Start with a real repair and ask which edit to reward. Exact success still matters when evaluating the agent. During training, each distinct pattern of failures can reveal progress. Score those patterns, then find where progress happened.

## B. Reference operations

| Reference passage | Object | Operation | Space and reading order | Continuity | Adaptation |
|---|---|---|---|---|---|
| SpecGuardBench opening | Shared call and two patches | Compare two outcomes for one input | Read the shared test before the branches | The two versions stay put | Keep the same two pandas patches through two scoring rules |
| VisualTrust results | Table and chart | Switch metric while keeping model identities | Table on left feeds the plot | Highlight follows the active measure | Carry an attempt budget between benchmarks and move the points |
| VisualTrust wheel | Video caption | Reveal the conflict on the decisive click | Image first, answer second | Headline changes with evidence | Let viewers count first and then expose the regression |

## C. Elements

| Object | Meaning | Encoding and position | Initial state | Evidence |
|---|---|---|---|---|
| suite | Distinct tests and patches | Green checks, red crosses, dark row labels, amber focus | Nine tests for each of A and B | Appendix examples and case-balancing |
| task | The agent edits a repository and submits a patch for an issue | Keep the issue, edits, patch and tests aligned. Trace the feedback path back to the edits. | The repair objective is visible before the reward rule | Learning from Repository Tests, SWE Agentic RL and the introduction |
| distributions | Skew in repository suites | Three compact gauges with denominators | Parameterized families | Miscalibration plot and analysis of changed patches |
| matrix | Rows are final patches, columns are tests | Identical checks maintain their positions until merged | Five by six matrix | Worked matrix in the overview, example in the appendix |
| votes | Weight assigned to each pandas behavior | Horizontal strips retain A above B | Equal weight per test | Eight-patch group, case-balancing |
| shifts | Behavior across training windows | Before and after on one scale for each metric | Matched membership | Matched-curriculum, 11216 group pairs |
| trace | Two cumulative edits in one NumPy rollout | A code path with one checkpoint and a final submission | Version string and requested change | Case-slicing and appendix examples |
| density | Groups with at least one nonzero advantage | Common zero-based scale | Same sampled rollouts | Signal and time-cost |
| budgets | Issue success at a given attempt budget | Row highlight and paired dots, one scale | Verified at one attempt | Main-results and evaluation appendix |
| increments | Pass@1 on the same two benchmarks | Start from Binary, add one component at a time | Two starting points | Ablation, limitations |

## D. Vocabulary

Patch means the edits an agent would submit. A rollout is one attempt at an issue. A patch group holds identical rows and a test group holds identical columns on the sampled patches. A snapshot is the cumulative edit at a self-test. A slice is the span of actions ending at a change in the hidden results. Advantage is training credit relative to peer attempts. Pass@k estimates the chance of at least one complete solution in k attempts.

## E. Storyboard and motion

| Page | Object and steps in order | Operation and narration trigger | Result and bridge |
|---|---|---|---|
| 1 | suite | A balance weighs three copies of one check against two independent checks | Carry the checks to pandas |
| 2 | suite | Establish behaviors, compare A and B, tie on binary, count every test, isolate warnings | A wins the count while breaking construction |
| 3 | task | Generalize the pandas issue to any repository repair. Reveal the binary criterion, then trace the training signal from tests back to edits. | Full success is still the target. Explain what credit is missing for incomplete attempts. |
| 4 | distributions | Measure family size, existing functionality and easy tests, then compare loss with gain | Explain why counting can favor caution |
| 5 | matrix | Read the matrix, merge identical rows, merge identical columns, count rejections, weight P5 | Read the score from the surviving columns |
| 6 | votes | Replay raw totals, coalesce warnings, remove shared credit, compare weighted bars | B leads even though neither passes all tests |
| 7 | shifts | Follow groups across windows, reveal opposite slopes, check unchanged pass counts | Today's group weights come from the current peers |
| 8 | trace | Test the first change, follow the rewrite, compare final-only credit, restore checkpoint credit | Keep the final judgment and recover the earlier fix |
| 9 | density | Establish a rollout group, rescore it three ways, isolate cost | Distinguish training signal from evaluation success |
| 10 | budgets | Read one attempt, raise the budget, switch benchmarks, then return to one attempt | The gains persist across all four budgets |
| 11 | increments | Follow each benchmark from binary to balancing to slicing, bring back the two examples | Close with scope and the two design decisions |

Use inline cues only at three changes of focus. Motivation turns the pandas example into a training problem on page 3. Methodology introduces the outcome matrix on page 5. Results opens the benchmark comparison on page 10. Leave the intervening claims unprefixed.

## F. Timing and verification

All steps use one reversible 440 ms transition. Shared objects interpolate on the same clock. The page header and scene stay above the bottom 12%. The lower 10% belongs to live captions. Check each rest frame, intermediate operations, backward arrivals, light and dark colors, arithmetic, and a cold read.

## G. Reading the examples

After the opening, the problem slide defines a task independent of pandas. The agent receives an issue and a repository. It submits a patch. Maximize the probability of passing all required tests. When every sampled patch fails, the binary reward cannot distinguish progress. The paper tackles both patch scoring and assignment of credit to intermediate edits. The next slide checks whether equal weighting can supply that signal.

The pandas example asks which of two incomplete patches deserves more credit. Both fail the full suite. Keep the eight-patch context visible so the audience knows where the weights come from. The five-row matrix teaches the calculation on a separate, smaller example. Place matching rows and columns next to each other before they merge so no label crosses an unrelated result.

In the NumPy trace, keep the eight-test outcomes beside the edits they describe. Move the cursor along the trace so the audience can still see where the regression started. Return to both examples after the ablation to connect each gain to the kind of mistake it addresses.
