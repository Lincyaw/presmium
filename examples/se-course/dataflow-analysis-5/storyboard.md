# Dataflow Analysis 5: why iteration converges

## Brief and story

The author requested the next course PPT from the supplied PDFs, following `../SOP.md`, the animation rules and accepted examples. Plan the whole story before dispatching parallel builders. Record an exclusive PDF claim to avoid other sessions. This session owns only DataflowAnalysis5.pdf and this directory, plus its progress record and changeset.

Audience: Software Engineering students who have seen CFGs, IN/OUT equations and iterative may/forward analysis. English slides and English speaker notes, browser presentation, a reading version from the same index.pmd, and downloadable PPTX/PDF. No speech synthesis.

Core question: **Why does iteration stop, and which solution does it find?** Core claim: a monotone function on a finite lattice converges from bottom to its least fixed point, and from top to its greatest fixed point. Applying that theorem to a particular dataflow algorithm requires connecting its domain, order and update function to those assumptions (source p.137).

Story: first turn the familiar OUT table into one state and one update F. Learn the language needed to compare states and merge them using one powerset picture. Return to F, prove convergence and leastness on that picture, then identify the bridge still required for an actual algorithm. The final page answers the opening question under the exact theorem assumptions. 24 pages in three parts: 1–8 states/order; 9–16 lattice/framework; 17–24 operations/convergence.

## Reference adaptation

| Reference | Object and operation | Continuity / rule to adapt |
|---|---|---|
| `testing-basics/scenes/strategies.ts` | Selected input dots travel into comparisons; count follows arrivals | Carry the same OUT values into a tuple. Reveal F(X) after input crosses F. Source timeline inspected; timed reference playback remains unverified. |
| `dataflow-analysis-1/scenes/merge.ts` | Two sign tokens enter one join; merged symbol follows both | Move {a} and {b} along incoming edges; show {a,b} after both arrive. |
| `testing-basics/components/EquivalenceGrid.tsx` | A question is visible before its answer | Use question steps before relation checks, missing-bound checks and the final prediction. |

## Facts and scope

Source: `.presmium/DataflowAnalysis5.pdf`, 137 pages. Full text extracted and all page layouts reviewed in seven source sheets. Course credited to Pinjia He, CUHK Shenzhen; static-analysis material to Yue Li, Nanjing University. No source images are required in the deck: mathematical figures are redrawn.

Use the source's integers with ≤, strict < counterexample, substring examples `singing, sing, gin, sin, pin, in`, powerset of {a,b,c}, missing-meet subposet {{a},{c},{a,c},{a,b,c}}, product order, and merge values OUT[s1]={a}, OUT[s3]={b}, IN[s2]={a,b}, OUT[s2]={a,b,c}. The source supplies no concrete transfer rule for s2: call it f₂ and show only this supplied input/output pair. A demonstration rule such as g(S)=S∪{c} must be explicitly introduced once as a mathematical example, not attributed as the source program's transfer function.

All bounded/infinite claims refer to the declared ambient set. ℤ is a lattice, but not complete; +∞ is not an integer. In this lecture ⊥ and ⊤ are order extrema; do not carry over lecture 1's sign-analysis meaning of ⊥. A semilattice requires the designated bound for every pair, without forbidding the other operation. The source's word “only” on p.86 is rendered with this standard inclusive definition. Least/greatest refer to the chosen order, with precision depending on the analysis; no unconditional “most precise” claim. A monotone map need not satisfy x⊑f(x) for arbitrary x: the ascending chain proof starts at ⊥.

## Terms and visual system

| Term | Definition / first page | Avoid |
|---|---|---|
| Analysis state X | Tuple of all node OUT values, p2 | runtime program state |
| Fixed point | F(X)=X, p3 | unique solution |
| Partial order / poset | Reflexive, antisymmetric, transitive relation / set with it, p5 | every pair comparable |
| Upper / lower bound | Above / below every selected element, p8 | above only one member |
| Join ⊔ / meet ⊓ | Least upper / greatest lower bound, p9 | always union/intersection |
| Lattice | Every pair has join and meet, p11 | any ordered diagram |
| Join / meet semilattice | Every pair has join / meet, p12 | forbids the other bound |
| Complete lattice | Every subset has join and meet, p13 | merely every pair |
| Bottom ⊥ / top ⊤ | Least / greatest lattice element, p13 | undefined, error |
| Product lattice | Tuples ordered and combined coordinate by coordinate, p15 | numeric tuple sorting |
| Monotone | x⊑y implies f(x)⊑f(y), p18 | strictly increasing, inflationary |
| Least / greatest fixed point | Below / above all fixed points in that order, p19 | only fixed point |

Use `scenes/kit.ts` and `lattice.ts`, coordinator owned. viewBox 160×76, all read text ≥2.9 SVG units. TYPE and ROLE are shared. Normal structure=ink/muted/line; selected/current=accent; first operand=category-1; second operand=category-2; comparison fixed point=category-3; verified result=ok; missing relation=warn. Text accompanies colour. Lattice always has ∅ at bottom, {a,b,c} at top; higher means larger under ⊆. Edges have no arrowheads: Hasse edges encode order, and labelled tokens show travel. Do not use coordinates to imply numeric distances.

Each state lasts 5 s; use its first 3.2 s for explanatory motion and hold its final 1.8 s. Each individual move lasts 0.4–0.9 s. Initialize all later objects hidden. No callbacks, text changing while fading, CSS animations, SVG IDs or raw colors. Timelines must seek directly and backwards. SVG scene CSS is scoped by `.df5-frame`. Headings/notes/reading content live only in index.pmd.

## Page and operation plan (complete before builder dispatch)

Each semicolon separates a stable state. The same object persists within each page unless the operation explicitly replaces it. Questions precede result labels. Sources are PDF page numbers.

| # / scene / source | Page title | State → setup / operation / result |
|---|---|---|
| 1 `iteration` / 3–4,20–24 | Why does dataflow iteration stop? | `question`: the algorithm's code with its while line marked, ask “Does it stop?”; `repeat`: OUT → one pass over all B → OUT′, changed → repeat; `goal`: add “Which solution?” and “When?”. |
| 2 `tuple` / 5–8 | One tuple holds the whole analysis | `nodes`: three labelled OUT node boxes; `collect`: move their values into tuple slots; `map`: apply F to whole tuple and show X′; `domain`: retain mapping, name X∈Vᵏ. Node count three is an explicitly introduced illustration of k. |
| 3 `fixed-point` / 9–19 | A fixed point survives another update | `initial`: init row (⊥,…,⊥)=X₀; `iterate`: rows iter 1, iter 2 as F of the previous row; `equal`: iter i and iter i+1 hold the same values, Xᵢ=F(Xᵢ); `name`: fixed point X=F(X), no OUT changes → stop. |
| 4 `questions` / 20–24 | Existence and quality are separate questions | `terminate`: “Terminate?”; `solutions`: “Only one?” with several F(X)=X; `extreme`: “the best (most precise)?”; `when`: “When? iter ?”; `route`: Partial order → Lattice → Monotonicity → Fixed-point theorem. No answers yet. |
| 5 `partial-order` / 25–28 | A partial order has three rules | `reflexive`: same element compared with itself; `antisymmetric`: two opposite relations collapse labels to equality; `transitive`: x→y→z yields x⊑z; `poset`: retain three compact formulas and name (P,⊑). Distinct panel geometry prevents colliding formula replacements. |
| 6 `order-examples` / 29–46 | Comparable pairs depend on the relation | `integers`: 1≤2≤3 and self comparison; `strict`: ask whether < works, then show 1<1 fails; `substring`: show in⊑sin⊑singing as highlighted substrings; `incomparable`: pin and sin stay side by side, neither contains the other. |
| 7 `powerset` / 47–53 | Subset order makes a reusable state space | `sets`: a,b,c generate eight distinct sets; `order`: draw shared Hasse diagram, empty bottom to full top; `compare`: trace {a}⊆{a,b}⊆{a,b,c}; `incomparable`: highlight {a} and {b}, no relation. |
| 8 `bounds` / 54–63 | A bound must cover every selected element | `select`: S={{a},{b},{a,b}} as a dashed region; `upper`: trace to {a,b} and {a,b,c}; `lower`: trace down to ∅; `ambient`: bounds are in P, not necessarily in S ({a,b}∈S; {a,b,c},∅∉S). |
| 9 `join-meet` / 60–67 | Join and meet choose the closest bounds | `candidates`: same S with its bounds; `join`: {a,b}⊑{a,b,c}, ⊔S={a,b}; `meet`: ⊓S=∅, greatest lower bound; `operators`: {a}⊔{b}={a,b}, {a}⊓{b}=∅. |
| 10 `missing-bound` / 68–77 | Bounds may be missing; extrema are unique | `subposet`: exact four-node source subposet; `missing`: trace below {a},{c}, no element remains; `assume`: introduce g₁,g₂ as two greatest lower bounds of the same subset; `unique`: g₁⊑g₂ and g₂⊑g₁ imply g₁=g₂. Keep proof in a separate region from graph. |
| 11 `lattice` / 78–85 | A lattice supplies both bounds for every pair | `definition`: retained join/meet around a pair; `integers`: min and max on ℤ; `words`: pin and sin have no common upper word in the displayed finite set; `powerset`: same powerset, join=union, meet=intersection. |
| 12 `semilattice` / 86 | A semilattice guarantees one operation | `join`: two inputs converge upward to join; `meet`: second labelled panel converges downward to meet; `both`: bracket both guarantees as a lattice. Use arbitrary labelled order diagrams as schematic definitions, not source counts. |
| 13 `complete` / 87–95 | A complete lattice handles every subset | `pair`: highlighted pair in powerset; `subset`: include a third selected element, combine all; `extrema`: isolate top={a,b,c} and bottom=∅; `finite`: name every finite lattice complete; include empty selection conventions in narration/reading. |
| 14 `infinite` / 89–90 | The integer lattice is not complete | `pair`: fixed 1 and 3, min/max; `positive`: expand positive integer ray; `challenge`: candidate upper bound u fails at u+1; `conclusion`: retain unbounded ray and label no join in ℤ. Infinity is outside ℤ, not a lattice node. |
| 15 `product` / 96–101 | Product lattices combine coordinates | `tuple`: two paired tuple rows; `order`: compare each coordinate; `join`: carry matching coordinates into coordinatewise joins; `meet`: same for meet; `complete`: show completeness inherited from factors. Examples ({a},∅) and ({b},{c}) are mathematical illustrations using the sourced powerset. |
| 16 `framework` / 102–104 | A framework specifies direction, lattice and transfer | `direction`: fixed small CFG, expose forward/backward direction; `lattice`: attach powerset domain and merge operator; `transfer`: attach f to a node; `assemble`: retain diagram and label (D,L,𝓕). Use 𝓕 for family, F for whole-iteration map. |
| 17 `merge-transfer` / 105–110 | Join inputs before applying the transfer | `inputs`: OUT[s1]={a}, OUT[s3]={b}; `join`: same tokens travel to IN[s2], reveal {a,b}; `transfer`: pass this through f₂; `output`: reveal sourced OUT[s2]={a,b,c}. Exact source geometry: s1 left/s3 right, both feed s2 below. |
| 18 `monotone` / 111–116 | Monotonicity preserves the order of inputs | `inputs`: x={a}⊆y={a,b}; `apply`: move both through the same illustrative g(S)=S∪{c}; `outputs`: {a,c}⊆{a,b,c}; `definition`: retain diagram and x⊑y⇒g(x)⊑g(y). |
| 19 `theorem` / 117–121,134 | Finite monotone iteration reaches an extremum | `assumptions`: finite complete L and monotone f:L→L; `bottom`: ascending from ⊥ to least fixed point; `top`: descending from ⊤ to greatest; `compare`: both fixed points remain, may differ. Schematic order chain, no precise iteration count. |
| 20 `existence` / 122–125 | The ascending chain must stabilize | `base`: bottom≤f(bottom); `lift`: apply monotonicity to next pair; `chain`: extend ordered iterates; `stop`: finite chain forces equal adjacent iterates; `fixed`: equality becomes f(X)=X. Same tracked token remains on ladder. |
| 21 `least` / 126–133 | Every iterate stays below every fixed point | `other`: introduce arbitrary x=f(x); `base`: bottom≤x; `induction`: move paired iterates through f, right x stays fixed; `limit`: final iterate≤x; `least`: label least fixed point. No unspecified numeric fixed point geometry. |
| 22 `greatest` / 120,133–134 | Starting at top gives the dual proof | `top`: start at ⊤ above arbitrary fixed x; `descend`: monotone iterates descend; `bound`: keep x below every iterate; `greatest`: stabilize above all fixed points. |
| 23 `prediction` / 116–120 | Predict the fixed point before revealing it | `question`: introduce example g(S)=S∪{c}, ask result from ∅; `first`: move ∅ to {c}; `stable`: second update stays {c}; `top`: full set maps to itself, compare least={c}, greatest={a,b,c}. No invented dataflow program. |
| 24 `bridge` / 135–137 | Match the algorithm to the theorem | `state`: recall OUT tuple in product lattice; `map`: whole iteration F from merges/transfers; `conditions`: connect finite domain and monotone F to theorem; `answer`: retain map, bottom→least / top→greatest; require the actual analysis's assumptions before applying conclusion. |

## Element design

| Stable objects | Meaning / encoding | Initial state / evidence |
|---|---|---|
| `out-node-*`, `tuple-slot-*` | OUT values and same values assembled into X; category roles identify coordinates | Three nodes as illustration of source k, pp5–8. Values move, labels stay. |
| `ps-n-0` … `ps-n-7` | Exact powerset elements; shared coordinates and text from lattice.ts | All eight nodes exist; later emphasis changes their outline/fill. Powerset source pp48,85. |
| `ps-e-i-j` | Inclusion cover edges | Higher set adds one element. Edges carry tokens only for the currently explained operation. |
| `operand-a`, `operand-b`, `result` | Selected lattice elements, category-1/category-2; result accent/ok | Result hidden until operand travel/comparison ends. Labels do not disappear while still needed. |
| `iterate-token`, `fixed-comparator` | Current iterate versus arbitrary fixed point | Order ladder is schematic, labels encode exact theorem inequalities. Comparator remains fixed during leastness proof. |
| `s1`, `s3`, `s2`, `in-value`, `out-value` | Original source CFG and its values | Source pp105–110. f₂ input/output pair retained; no guessed statement body. |

## Operation timing and continuity

| Beat family | Objects / operation | Result / cue fraction | Carried forward |
|---|---|---|---|
| Gather (p2) | OUT value labels move to matching tuple slots, one at a time | Tuple name after final arrival; .08/.30/.52 moves, .78 result, active window 3.2s | Same value text and coordinate color through mapping |
| Bound search (p8–9) | Two selected nodes send separate highlights upward/downward; common candidates remain | Candidate highlight .18/.42, extreme selection .68 after both checks | Full lattice geometry stays fixed; selected pair persists |
| Join + transfer (p17) | Two values follow CFG paths to separate incoming slots, become union; union travels through f₂ | Join after arrivals .64; output after traversal .70 of its own state | Node positions, colors and source labels persist |
| Monotone comparison (p18) | Ordered pair passes same g; paired outputs retain left/right identities | Output relation appears after both land, .72 | Pair separation never reverses; no number-line metric implied |
| Proof (p20–22) | Current iterate climbs/descends, existing inequality extended by monotonicity; fixed comparator holds | Each next relation .55, equality .72 after finite-chain argument | Same iterate token, same comparison x; no swapping complete diagrams |
| Question/answer (p6,10,14,23) | Setup held with answer hidden; next state performs check | Result only after counterexample/update, final ≥1.8s hold | Original question operands stay identifiable |

## Ownership, validation and review

Coordinator alone edits index.pmd, kit.ts, lattice.ts, storyboard and progress. Builder A owns scenes 1–8; B owns scenes 9–16; C owns scenes 17–24. Builders do not commit, start services or build. Connected MCP host serves unrelated `flow`; coordinator directly creates the new local document and builds only this lecture. Local output and evidence: `.presmium/course-work/dataflow-analysis-5/`, static port 4496.

Measure source arithmetic/relations with a small script, run presmium check and actual web/slides build, inspect light/dark and desktop/mobile, run the existing five-size and twice-transition tools, inspect motion and reverse seeks, use a fresh cold reader after all builders finish, then export PPTX/PDF. Repository suites are not run. Record actual results and missing observations in reviews/verification.md and the progress record. User AGENTS.md requires commit, push and Changesets release even for examples; it overrides SOP's older “examples only do not release” sentence.

## Review decisions

Final decisions take precedence over the page table above. Page 16 is titled “Specify direction, lattice and transfer”; page 19 is titled “Monotone iteration reaches an extremum”. Page 11 uses `lattice-definition.ts` so it does not overwrite the shared `lattice.ts` drawing module. Definition entity IDs use the suffix `-scene-definition` to avoid collisions with step IDs.

Closed review findings: explicitly disable fill on open proof paths; move the framework conclusion to the left so the lattice remains complete; describe a poset as a set with a partial order; reset hidden product markers before the meet operation; delay fixed-point equality until the return marker arrives; initially hide emphasis frames that animate in. The first reader's findings were checked on the revised frames, and a fresh viewer found no further issues in the final candidate.

Validation completed: document check, real web/slides build, 97 states at five sizes, light/dark rest frames, 97 backward pairs, two passes of all 96 transitions, 54 native timed samples and 540 real-playback samples on six core pages. Details and limits are in `reviews/verification.md`. PowerPoint and PDF use the 97 reviewed browser frames; the PowerPoint includes 97 matching notes. Native export's textual scene fallbacks were rejected after opening its PDF.

Revision after a page-by-page comparison with the PDF (takes precedence over the table where they differ). All scenes now share the kit's sunk cards, soft-filled highlights and body-size lattice labels, with a left card of definitions or proof lines and a right diagram. Concrete source material was brought back where pages had become abstract: the algorithm code (page 1), the iteration table with ⊥ (3), the formal rules of a partial order (5), a check table and the word diagram (6, 11), the source's S={{a},{b},{a,b}} for bounds and join/meet (8, 9), the uniqueness proof lines (10), the coordinate-by-coordinate product example with results (15), the merge values placed on the lattice (17), monotonicity shown on the lattice (18), and the proof lines of existence, leastness and the dual (20–22). Page 4 gained the step `when` for the source's third question. Page 24 marks the two theorem conditions as still to be shown for the algorithm. `verify-facts.mjs` checks the new bounds, the complete-lattice subset, the product order and the monotone pair.
