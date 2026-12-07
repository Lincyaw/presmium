# Symbolic Execution: production storyboard

## A. Brief and ownership
English classroom lecture for software-engineering undergraduates who know branches, functions and testing. Browser slides are the primary delivery, with an English reading version and speaker notes from the sole index.pmd. Source: SymbolicExecution.pdf, Pinjia He, CUHK Shenzhen, 90 pages. Source images were read in page order; repeated snapshots become steps, not duplicate pages.

Author requirements: (1) “参考…examples/se-course/SOP.md和制作动画的准则和已有的例子”; (2) “一开始要先思考一下整体故事怎么呈现、页面怎么规划…规划完了之后再…sub agent 并发…绘制”; (3) choose one PDF and record progress to avoid other sessions; (4) direct session communication is authorized for conflicts.

Only this document directory and progress/symbolic-execution.json belong to this task. The coordinator owns index.pmd, scenes/kit.ts, this storyboard and the interactive PathLab. Three builders own distinct scene groups. No builder commits, builds or starts services. Scratch and output: .presmium/course-work/symbolic-execution/. Preview port: 4482. No speech synthesis or lecture-video production is requested.

## B. Thesis and story
A concrete execution supplies a path; symbolic constraints describe the inputs that follow it; changing a feasible branch constraint supplies the next test. Concolic testing combines both views, while hybrid testing alternates random depth with local systematic exploration.

Question: how do we choose the next input to reach a different program path?
ABT: tests execute only selected paths, but blindly choosing inputs misses difficult branches; therefore collect path constraints, solve for new inputs, and combine exploration strategies when program state or solver limits intervene.

Four acts: concrete problem and constraint language (1–4), symbolic engine (5–9), concolic execution including a classroom exercise (10–18), hybrid testing and transfer (19–24). Page 1 shows the three methods as the route through the lecture, with the concrete question first. Keep original English throughout.

## C. Central objects and reference analysis
| Reference passage | Object / operation | Space and continuity | Adaptation |
|---|---|---|---|
| Testing Basics strategies scene | fixed input grid; strategy selects specific inputs before count changes | grid persists, panels open in causal order | keep code fixed; move current-line marker; update constraints after the branch |
| Testing Basics test-steps scene | chain grows one decision at a time | earlier nodes stay, only current node accented | concolic loop carries the generated input back to the same execution entry |
| Testing Basics EquivalenceGrid | teacher predicts an outcome then sees it | selections remain attached to the same cells | PathLab lets teacher choose x,y and see actual branch outcomes |

Reference source timelines inspected; timed reference playback remains to be checked during local preview. Central program from pp15,19,29–40: foo(v) returns 2*v; z=foo(y); if(z==x) if(x>y+10) ERROR. Inputs and symbolic names never change between these pages. Code sits left (x=2..65); state/constraints at right (x=74..158). Trees flow top to bottom; true left / false right whenever both branches appear. A new page is an intentional cut; same code keeps position and wording.

## D. Terms, colour and type
| Term | Definition / first page | Avoid |
|---|---|---|
| concrete execution | executing a program with specific input values /1 | real execution |
| propositional formula | Boolean formula built from propositions with NOT, AND, OR /2 | expression used for every kind of formula |
| literal, clause, CNF | variable or negation; OR of literals; AND of clauses /2 | undefined CNF |
| SAT | whether a Boolean formula has a satisfying assignment /3 | SAT as arithmetic solver |
| SMT | satisfiability modulo theories, such as arithmetic and arrays /4 | SAT/SMT interchangeably |
| symbolic state | mapping of program variables to symbolic expressions /5 | memory state for constraints |
| path constraint (PC) | conjunction of branch conditions for one path /5 | path condition as a second name |
| symbolic execution tree | tree of paths produced by symbolic branches /6 | control-flow graph |
| SAT / UNSAT | a satisfying assignment exists / none exists /3–4 | UNSAT means no bugs |
| concolic testing | simultaneous concrete and symbolic execution /11 | hybrid as a synonym |
| concretization | replacing a symbolic expression with its observed concrete value /14 | solving a hash |
| false negative | an existing error is missed /15 | a proof of safety |
| hybrid concolic testing | alternating random testing with concolic testing from saved states /21 | a new solver |

Colour tokens: ink=labels; muted=context; accent=current line / emphasis; category-1=concrete input; category-2=symbolic expression; ok=feasible/reached; danger=error/infeasible; warn=solver difficulty. Always also write labels. TYPE small=2.8, body=3.2, lead=4.2, big=7 in 160×76 SVG, no student text below small. CSS uses tokens, SVG geometry uses viewBox units. No fixed SVG IDs. Keep English headings on one line.

## E. Common production rules
1. Only keywords, code and equations on screen. Full explanations in narration; reading paragraphs only on web.
2. Each step changes one causal fact. Build setup → operation → result → hold. Move 0.4–0.9 s; reveal result after operation; authored duration 3400 ms per state.
3. GSAP whole-page timeline, no callbacks/timers or state read during build. Scope queries under root. Hide late objects immediately with gsap.set; fromTo uses immediateRender:false. Return timeline; reversible direct/backward seeking.
4. Reuse kit.ts; no raw colours. Use shared codePanel for the central program. Do not shrink type to fit; shorten labels or wrap.
5. Beat fractions follow narration meaning, usually setup .04, operation .20–.44, result .50–.62, held after .70. Do not copy a uniform entrance as the mechanism.
6. Facts only from the source pages listed below; derivations may be computed explicitly. No invented performance or coverage results. The 4×/2× claim on original p88 is a source claim, not a measured property of our implementation; omit those multipliers.
7. Physical gestures, reader software and non-Chromium browsers are outside observed verification and must be reported as such.

## F. Element and operation design
| Stable object | Meaning / encoding | Initial state | Basis |
|---|---|---|---|
| program, current-line | fixed program and current statement | code shown, marker at entry | pp15,19,29 |
| concrete-x/y/z | numeric execution state, category-1 | 22,7,unset | p29 |
| symbolic-x/y/z | x₀,y₀,2y₀, category-2 | x₀,y₀,unset | pp29–30 |
| pc-first, pc-second | persistent constraint rows | empty | pp31–40 |
| tree-node/edge | feasible execution prefixes | root | pp19–20 |
| next-input | solver assignment moves back to entry | absent | p31=(2,1), p36=(30,15) |
| heap-cell, heap-next | memory cell and next pointer | NULL then cell(634,NULL) | pp55–74 |
| state-machine | state 0→1→2 and COVER_ME | state 0 | pp81–82,87 |
| search-trace, local-region | random descent / concolic local breadth | empty search map | pp80,83–88 |

| Core operation | Path and end state | Trigger / result | Continuity |
|---|---|---|---|
| fork a symbolic branch | line marker reaches condition; edges draw into the same tree | .18 marker, .34 edges, .58 PC rows | code and prior constraints persist |
| solve a new test | negate latest condition; solver connector draws; input chip travels to entry | .15 negate, .35 solve, .60 chip arrives | retained prefix constraints |
| concretize hash | symbolic hash row stays visible, observed numeric output takes its place in query | .26 replace, .56 input assignment | y₀ is fixed to observed y=7 only in the query |
| build heap | NULL becomes non-null cell, data changes, next pointer bends back to same cell | separate states, .18–.60 operation then result | cell position stays fixed |
| hybrid alternation | random trace reaches depth, checkpoint marks that position, local region expands from it, restore resumes there | each state one operation, labels follow | checkpoint dot persists |

## G. Page and state plan (locked before delegation)
Each row lists semantic states in exact order. Coordinator supplies narration and web prose in index.pmd; scene builders implement these pictures. Pages 1–9 builder A; 10–12,14–17 builder B; 18–24 builder C; page13 coordinator.

| # / key / title | Source pages | States: rest picture → operation |
|---|---|---|
|1 next-input · One test follows one program path |12,14–16,29–31| seed: x22,y7 enter fixed program; path: z14 exits first branch; question: show next-input ? and three-stop SE→Concolic→Hybrid route |
|2 formulas · A formula combines Boolean choices |3–4| propositions: “five is greater than three”→true, connectives ¬ ∧ ∨; literals: A, ¬B, ¬C placed where the formula puts them, ¬B bracketed as literal; clause: ∨ and parentheses join them, bracket ‘clause = OR of literals’; cnf: ∧ and (¬D∨E∨F) join, bracket ‘CNF = AND of clauses’, also (A∨B)∧(C) |
|3 sat · SAT asks for a satisfying assignment |5| clauses: (b∨c)∧(¬a∨¬d)∧(¬b∨d); assign: a=false,b=true,c=false,d=true; evaluate: each clause true; model: conjunction true and SAT |
|4 smt · Theories give symbols their meaning |6–11| terms: formula large, ‘satisfiable?’; theories: formula rises, parts underlined in theory colours (arithmetic, array theory, uninterpreted function); substitute: c by b+2; simplify: b+2−2→b, b+2−b+1→3; array: axiom read(write(a,i,v),i)=v gives f(3)≠f(3); unsat: f(3)=f(3), UNSAT |
|5 symbolic-state · Symbolic values describe many inputs |17–18,29–30| concrete: x22,y7,z14; symbolic: x₀,y₀,2y₀; branch: 2y₀=x₀ / 2y₀≠x₀; pc: conjunction of taken branches named PC |
|6 execution-tree · A branch divides the input space |19–20| root: f(x=a,y=b), z=2b, input space undivided; fork: 2b=a / 2b≠a, space cut, (0,1),(5,4),(2,3) in 2b≠a; deeper: a≤b+10 cut, (2,1),(4,2),(−6,−3); error: a>b+10 class (40,20),(30,15),(48,24) reaches ERROR, caption ‘path constraints represent equivalence classes of inputs’ |
|7 queries · Ask whether a branch is feasible |21| prefix: C₁∧…∧Cₙ; true: add K, SAT edge; false: add ¬K, UNSAT edge pruned; test: satisfying assignment becomes test input |
|8 solver-work · Reuse work before asking the solver |22–23| rewrite: x*0→0, x*2ⁿ→x<<n, 2*x−x→x; x<10&&x=5→x=5; x+1=10→x=9; independent: i<j&&i<20&&k>0&&i=20 drops k>0; unsat-cache: i<10&&i=10 no solution, superset {i<10,i=10,j=12} UNSAT; sat-cache: i<10&&j=8 with i→5,j→8, subset i<10 satisfied, superset tries it |
|9 bug-checks · Turn a fault condition into a query |24| division: y=x/z, x,z symbolic, PC f; fork: z=0&&f / z!=0&&f; query: solve z=0&&f → divide-by-zero input; report: one checker per bug: buffer overflow, integer overflow, integer underflow |
|10 obstacles · Symbolic exploration meets practical limits |26| tree: loop on root, ‘Loops / recursions: infinite execution tree’; growth: tree doubles per level, path explosion; models: heap modeling, environment modeling; solver: SMT solver limitations, coverage problem with deep level faded |
|11 concolic-loop · Run concretely and collect constraints |27–28| seed: Concolic = Concrete + Symbolic, seed i runs branches a,b,c; collect: path constraint a∧b∧c; flip: a∧b∧¬c, ‘same decisions’, question ‘Why the last one, not the first?’; solve: SMT solver gives i′, which returns to the seed |
|12 concolic-runs · Negating a branch supplies the next test |29–40| run1: (22,7),z14,2y₀≠x₀; solve1: negate→2y₀=x₀, solve (2,1); run2: z2, first true, x₀≤y₀+10; solve2: prefix∧x₀>y₀+10, solve (30,15); error: z30, both true, ERROR |
|13 path-lab · Predict the path, then run the input |15,29–40| choose: teacher x/y controls and fixed code, defaults22,7; run: display z, route and PC; challenge: request ERROR before reveal; answer: (30,15) and PC. Component owned by coordinator |
|14 concretization · A concrete value can unblock a query |41–49| hash: foo(v)=secure_hash(v), run (22,7) gives z=601…129; stuck: query 601…129==x₀ with symbolic hash; concrete: the observed value flies into the solve box; rerun: x=601…129, y=7 reaches ERROR |
|15 missed-errors · Concretization can miss an existing error |50–54| code: if(x!=y) if(foo(x)==foo(y)) ERROR; path: x22,y7 outer true; query: x₀!=y₀ and foo(x₀)==foo(y₀); replace: 7 and 22 fly in, 22!=7 and 438…861==601…129; unsat: UNSAT, False negative |
|16 heap-input · A new input can change the heap |55–64| null: x236,pNULL passes x>0 then exits; allocate: solver negates pNULL, cell634,NULL; compare: foo236=473 differs634; solve-data: solve x1,data3,p nonnull |
|17 heap-cycle · The next pointer must refer to the same cell |65–74| seed: x1,p→cell3,NULL; prefix: x>0,p≠NULL,2x+1=data; flip: change next≠p to next=p; cycle: arrow bends back to same cell, ERROR |
|18 sage · SAGE applies concolic testing to files |75–76| seed: loop input file→x86 binary→constraints→solve, file of zero bytes; iter1: 52 49 46 46 = RIFF; iter2: ** ** ** 20; crash: strh/strf rows, 75 76 3A marked, media parser crash |
|19 breadth-depth · Search strategies reach different regions |78–80| space: whole computation space; concolic: broad/shallow local rings; random: narrow/deep trace; compare: retain both patterns with labelled breadth/depth |
|20 stateful · A difficult string may lie after easy state changes |81–82| start: state0; first: c=':'→state1; second: c=newline→state2; target: state2 and s[0..3]=ICSE reaches COVER_ME |
|21 hybrid-loop · Alternate random depth with local exploration |83–86| random: pseudo-code bar on ‘while (not saturation) perform random testing’, walk goes deep; checkpoint: bar on Checkpoint, point saved; concolic: bar on concolic loop, rings around checkpoint; restore: bar on Restore, walk continues, ‘Deep + broad search = Hybrid Search’ |
|22 hybrid-example · Random testing reaches the state; solving reaches the string |87| random: code lines 5–6 lit, random chars '$' '&' '-' '6' ':' '%' '^' '\n', state 0→1→2; checkpoint: ~10000 iterations, <1 s, COVER_ME not reached, checkpoint on state 2; solve: s[0]='I', s[1]='C', s[2]='S', s[3]='E'; cover: COVER_ME line reached |
|23 tradeoffs · Use concrete and symbolic information |17,26–27,54,80,86| se: whole tree, KLEE/Cloud9/JPF/Pex; concolic: broad and shallow, SAGE/CREST; hybrid: deep + broad; limits: path explosion and solver limits, false negatives from concretization |
|24 recap · The next input comes from a changed constraint |14,28,89–90| observe: run and record; change: preserve prefix and negate selected branch; solve: compute next input; iterate: rerun, add random exploration when needed |

## H. Review and verification record
Pending: source arithmetic replay; document check and scoped builds; all rest frames in both appearances; five viewport sizes; transitions twice; component interactions and two-window sync; independent cold read. Source 88 quantitative multipliers intentionally omitted: no experimental setup is provided in the PDF. No claims of current SAGE product status: page18 is a historical course example.

### H1. Independent implementation and layout review
This section overrides page titles and controls above; index.pmd holds final wording.
The first scene page explicitly uses the default slide layout, avoiding the viewer's automatic cover geometry.
Long headings were shortened to keep all headings on one line.
PathLab preserves text drafts until a valid integer submission, forwards PageUp/PageDown from focused fields, returns mouse-button focus to the slide, hides controls on the fixed answer step, and stays interactive in the reading version.
Late execution-tree witness groups and state-zero fromTo entrances start hidden, so objects cannot appear before their intended reveal.
Review v1 evidence is retired for the affected pages after these changes; a rebuilt capture set is required.

### H2. Cold read and final adjudication
The independent reader inspected all 97 light rest frames, eight timed strips and four actual-playback strips, retold each page, and predicted valid new witnesses (14,7), (24,12), a self-loop and the target-state sequence.
Corrections: the PC beside seed(22,7) now describes its actual early return; H>17 is an explicit source observation before the hash rerun; the restricted UNSAT example states false-negative risk; H22/H7, uninterpreted functions, instrumented binaries and coverage are defined when used.
The breadth/depth picture is explicitly a qualitative source sketch with downward execution order. The source supplies no matched search budget or universal depth ordering, so the narration states the dependence on program and budget.
The source also leaves the coverage criterion, observation window, target and stopping budgets unspecified. They are identified as search settings rather than assigned invented numbers. Numeric stopping settings remain a teaching choice.
The challenge addresses students and hides source presets. Moving assignment carriers shrink while returning along the diagram margin, preserving old concrete values and code. Focus markers avoid labels, state2 remains visible, and the recap connector stops at the moving input box boundaries.
Phone reading uses readable code and computed output rather than shrinking the exercise SVG.
Verification v2: all97states×5sizes passed with 0errors/0warnings, fit0.987395; 194 light/dark rest frames had no layout findings; two complete passes over96 real step changes had 0errors/0unchecked. Any modified scope is checked again after final rebuild.

### H3. Final acceptance
A second, fresh reader inspected the final97lightframes, eight timed strips and nine live-playback strips. No unresolved P0/P1/P2 findings remained; independent predictions included (24,12), (20,10), (26,13), x2/data5/next=p, and the three-iteration state sequence.
The independent implementation reviewer approved the corrected nine failure moments and eight direct/backward state pairs.
Final checks: document0findings; web/slides builds passed;194light/dark rest frames0layoutfindings; final modified scopes passed five-size checks with fit0.987395 and0errors/0warnings. Two full96-transition passes and two repeat passes over each changed scope all reported0errors/0unchecked.
An explicit foreign-text/visible-carrier gate sampled612moments at100ms intervals and found0intersections. Its control correctly detected the retired SAGE900ms defect. Twenty-four direct/backward rest-frame images were compared, separately from timed playback.
The classroom exercise passed original and additional input pairs, negative character entry, Reset, keyboard Run, PageUp/PageDown from focused fields, pointer focus return, two-window shared values and direct answer arrival. Light/dark desktop640/1280views and390px reading were inspected.
Delivery files derive from the final captured candidate:97-picture PowerPoint with97speaker-note blocks and97-page PDF. The exported PDF's first, middle and final pages were rendered and inspected. The PowerPoint package contains one image per slide and all notes; a desktop PowerPoint application was not exercised.
No test suite was run and no tests were added. Touch hardware, screen-reader software, Firefox/Safari, physical projector/clicker and synthesized voice were not verified.

### H4. Source-code fact correction
A final high-resolution reading of source pp81,82,87 corrected two source transcriptions: the first state guard is c==':', and the string prefix is ICSE with capital I. The state-machine and hybrid-example code, labels, reading text and narration now use those literal values. Earlier cold reads establish comprehensibility, not agreement with the source; the source audit and the corrected-page captures take precedence for these facts.
The source images must be enlarged until punctuation is distinct before transcribing code. Source-backed operator and constant checks are separate from layout, runtime and cold-reader checks.

Independent high-resolution source audit closed: pp19/29 main code and inputs; pp41/49 hash value/guards; p50 hash comparison; pp55/56/59/64 heap code and inputs; pp81/82/87 exact colon, newline and ICSE literals. The latest narration describes the state transition without requiring colon to be the first character of the entire input stream.
Corrected two-page verification:8states×5viewports,0errors/0warnings; two8-transition passes,0errors/0unchecked; actual state-machine replay confirms colon/newline/ICSE reaches the target while an arbitrary character at state0 and the retired prefix do not. The final194rest frames had0layoutfindings. PowerPoint97images/97notes and PDF97pages were regenerated from the corrected candidate; embedded images and notes match that candidate.

### H2. Revision against the original slides
Restored concrete content: p3 proposition example; p7–9 theory mapping and derivation chain; p17/p27 tools; p20 input-space partition with nine input pairs; p22–23 rewriting rules, constraint independence and cache subset/superset rules; p24 checker list; p26 six issues; p76 hex dumps; p86 pseudo-code and "Deep + broad search = Hybrid Search"; p87 random characters, ~10000 iterations, <1 s. Concolic pages share one sheet (scenes/sheet.ts): code, concrete, symbolic and path-condition columns, with values flying between them. hybrid-loop no longer names unsourced settings (observation window, budgets). The hybrid row of tradeoffs has no tool or limit in the source and shows a dash.
