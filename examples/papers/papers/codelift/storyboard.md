# CodeLift at ICLR 2027

## Research argument

The audience can read a failing unit test. They may never have trained an agent. They should leave able to distinguish the criterion for a correct repair from the feedback that teaches an agent to make one.

A coding agent needs to fix a repository issue without breaking existing behavior. Binary rewards tie all incomplete repairs. Counting tests gives partial credit, but rewards what happens to be tested often. CodeLift is a reinforcement learning method that learns which tests distinguish the current attempts and reuses that scoring rule to credit edits along the way. On two Python benchmarks it improves the estimated chance of solving an issue at all four attempt budgets.

| Obstacle | Cause and consequence | Response | Check in the paper |
|---|---|---|---|
| Multiplicity imbalance | A single behavior can account for many passes. | Behavior Balancing groups tests with identical outcomes across attempts. | Introduction and Figure 2 left. The pandas case in tables/case-balancing.tex illustrates a ranking reversal. |
| Progress–regression imbalance | Many checks protect existing behavior. Losing a few can outweigh fixing the issue. | Repeated checks share weight. A test everyone passes currently contributes zero. | Figure 2 middle. In sections/analysis.tex the ratio of mean regression penalty to mean progress reward on changed final patches is 3.71 for PassRate and 1.08 for CodeLift. |
| Difficulty imbalance | Easy checks can mask failure on the hard ones. | Weight by the fraction of distinct patch groups that fail each test group. Recompute at each training step. | Figure 2 right and tables/matched-curriculum.tex. The matched observations support adaptation, without isolating its effect on success. |
| Credit within an attempt | A later regression can hide an earlier fix. This is separate from the three test-weighting imbalances. | Snapshot Slicing uses the same groups and weights to credit action spans ending at changed test outcomes. | sections/method.tex, tables/case-slicing.tex and tables/ablation.tex |

The insight is that the test outcomes on sampled patches expose both redundancy and current difficulty. In the overview the upper path runs from sampled final patches through Behavior Balancing to a scoring rule. The lower path applies that rule to intermediate repository states. Self-tests locate checkpoints. Hidden tests judge them. The final evaluation still requires a complete fix.

## Order of the opening

Read sections/abstract.tex sentences 1–4 with sections/introduction.tex. The binary verifier establishes correctness but collapses partial progress. Passing fractions distinguish attempts. Once the improvement is visible, check whether the induced order reflects repair quality. The three weighting imbalances explain the failure. Only then introduce CodeLift. Keep the test verdicts unchanged across these readings.

| What viewers know | Carry forward and change | What follows | Scope and source |
|---|---|---|---|
| A and B fix different parts of one issue | Apply the all-tests rule to each | Both receive zero. A training signal needs finer distinctions. | Two final repairs from sections/appendix/examples.tex |
| The task still requires a complete repair | Keep the two zeros and add the fraction passed | A leads 7/9 to 6/9, yet A breaks the constructor | Same outcomes in tables/case-balancing.tex |
| Counting passes favors A | Highlight three warnings, then one constructor check | Several tests can measure one behavior | Figure 2 left, parameterized families in R2E-Gym |
| A changed behavior and broke existing code | Highlight new warnings and the constructor | Requested progress and protection of existing behavior compete | The case illustrates the distinction. Figure 2 middle establishes relative counts across issues. |
| Both patches pass the shared checks | Highlight the four checks passed by all eight samples | These checks cannot distinguish the sampled attempts | Appendix case and Figure 2 right, frequencies over tests |
| The test suite contains unequal evidence | Reunite the curves and show the two jobs of CodeLift | Recalibrate the reward, then reuse it across edits | Method overview and sections/method.tex |
| The two modules have different roles | Return to A and B, then change to the recorded NumPy edit history | Patch ranking reverses. An early fix can earn credit even if it is undone. | Tables case-balancing and case-slicing |

## Audience and evidence

- The opening error is tangible. Three warning checks in pandas can hide a broken constructor. The task and the two training needs must stand alone before any more cases.
- Figure 2 plots cumulative shares on R2E-Gym. Preserve the three vector traces, logarithmic first and second axes, linear third axis, thresholds and denominators. A family runs one test with different inputs. New tests here mean initially failing checks for the requested behavior. Existing checks pass before the edit. Explain both before relying on the ratio.
- The method overview comes before any scoring example. The five-by-six matrix is a visual key from figures/overview.tex. Use the matrix to show which outcomes match. Derive the weights from the fractions of distinct patch groups that fail, normalized across test groups. In pandas the weights come from eight patches, including six outside the two pictured.
- A snapshot is the cumulative edit when the agent runs a self-test. A slice groups actions up to a change in hidden test outcomes. With the paper's default estimator, credit is the snapshot score minus the mean final score of other attempts. The NumPy example uses a peer mean of 6/7.
- Training diagnostics compare incentives, groups with nonzero credit on identical attempts and weights across 11,216 matched pairs. See sections/analysis.tex and tables/{signal,matched-curriculum}.tex. Test these explanations separately from held-out success.
- Main setup from sections/experiments.tex and tables/main-results.tex. Qwen3-30B-A3B-Instruct-2507, R2E-Gym, eight samples per issue. Pass@k estimates the probability of at least one full fix in k attempts. PR-Process uses a harmonic mean of repair and preservation pass rates with the same snapshots. Only the shown baselines are plotted. One training run per method. Report point estimates.
- The ablation adds Behavior Balancing to Binary, then Snapshot Slicing to CL-Outcome. Differences are conditional on that order. Keep the other-language check explicitly open per sections/limitations.tex. Title and author order follow main.tex.

## Sequence

| Page | Visible argument and action | What the audience should retain |
|---|---|---|
| 1 | The balance weighs a stack of repeated warning checks against two distinct checks. | Test counts and progress can disagree. |
| 2 | Keep two pandas repairs in a test table. Reveal the binary rule, then apply it to both. | Different partial fixes tie at zero. |
| 3 | Define issue → edits → patch → tests. Return feedback to edits, add pass fractions to the tie, then focus on A’s broken constructor. | A denser signal can still reward a regression. |
| 4 | Link the same rows to one Figure 2 panel per click. Reassemble the three curves with their thresholds and one local implication each. | Repetition, regression risk and easy checks each distort the reward. |
| 5 | Start with two roles and their inputs. Move one focus frame through group weights, patch scores, snapshot scores and slice credit. Remove the focus to reunite both paths. | Define CodeLift and explain the two jobs without a formula. Stop here for a cold read. |
| 6 | Return to pandas with the three repeated warning tests highlighted. Consolidate warnings, discount easy tests and resize the strips by weight. Compare the three rules on the unchanged inputs. | Equal behavior shares one weight. B now earns more. |
| 7 | Follow the NumPy edit through a self-test and a later regression. Change credit for the earlier edit. | Checkpoint feedback preserves a useful fix. |
| 8 | Compare incentive balance, signal density and the direction of weight changes. | The same tests can form an adaptive curriculum. |
| 9 | Link the success table to gains. Change attempt budget, switch benchmarks, return to one attempt. | Gains over Binary and PR-Process persist on both benchmarks. |
| 10 | Connect pass@1 measurements as the two components enter. | The larger contribution differs by benchmark. |
| 11 | Revisit the competing patches, the two paths, Verified and an untested language. | Four visual callbacks answer the opening and define the scope. |

The paper's green checks and red failures carry the same meaning throughout. Amber indicates a selection or a checkpoint. The curve hues follow the original figure. Use the shared title and venue header, paper focus frame, linked table and chart, and four-part conclusion. Each click is a single reversible 440 ms transition. Keep evidence above the caption band.

## What stays on screen

- Keep all nine verdicts as the scoring rule changes. When the last column appears on the problem slide, show that blocks could be built before either patch. This is what makes the failure a regression.
- Put +3 and −1 beside the two affected behaviors in A. The local tradeoff favors the fix. The R2E-Gym panel reports the prevalence of existing checks across issues. Keep the three distributions when the example leaves.
- Replace a module’s role with its current operation. Let the moving frame carry attention. Show the shared weights on the connection itself.
- Keep the first NumPy snapshot as a record of the edit and the tests it passed. Introduce the peer mean with the credit bars. Change the score used by the calculation on the last click.
- On the benchmark page, the selected row supplies the numbers and the chart supplies the difference. Keep metric and baseline definitions local. The speaker explains sampling and training conditions.
- Review each stop with captions hidden, covering explanations in turn. Keep only what the target audience needs to infer the relationship. Then compare with the spoken script, remove repetition and check the final frame and reverse arrival.

## Presentation and review

Keep the consecutive Motivation, Challenges and Methodology cues. Each introduces a different stage of the argument. Leave the subsequent module titles unprefixed. Preserve the changes in reading task from data to explanation to a worked comparison.

Use the paper’s figures as the starting point for progressive disclosure. The three polylines in scenes/data/distributions.json come directly from figures/assets/miscalibration.pdf. Their 96, 388 and 155 segments retain the original horizontal coordinates. Reflow labels in the talk’s typeface. The method overview follows the two paths in figures/assets/method_overview-slicing-bottom.pdf. The teal and gray outcome cells become green checks and empty cells. The example rows, final patch scores and checkpoint sequence retain their order. The experiments use linked views of the same table values.

The overview finishes at stop 18 of 40, before half the spoken words. In the challenge comparison, separate the two highlighted pandas behaviors from the ratio over entire issues. Their local counts run in the opposite direction. State the size of the sampled group before the four shared checks are interpreted. In the overview, show matching columns and matching rows on separate clicks. The dashed peer mean and the slice credits share the same schematic score scale. The measured NumPy example follows on page 7.
