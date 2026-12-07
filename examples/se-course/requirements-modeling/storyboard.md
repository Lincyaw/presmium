# Requirements & Modeling — storyboard

## A. Brief and ownership

English lecture for software engineering students; the teacher advances steps in a browser. Reading text and spoken notes live only in `index.pmd`. Source: Pinjia He, CUHK Shenzhen, *Requirements and Modeling.pdf*, 64 pages, supplied locally by the author. The PDF supplies facts and examples; Testing Basics supplies the visual reference.

Author requirements, verbatim:
1. “参考…/examples/se-course/SOP.md和制作动画的准则和已有的例子…做下一个课程ppt”
2. “一开始要先思考一下整体故事怎么呈现、页面怎么规划，规划完了之后，再去让 sub agent 并发地针对每个部分进行绘制。”
3. “已经选择的可以写到进度里…避免冲突”
4. “如果出现冲突，你可以跟另外的 session 直接进行沟通”

Claimed exclusively in `../progress/requirements-modeling.json`. Only this coordinator edits `index.pmd`, this storyboard, `scenes/kit.ts`, and `scenes/data.ts`. Builders own their assigned scene files; builder C additionally owns `components/IdentifierMachine.tsx` and its CSS. No builder commits, starts services, builds, or edits shared course files. Scratch: `.presmium/requirements-modeling-work/<owner>/`. Coordinator preview port: 4484. Existing unrelated work is preserved.

## B. Story

Question: **How does a user's request become behavior we can check?**
Thesis: Requirements describe what a client will accept; complementary models make structure, collaboration, and event-driven behavior precise.
ABT: A user needs a system and developers must build it, but an informal request leaves decisions unresolved; therefore specify acceptance conditions and choose a model that exposes the relevant decisions.

Three shapes considered: a tour of UML symbols; a waterfall through every development activity; one request acquiring precision. Chosen: **one request acquiring precision**, because the library example in source pp.32 and 52 links external intent to object collaboration. The final identifier example transfers the same idea to a checkable FSM. The turn occurs at page 18: static relations become messages ordered in time.

Central pictures: (1) a system boundary with inputs, outputs and constraints, (2) library customer/librarian/catalogue, (3) directed state graph, with one moving token. Left is the environment or earlier input, right the system or later result; sequence time runs down. Graph arrows are semantic, not spatial time. No invented geographic topology. The map image is reused from source p.27 solely to demonstrate purposeful abstraction.

## C. Visual system and motion

Use the accepted Testing Basics look. 160 × 76 SVG, scene `aspect: 160/76`, explicit default slide layout including page 1. Shared type scale: small 2.9, body 3.3, lead 4.2, big 7.0 SVG units. Every visible label >= 2.9. No squeezed text. Long explanations belong in reading text and narration.

| Role | Token |
|---|---|
| Current focus, current message/state | accent / accent-soft |
| User or first category | category-1 / category-1-soft |
| System or second category | category-2 / category-2-soft |
| Third category | category-3 / category-3-soft |
| Accepted result | ok / ok-soft |
| Rejected result | danger / danger-soft |
| Unselected outlines and links | line-strong |
| Explanatory text | ink / muted |

All imports use public package exports and relative `.ts` extensions. Build once with `gsapScene`; every state is a deterministic timeline seek. Initial `gsap.set` hides future objects. One semantic operation at a time, cause before result, 400–900 ms; timeline positions are fractions of the state's declared duration. Preserve object identity when moving. No draw callbacks, timers, CSS transitions, fixed SVG IDs or marker IDs. Arrowhead appears after the shaft arrives. Use SVG presentation attributes for numeric font sizes. Shared kit handles source footer and common shapes. Scenes may add page-specific helpers without changing shared files.

Layout varies among input/output contracts, radial dimensions, dot grids, split comparisons, vertical development tracks, stacked bars, UML notation and state graphs. No generic row of cards on every page. A frame contains only the labels needed for its one idea.

## D. Terms

| Term | First page | Definition / fixed spelling |
|---|---:|---|
| requirement | 2 | A feature the system must have or a constraint it must satisfy to be accepted by the client. |
| requirements specification | 2 | The document produced by requirements engineering. |
| functionality | 3 | What the software is supposed to do. |
| external interface | 3 | Interaction with people, hardware or other software. |
| performance requirement | 3 | A numerical condition on capacity or behavior over time. |
| quality requirement | 3 | An attribute such as portability, correctness, maintainability or security. |
| design constraint | 3 | A required standard, operating environment or other imposed condition. |
| component / connector | 8 | A computational unit with a specified interface / an interaction between components. |
| model / abstraction | 11 | A simplification of reality that retains details relevant to a purpose. |
| specification | 11 | A precise statement of requirements a system must satisfy. |
| UML | 12 | Unified Modeling Language, a language for visualizing system design. |
| use case / actor | 13 | A system function seen globally / an external participant. |
| class | 14 | State (attributes) and behavior (operations). |
| association / multiplicity / navigability | 15 | Relationship between classes / how many instances an end refers to / direction of knowledge. |
| composition / aggregation / generalization | 16 | Exclusive part-of / independently existing part / kind-of relation. |
| sequence diagram / lifeline / activation | 18–19 | Object collaboration ordered in time / object's time axis / interval of execution. |
| opt / alt fragment | 20 | Optional workflow with one condition / mutually alternative scenarios. |
| FSM / state / input / transition | 21 | Finite state machine / member of Q / event in I / δ: Q × I → Q. |
| initial state / final state | 23 | Starting state / accepting state marked by a double circle. |

Use “Catalogue” consistently (source p.52); do not swap it with Library or Database. In the use-case page the boundary is “Library”; “library update” is the librarian's use case. Keep source spelling `TariffSchedule`, `zone2price`, `getZones`, `getPrice`.

## E. Source facts and coverage

- pp.1–2,20,24–25,29,54: repeated title/agenda pages consolidated into pages 1 and 12.
- p.3 swing cartoon and p.27 map: extracted original images; caption names source. Use the cartoon in reading text, not as unreadably small slide text.
- pp.5–6: historical estimates and rankings retained as attributed reading context on page 2, never presented as current measurements. No publication year is supplied. No calculated extrapolation.
- p.12: **95% of transactions < 1 second**, strict `<`, not `≤`. Dot grid is 20 equal marks, 19 fast and one remaining. This is a visualization of the percentage, not measured data.
- p.22 phase-cost rows: command/control 46/20/34; spaceborne 34/20/46; operating 33/17/50; scientific 44/26/30; business 44/28/28. Display each row on a common 100% scale. The separate 40/20/40 line is labelled “overview in source”, not an average computed from the rows.
- pp.18–19 language examples are source design alternatives, not comprehensive current API documentation. Narration discusses the design choice, without introducing claims about particular current APIs.
- p.38 City—Country: multiplicity **1 at City**, **0..1 at Country**. Polygon—Point: **3..* at Point**. Keep direction and end placement.
- pp.40–42: filled diamond at whole for composition; hollow diamond at whole for aggregation; hollow triangle points to superclass for generalization. No fabricated deletion behavior.
- p.52 exact message order: (1) Customer → Librarian `member card + book request`; (2) Librarian → itself `membership OK`; (3) Librarian → Catalogue `book request`; (4) Catalogue → Librarian `book available`; (5) Librarian → Customer `book borrowed`.
- pp.58–59 graph: q0 —a→ q1; q1 —a→ q2; q1 —b→ q3; q2 —b→ q3; q3 —c→ q0. Matrix rows are source states, columns destination states; dash means no transition.
- p.60 output extension: δ: Q × I → Q × O, with initial q0 and final set F. Explain separately from the input-only graph.
- p.61 keyword graph recognizes exactly `begin` and `end`; no spaces or extra letters.
- pp.62–63 identifier rules: first character a letter; remaining characters letters/digits/underscore; last character cannot be underscore. States q0 initial/non-final; q1 final after letter/digit; q2 non-final after underscore; undefined transition rejects. Accepted: answer_ok, L1, input5case. Rejected: 2time, a*b, answer_, _ab. Consecutive underscores are permitted inside a token.
- p.64 FSM limits retained; marginal AlphaGo/MCMC aside is omitted because it does not contribute to this lesson and its terminology is not needed.

## F. Pages and explicit states

A row describes the ordered rest frames; semicolons separate steps. Labels and narration are authoritative in `index.pmd`; builders implement these operations and may request an extra state, never silently reorder or merge.

| # / key / owner | Title | Source pages | Ordered states: rest frame and operation |
|---|---|---|---|
| 1 `question` A | From a request to behavior we can check | 1–4,32,52 | `request`: customer requests a book; `gap`: request crosses system boundary, unknown behavior marked ?; `route`: extend the same route through Requirements → Models → Checks. |
| 2 `requirement` A | Start with the user's view | 5–8 | `feature`: user-to-system function appears; `constraint`: acceptance boundary added; `what`: scope user-visible what, architecture sits outside; `document`: requirements gathered into a specification. |
| 3 `dimensions` A | Requirements have several dimensions | 9,13 | `function`: functionality; `interface`: external interfaces join boundary; `performance`: capacity/time scale; `quality`: attribute ring; `constraint`: imposed standards/environment. Reveal one dimension at a time, retain previous dimensions. |
| 4 `contract` A | Specify the input-to-output contract | 10 | `input`: input and validation gate; `operations`: ordered operations plus parameters; `normal`: relation to output traced; `abnormal`: abnormal path branched and response attached. |
| 5 `interfaces` A | Specify both ends of each interface | 11 | `ends`: source → software → destination; `format`: purpose, units, data/command formats attach; `range`: valid range, tolerance, related I/O attach without moving earlier labels. |
| 6 `performance` A | Make performance measurable | 12 | `static`: terminals/users/information as capacity; `dynamic`: 20 transactions appear on time ruler; `threshold`: 19 move before 1 s, 1 stays beyond; 95% label follows. |
| 7 `validation` A | Validate requirements before building | 14 | `review`: clients and developers inspect specification; `prototype`: specification produces a UI prototype; `choices`: split throw-away / evolutionary, feasibility and future tests retained. |
| 8 `design` A | Design makes implementation choices | 15–19 | `architecture`: whole system separates into connected components; `detail`: zoom into one component for structures/algorithms/hierarchies; `map`: Map get(key), null/missing ambiguity; `choices`: source alternatives appear as labeled decisions without claiming current language behavior. |
| 9 `lifecycle` B | Development activities include feedback | 4,21,23 | `activities`: Requirements → Design → Implementation → Validation; `waterfall`: extend to delivery/maintenance in descending sequence; `verify`: feedback edges to preceding artifacts; `models`: name iterative/spiral/big bang/agile around lifecycle. |
| 10 `costs` B | Phase costs depend on the system | 22 | `overview`: 40/20/40 overview bar; `systems`: replace overview by five accurately scaled rows from data; `compare`: accent testing segments and retain all values. |
| 11 `abstraction` B | A model retains what its question needs | 26–28 | `reality`: original map with source caption; `purpose`: model/abstraction retains relevant details, no invented map topology; `specification`: three precision contracts end user↔developer / architect↔implementer / module user↔developer. |
| 12 `views` B | Choose a view for the question | 25,29–31,45,53–55 | `uml`: system with UML name and concise definition; `static`: structure branch with class symbol; `dynamic`: behavior branch with sequence/FSM and time/event cues. |
| 13 `usecase` B | Actors define the system's use cases | 32 | `actors`: Customer and Librarian outside Library boundary; `borrow`: borrow book and return book linked to Customer; `update`: library update linked to Librarian. |
| 14 `class` B | A class names state and behavior | 33–36 | `name`: TariffSchedule header; `attributes`: zone2price: Table; `operations`: getZones(): Enumeration / getPrice(z: Zone): Price; `visibility`: separate RandomClass with + name / - password / # price and key; `minimal`: simplify TariffSchedule to name-only valid class, same object contracts. |
| 15 `associations` B | Relationships need ends and directions | 37–39 | `roles`: Person —works for— Company, employee/employer roles; `multiplicity`: City—Country and Polygon—Point, exact ends from E; `navigation`: Person knows Company, reverse and both directions shown as three separate rows. |
| 16 `relations` B | Arrowheads distinguish relationships | 40–42 | `composition`: filled diamond at whole, exclusive part-of; `aggregation`: second row hollow diamond at whole, independently existing part; `inheritance`: hollow triangle points to Polygon above Rectangle. |
| 17 `boundaries` B | Structure leaves data choices open | 43–44 | `classes`: University—Student—Program graph, star ends at Student; `alternatives`: Set<Student> students + Student.Program major vs Map<Student, Program> enrollment alongside same class view; `behavior`: class structure remains, behavior question marked for next page. |
| 18 `sequence` C | Messages reveal collaboration over time | 45–46,52 | `request`: 3 lifelines, first exact message; `membership`: self-call; `lookup`: book request to Catalogue; `available`: return book available; `borrowed`: book borrowed returns to Customer. Time down; all five original source labels retained. |
| 19 `activations` C | Activations span their nested calls | 47–48 | `nested`: Client/Terminal/ClientData/Display; sequential nested calls with enclosing activation long enough; `creation`: Terminal start() creates Session header at message time; `destruction`: close() ends Session at X, clarify useful lifetime. |
| 20 `fragments` C | Guards select workflow alternatives | 49–51 | `optional`: opt [gift wrapping] optional action bounded; `skip`: same opt guard false, no action; `alternatives`: alt [payment with card] / [payment with wire transfer], only one path active; `select`: emphasize other alternative, previous deactivates. These guards and operations follow original purchase example. |
| 21 `states` C | Events move a system between states | 55–56,58 | `switch`: On/Off states, switch event takes token between them; `alarm`: separate On/Off graph with high-pressure and high-temperature alarms toward Off, Restart toward On; `formal`: finite Q/I and δ:Q×I→Q, note partial transition. |
| 22 `matrix` C | A matrix records the same transitions | 57–59 | `graph`: q0..q3, a/a/b/b/c edges; `first`: q0→q1 traced then corresponding cell a; `rest`: remaining four edge/cell pairs sequentially; `axes`: rows source, columns destination and no-transition dashes. |
| 23 `keywords` C | Final states recognize complete tokens | 60–61 | `elements`: q0 initial and qf double circle; `begin`: traverse b,e,g,i,n; `end`: traverse e,n,d branch; `outputs`: separate small transition i/o and δ:Q×I→Q×O below completed recognizer. |
| 24 `identifiers` C | Design an identifier recognizer | 62–63 | `rules`: three rules, ask for states; `states`: q0/q1 final/q2 non-final with source transitions; `accept`: answer_ok traced; `reject`: answer_ ends at q2; `explore`: teacher can select all 7 original examples, Step / Run / Reset, input optional. No click required to understand any state. Shared state for teacher/projector; reject invalid transition and trailing underscore distinctly. |
| 25 `takeaway` C | Match each question to a precise model | 7–14,26,32,45,55,64 | `questions`: acceptance / structure / collaboration / event responses; `models`: Requirements / Class / Sequence / FSM linked to questions; `limits`: FSM finite memory / state growth / synchronous model. End on link from precise model to checkable behavior. |

## G. Validation and deliverables

Coordinator runs `presmium check`, web+slides build, real browser rest-frame/transition checks, forward/backward/direct seeks, light/dark desktop and narrow screens, reading view, and interaction Reset/keyboard/two windows. No test suites or new tests. Quantitative checks: source-cost rows sum to 100; 19/20=95%; graph equals matrix; seven identifier outcomes match p.63. Capture all rest frames and motion films; a cold reader reviews only rendered captures and narration. Final delivery includes browser slides, reading form, PDF and PPTX if exporter completes, source entry, progress/known limitations, commit/push/release status. Paid speech generation is outside this task.

## H. Review decisions

To be filled after rendered review. Source facts outrank layout convenience. Any supplementary illustration is identified once in its reading context.

## I. Element and operation design

Reference: `testing-basics/scenes/strategies.ts` keeps one input field while changing the selection rule; `summary.ts` retains the requirement-to-test flow as each link is added. Adopt persistent objects, one new causal operation per step, and a held result. These references were inspected as source timelines; their timed output was not replayed during planning, so visual motion matching remains partial evidence.

| Stable selector family | Meaning / form | Initial state / spatial role | Basis |
|---|---|---|---|
| `rp-dot-0` … `rp-dot-19` | Twenty equally weighted transactions, circles | Unsorted grid above a 0–2 s ruler | p.12; a representation of 95% |
| `sq-message-0` … `sq-message-4` | Library messages with sender/receiver and labels | Hidden arrows between fixed lifelines | p.52 |
| `mx-*` edges/cells | One transition in graph and matrix | Graph shown, destination cells unrevealed | pp.58–59 and shared EDGES |
| `kw-token` | Current recognizer state, accent token | At q0; same token travels each edge | p.61 |
| Identifier cursor/state | Consumed prefix and current q0/q1/q2 | Before the first character | pp.62–63 and shared transition function |

| Semantic beat | Operation and result condition | Narration / timing | Carried identity |
|---|---|---|---|
| performance.threshold | Move 19 original marks before the strict 1 s line, remaining mark after; reveal 19/20 only after moves | “nineteen of twenty”; movement 0.21–0.69, result 0.79 | Every mark and ruler remain |
| sequence.request–borrowed | Draw each message from activation to target, then show arrowhead; grow relevant execution interval | Each message's named step; shaft before label/result | Fixed Customer/Librarian/Catalogue lifelines |
| matrix.first/rest | Trace directed edge, then expose corresponding source-row/destination-column cell | First example, then remaining transitions | q0..q3 graph retained beside matrix |
| keywords.begin/end | Consume a character by moving the same token to the next state; show accepted word after last transition | Per-state character sequence; word after 0.90 | Token/state graph; reset token to q0 between distinct examples |
| identifiers.accept/reject | Show consumed prefix ending at q1 or q2; compare final-state condition after whole token | “completed identifier” / “ends in nonfinal state” | Same state graph, exact source examples |

H1. The document validator reserves `prototype` as an entity/state name. Page 7's second visual state is `mockup`; its conceptual content and timeline index remain unchanged.

H2. Source p.43 was enlarged during implementation: the map is `Map<Student, Program> enrollment`, not a map keyed by programs. Page 17 reading text and narration now name these exact types.

H3. Browser rest-frame review found a two-line title on page 17 and return-edge lines crossing the identifier state captions. The title is shortened, and q1/q2 captions are offset to the sides of those lines. Identifier buttons use the public touch density so their rendered text remains above 14 px.

H4. Cold read: tracking outlines on recognizers are squares so double circles retain their sole meaning of final states. O is explicitly defined on page 23; the Point-end multiplicity narration is unambiguous. The source’s synchronous-model caveat (p.64) remains in the reading context, while the closing slide emphasizes the two limits already grounded in this lesson: finite memory and state growth. These edits preserve page and step order.
H5. Session coordination reserves rank a1 for this document; Dataflow Analysis 1 retains a2, Symbolic Execution a3. The borrowing-request object is drawn above the system background so it remains visible after crossing the boundary.

H6. Opening the exported PDF found that `definitions.data.fallback` takes precedence over live components in print mode. The generic reading-paragraph fallbacks are removed from this web/slides document; its reading paragraphs remain in their original blocks. A four-step page-23 PDF probe now contains the actual state graph and O label. Final PDF/PPTX exports are checked for their diagrams as well as page counts.

H7. The full native export also omitted GSAP scenes after fallback removal, despite a successful single-page probe. Delivery therefore captures the normal browser presentation canvas for each of the 90 steps and packages those images as PDF and PowerPoint, adding each step’s actual narration as notes. This changes no teaching source or browser behavior. The current native export limitation is recorded in verification.md.
H8. Animation and content review against the source (rendered frames compared with source pages). Pages that had become thinner than the source were rebuilt with the source's concrete content; the shared kit gained filled cards, UML class boxes, code cards and one set of timeline verbs (every movement 400–900 ms). Changes by page, with source pages:
- 1 `question`: larger customer, request and Library; the request moves inside; three open questions and an unknown result; the route is added under the picture instead of replacing it.
- 2 `requirement` (pp.6–8): feature and constraint inside the acceptance boundary; "what" (functionality, user interaction, error handling, environmental conditions) against "how" (system structure, implementation technology, system design, development methodology); the "what" items move into the requirements specification.
- 3 `dimensions` (pp.9, 13): five typed cards with their source examples, functional left and nonfunctional right; design constraints carry the four kinds of p.13.
- 4 `contract` (p.10): same five parts, larger, filled cards; outputs related to inputs; abnormal path in danger colour.
- 5 `interfaces` (p.11): users, hardware, networks and other software around the software system; one interface's specification is filled in three groups with all seven items of p.11.
- 6 `performance` (p.12): static capacities stay as a band (terminals, simultaneous users, amount of information); dynamic: average and peak workload; the 19/20 sort is unchanged.
- 7 `validation` (p.14): review by clients and developers with its two checks, "after elicitation or analysis"; prototype with feasibility and impression of the future system; throw-away and evolutionary.
- 8 `design` (pp.16–19): components (filter, database, layer) joined by connectors (pipe, method call, event); detailed design inside one component; the HashMap code and the two lookups that both return null; all six design alternatives of p.19.
- 9 `lifecycle` (pp.4, 21, 23): activity cards move into the five waterfall stages with their source names; verify edges carry the review activities of p.21.
- 11 `abstraction` (pp.26, 28): the map moves aside for the four properties of an abstraction; all three specification stages with their parties.
- 12 `views` (pp.30–31): UML definition and blueprints; then the diagram family of p.31 with class, use case and sequence numbered 1–3.
- 14 `class` (pp.34–36): Type and Signature tags; the final state shows the three valid forms of p.36 instead of only the name.
- 15 `associations` (pp.37–39): optional label and roles, the four link meanings, the three multiplicity notations, `*` at the Person end of each navigability row.
- 16 `relations` (pp.40–42): the source examples: Person with Head, Hand, Leg; Car and EngineInspection with Engine and Wheel; Polygon and Rectangle with superclass/subclass; panels kept side by side.
- 17 `boundaries` (pp.43–44): both implementations as code (A and B) fit the same diagram; then "structure only" against unknown messages in time.
- 20 `fragments` (p.49): guards spelled as in the source, [gift wrapping] and [payment with wire transfer].
- 21 `states` (pp.55–57): switch and alarm machines side by side, tokens follow the events; δ with the qj –i→ qk notation.
- 25 `takeaway` (p.64): questions matched to models; FSM advantages and all three disadvantages.
Kept: 10 `costs`, 13 `usecase`, 18 `sequence`, 19 `activations`, 22 `matrix`, 23 `keywords`, 24 `identifiers`. Narration of the changed steps was rewritten to match the frames.
