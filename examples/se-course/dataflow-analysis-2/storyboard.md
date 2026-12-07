# Dataflow Analysis 2: where can an assignment still reach?

## A. Brief and ownership

An English classroom lecture for students who have seen sign analysis and a control-flow graph (CFG). Turn the 122-page source `DataflowAnalysis2.pdf` into a browser presentation and matching reading version. Source: Pinjia He, CUHK Shenzhen; slides credit Yue Li, Nanjing University. Instructor narration is English. No synthetic audio is requested.

Author requirements: (R1) follow `../SOP.md`, the animation guidelines and accepted examples; (R2) plan the whole story and pages before parallel drawing; (R3) delegate separate parts to sub agents; (R4) record the selected PDF to prevent simultaneous authors selecting it. Claim: `../progress/dataflow-analysis-2.json`.

Coordinator owns `index.pmd`, this storyboard, `scenes/kit.ts`, `scenes/data.ts`, lab, closing scenes, reviews and exports. Foundation builder owns scenes 1–6. Rule builder owns scenes 7–11. Iteration builder owns scenes 12–16. Never touch other courses, shared workspace settings or another agent's files. Builders do not commit or start/stop services.

## B. Thesis and story

Question: which assignments can still supply a variable at a program point, including after a loop?

Thesis: reaching definitions propagates sets of assignments through a CFG, removes overwritten definitions, unions alternatives and repeats until no output changes.

Story: first ask whether an assignment survives a route; establish program-point states; make the survival rule concrete; encode it as bits and gen/kill; walk the original five-block example through three passes; let the teacher operate the solver; explain finite growth and the stopping condition. Pages 1 and 20 ask and answer the same question. The short recap of static analysis (source pp2–5) remains in reading text; the prior lecture already teaches soundness and sign abstraction. Merge the source's repeated animation builds, preserving the order B1,B2,B3,B4,B5.

## C. Central picture and facts

The original CFG, not a newly invented program, is the running example (PDF pp45–47):

| Block | Definitions | Successors |
|---|---|---|
| B1 | D1: x = p + 1; D2: y = q + 2 | B2 |
| B2 | D3: m = k; D4: y = q - 1 | B3, B4 |
| B3 (right) | D7: x = m - 3 | B5 |
| B4 (left) | D5: x = 4; D6: z = 5 | B2, B5 |
| B5 | D8: z = 2p | Exit |

Entry → B1; B4 → B2 is the back edge. B3 does not return to B2. Direction, D numbering and left/right match the source. All graph drawings import one `cfg()` function. Bits are D1…D8 from left to right (PDF p30); eight bits specialize the source's general bit-vector representation. All derived sets, passes and bit strings are computed from `data.ts`, with independent fact verification retained in scratch.

The original pass order visits B3 before B4. Pass 1 OUT: B1=11000000, B2=10110000, B3=00110010, B4=00111100, B5=00111011. Pass 2 changes only B2=10111100 and B3=00110110. Pass 3 changes no OUT. At convergence IN[B2]=11111100 (already obtained in pass 2 and unchanged in pass 3); IN[B5]=00111110. Do not confuse these with OUT.

Scope (PDF p24): intraprocedural, variables without aliases. Entry OUT is ∅ in the main solver. The dummy undefined-definition example (p28) uses a different boundary condition and stays separate, labelled illustrative when redrawn. Main-example bit vectors never acquire dummy definitions.

## D. Names, colour and space

| Term | Definition / first page | Avoid |
|---|---|---|
| definition | an assignment to a variable / 1 | value, use, declaration as substitutes |
| program point | position immediately before or after a statement / 2 | instruction as a synonym |
| IN / OUT | incoming / outgoing abstract state / 2 | mixing facts and concrete values |
| data-flow value; domain | abstraction at a point; its possible values / 3 | calling a concrete state the domain |
| transfer function | mapping for a statement or block / 4 | transformer, rule as a new name |
| reaching definition | assignment survives along at least one path without redefinition / 1; formal path criterion / 6 | all-path guarantee |
| gen / kill | generated definitions / overwritten definitions / 8 | deleting variables |
| union | retain definitions from any predecessor / 9 | intersection |
| fixed point | recomputation changes no analysis result / 16, formally 19 | runtime loop termination |

Tokens in `kit.ts`: accent=current focus or travelling fact; category-2=definition facts; danger=killed definition; ok=retained/generated result; muted=inactive structure. Colour is reinforced by D labels, edges and set membership. Input above, output below; source branches left/right as shown above. SVG stage 160×76, small type >=2.9 units; main graph on iteration pages stays in the left 90 units (orthogonal edges, block names right of the boxes as in the source, statements at body size); details start at x 92. No raw colours or SVG ids. Same coordinates across iteration pages are intentional to preserve object identity; the first eleven pages vary between paths, pipeline, sign table, reversed arrows, block composition and bit strip.

## E. Motion and reference rules

| Reference | Object / operation | Carry into next beat | Adaptation |
|---|---|---|---|
| `../dataflow-analysis-1/scenes/kit.ts` and sign-transfer scenes | symbolic facts travel through statements, cause precedes result | same sign chip and program position | carry D tokens along edges before revealing the new set |
| `../symbolic-execution/scenes/next-input.ts` | marker follows code then exposes evaluated branch | program remains fixed | move block focus before changing IN/OUT |
| `../testing-basics/scenes/strategies.ts` | graph builds one relation at a time | existing graph elements | draw merge routes separately, then show union |

Timeline source inspected before production; timed reference and new timed operation review are performed during verification. Source inspection alone does not establish a visual pass.

Rules: one step adds one conceptual change; setup → operation → result → hold. Durations 5000 ms per scene state, explanatory moves 400–850 ms, last ~35% held. Use fractions of `durations[k]`; never override durations in a scene. Direct and backward seeking reconstruct exact states. Initial opacity is set before timeline construction. No opacity crossfade of competing text in the same coordinates: finish removing the old text before showing replacements. Treat a token operation as the mechanism, not a generic page entrance. In reading view, the final scene is accompanied by formal explanatory paragraphs; full sentences belong there or in narration.

## F. Elements and operations

| Stable object | Meaning and encoding | Initial state | Evidence |
|---|---|---|---|
| cfg-b1…cfg-b5 | original statements in shared fixed geometry | all blocks present; current block outlined | pp45–47 |
| cfg-edge-* | original control-flow alternatives | neutral paths | p45 |
| fact-d1…fact-d8 | one definition, stable D label | in its source set or block | pp29–30,45 |
| incoming / kill / survivor / outgoing trays | transfer stages | input visible, output held back | pp32–35 |
| bit-i | membership of Di, left to right | 0 at initialization | pp30,47,49 |
| block-focus | block currently recomputed | B1 | pp51–106 |
| pass-readout | whole completed sweeps | 0 | pp49–107 |

For each step below, establish its listed input first, perform the named operation in the first 65% of the state, expose the listed result only after that operation, then hold. All preceding relevant objects persist. Page cuts intentionally reset detail while preserving central graph position. Instructional labels may appear with the operation; conclusions may not appear before the question step.

## G. Page and state plan (locked before delegation)

| # / scene file | Title | Ordered states: resting picture; operation | Source pages |
|---|---|---|---|
| 1 `question.ts` | Which assignment can reach this point? | `assign`: D1: x = p + 1, point q with a question mark, upper route; `survive`: D1 follows the upper route into q; `overwrite`: lower route through D5: x = 4 appears, D1 stops and is killed there, then D5 continues into q | 25–27,45 |
| 2 `points.ts` | Every statement has an IN and an OUT | three panels as in the source: `before`: state on the program point above s1; `transform`: state passes s1 to OUT; `sequence`: IN[s2] = OUT[s1]; `branch`: s1 → s2, s3, IN[s2] = IN[s3] = OUT[s1]; `join`: s1, s3 → s2, IN[s2] = OUT[s1] ∧ OUT[s3], meet ∪, ∩, … | 7–10 |
| 3 `values.ts` | A data-flow value summarizes possible states | `concrete`: source sign example; `abstract`: replace concrete values with signs; `domain`: signs +,−,0,⊤,⊥; `constraints`: transfer functions (statements) and flows of control | 11–15 |
| 4 `directions.ts` | The analysis chooses a propagation direction | `forward`: IN→s→OUT, OUT=f(IN); `backward`: OUT→s→IN, IN=f(OUT); `rd`: reaching definitions selects forward | 16–17,36 |
| 5 `blocks.ts` | A block composes statement transfers | `sequence`: s1,s2,sn; `boundaries`: block endpoints; `compose`: fB=fn∘…∘f1; `merge`: predecessor outputs combine, IN[B] = ∧ OUT[P] | 18–22 |
| 6 `reaching.ts` | One surviving path is enough | `definition`: definition d, target q; `clear`: d reaches q on clean route; `killed`: other route redefines same variable; `undefined`: separate dummy-definition example detects possible use before definition | 24–28 |
| 7 `bits.ts` | One bit records one definition | `definitions`: D1–D8 cards with statements; `membership`: D1,D3,D4 outlined, others dimmed, S = {D1, D3, D4}; `encode`: strip of eight cells, members flip to 1, 10110000; `union`: OR with 00111100 gives 10111100 | 29–30,45,57 |
| 8 `transfer.ts` | Assignments generate and kill definitions | `incoming`: B3 input D1,D3,D4; `kill`: remove D1; `gen`: D7 enters same output tray; `equation`: OUT=gen∪(IN−kill) | 31–35,59 |
| 9 `union.ts` | A merge keeps facts from either path | `left`: B4 output; `right`: B3 output; `union`: combine into IN[B5]=00111110 | 36–38,63–64,102 |
| 10 `genkill.ts` | Summarize each block before iteration | `b1`: gen/kill B1; `b2`: B2; `branches`: B3 and B4; `b5`: B5 | 32–34,45 |
| 11 `algorithm.ts` | Repeat until every OUT set is stable | `boundary`: entry OUT=∅; `initialize`: all OUT=∅; `sweep`: visit B1…B5, merge then transfer; `repeat`: changed OUT repeats sweep | 39–44 |
| 12 `cfg.ts` | Eight definitions flow through five blocks | `program`: source CFG beside the do-while source code (p46); `order`: B1,B2,B3,B4,B5 focus route; `initialize`: empty OUT bit rows | 45–49 |
| 13 `first-pass.ts` | The first pass carries facts toward the exit | `b1`: 11000000; `b2`: 10110000; `b3`: 00110010; `b4`: 00111100; `b5`: 00111011, merge before transfer | 51–70 |
| 14 `loop-return.ts` | The back edge brings definitions to B2 | bit table OUT[B1], OUT[B4], IN, kill, gen, OUT: `return`: B4 facts ride back edge, OUT[B4] row; `merge`: IN[B2]=11111100; `kill`: D2 struck; `out`: OUT[B2]=10111100, new D5, D6 | 71–77 |
| 15 `second-pass.ts` | The second pass adds only new facts | `b2`: B2 adds D5,D6; `b3`: B3 adds D6; `b4`: B4 unchanged; `b5`: B5 unchanged | 78–88 |
| 16 `fixed-point.ts` | The third pass changes no OUT set | `start`: completed pass2 snapshot; `check`: focus traverses all five; `in`: B2 IN stays stable with OUT; `stable`: all OUT unchanged, final analysis | 89–109 |
| 17 component `ReachingLab.tsx` | Predict the next block, then run it | `predict`: teacher starts at zero, Next block; `loop`: auto baseline completed pass1, back-edge focus; `fixed`: auto baseline converged, reset available | 39,45–107; controls are a new teaching aid |
| 18 `growth.ts` | The analysis grows within a finite set of facts | B3 as the block S: `fixed`: gen D7, kill D1, D5 fixed; `survive`: the pass-2 additions D5 (killed) and D6 (survivor); `grow`: OUT[B3] after passes 1–3 (00110010, 00110110, 00110110), D6 column 0 → 1, never shrinks; `finite`: 8 facts | 110–118 |
| 19 `stopping.ts` | Stable OUT sets make another pass redundant | algorithm code with notes beside its lines: `out`: while condition, no OUT changed; `in`: IN’s will not change if OUT’s do not change; `fixed`: OUT’s will not change if IN’s do not change, reach a fixed point | 119–122 |
| 20 `summary.ts` | Track definitions through the CFG | `path`: original question answered; `rules`: union + gen/kill; `solution`: iterate to stable sets, main solver's scope | 25–28,36–39,107,122 |

## H. Review and verification

Production complete; final verification is recorded in `reviews/verification.md`.

1. Independent code review found three state markers travelling beside their operation nodes. They now follow the drawn IN → statement → OUT paths. A fourth marker in the undefined-use example was aligned with its arrow. Direct timed runtime measurements closed the findings.
2. Native images revealed that the union background covered the arriving tokens. Drawing order was fixed. A further review moved the repeated D3/D4 contributions out before their labels could overlap. The predecessor vectors now remain visible while their contributions move, making union non-consuming.
3. The cold reader identified the ambiguity between an unassigned concrete y and an unknown sign. The trace uses — with an explicit unassigned legend, and the narration distinguishes the trace's ⊥ from ⊤. Meet is defined on its first occurrence. The transfer example is explicitly hypothetical before the complete CFG is introduced.
4. The growth demonstration originally let D1 cross a stationary D6 chip. D6 now moves first, then D1 is killed; the narration follows that order. The cold reader closed this finding after seven new timed samples.
5. Whole-vector replacement uses GSAP TextPlugin to preserve leading zeroes. Live measurements and arbitrary/backward seeks read B3's `00110110` correctly.
6. Long headings were shortened; the final title audit measures one line on all twenty pages. The recap title is `Track definitions through the CFG`.
7. A fresh reader reviewed all 74 rest frames and 57 timed operation frames, reconstructed all three sweeps and correctly predicted that B3's second sweep gains only D6. All five cold-read issues were closed against revised source-matched captures. The review did not watch a continuous narrated video.
8. PPTX/PDF delivery uses the verified native browser pictures with the step narration as notes. The CLI's draft PPTX rendered scene fallback text, so that draft is not a delivery artifact. The editable authority remains the sole `index.pmd`.

9. Animation revision (takes precedence over earlier rows): the shared CFG is drawn larger with orthogonal edges; `question` uses D1 and D5 on two routes; `points` gains the source's branch panel and the equations IN[s2] = OUT[s1], IN[s2] = IN[s3] = OUT[s1], IN[s2] = OUT[s1] ∧ OUT[s3]; `cfg` shows the do-while source next to the graph; `bits`, `transfer`, `loop-return`, `growth` and `stopping` were rebuilt to the rows in G; killed tokens are struck through rather than covered by a cross. In `growth`, D6 passes first and D5 is killed afterwards so the two never cross.

The source was selected and independently planned before the three builders were dispatched. The author's explicit autonomous, parallel-production request supplies the production decision; internal representative-page and cold-read reviews were used without adding an approval pause. Repository test suites were not run.
