# Dataflow Analysis 3: Live Variables

## A. Task and ownership

User: choose one unclaimed PDF, use SOP and animation examples, think through story and page plan first, then dispatch parallel drawing agents. Source PDF: 90 pages, Pinjia He / CUHK Shenzhen, static analysis material credited to Yue Li / Nanjing University. English classroom slides and reading version, teacher narrates. Claim: `../progress/dataflow-analysis-3.json`. Coordinator owns index.pmd, kit.ts, data.ts, storyboard, verification and delivery. Three builders own only their listed scenes. New document can be edited on disk: native MCP host serves unrelated `flow` workspace. No voice synthesis requested.

## B. Story and visual system

Thesis: **A current value must be kept if a later use can read it before redefinition; propagate that demand backwards and iterate until it stops changing.**

Question → value identity → backward may analysis → derive local rules → execute the same rules on the source CFG → loop feedback → convergence → apply to register reuse.

Central pictures: the same old-value token, a block with IN/OUT sockets, and the source's five-block CFG. Labels are short, notes carry explanations. One claim per page. Source's repeated snapshots become states. Reuse the accepted Testing Basics input/filter continuity and Dataflow 1 value propagation: establish an object, operate on it, expose result, hold. Source timelines inspected in strategies.ts, binary.ts and symbolic-state.ts. Reference playback not yet inspected; source inspection is partial evidence, not a playback claim.

SVG 160×76, shared TYPE and ROLE only. Text ≥ TYPE.small=2.9; operations 0.4–0.9 seconds, states default 5000 ms. Last 36% reserved for reading. One state can have sequential semantic operations. No decorative pulse; no CSS animations. Consequence appears after cause. Late elements initialized hidden. One GSAP timeline for every state; direct and backward seeks deterministic. Different pages use path, encoding strip, block pipeline, code scan, CFG/table, comparison, convergence strip: avoid repeating generic cards. Default slide layout, aspect 160/76, existing slide-fit plugin.

Roles: ink labels, muted control flow, accent current demand/focus, category-1 current value, category-2 computed live sets, danger overwritten old value, ok convergence. Category identity and status are separate.

## C. Facts and shared data

Source pp3–7: v live at p iff some CFG path from p uses its current value before redefinition. Register allocation may favor a register holding a dead value. pp8: set of program variables encoded as bits; example generality 100 variables, no need to draw all 100. pp9–15: backward flow, union of successor IN values. pp16–28: six projected-v cases with OUT containing v: k=n → live, k=v → live, v=2 → dead, v=v−1 → live, v=2;k=v → dead, k=v;v=2 → live. These are facts about v, not complete IN sets (k=n also uses n).

use_B: variables read before any definition in B; def_B: variables assigned in B. Source p28 equation IN=use∪(OUT−def), p12 OUT=union successor IN. pp29–33 initialize IN[exit]=∅ and all IN empty, repeat while some IN changes.

Source pp34–90 CFG: B1→B2; B2→B4,B3; B4→B2,B5; B3→B5; B5→exit. Code, variable order x,y,z,p,q,m,k, use/def and computed trace in read-only data.ts. Processing order B5,B3,B4,B2,B1 each sweep. First sweep changes all IN. Second changes IN[B4] only (adds k); OUT[B2] also gains k although IN[B2] stays unchanged. Third changes no IN and stops. Final bits and sets are computed, never retyped in scenes. verify-facts.mjs checks source numbers and six examples. Original diagrams inspected all90 pages as contact sheets; pp25,27,28,34,90 inspected at native resolution. No external facts required.

## D. Terms

| Term | First page / definition | Avoid |
|---|---|---|
| live value | 1–2: current value can be used on some path before being redefined | useful variable, always used |
| dead value | 2: no such path uses the current value | unused variable globally |
| CFG | 3: control-flow graph, edges represent possible next blocks | execution tree |
| IN[B], OUT[B] | 3: variables live immediately before / after B | input data, output result |
| bit vector | 4: one membership bit per fixed variable position | integer value of variables |
| use_B | 7: reads before any definition inside B | all reads |
| def_B | 7: variables assigned inside B | killed variables globally |
| backward may analysis | 3: propagate possible future demand towards predecessors | guaranteed use |
| fixed point | 15: recomputing equations changes no IN set | program termination |

## E. Page/state plan (fixed before delegation)

| # key · source | Claim and states: rest frame → operation |
|---|---|
|1 old-value · 3–7|Keep a value while a future use needs it. `question`: register R holds v=3, future use, ask reuse?; `need`: same value token travels to use, keep; `route`: preview read→propagate backward→reuse, no formal equations yet.|
|2 witness · 3–7|One use before redefinition keeps a value live. `path`: old token at p, future use; `use`: carry token along path to use; `overwrite`: replace intermediate operation with v=2, old token stops; `classify`: live/dead outcomes in two paths; define at first step.|
|3 backward · 9–15|Future demand flows backwards. `cfg`: B with two successors, CFG and IN/OUT definitions; `one`: successor S1 uses v, demands v; `union`: demand follows edge backwards to OUT[B], other successor empty; `direction`: compare forward control arrows with backwards demand arrow.|
|4 bits · 8,34|One membership bit represents each variable. `variables`: fixed x,y,z,p,q,m,k strip; `set`: select {p}; `encode`: carry membership to 0001000, say bit position not value.|
|5 block-effects · 16–23|A block can preserve, create or kill demand. `question`: OUT contains v, IN unknown; `unchanged`: k=n preserves v demand; `read`: k=v adds local demand; `redefine`: v=2 removes old demand; `self`: v=v−1 reads old v before redefining. State values concern v only.|
|6 order · 24–28|Read order decides which value is needed. `question`: two statement orders, answers hidden; `define-first`: v=2;k=v, read uses new token, old dead; `use-first`: k=v;v=2, read uses old token, old live; `rule`: same token trace explains read-before-definition.|
|7 local-facts · 24–34|Compute local reads before definitions. `scan`: B2 source m=k;y=m−1; `first`: k goes to use, m to def; `second`: m is already defined, only y added to def; `sets`: use={k},def={m,y}; compare B3 x=x−3, x in both.|
|8 transfer · 12,28|Remove definitions, then add local uses. `out`: OUT={v}; `kill`: OUT minus def removes token for v=2; `generate`: earlier read restores v for k=v;v=2; `equation`: IN=use∪(OUT−def), OUT=union of successors, operations tied to tokens.|
|9 algorithm · 29–33|Repeat two equations until no IN changes. `initialize`: exit and all IN empty; `gather`: gather successor IN into OUT; `transfer`: remove def/add use produces IN; `repeat`: change arrow returns to sweep, unchanged goes to stop.|
|10 source-cfg · 34–35|A loop makes one sweep insufficient. `blocks`: shared source CFG and code; `edges`: highlight fork,join,B4→B2 back edge; `order`: backward processing order B5,B3,B4,B2,B1, empty exit boundary.|
|11 block-sets · 34|Local facts are computed once per block. `b1`,`b2`,`b3`,`b4`,`b5`: persistent CFG left, highlight current block, right table progressively fills sourced use/def; B2 excludes m from use, B3 includes x in both.|
|12 first-sweep · 35–53|The first sweep propagates future uses. `init`: empty sets, fixed source CFG; `b5`,`b3`,`b4`,`b2`,`b1`: use TRACE snapshots 0–4, right table contains current IN/OUT bits; show token moving from successor then filter/add; `changed`: all five IN changed, another sweep needed.|
|13 loop-demand · 54–62|The loop carries k back into B4. `before`: first sweep B4 IN={y,p}, OUT={p}; `feedback`: k demand from IN[B2] traverses loop backwards to OUT[B4]; `out`: OUT[B4]={x,p,k}; `in`: remove x,q; add y→IN[B4]={y,p,k}, highlight newly added k.|
|14 second-sweep · 54–71|Only B4 gains a new live variable. `start`: first-sweep table; `early`: B5 and B3 unchanged; `b4`: IN[B4] adds k (TRACE7); `rest`: B2,B1 recomputed (TRACE8,9), OUT[B2] gains k but IN unchanged; `changed`: IN[B4] only changed, iterate.|
|15 convergence · 72–89|A full unchanged sweep reaches a fixed point. `sweep`: recompute third sweep in stated order; `compare`: all five IN equal second sweep; `stop`: no IN changes, equations stable, define fixed point.|
|16 result · 90|Read the result at each block boundary. `bits`: final CFG/table bits IN and OUT; `sets`: decode IN[B1]={z,p,q,k}; `register`: m absent from every boundary IN, old m not demanded at entry; preserve distinction m used after assignment inside B2.|
|17 takeaway · 3–7,28–33,90|Propagate demand to decide what to keep. `question`: ask why old x dead at IN[B4] but y live; `answer`: x=4 overwrites old x; q=y uses y; `rules`: successor union→remove def→add use→repeat, connect back to register reuse.|

## F. Element and operation design

| Stable objects | Meaning / encoding | Initial / end state | Basis |
|---|---|---|---|
| old-value / new-value | Same labelled token v=3 / v=2, category-1 / category-2 | old at p; stops at overwrite or arrives at use | pp3–7,16–28 |
| demand-v | Membership obligation, abstract-colour chip v | future use; carried to OUT then IN | pp9–28 |
| block-socket IN/OUT | Entry/exit live sets, fixed positions | unknown/empty; derived set | p12,p28 |
| variable-bit-i | Fixed variable position and membership square | blank membership; 0 or1 | p8,p34 |
| g-B1…B5,g-loop | Source CFG, shared geometry in kit | same throughout pages10–16 | pp34–90 |
| trace-row-B | Running IN/OUT pair, fixed right-panel table | previous sweep; selected TRACE snapshot | data.ts |
| k-demand | k's membership at B2, same chip in loop demonstration | B2 IN → B4 OUT → B4 IN | pp59–62 |
| sweep-status | Which IN changed | all5 → B4 → none | pp53,71,89 |

| Semantic beat | Operation and timing | Result / hold | Continuity |
|---|---|---|---|
|use/overwrite|0–20% establish path;20–40% move old token;40–60% read or block; by64% verdict|hold last36%|old token persists, new token distinct|
|local facts|highlight statement; transfer its RHS token into use unless defined; LHS into def|show resulting sets after transfer|same code, same fact cells|
|transfer|OUT tokens to def-filter; remove matching token; carry survivors; add use tokens|IN appears after token arrivals|tokens retain names and category|
|CFG sweep|highlight block and successor; demand moves backwards along selected edge; right row replaced after prior row fades out|hold correct snapshot|graph position unchanged, table row identity stable|
|loop feedback|k leaves B2 at20%, follows loop to B4 by45%, OUT appears; next state filter x then add y|IN[B4] adds k, holds|same k chip follows loop and remains in set|
|convergence|sweep cursor visits B5,B3,B4,B2,B1; compare old/new rows, show equality|stop appears after final comparison|same table, no decoration|

## G. Verification plan

Coordinator builds only this document into ignored .presmium/course-build/dataflow-analysis-3, serves on4485. Existing five-size slide checks; transitions twice; all rest frames light/dark; direct/backward; timed core operation samples and fresh independent cold reader; fact replay; PPTX/PDF each teaching state with notes. No repository tests. Any unobserved coverage reported honestly.

## H1. Integration review decisions

These decisions supersede the corresponding details above. The final source contains 17 pages and 68 steps.

- The shared CFG now includes its B5→Exit edge and reads block code directly from `BLOCKS` in `data.ts`. Geometry and facts have one owner.
- Algorithm step `repeat`: the arrow from transfer to the change decision points left. The loop return and its label occupy separate channels.
- Second-sweep `rest`: complete the B2 update, remove its operation panel, then focus B1 and show B1's unchanged transfer result. The final highlighted block and explanation match.
- Takeaway `question`: ask whether the incoming x/y are live without stating the final set or answer. Reveal both in `answer`.
- Cold read: all 136 v1 rest frames and 63 timed samples were reviewed against their matching source/bundle. No factual or terminology contradictions were found. The operation members in the two sweep scenes are changed from anonymous dots to variable-labelled chips, including the backwards demand packets. The selected variable's identity remains visible through removal/addition.
- Backward OUT label is separated from its token. Witness source assignment text leaves before its replacement value chip fades in and returns after that chip moves away. Local-fact chips travel through an empty channel rather than covering source statements.
- V2 source review independently approved the repaired arrows, data ownership, deterministic timelines, member initialization, and `use∩def` regeneration. A fixed point is defined in convergence's first narration step, where the title first uses it.
- Reverse-navigation probe found GSAP CSS strokeWidth rounding the bit cell's .35 line to 0 on reverse (forward .9 became1). `bits.ts` now tweens the SVG `stroke-width` attribute directly. This is verified through computed browser styles and direct/backward captures, rather than treated as raster noise.
- The reverse-navigation repair required a rebuilt bundle while the first transition scans were still running. Those partial scans are retired. The final candidate gets two fresh full transition scans after rebuilding and freezing; no mixed-bundle result is accepted.

## H2. Final mechanism review

This section supersedes H1 where counts and details differ. The lecture now has 17 pages and 72 steps. Convergence has seven states: B5, B3, B4, B2, B1, comparison, stop. Each third-sweep block visibly reapplies the transfer instead of only receiving a visit from the focus rectangle.

The second independent cold read viewed 136 rest frames and 126 timed frames. Its three P1 findings are resolved by keeping OUT's source member while moving a copy, giving backward demand its own arrow direction while retaining the neutral CFG direction, and enclosing gather/transfer in a per-block sweep with an explicit complete-sweep exit. The two-statement transfer example updates def to {k,v}. The local scan uses separate stationary highlights. Moving copies begin faint while separating from their source. Sweep is defined before use. IN/OUT bit columns each receive an aligned variable header.

The final candidate is rebuilt only after this batch of corrections is complete. Earlier transition scans and capture sets remain draft evidence; delivery uses one newly frozen source/bundle and fresh captures, plus two complete transition scans. The shared SVG type scale is written as user-unit font-size attributes rather than literal CSS pixel values.

Final delivery: 144 rest frames and 154 timed samples were independently read, with no confirmed P0/P1/P2. Two complete real transition scans checked all71changes and each returned0errors/0unchecked. Final reverse pairs total71; remaining raster differences are at most41pixels above8/255 out of748946pixels. PPTX/PDF have72step pages, with72PowerPoint notes; exported PDF was reopened and sampled. Repository test suites were not run.

Workspace export declares web/slides, matching the classroom-course environment. An unused lecture declaration caused a CI provider lookup failure even though the single-document --to web,slides build passed; a scoped workspace build now verifies this composition. This metadata-only correction leaves the scene bundle and all72scripts unchanged. All298pictures were recaptured:265byte-identical and33with maximum channel difference7/255.

## H3. Animation and content revision

This section supersedes the page table (E) where they differ. Page list and step count (17 pages, 72 steps) unchanged.

- `old-value` (pp3–7): register R never empties; a copy of v = 3 travels from point p to `use(v)` before `exit`. Added the register context of p7: all registers full, need one (`All full`, three slots, two holding `…`). `route` is three numbered cards.
- `witness` (pp3–7): both paths end at `use(v)` and `exit`; the redefinition `v = 2` is a statement box on the second path, labelled `redefined before use`. The stopped old value turns danger; the new value (category-2) continues to the read.
- `backward` (pp11–15): source picture restored: P (`v = 3`) → B (`?`) → S1 (`… = v`), S2 (`… …`). `OUT[B] = ∪ IN[S]` formula card (p12). `direction` ends on `IN[B] = {?}` (p14).
- `bits` (p8): general fact `V1, V2, …, V100 → 100 bits` and bit positions 1–7 (bit i from the left ↔ variable i). The set `{p}` stays; a copy carries its membership.
- `block-effects` (pp16–23): source's accumulating answers restored. Left: fixed P/B/S1/S2 picture with `OUT[B] = {v}`; right: four numbered cards, filled one per step and kept. The demand rises from OUT[B]; it crosses B (cases 1, 2), stops at the definition (case 3), or stops and restarts from the read (case 4).
- `order` (pp24–28): cases 5 and 6 numbered after the four cards. The demand rises in its own lane at the right of each block, last statement first; `rule` card: read before any definition in B → v ∈ IN[B].
- `transfer` (pp12, 27–28): the block's code is inside B; `k = v` is inserted above `v = 2` in `generate`. The formula card grows: `IN[B] = ?` → `OUT[B] − def_B = { }` → `use_B ∪ (OUT[B] − def_B) = {v}` → both equations.
- `algorithm` (pp29–33): the source's INPUT/OUTPUT/METHOD listing, one highlighted part per step (initialization, OUT line, IN line, while test with its loop), next to one block B with successor sets rising into OUT[B] and through B into IN[B].
- Iteration tables (`first-sweep`, `second-sweep`, `convergence`): the cell a step changes is marked (accent) for the rest of that step; `changed` marks all IN that changed in the sweep (all five, then IN[B4]); `compare` marks all five IN as equal (ok), kept in `stop` (pp53, 71, 89 highlight the same cells).
- `takeaway`: x and y travel down separate lanes of B4 to their first statement; the answer stays while the five rule cards line up below, ending at register reuse.
- Kept: `cover`, `local-facts`, `source-cfg`, `block-sets`, `loop-demand`, `result`.
