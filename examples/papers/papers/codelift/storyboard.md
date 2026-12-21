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
| 2 | Compare two pandas patches, count passes, then move the focus from construction to warnings. | A wins seven to six while breaking a working function. |
| 3 | Generalize to issue → edits → patch → tests. Add binary success and return the training signal to edits. | Rank incomplete patches and credit useful edits. |
| 4 | Start with all three curve outlines and trace one distribution at a time. Keep each threshold and its consequence beside its curve. | Name all three imbalances and why equal weights fail. |
| 5 | Start with two roles and their inputs. Move one focus frame through group weights, patch scores, snapshot scores and slice credit. Remove the focus to reunite both paths. | Define CodeLift and explain the two jobs without a formula. Stop here for a cold read. |
| 6 | Return to pandas with the three repeated warning tests highlighted. Consolidate warnings, discount easy tests and resize the strips by weight. | Equal behavior shares one weight. B now earns more. |
| 7 | Follow the NumPy edit through a self-test and a later regression. Change credit for the earlier edit. | Checkpoint feedback preserves a useful fix. |
| 8 | Compare incentive balance, signal density and the direction of weight changes. | The same tests can form an adaptive curriculum. |
| 9 | Link the success table to gains. Change attempt budget, switch benchmarks, return to one attempt. | Gains over Binary and PR-Process persist on both benchmarks. |
| 10 | Connect pass@1 measurements as the two components enter. | The larger contribution differs by benchmark. |
| 11 | Revisit the competing patches, the two paths, Verified and an untested language. | Four visual callbacks answer the opening and define the scope. |

The paper's green checks and red failures carry the same meaning throughout. Amber indicates a selection or a checkpoint. The curve hues follow the original figure. Use the shared title and venue header, paper focus frame, linked table and chart, and four-part conclusion. Each click is a single reversible 440 ms transition. Keep evidence above the caption band. The overview ends after 16 of 37 stops and about 45% of the spoken words.

## Presentation and review

Keep the consecutive Motivation, Challenges and Methodology cues. Each introduces a different stage of the argument. Leave the subsequent module titles unprefixed. Preserve the changes in reading task from data to explanation to a worked comparison.

Use the paper’s figures as the starting point for progressive disclosure. The three polylines in scenes/data/distributions.json come directly from figures/assets/miscalibration.pdf. Their 96, 388 and 155 segments retain the original horizontal coordinates. Reflow labels in the talk’s typeface. The method overview follows the two paths in figures/assets/method_overview-slicing-bottom.pdf. The teal and gray outcome cells become green checks and empty cells. The example rows, final patch scores and checkpoint sequence retain their order. The experiments use linked views of the same table values.

A fresh reader saw the opening through the method overview before the last pacing revision. They identified the binary tie, repeated warning tests, grouping by observed outcomes, difficulty weighting and checkpoint credit. They needed clearer tail labels and a reference for slice credit. The revised chart labels each threshold, and the NumPy example compares both states with the other seven final patches. The full reading also prompted a clearer distinction between sets of attempts and matched test groups. At the default caption size each English cue fits the bottom band at both tested widths.
