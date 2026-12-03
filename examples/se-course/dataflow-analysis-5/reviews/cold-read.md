# Independent cold read

Reviewed 2026-12-03. Role: a Software Engineering student familiar with CFGs and IN/OUT iteration. This review used pictures and narration only; no scene implementation or storyboard was read during the review.

## Candidate and observed scope

- Rest capture: `2026-12-03T00-50-56-048Z-efb4ae45-8694-41b6-977c-82586bf6151e`; all 97 individually listed PNGs were opened in presentation order, with their corresponding narration.
- Manifest: `retained/2026-12-03T00-50-56-048Z-efb4ae45-8694-41b6-977c-82586bf6151e/capture.json`.
- Timed merge capture: `2026-12-03T00-51-47-200Z-6a7625ee-d11f-4853-86bc-e45eb8712757`; all six samples of page 17, step 1 were opened: 0, 700, 1500, 2600, 3200 and 4800 ms.
- Both captures identify document `se-dataflow-analysis-5`, source version `f394d04c2c85dea2e865`, fingerprint `d69377cd4735aa92`, and code bundle `/__app/d/~/33d8edbc553b5310-3bb29695/document.js`.
- These observations establish the resting pictures and one sampled merge operation. They do not establish continuous playback, reverse navigation, dark appearance, mobile layout or the timing of the other operations.

## Findings

| Severity | Evidence | Problem → suggested change |
|---|---|---|
| P1 | `21-1-least.png` through `21-4-least.png`, `22-0-greatest.png` through `22-3-greatest.png` | A large solid black triangle fills the comparison ladder and obscures parts of the inequalities. It looks like an unexplained extra mathematical object, and the leastness proof becomes difficult to read. Remove the filled region while retaining the order ladder and stationary fixed-point reference. The coordinator independently identified this defect before this report. |
| P2 | `16-3-framework.png` | The framework conclusion box covers the powerset lattice’s bottom element and its incoming edges. The retained diagram ends abruptly inside an opaque conclusion box. Move the conclusion to the left or another free region so that the full lattice remains visible. |
| P2 | `05-3-partial-order.png` | “A set P with these three properties” assigns reflexivity, antisymmetry and transitivity to the set. The relation has these properties. Use “A set P with a partial order” or “A relation ⊑ with these three properties”. The narration correctly describes the pair. |
| P2 | Every page-16 and page-19 frame | The long heading occupies two lines, reduces the diagram area and breaks the deck’s one-line heading rhythm. Shorten the two headings. The coordinator independently identified these headings before this report. |

No additional P0 or P1 defect was found in the mathematical claims, the sequence of definitions or the correspondence between narration and the unobscured pictures. The findings above require replacement evidence before this candidate can receive a final visual verdict.

## Page-by-page understanding

| Page | Claim understood from the pictures and narration | Expected continuation and observed connection |
|---|---|---|
| 1 | Repeated dataflow updates pose questions about termination and the solution obtained. | Expected a mathematical representation of one update; page 2 supplies it. |
| 2 | A tuple of all node outputs turns one whole iteration into a map F on analysis states. | Expected the stopping test in tuple form; page 3 gives equality of successive states. |
| 3 | A fixed point is an analysis state unchanged by another F update. | Expected conditions ensuring one is reached; page 4 separates the questions before introducing the tools. |
| 4 | Existence, multiplicity and ordering of solutions are separate issues. | Expected a definition of an order; page 5 supplies the three axioms. |
| 5 | A partial order is reflexive, antisymmetric and transitive. | Expected concrete relations; page 6 compares integer and substring orders. |
| 6 | A relation determines comparability; partial orders can contain incomparable pairs. | Expected a domain useful for dataflow values; page 7 introduces subset order. |
| 7 | The eight subsets of {a,b,c} form an ordered state space under inclusion. | Expected operations combining values from different branches; page 8 starts with bounds. |
| 8 | An upper or lower bound must compare correctly with every selected element inside the ambient poset. | Expected a preferred bound among candidates; page 9 selects least and greatest bounds. |
| 9 | Join and meet are the least upper and greatest lower bounds, realized here as union and intersection. | Expected a condition under which these operations exist; page 10 first shows that existence can fail. |
| 10 | Some selected pairs have no bound, while an extremal bound is unique when it exists. | Expected a structure guaranteeing bounds; page 11 defines a lattice. |
| 11 | A lattice supplies join and meet for every pair; integer and powerset orders satisfy this, while the displayed word set does not. | Expected a weaker or stronger guarantee; page 12 gives the one-operation guarantee. |
| 12 | Join and meet semilattices guarantee their named operation; a lattice guarantees both. | Expected a guarantee beyond pairs; page 13 expands to every subset. |
| 13 | A complete lattice handles every subset and has top and bottom; every finite lattice is complete. | Expected why completeness is stronger; page 14 gives the integer counterexample. |
| 14 | The integers form a lattice but lack a join for all positive integers. | Expected the full-state domain to use the node domains; page 15 forms products. |
| 15 | Product lattices compare and combine tuple coordinates independently. | Expected the connection back to analysis; page 16 names direction, value lattice and transfer family. |
| 16 | A framework assembles a flow direction, a lattice and local transfer functions. | Expected a concrete combination of merge and transfer; page 17 supplies it. |
| 17 | Incoming predecessor values join before a local transfer computes the outgoing value. | Expected a property of the update required for convergence; page 18 introduces monotonicity. |
| 18 | A monotone function preserves the order between two ordered inputs. | Expected a convergence statement using this property; page 19 states the theorem. |
| 19 | Under the finite complete-lattice and monotonicity assumptions, bottom and top iteration reach least and greatest fixed points. | Expected a reason for termination; page 20 supplies the ascending-chain proof. |
| 20 | Bottom starts an ascending chain, and finiteness forces equal consecutive iterates. | Expected why that fixed point is least; page 21 presents the comparison argument, with its picture obstructed by the reported triangle. |
| 21 | Every iterate from bottom stays below an arbitrary fixed point, so the stabilized value is least. | Expected the dual argument; page 22 reverses the comparisons, with the same picture obstruction. |
| 22 | Iteration from top stabilizes above every fixed point, giving the greatest fixed point. | Expected an example that distinguishes the two; page 23 supplies it. |
| 23 | For g(S)=S∪{c}, bottom reaches {c}, while top already is fixed, so the extrema can differ. | Expected the final connection to dataflow iteration; page 24 returns to the complete OUT tuple and its assumptions. |
| 24 | Apply the theorem after identifying the actual tuple domain, whole-iteration map and required assumptions. | The ending resolves the opening conditionally and consistently with the theorem. |

## Terms, wording and argument

The principal names stay consistent: analysis state X, whole-iteration F, local transfer f, transfer family 𝓕, join, meet, top, bottom, and least/greatest fixed point have distinguishable roles. The set-based example g is explicitly introduced as a mathematical example and reused unchanged in the prediction exercise. The narration introduces the new mathematical concepts on their corresponding pages. The conditional ending does not claim unconditional precision or uniqueness.

The two short limits that matter to the examples are informative: the absent empty set in the four-element poset, and the ambient integer domain in the completeness counterexample. The later note that the source has not specified a statement body is also useful because the transfer output otherwise invites an invented implementation. No audience-facing sentence was found that required deletion for defending an implausible reading. Page 15’s lexicographic comparison distinguishes a familiar alternative tuple order and is relevant.

The main claim is that monotone iteration on a finite lattice stabilizes at an extremal fixed point when initialized at the corresponding extremum. The ascending sequence follows from bottom and monotonicity; the leastness argument compares each iterate with an arbitrary unchanged fixed point. The top proof is the dual argument. The lecture then requires those assumptions to be established for the chosen dataflow algorithm, rather than inferring them from the mere presence of a loop.

## Sampled motion: page 17

The tracked objects are the blue {a} output from s1 and the brown {b} output from s3. At 0 ms both remain at their source positions. At 700 ms {a} has begun moving along its incoming edge; at 1500 ms both values have advanced toward s2. By 2600 ms the separate inputs have been replaced by the emerging union value {a,b} inside IN[s2]. At 3200 and 4800 ms that result is held. Union supplies the rule for the combined result, and its reveal follows the movement of both inputs. The next expected operation is application of f₂ to this merged value, matching the next resting step.

Only those samples were observed; uninterrupted playback and the other scene transitions remain outside this review.

## Targeted verification of the revised candidate

This is a follow-up inspection by the same reviewer, not a new cold read. The coordinator supplied `.presmium/course-work/dataflow-analysis-5/final-light.json`. Its retained manifest identifies capture `2026-12-03T00-55-29-140Z-b7d72cbd-14dc-4d8c-b7e5-db2568461072`, source version `e476b5077adb340b5aab`, fingerprint `cd730c5fc48ea13c`, and code bundle `/__app/d/~/33d8edbc553b5310-6090e74b/document.js`.

All 21 requested resting frames were opened individually: page 5 steps 0–3, page 16 steps 0–3, page 19 steps 0–3, page 21 steps 0–4 and page 22 steps 0–3, with their corresponding narration. Only the files named by this revised manifest were used.

| Original finding | Observed revised result | Status |
|---|---|---|
| Filled comparison triangles on pages 21–22 | The paths are now open, unfilled ladders. Every displayed inequality is readable, the reference fixed point remains distinct, and the least/greatest conclusions are visible. | Closed |
| Page 16 conclusion obscures the lattice bottom | The framework conclusion is now in the lower-left region. The right-hand lattice retains its empty-set node and all edges in the final step. | Closed |
| Page 5 subtitle assigns relation properties to P | The final subtitle now reads “A set P with a partial order”, matching the narration and `(P,⊑)` label. | Closed |
| Long headings on pages 16 and 19 | “Specify direction, lattice and transfer” and “Monotone iteration reaches an extremum” each fit on one line. The finite-lattice assumption remains directly below the latter heading and in its first-step narration. | Closed |

No new problem was found within these 21 revised resting frames. The manifest includes one browser resource message, `Failed to load resource: net::ERR_NETWORK_CHANGED`; none of the 21 inspected frames showed an absent scene, missing text or missing mathematical figure. This follow-up does not certify the resource message’s cause or the runtime outside the inspected pictures.

All findings from the original cold read are closed for the revised candidate within this targeted scope. Continuous playback, inverse navigation, dark appearance and mobile layout remain outside this reviewer’s observations. The six timed merge samples earlier in this report belong to the earlier source/code binding and do not independently certify motion in this revised candidate.
