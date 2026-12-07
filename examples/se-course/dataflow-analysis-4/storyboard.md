# Dataflow Analysis 4: storyboard

## A. Brief and ownership

English classroom lecture for software engineering students who have studied reaching definitions and live variables. Deliver browser slides, a reading version, PDF and PowerPoint. Source: `DataflowAnalysis4.pdf`, 75 pages, Pinjia He / CUHK Shenzhen; teaching slides credit Yue Li / Nanjing University. PDF page numbers below are physical pages. Original art is decoration and will not be reused.

User requirements: U1 “参考…SOP.md和制作动画的准则和已有的例子”; U2 “一开始要先思考一下整体故事怎么呈现、页面怎么规划”; U3 “规划完了之后再去让 sub agent 并发的针对每个部分进行绘制”; U4 “已经选择的可以写到进度里…避免冲突”. Claim: `../progress/dataflow-analysis-4.json`. Analysis 2 and 3 belong to other sessions. This session edits only this course, its claim and its changeset.

One coordinator owns `index.pmd`, `scenes/kit.ts`, `scenes/data.ts`, this plan and progress. Builders own only their assigned scene files, never start services, build, commit or change shared files. The connected MCP host serves an unrelated document; create this new document locally and use the source CLI's own author/capture service for verification. No voice generation is requested.

## B. Claim and story

An expression can be reused when every incoming path has evaluated it and preserved its operands; available expressions analysis establishes this guarantee by propagating gen/kill facts forward, intersecting incoming sets and iterating from the universe until nothing changes.

Question: can the final `c = e¹⁶ * x` reuse an earlier result? First follow the expression through a diamond. Then derive the rules that justify reuse. Apply those rules to the original five-block loop and compare this must analysis with the two earlier may analyses. End by answering the opening question through the same two availability conditions. No lattice theory here: that is Analysis 5.

## C. Reference operations and central pictures

| Reference | Meaningful operation | Carry into this lecture |
|---|---|---|
| `testing-basics/scenes/strategies.ts` | A selected object stays identifiable through a comparison | Keep an expression token identifiable as it traverses a CFG edge |
| `testing-basics/components/EquivalenceGrid.tsx` | Question before revealed answer, useful without clicks | Ask whether reuse is valid before showing the guarantee |
| `dataflow-analysis-1/scenes/control-flow.ts`, `merge.ts` | Fixed node positions, facts travel before merged result appears | Use one shared CFG drawing; move input vectors into an intersection before revealing output |

Reference motion is initially understood from source timelines; timed verification remains a separate check. Palette alone is not the reference. All figures are redrawn from the source, not screenshots of full slides.

Central picture D (pp10–23): a diamond, top `a = e¹⁶ * x`; left branch `x = …; b = e¹⁶ * x`; right bypass; bottom `c = e¹⁶ * x`. The left assignment invalidates the old fact; recomputation restores it. Source p16 introduces a temporary `t` on both paths and changes bottom to `c = t`. Later source pp20–23 deletes the recomputation; the fact is absent on the left. Source p22 additionally establishes `x = 3` at the top and reassigns `x = 3` on the left, showing conservative loss of a semantically preserved result.

Central picture L (pp28–65): Entry → B1 → B2 → {B4 left, B3 right} → B5 → Exit, with B4 → B2 back edge. Visit order is B1, B2, B3, B4, B5. Code and vector positions come from `data.ts`. The left/right geometry is copied from the PDF, not inferred from text extraction.

## D. Terms, facts and visual roles

| Term | Definition / first page | Avoid |
|---|---|---|
| Available expression | Evaluated on every path to a point, with neither operand redefined since its last evaluation / 1–2 | already computed as a complete definition |
| Universe U | All expressions tracked in the program / 3 | all values |
| Bit vector | One bit per expression; 1 means included / 3 | decimal numeral |
| gen / kill | Facts produced by a block / expressions invalidated by its assignments / 4 | treating source-code order as irrelevant |
| IN[B] / OUT[B] | Facts before / after block B / 4 | values of variables |
| Meet | Intersection of predecessor OUT sets for available expressions / 6 | union for this must analysis |
| Must analysis | Reports facts guaranteed along every incoming path / 6 | possible facts |
| Fixed point | A full sweep changes no OUT set / 15 | one block unchanged |

Expression order is **p−1, z/5, 2*y, e⁷*x, y+3**. First iteration OUT: B1 **10000**, B2 **01010**, B3 **00011**, B4 **01110**, B5 **01010**. IN[B5] **00010**. Second sweep changes none. Entry OUT **00000**; other OUT initialize **11111**. Source typography is e to power 7 or 16, never an identifier `e7`/`e16` or the product `e*7`.

Use shared `kit.ts`: frame 160×76, minimum text 2.9 units, normal 3.4, heading 4.5. Ink/muted structure; accent current operation; category-1 left route; category-2 right route; ok retained/generated fact; danger killed fact; warn unproved candidate. Always show bit values/text in addition to color. No raw colors, SVG IDs, callbacks that hold semantic state, CSS animations or text squeezing.

## E. Animation rules and element design

Five-second states. Operations happen during the first 3.2 seconds, result held for at least 1.8 seconds. Individual moves 0.4–0.9 seconds. Initialize all future elements hidden before timeline construction. A deterministic GSAP timeline covers every state. Direct, backward and arbitrary seeks must reconstruct the same result. One core change per step, carried objects stay at their positions unless that step operates on them.

| Object IDs / group | Meaning and form | Initial state and continuity |
|---|---|---|
| diamond-top/left/right/join | Source expression evaluations, fixed diamond | Nodes persist; only assignment / expression fact changes |
| fact-left / fact-right | Availability of the same expression on each path | Token travels along the corresponding edge, killed token exits before replacement appears |
| bits-E1…E5 | Fixed expression-to-bit correspondence | Order fixed on all loop pages; filtered bits do not reorder |
| loop-B1…B5 | Original basic blocks | Same shared coordinates and code every time |
| loop-back | B4 → B2 control-flow edge | Highlight before meeting B1 and B4 OUT at B2 |
| loop-vector-* | IN/OUT set at a specific edge | Stable slots; old value fades completely before changed value appears |
| compare-RD/LV/AE | Three analyses | Column order fixed; rows exposed in conceptual groups |

Per-state operations below supply the trigger, result and continuation. At each step's first 10–20% establish inputs; operate next; reveal result only after the last token arrives; final 36% is reading hold. Exact beats may vary to follow the narration.

## F. Page/state and operation plan (frozen before delegation)

States are stable semantic IDs, in exact order. Scene filename equals page ID. Each state includes a static rest result and the operation that leads to it.

| # / page / source | Claim | States: setup → operation → result; continuity |
|---|---|---|
| 1 `reuse` / 3–4,10–16 | When can we reuse an expression? | `question`: source diamond (left block x=…, b=e¹⁶*x; right plain edge), join ringed, “Reuse e¹⁶*x at c?”; `paths`: {e¹⁶*x} appears after the left block, then on the right edge; `guarantee`: both facts meet before c, ring turns ok, two condition labels and Available; `reuse`: a→t at top, b→t on left, c=t at join (p16) |
| 2 `conditions` / 3–4 | Availability needs evaluation and preservation | Two definition cards (1 all paths pass through x op y; 2 no redefinition after last evaluation) above Entry→x op y→p. `evaluated`: result reaches p ✓; `all-paths`: bypass drawn, card 1 red, ✗; `redefined`: x=… drops the result, card 2 red, ✗; `available`: both cards ok, ✓, then p4's use: replace by last result, global common subexpressions |
| 3 `bit-vectors` / 5,28 | One expression occupies one bit | `universe`: five expressions in fixed order; `encode`: move corresponding labels to five fixed slots and reveal 01010; `decode`: highlight slots 2/4, expose set {z/5,e⁷*x}; source uses generic 100-bit example, this encoding uses the worked source program |
| 4 `transfer` / 6–9 | Assignments kill old facts and generate new ones | `input`: IN {a + b} → a = x op y → OUT { }; `kill`: a marked, kill card, a + b moves into the kill card; `gen`: x op y marked, gen card, x op y drops into OUT; `equation`: OUT[B] = gen_B ∪ (IN[B] − kill_B), gen/kill shaded like their cards |
| 5 `paths` / 10–16 | Recomputing restores an available expression | Fact chips at the source's program points, one per step with a ledger on the right: `top` {e¹⁶*x} on both edges out of the top; `kill` x=… turns red, the fact enters and becomes { }; `regen` b=e¹⁶*x turns green, {e¹⁶*x} after the block; `join` both facts meet before c (∩), ring ok; `temporary` t at top and left, c=t |
| 6 `must` / 17–23 | An intersection keeps only guaranteed facts | `missing`: b=e¹⁶*x struck (p20), { } after the left block; `intersect`: IN[B]=∩OUT[P] (p17), { } and {e¹⁶*x} meet into { }, join ✗ (p21); `conservative`: x = 3 tag at top, left x = 3 (p22), still { }; `rule`: truly available vs reported unavailable, must → under-approximation, safe (p23) |
| 7 `initialize` / 24–27 | Start candidates at U and boundary at ∅ | Right: the source METHOD line for line (OUT[entry]=∅; for each B\entry OUT[B]=U; while changes to any OUT occur, for each B\entry IN[B]=∩OUT[P], OUT[B]=gen_B∪(IN[B]−kill_B)); highlight follows `entry`, `universe`, `meet`, `repeat` (OUT line then while line); left illustrations unchanged |
| 8 `cfg` / 28 | Five blocks share one expression universe | `program`: shared loop graph all code; `branches`: trace B2→B3 and B2→B4 then B5; `back-edge`: trace B4→B2 explicitly; `facts`: same graph plus fixed five-expression legend; no availability results yet |
| 9 `local-early` / 28–35 | B1 and B2 produce different facts | Code card + gen/kill bit rows under the five expressions; one statement per step: `b1-input` y=p−1 lit, rows 0; `b1-transfer` kill 2*y, y+3, then gen p−1; `b2-input` B2 appears, k=z/5 gens z/5; `b2-transfer` p=e⁷*x kills p−1, gens e⁷*x |
|10 `local-branches` / 36–39 | Statement order decides each gen set | Same rows: `b3` kill z/5, gen y+3; `b4-kill` x=2*y kills e⁷*x, gens 2*y; `b4-regen` q=e⁷*x gens e⁷*x; `sets` e⁷*x ringed (in both gen and kill), vectors B4 00110/00010, B3 00001/01000 |
|11 `local-exit` / 40–44 | B5 preserves two expression facts | Rows IN, gen, kill, OUT: `input` IN 00010; `evaluate` m=e⁷*x then y=z/5 fill gen 01010; `kill` assigning y fills kill 00101, then OUT 01010 |
|12 `sweep-start` / 28–35 | The first sweep updates B1 then B2 | `initial`: fixed graph Entry00000, all other OUT11111; `b1`: IN00000→OUT10000; `back-input`: B2 receives10000 from B1 and11111 from B4 (still initialized); `b2`: intersection10000→transfer01010, replace both outgoing B2 slots |
|13 `sweep-branches` / 36–39 | The two branches retain different expressions | `incoming`: same graph, B1/B2 updated; B3/B4 incoming01010; `b3`: B3 kill z/5 gen y+3 →00011; `b4`: B4 kill/regenerate e⁷*x and gen2*y →01110; `ready`: tokens 00011 and01110 follow paths toward B5, no joined result yet |
|14 `sweep-join` / 40–46 | The join retains e⁷*x before B5 | `inputs`: show00011 and01110 aligned under five expressions; `intersection`: corresponding bits converge into00010, only fourth survives; `transfer`: B5 yields01010; `sweep`: all OUT results beside graph, changed flag requires another sweep |
|15 `fixed-point` / 47–65 | A second full sweep confirms the fixed point | `back-edge`: B4 OUT01110 travels back to B2; `b2`:10000∩01110=00000 but gen still yields01010; `remaining`: visit B3,B4,B5; all OUT unchanged, IN[B5]00010; `fixed`: show before/after equal for all five OUT vectors, mark “No OUT changes”, retain final graph |
|16 `comparison` / 66–73 | The analysis question determines direction and meet | `domains`: RD definitions, LV variables, AE expressions; `directions`: RD/AE forward, LV backward arrows; `may-must`: RD/LV may, AE must; `meet`: ∪,∪,∩ correspond to possible versus guaranteed facts; RD/LV already defined in previous lectures, briefly recap in narration |
|17 `summary` / 70–75 | Guaranteed reuse follows from every path | Table rows of p73 one by one: `boundary`, `initialization` (AE OUT[B]=U marked), `transfer` OUT/IN = gen ∪ (IN/OUT − kill) with IN→OUT / OUT→IN per column; `reuse`: opening diamond with t, two facts meet before c=t, conditions and forward · ∩ · OUT[B]=U |

## G. Verification and delivery plan

Recompute every bit vector using `verify-facts.mjs`; preserve page references in each reading paragraph. Build/check only this lecture with Node 24.22.3. Existing five-size slide checker, two runs of transition checker, direct/backward captures, full light/dark rest frames, web at 1280 and 390 widths in both appearances. Review actual timed operations and give a fresh agent coherent captures and narration without code/storyboard. Close findings before exports. No repository test suite. No custom interactive component is planned: explicit steps meet the teaching need.

## H. Review decisions

Round 1 cold reader inspected 67 rest frames and five timed intersection frames. Closed: conditions labels now state the violating event; the same-value assignment distinguishes numerical reuse from the analysis’s no-redefinition proof; initialize retains both fixed input vectors; transfer highlight encloses a; bypass label no longer touches its arrow. Internal review also corrected a kill-tray background hiding the moved a+b token, and retained x=… during temporary substitution. Code audit: no blocker/major; “kill x” changed to “Redefine x”.

Round 2 fresh reader inspected all 67 rest frames and corresponding narration. No P0/P1 or numeric/term conflict. Two P2 findings: conditions bypass now returns at x154 into p from the right, avoiding p’s label; shared loop B5 label moves to the block’s left and B3 to its right upper corner, avoiding incident edges. These are presentation fixes, not changes to the source program or the page structure.

The first five-size run found only two wrapped titles causing fit 0.840691. Shortened those titles; the affected 33-state scope passed all five sizes with zero errors/warnings. A deliberately displaced scene produced 59 layout errors. Final runtime/capture evidence follows in reviews/verification.md; no repository test suite or synthesized voice is used.


Final motion review: the right expression fact and the shared bypass label had duplicate classes in reuse/paths. Fact classes are now unique; a full real-DOM audit found no remaining accidental semantic class collision. The paths join uses absolute SVG transforms: right token (78,20)+(−6,30)=(72,50); left (5,48)+(27,2)=(32,50). Both land at the same height before the available result appears.

Live classroom delivery hides captions with `production.defaults.captionVisible:false`, retaining all scripts. A reviewer confirmed that the B5 kill cards, comparison meet row and summary direction labels remain visible during playback. The final output is 67-step PowerPoint/PDF from the reviewed browser canvases. See [verification](reviews/verification.md) for observed results and limits.

Round 3 (animation review against the PDF): the diamond is redrawn after pp10–23 (left block, plain right edge, fact sets {e¹⁶*x} / { } at the source's program points) and shared by reuse, paths, must and summary; conditions shows the two definition clauses and p4's use; transfer shows the gen/kill rules of pp6–9; initialize shows the source METHOD; local pages use gen/kill bit rows; comparison uses the source row and cell names (Set of …, Forwards/Backwards, May/Must); loop code is TYPE.body. Text keeps its spaces (white-space: pre).
