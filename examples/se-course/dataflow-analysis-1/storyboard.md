# Dataflow Analysis 1 — storyboard

## A. Brief and ownership

English classroom lecture for students who know variables, branches and testing. One document is the editable source; the reading version and browser slides are derived from it. Source: `DataflowAnalysis1.pdf`, 70 pages, Pinjia He / CUHK Shenzhen, with static-analysis slides credited to Yue Li / Nanjing University. Source PDF stays local; source references below are PDF page numbers.

User requirements: (U1) follow `examples/se-course/SOP.md`, animation rules and accepted examples; (U2) plan the whole story and pages before parallel drawing; (U3) use sub agents for separate parts; (U4) record the chosen PDF to avoid concurrent sessions; (U5) coordinate conflicts directly with other sessions. Claim: `progress/dataflow-analysis-1.json`. Other course directories and shared course configuration are outside this task.

## B. Claim and story

**Dataflow analysis reasons before execution by abstracting values and safely propagating them through a program's control flow.**

Opening question: can we detect division by zero before running the program? A perfect general answer is unavailable, but safe approximations are useful. Follow one sign-analysis example from concrete values to abstract operations, warnings, a branch and its merge. Finally name the three choices of a dataflow analysis: data abstraction, transfer function and control-flow handling. Four parts: motivation (1–6), sign analysis (7–11), control flow (12–13), general method (14–17).

The reference is a teaching example, not a template to duplicate. In `testing-basics/scenes/strategies.ts`, a selected input stays identifiable as it moves into the comparison, and later labels arrive after the operation. In `EquivalenceGrid.tsx` and `PairwisePicker.tsx`, questions precede answers and all steps have a readable no-click state. Adapt those operations: preserve a value token as it maps to a sign; carry sign tokens along CFG edges; expose a merged value only after both branches arrive. Reference motion is initially evidenced by source timelines; its timed playback has not yet been compared.

## C. Central pictures and facts

1. **Behavior sets**: fixed true-behavior set, covering may estimate and smaller estimate. Expand or contract the estimate while truth stays fixed. Geometry is illustrative, not measured counts.
2. **Sign pipeline**: concrete expression on the left; sign operation in the middle; abstract result on the right. Constants and program are exactly the source examples.
3. **Branch CFG**: same code and node positions throughout flow/merge/anatomy/design/summary. Source pp.51–54: `x = 1; if (input) y = 10; else y = -1; z = x + y;`. Start at top, true to left, false to right, merge below.

Fixed arithmetic example, pp.40–50: `x=10; y=-1; z=0; a=x+y; b=z/y; c=a/b; p=arr[y]; q=arr[a];`. Concrete `a=9`, `b=0`; sign `a=⊤`, `b=0`, `c=⊥`. Source independently checks each expression; do not claim later statements execute after division by zero. The array length is unspecified: the example checks negative indices, not every out-of-bounds condition. `arr[a]` is a potential negative-index warning from the sign abstraction although concrete `a=9`.

Source convention: `⊤` means unknown sign, `⊥` means undefined result. Do not teach `⊥` as uninitialized or unreachable in this lecture. The source sign arithmetic uses idealized division (`+ / + = +`); do not generalize that rule to truncating machine-integer division. Present the source's sign model, with its arithmetic assumption stated once in the reading version and transfer narration. No operational semantics beyond the source.

Rice's theorem concerns non-trivial semantic properties of general programs. Do not imply every syntactic check or every specific program is undecidable. Do not add theorem proofs. May/must are claims about reported facts: may safely includes possible facts; must safely includes only guaranteed facts. The under-approximation for must facts is not the unsound omission of possible behaviors on the earlier may picture.

## D. Terms, colors and space

| Name | Definition / first introduction | Avoid |
|---|---|---|
| Static analysis | Reasoning about program behavior before execution; page 1 | compile-time testing |
| Sound may analysis | Includes every possible behavior of interest; page 4 | perfect, exact |
| Complete behavior estimate | Contains only actual behaviors; page 4 | conflating with must analysis |
| False positive / false negative | Reported possibility absent from truth / actual possibility omitted; page 4 | swapping the regions |
| Abstraction | Representing concrete values by selected properties; page 7 | execution, simulation |
| Concrete domain / abstract domain | Integers / signs in this example; page 7 | concrete sign |
| Transfer function | Evaluating a statement on abstract values; page 8 | runtime function |
| Control-flow graph (CFG) | Nodes are statements or basic blocks, edges are possible control transfers; page 12 | data dependency graph |
| Merge | Combining incoming abstract information; page 13 | selecting one branch |
| May analysis / must analysis | Facts that may hold / facts guaranteed to hold; page 15 | equating safety with one approximation direction |

Use `scenes/kit.ts` and `data.ts`, coordinator owned. Ink and muted for ordinary structure; accent for current operation; category-1 true behaviors/concrete values; category-2 abstract values/positive branch; category-3 negative branch; warn for potential warnings; danger for demonstrated errors; ok for verified safety. Signs always include text, never color alone. Left→right means concrete→abstract or input→result; CFG top→bottom means program flow. Frame `160 × 76`, readable small text 2.9 units, no SVG IDs or raw colors. Titles fit one line. Body text and source credit are reading-only; slide explanations live in narration.

## E. Common rules

One concept per page; one operation per step. Use GSAP with a full deterministic timeline, 5-second state durations from `index.pmd` (operations use the first 64%; final 36% holds the result), movements 0.4–0.9 seconds, result held at least 1.5 seconds. Do not replace persistent objects with duplicate diagrams. Initialize later content hidden before adding tweens; no onUpdate/callback state. No CSS animations. Every step must work directly and backwards. Questions precede answers. No generated voiceover. Reading prose explains the same claims and names source page ranges. Facts, layout, runtime and explanatory motion are reviewed separately.

## F. Files and workflow

Coordinator alone edits `index.pmd`, `kit.ts`, `data.ts`, this storyboard and the claim. Three builders own their named scene files; they read this storyboard and the shared kit before drawing. They do not build, start services, commit or change other files. New source documents may be created directly because the connected MCP host serves an unrelated workspace. Build only this lecture; use a separate output under the ignored `.presmium/course-build/dataflow-analysis-1/` scratch and static port 4483. Verify with existing slide/transition tools, native captures if available, a fresh cold reader, and numeric checks. Do not run repository test suites.

## G. Page and operation tables

Each row lists stable states in exact order. Each semicolon separates a state. The core operation completes before the result is revealed; labels persist unless explicitly replaced. State titles are semantic IDs, not slide positions.

| # / scene / source | Page claim | State → rest frame and operation | Narration purpose |
|---|---|---|---|
| 1 `before-running` / 3,5,29,55 | Find errors before running the program | `question`: show `c=a/b`, ask whether zero is possible; `analyze`: move code to analysis lens, reveal pre-execution reasoning; `route`: extend connected route “Why approximate → Analyze signs → Follow control flow” | Introduce static analysis and the question answered by the lecture. |
| 2 `testing-analysis` / 3–4 | Testing observes; analysis reasons | `run`: one concrete run to observed result; `reason`: code through logical reasoning to behavior claim; `matrix`: expand two routes into empirical/analytical × manual/automatic matrix | Manual testing, automated testing, inspection, program analysis. |
| 3 `rice` / 6–12,16 | No exact decider handles every program | `wish`: program/property to yes-or-no box; `scope`: expose semantic/non-trivial/general-program conditions; `limit`: stop the universal exact route and retain useful-approximation route | State Rice's theorem carefully; r.e. means Turing-machine recognizable. |
| 4 `behavior-sets` / 13–19 | Soundness keeps every possible behavior | `truth`: reveal fixed true behaviors; `sound`: expand estimate around all truth; `complete`: contract estimate inside truth, expose missing region; `tradeoff`: return covering estimate, highlight false-positive region and soundness preference | Define sound, complete, false positives and false negatives in the source's behavior-set convention. |
| 5 `safe-cast` / 20–23 | A safe cast must cover both assignments | `assign-b`: `a.fld` receives B; `assign-c`: a possible C assignment enters same field; `unsound`: follow only B, show unsafe “safe cast” conclusion; `sound`: restore both candidates, warn cast to B is not safe for all possibilities | B and C extend A; the branches feed a later cast, not a fixed sequential execution. |
| 6 `precision` / 24–28 | Keeping branch conditions costs more precision | `question`: fixed source `if(input) x=1; else x=0;`, ask x; `paths`: true→1 and false→0 stay paired; `merge`: move both values into `{0,1}`, drop pairing, compare precision/cost | Both are sound; merged result loses input/value relation. Correct title nuance: precision costs more analysis effort. |
| 7 `abstraction` / 29–33 | Many integers share one sign | `values`: concrete 1000,1,−1,0; `signs`: move each token to +,−,0; `unknown`: conditional ±1 maps to ⊤; `undefined`: `w/0` maps to ⊥; `domain`: retain five abstract symbols and concrete→abstract mapping | Define abstraction and both domains, then unknown and undefined. |
| 8 `addition` / 34–38 | Transfer functions compute on signs | `statement`: highlight `a=x+y`; `same-sign`: carry + and + operands into operator, reveal +; `zero`: carry 0 and 0, reveal 0; `mixed`: show concrete positive/negative pairs whose sums differ, merge outcomes into ⊤ | Define transfer function; source arithmetic assumption. Include −+−=− as held side reference after same-sign. |
| 9 `division` / 35–39 | Division by zero is undefined | `question`: show numerator/denominator signs with empty output; `nonzero`: +/+→+, −/−→+, +/−→−; `zero-numerator`: 0/−→0; `zero-denominator`: ⊤/0→⊥, mark denominator then result | Denominator causes error; do not call ⊥ unknown. |
| 10 `worked-signs` / 40–46 | Signs propagate through the example | `constants`: highlight x,y,z source lines and carry +,−,0 to sign column; `a`: transfer x+y to a=⊤; `b`: transfer z/y to b=0; `c`: point to b as denominator then c=⊥; `indices`: follow y and a into independent negative-index checks, retain results | Preserve program lines and sign table; p and q values themselves are not inferred as signs. |
| 11 `warnings` / 47–50 | An unknown sign can create a false alarm | `question`: ask which three source warnings are definite; `division`: c has zero denominator; `negative`: arr[y] has −1; `false-positive`: expose concrete a=9 against abstract a=⊤ at arr[a] | Two genuine issues and a possible negative-index warning; explain why information loss causes the third. |
| 12 `control-flow` / 51 | Branches become paths in a CFG | `code`: show original branch code; `nodes`: map statements to fixed nodes; `edges`: draw true-left, false-right and converging edges in causal order | Define CFG; keep its exact geometry for subsequent pages. |
| 13 `merge` / 52–54 | Merging keeps both incoming possibilities | `branches`: y=+ left, y=− right; `travel`: tokens follow their edge to one join, no result yet; `joined`: after arrivals reveal y=⊤; `use`: transfer x=+ and y=⊤ to z=⊤ | Join loses distinctions; avoid all-path enumeration. |
| 14 `anatomy` / 55–61,64–68 | Dataflow analysis has three moving parts | `data`: signs next to existing CFG; `transfer`: node x=1 converts to +; `flow`: sign token traverses edge; `join`: merge two signs and label control-flow handling | Tie abstraction, transfer function and control-flow handling to specific objects, not three disconnected cards. |
| 15 `may-must` / 62–63 | Safety depends on the question being asked | `question`: two branch fact sets with common and branch-specific facts; `may`: move all possible facts into union, safe over-approximation; `must`: retain common guaranteed facts, safe under-approximation | Fact tokens are a labelled illustrative set picture, not another source program; distinguish behavior coverage from guaranteed facts. |
| 16 `design-analysis` / 64–70 | Choose the data and the propagation rules | `question`: program/CFG with three unfilled rule slots; `abstract`: fill data with +,−,0,⊤,⊥; `transfer`: operate on one node + + +=+; `merge`: bring + and − branches to ⊤ at join | Answer each design choice using the running example; do not introduce reaching definitions, the subject of lecture 2. |
| 17 `summary` / 27–29,63,69–70 | Abstract values, then propagate them safely | `recall`: same concrete values map to signs; `propagate`: same CFG carries signs through node and join; `conclude`: retain diagram plus “Abstraction + safe approximation” | Re-answer opening question: useful warnings before execution, with precision/cost tradeoff. |

## H. Review decisions

- Planning: title for page 6 must be “Precision costs analysis effort”; source does not say that keeping branch conditions costs precision.
- Planning: `⊥` and truncating division caveats follow source conventions; page 10 does not assign `⊥` to arr[y]/arr[a] because array element values and runtime continuation are unspecified.
- Planning: no external source images needed; all teaching figures are redrawn SVG with source credits in the reading version. Decorative slide art is omitted.

## I. Evidence and progress

Pending: scene implementation, numeric check, document check/build, desktop/mobile and light/dark rest frames, transitions twice, timed motion capture, fresh-reader review. Claims must be updated with actual observed results, not inferred from code.

- Integration: the three illustrative mixed-sign sums 10+(−1)=9, 1+(−1)=0 and 1+(−10)=−9 are accepted mathematical illustrations, labelled once on screen.
- Integration: Truth label moved to y=22 to clear the smaller estimate ellipse. All states use 5 seconds, with the final 1.8 seconds reserved for reading; active movement timing remains 3.2 seconds.

### Cold-read round 1 — resolved findings

- High: May/Must tokens were covered by the later output rectangle. Draw output background before all tokens.
- High: summary token selector `su-negative` also selected the CFG negative node. Use `su-negative-token`; hide orphan source guides after the tokens move.
- Medium: remove the empty Possible results heading after the sign tokens move; keep their distinct symbols readable in a three-row stack until they fade into the unknown summary.
- Medium: separate the division rules with a semicolon. Low: show Idealized arithmetic on that page, specify Turing-complete setting in the Rice narration, and introduce the term may only on page 15.
- Internal fact/layout review: color all four marked concrete behaviors outside the smaller estimate as omitted behaviors; not only the farthest two points.

All fixes require a new build, affected-page captures and final transition checks before acceptance.

- Final runtime review: removed decorative stroke-width pulses on abstraction/addition/division after direct-versus-backward captures showed cached stroke widths. Numerical symbols and positions were unchanged. Division title shortened to one line.

### Final acceptance

- Facts: all 70 PDF pages read as text and page images; source ranges retained on every reading page. `node verify-facts.mjs` recomputes a=9, b=0, the three mixed-sign outcomes and branch z values 11/0.
- Layout: 63 states × five slide sizes, zero errors and warnings. The shortened division title and final changed scenes were rechecked at all five sizes; final fit is at least 0.987395. Full light/dark rest frames inspected; reading version seen at 1280 and 390 widths in both appearances, no horizontal overflow or runtime errors.
- Runtime: document check zero findings; source CLI web/slides build succeeds; layering check passes. 62 forward changes checked twice, with changed pages rechecked after revisions; both final scope-composed reports have zero errors and zero unexamined changes. Operand/provenance copies intentionally overlap when departing; only those inspected moving copies carry `data-behind`.
- Reverse arrival: 62 direct/backward frame pairs checked. After decorative stroke pulses were removed, no content or position difference was found. Raw raster differences remain in at most 51 of about 749,000 pixels above channel-difference 8 (less than 0.007%); exact-byte equality is not claimed.
- Check controls: a deliberately displaced scene produces 26 layout errors; two deliberately overlapping labels produce two transition errors. The unchanged check probes are copied to ignored scratch: resting checks request reduced motion, and transition checks allow 4.2 seconds for the preceding state to settle.
- Explanatory motion: an independent reader reviewed all 63 rest frames and narration, six process strips covering 23 states, and original sampled frames. All seven initial findings and two follow-up findings are closed. The final addition/summary strips replace the earlier material for those two scenes. This verifies sampled object operations; continuous playback smoothness and unsampled moments are not claimed.
- Exports: 63-slide PPTX with speaker notes and 63-page PDF generated from actual browser canvas pictures. Reopened both; each PDF page contains its picture and every PPTX slide has notes. PDF pages 1, 30, 50 and 63 opened visually. Outputs are generated files in `dist/`, not another editable content source.
- Not run: repository test suites, Firefox/WebKit, touch input, screen reader, projector/clicker hardware, synthesized voice or narrated video. There are no custom interaction pages requiring two-window interaction testing.
- Parallel work: only this course, its progress claim and its changeset are committed. Requirements uses rank a1, this course a2, Symbolic Execution a3; no document-tree placement conflict.
