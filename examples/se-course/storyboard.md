# Testing Basics: sample pages

Source: `Testing Basics.pdf` (slides 36-41, 46). Presented in a browser by a teacher, in English, to undergraduates in a Software Engineering course. No export. The audience has seen unit testing, test stages and oracles; this is the part on choosing inputs.

## Author's requirements
1. The deck is used for teaching like slides; improve animation, structure and on-stage interaction.
2. No classroom sync, no exports. Review after class is a bonus: the same document read as a web page.
3. Everything on screen and in the notes is in English.
4. Not a one-to-one translation of the PDF.

## Claim
Testing tries a few inputs out of very many, so the skill is choosing inputs that stand for the rest.

## Central picture
The input space of slide 39: 18 x 11 = 198 inputs, 22 failing, 7 classes (`scenes/space.ts`, extracted from the slide; do not change). The grid sits at the same place and size on every page that shows it. `scenes/theme.ts` holds type sizes and colour roles. Pages may not invent other data.

## Terms (one name each; first definition in the step given)
| Term | Say | Not | Defined |
|---|---|---|---|
| input space | all possible inputs | domain, universe | strategies 1 |
| failure | an input on which the program gives a wrong result | bug, error | equivalence-class 1 |
| equivalence class | a group of inputs expected to behave alike | partition, bucket | equivalence-class 3 |
| representative | the input chosen to stand for its class | sample | equivalence-class 4 |
| pair | one combination of values of two parameters | tuple | pairwise 2 |
| test | one row of values (in `pairwise`); "test case" is the slides' own term elsewhere and stays | | pairwise 1 |

## Rules
1. A page is a component or scene in a 160 x 76 layer (857.5 x 407.3 px after the slide fits its body; 1 unit = 5.36 px). Use every bit of it; nothing overflows or overlaps; no text below 14 px.
2. Each step's look is a function of the step (and, for a component, of what the teacher has clicked). Jumping to any step, forward or backward, must look right, also when nothing was clicked.
3. One thing moves at a time, cause before effect; an object that changes place moves, it does not fade out for a copy. Moves 400-900 ms; a rest frame is still.
4. Colours only from `theme.ts` roles and `--pm-color-*` tokens. No raw hex or rgb(). Must work in light and dark.
5. On screen: labels, numbers, keywords. No narration sentences printed on the slide.
6. Interactive components: every control is a real `<button>` or an SVG element with role="button", tabIndex and a visible focus ring. Teacher state lives in `useSharedState(key, initial, { scope: 'local' })` from `@lincyaw/host` so a click in the presenter window shows on the projected window. Clicks must not advance the slide (stop propagation on keydown for Space/Enter/arrows while focus is on a control). Offer a Reset button. Nothing is stored elsewhere.
7. Respect `prefers-reduced-motion` (no transitions). Pages use `usePresentationMode`/`useViewRole` only if needed.
8. Read-only neighbours: do not edit `space.ts`, `theme.ts`, `index.pmd` or another page's file. Report a bug in them instead.

## Pages

### 1 `strategies` (scene, `scenes/strategies.ts`, 6 states, GSAP)
Title: Four ways to choose inputs
| State | Rest frame and motion |
|---|---|
| space | The 198 dots assemble in a wave; caption "198 possible inputs". One dot label: "one input". |
| exhaustive | All dots fill with the chosen colour in one sweep; a counter runs to 198 / 198. Then the panel: "Two int parameters", big "2^64 inputs" (set the superscript properly), "at 10^9 runs per second: 585 years". |
| random | The grid clears; 12 dots light one by one, positions from `randomPicks(12)`. Panel: "Random", "chosen uniformly", "no knowledge of the program". |
| functional | The 7 class outlines draw (from `CLASSES`), one representative in each lights (`REPRESENTATIVES`). Panel: "Functional", "from the requirements", "black box". The class names are not shown here. |
| structural | The outlines go. A small code panel on the right (illustrative, 3 branches: `if (c < 5) return f(x)`, `else if (r < 3) return g(x)`, `else return h(x)`); as each branch highlights, the region of the grid that reaches it tints and one dot lights in it. Panel: "Structural", "from the code", "white box". |
| compare | The right panel becomes three columns (Random, Functional, Structural) with the goal, box and stage from slide 37: Random = cover corner cases, black box, all test stages; Functional = cover all requirements, black box, all test stages; Structural = cover all the code, white box, unit testing. |

### 2 `equivalence-class` (component, `components/EquivalenceGrid.tsx`)
Title: Where do failures hide?
Props: `phase`: guess | reveal | partition | pick | why (one step each).
| Phase | What shows |
|---|---|
| guess | The grid, nothing known. The teacher clicks up to 10 inputs; each click shows pass or failure at once. Panel: picks left, failures found, Reset. |
| reveal | Every failure shows; the teacher's picks keep their rings. Panel: "Your 10 picks: k of 22 failures" (only if picks were made) and the constants "10 uniform random picks: 1.1 failures on average; 30% chance of finding none" (10 x 22 / 198; hypergeometric 0.299). |
| partition | The 7 class outlines draw; each is labelled A..G. Label: "equivalence class: inputs expected to behave alike". Failures stay. |
| pick | The middle input of each class lights as its representative (`REPRESENTATIVES`); a result shows per class (C and E fail, the other five pass): "7 tests, 2 find failures". Also a per-class failure density bar (C 10/10, E 7/32, B 2/18, F 2/30, A 1/30, D 0/15, G 0/63). |
| why | Three callouts from `CLASS_NOTE` to classes C, E, G (implemented not / incorrectly / correctly). The rest dims. |
Note: a class's lines come from the requirements, not from where failures are.

### 3 `pairwise` (component, `components/PairwisePicker.tsx`)
Title: Do we need all 16 combinations?
Props: `phase`: explode | pairs | try | five | grow.
| Phase | What shows |
|---|---|
| explode | 4 Boolean parameters A B C D; 2 x 2 x 2 x 2 = 16 rows of T/F appear one after another. "16 = 2^4 combinations". |
| pairs | One row (T F T F) is marked; its six pairs (AB, AC, AD, BC, BD, CD) appear in a 6 x 4 board (a column per pair of parameters, rows TT TF FT FF); the six cells light. "24 pairs in total". |
| try | The teacher clicks rows; a cell lights when some chosen row covers it; counters "tests n" and "pairs x / 24". Reset. A row's own pairs highlight on hover. |
| five | The five rows TTTT, TFFF, FTFF, FFTF, FFFT are chosen automatically (the teacher's own choice is kept for going back), 24 / 24; "4 tests: not possible". |
| grow | Table of n, all combinations 2^n, pairwise minimum: 4: 16, 5; 10: 1,024, 6; 20: 1,048,576, 8. Bars on a log scale. |
Verified facts: 5 is the minimum for n = 4 (exhaustive search); 6 tests cover 10 Booleans and 8 cover 20 (constructed and checked; minimal by Kleitman-Spencer/Katona).

## Full lecture (coordinator's plan after the author accepted the sample)

Author on the sample: everything accepted, except that the die in `random` must not spin. Then: make every page of this lecture. All rules above still apply. Order of pages:

`cover`, `what` (coordinator); 1 `patriot` 2 `why-bugs` 3 `eras` 4 `testing-analysis` 5 `limits` 6 `v-model` 7 `harness` 8 `unit-test` 9 `fowler` 10 `who-tests` 11 `test-steps`, then `strategies` `equivalence-class` (done), 12 `boundary` 13 `combinatorial`, `pairwise` (done), 14 `summary`.

Each page shows one state per step; the state/phase ids below are fixed. Scene pages: a GSAP `gsapScene`, states as listed, 2600 ms each. Component pages: prop `phase`, same rules as the sample components (useSharedState scope 'local' for anything the teacher clicks; keyboard; reduced motion; phase look right when nothing was clicked and after any jump; web page usable). Facts come only from this table, `space.ts`/`theme.ts` and the slides quoted here; do not add facts, years, names or numbers. Text on screen: labels, keywords, numbers. No sentences from the narration.

### 1 `patriot` (component, components/Patriot.tsx) "0.1 second does not fit in 24 bits"
| Phase | What shows |
|---|---|
| story | 25 February 1991: a Patriot system ignored an incoming Scud; 28 soldiers died, 98 were injured (slide 5). A simple picture of a battery, a radar sector and an incoming track; the track leaves the sector. |
| register | 1/10 in binary: 0.0001100110011001100110011... (the dots repeat 0011) poured into a 24-bit register; the digits that do not fit drop off: 0.00011001100110011001100. Rounding error 0.000000095 s per tick. (23 digits are stored after the point: the slide's own string; keep it.) |
| drift | A slider 'hours since start', 0-100, default 100; tick counter, clock error = hours x 36,000 ticks x 9.54e-8 s; at 100 h 0.34 s. The error grows along a track. |
| miss | At about 1.7 km/s a Scud moves more than 0.5 km in 0.34 s (584 m at 100 h). The radar's expected position and the Scud's actual position, with the gap drawn to scale of the value. The slider still works and moves the gap. |

### 2 `why-bugs` (component, components/WhyBugs.tsx) "Why does software contain bugs?"
| Phase | What shows |
|---|---|
| logbook | images `images/logbook.jpg` and `images/mark2.jpg` (the machine, as on slide 4), plain, side by side (the 1947 logbook page, Mark II Aiken Relay Calculator; "first bug", recorded by Grace Hopper); a callout to the moth. |
| demos | two stills `images/windows-demo.jpg` ("Windows Bug") and `images/windows-demo-later.jpg` ("14 years later"); each is a link that opens https://www.youtube.com/watch?v=yeUyxjLhAxU and https://www.youtube.com/watch?v=4QRWa68MtLc in a new tab (offline: the stills remain). |
| costs | Cost strip: Bitcoin Mt. Gox 2011, $1.5 million; Mt. Gox 2014, $0.5 billion; Knight 2012, $440 million; Airbus A400M crash, human life; Heartbleed (OpenSSL), leak of passwords. Money as bars on a log scale, the two without money as their own chips. |
| reasons | Two branches: "limited ability to predict code behavior" (software is extremely complex; no developer understands the whole system) and "mistakes" (unclear requirements and miscommunication; wrong assumptions, e.g. OS behavior; design errors, e.g. a data structure too small; coding errors, e.g. a wrong loop condition). |
Import the images in the component: `import logbook from '../images/logbook.jpg'`.

### 3 `eras` (scene, scenes/eras.ts) "Five eras of testing"
A time axis; each era takes its place in turn with its question or keywords (the slides give a question for three eras only). States: debugging (early 1950s; testing and debugging not distinguished; focus: fixing bugs; question "Testing? Testers?"), demonstration (1957-1978; testing a separate activity; question "Software requirements satisfied?"), destruction (1979-1982; break code, find errors; testing separated from debugging), evaluation (1983-1987; evaluate and measure quality; question "When to stop?"), prevention (1988-2000; testable and non-testable code; key: identify testing techniques). The axis stays; earlier eras stay as small labels.

### 4 `testing-analysis` (scene, scenes/testing-analysis.ts) "Two ways to verify a program"
States: verify ("Verify: was the intent expressed correctly?"), ways (Testing: run it, see with your own eyes; Analysis: analyze it, use logic), matrix (2 x 2: columns manual, automatic; rows empirical: manual testing, automated testing; analytical: inspection, program analysis; the cells fill one by one and both rows lead to both columns: both can be manual or automated).

### 5 `limits` (scene, scenes/limits.ts) "Testing cannot prove the absence of bugs"
The program on the left: `function count(input) { while (input > 0) input--; return input; }`. States: code; tests (a number line; a few tested inputs light up and pass); infinite (the line runs on in both directions: infinitely many possible inputs, the tested ones shrink to dots; "Testing cannot prove that a program does not have bugs"); branch (`value ? getResult1() : getResult2()`: one test runs one branch only); analysis (logic divides the integer inputs into two regions: input > 0 returns 0, input <= 0 returns input; two regions cover every input: symbolic execution; "program analysis" if automated, "code reviews" if manual).

### 6 `v-model` (component, components/VModel.tsx) "Every design level has a test level"
The V of slide 21: down Requirements Elicitation, System Design, Detailed Design, Implementation; up Unit Test, Integration Test, System Test; dashed links Requirements-System Test, System Design-Integration Test, Detailed Design-Unit Test.
| Phase | What shows |
|---|---|
| down | the left arm, arrow by arrow |
| up | the right arm |
| links | the three dashed links |
| unit | zoom on Unit Test: "Subsystem Code" and "Detailed Design Model" lead to it. Goal: confirm units are correct and meet intended functionalities |
| integration | zoom on Integration Test: three "Subsystem Code" and "Software Architecture". Goal: test interfaces between subsystems |
| system | zoom on System Test: "Entire System" and "Requirements Specification". Goal: determine if the system meets the requirements, functional and non-functional |
| stages | inside System Test: Entire System -> Functional Test (functional requirements) -> Performance Test (non-functional requirements) -> Acceptance Test (client view of requirements) -> Installation Test (user environment) |
The teacher can also click a test node in phases unit..stages to zoom there.

### 7 `harness` (component, components/Harness.tsx) "A harness runs a unit on its own"
UUT in the middle, the driver on the left, two stubs on the right (slide 22). Phases: uut (UUT calls two missing components: the calls break), driver (Test driver: applies tests to the UUT, including setup and clean-up), stubs (Test stub: a partial, temporary implementation of a component the UUT uses; mocks a missing component and returns fake data), break (switches for the driver and each stub; the teacher turns one off and the call that needed it visibly breaks, and the test can no longer run).

### 8 `unit-test` (component, components/UnitTest.tsx) "A unit test: driver, data, oracle"
Code as on slide 25: class SavingsAccount with deposit, withdraw, getBalance; test withdrawTest: new SavingsAccount(); deposit(300); amount = 100; withdraw(amount); assertTrue(getBalance() == 200). Phases: code; driver (the test method: test driver); data (300, 100: test data); oracle (200: test oracle); run (execute the test: pass); faults (three switches that inject a fault in withdraw: it adds instead of subtracting; it does not check the balance; it uses >= where > is meant; plus two more tests the teacher can add: withdraw more than the balance must be rejected; withdraw the whole balance must give 0. Verdicts come from really running the tests on a JavaScript model of the class, with a fault switch. The original test alone finds 1 of the 3 faults, all three tests find 3 of 3.)

### 9 `fowler` (component, components/Fowler.tsx) "Eight rules of testing"
The eight rules of M. Fowler as a 2 x 4 board of cards, each with its short keyword; a card opens to its full rule on click (default: all keywords visible, none open). Rule texts (slide 27): 1 make all tests fully automatic and check their own results; 2 a test suite is a powerful bug detector that reduces the time to find bugs; 3 run tests frequently, every test at least once a day; 4 when you get a bug report, start by writing a unit test to expose the bug; 5 better to write and run incomplete tests than not run complete tests; 6 concentrate your tests on boundary conditions; 7 don't forget to test raised exceptions when things are expected to go wrong; 8 do not let the fear that testing can't catch all bugs stop you from writing tests that will catch most bugs. Phases: first (cards 1-4), all (cards 1-8).

### 10 `who-tests` (component, components/WhoTests.tsx) "Who tests, where, and against what"
Phases: functional (Goal: test functionality of the system; the system is a black box. Test cases are designed from requirements: based on use cases, alternative source the user manual. They describe input data, flow of events, results to check.), acceptance (Goal: demonstrate the system meets customer requirements; performed by the client, not by the developer), alphabeta (Alpha: the client uses the software at the developer's site, controlled setting, developers ready to fix bugs. Beta: at the client's site, developer not present, realistic workout in target environments), independent (Hard for programmers to accept they made a mistake: vested interest, stick to data that makes the program work. Designing and programming are constructive tasks; testers must seek to break the software. Testing is done best by independent testers.)

### 11 `test-steps` (scene, scenes/test-steps.ts) "Four decisions behind a test"
The chain of slide 35. States: what (Select what will be tested: which parts, which aspects?), strategy (Select test strategy: which integration strategy, how is the test data determined?), cases (Define test cases: what are the test data, how is the test carried out?), oracle (Create test oracle: what are the expected results, defined before executing tests).

### 12 `boundary` (component, components/Boundary.tsx) "Many errors sit at the edges"
| Phase | What shows |
|---|---|
| values | Once the inputs are partitioned, concrete values are needed for each equivalence class: an input from a range (below, within, above the range), a discrete set (valid and invalid values), instances of each subclass. A range picture with its three zones |
| abs | The specification "Given an integer x, determine the absolute value of x" and `int abs(int x) { if (0 <= x) return x; return -x; }` |
| ring | The 32-bit integers as a ring; negation mirrors a value across the axis; MAX_VALUE 2147483647; MIN_VALUE -2147483648 is its own mirror image |
| try | The teacher types x (or presses a preset 5, -5, 0, MAX_VALUE, MIN_VALUE) and abs(x) is computed with 32-bit arithmetic, the ring following; x = MIN_VALUE gives a negative result |
| edges | Where the errors sit: overflows; comparisons ('<' instead of '<='); missing emptiness checks (e.g. collections); wrong number of iterations |

### 13 `combinatorial` (scene, scenes/combinatorial.ts) "Constraints prune the combinations"
States: explode (many input values times equivalence classes and boundaries; testing all combinations: combinatorial explosion), reduce (three ways: random selection, semantic constraints, combinatorial selection), spec (Given three values a, b, c compute all solutions of ax^2 + bx + c = 0; report an error if all three are zero), sample (a, b, c each from -3 to 3: 7 x 7 x 7 = 343 combinations, shown as small cubes that fall into the cells below), table (the table of slide 45: rows Linear equation, (Truly) quadratic equation, Invalid input; columns Two solutions, One solution, No solution; conditions in each cell as on the slide; the empty cell stays empty), counts (number of the 343 in each cell: invalid 1; linear one 42; linear none 6; quadratic two 174, one 10, none 110; linear two 0; total 343, computed by exhaustive enumeration).

### 14 `summary` (scene, scenes/summary.ts) "From requirements to test cases"
The flow of slide 47. States: feature (Functional Requirements -> Independently Testable Feature), values (-> Representative Values; callout: equivalence classes, boundary testing), spec (-> Test Case Specification; callout: exhaustive enumeration, semantic constraints, pairwise combinations), cases (-> Test Cases), claim ("Testing tries a few inputs out of very many, so the skill is choosing inputs that stand for the rest." and a link to the recommended reading https://andrewbegel.com/info461/readings/index.html).

## Review (coordinator appends)

### H1 (cold read 1, 2026-12-01) takes precedence over the page tables
Full report: `reviews/cold-read-1.md`. Decisions:
- Titles: `why-bugs` "Bugs: where they come from, what they cost"; `v-model` "Every level of development has a test level".
- `boundary`: the step order is values, abs, try, ring, edges (ask before explaining). The test dots of `values` sit at and just beside the edges of the range (below, within at the two edges, above). `ring`: the mirror label belongs to MIN_VALUE, and 0 has a loop too. The program is labelled Java.
- `strategies`: 2^64 at 10^9 per second is 585 years. `compare`: "Exhaustive: not feasible" under the grid. The grid shrinks 5% in `compare` to make room for that line (exception to "same place and size").
- `limits` analysis: the header is "Analysis"; symbolic execution is one kind of it; "two regions cover every integer input".
- `equivalence-class` pick: one line, not squeezed: "Average failures: 1.43 (one random pick per class), 0.78 (7 random inputs)".
- `who-tests`: the name of the test is on the slide in each phase; blank boxes say "not stated".
- `harness`: failure is red, pass is green (theme roles); a frame labelled "test harness" around driver and stubs.
- `unit-test`: the `unit test` card stays when `test driver` appears; fault labels: "adds instead of subtracts", "no balance check", ">= for >"; one fault is on at first (adds).
- `combinatorial` counts: "6 cells, 6 tests" beside the sum.
- `pairwise` five: "4 tests: not possible" gets "(all 1,820 choices checked)".
- `why-bugs` costs: the row reads "Knight, bad trades".
- Not changed, because the original slides say so; listed for the author: Random "cover corner cases"; "confirm units are correct"; the lists of slides 44 and 47; "the oracle is defined before executing tests" against "results to check"; Requirements Specification and Detailed Design Model as names; the Scud distance (slide: more than 0.5 km).

### H2 (classroom review, 2026-12-26) supersedes H1 and the page tables where they differ

- `what` → `unit-test` → `test-steps` → `summary`: start with 300 and withdraw 100. Adding instead of subtracting gives 400 rather than 200. Once that error is fixed, the same test cannot distinguish `>` from `>=`. Compare independent withdrawals of 100, 300 and 301. A cold reader took these for consecutive transactions, so the table now states that each test starts at 300. Only the middle row exposes the wrong guard.
- `limits`: keep the same loop and the requirement to return zero for every integer. After 1, 3 and 5 pass, mark the untested region, try −1 and split the number line at the loop guard. Zero skips the loop but still passes. The branch partition is not the pass/fail partition.
- `strategies` → `equivalence-class`: use the same 198 inputs. Sampling uniformly does not guarantee a boundary case. With 22 failing inputs, the chance of missing all failures in ten distinct draws is C(176,10)/C(198,10) ≈ 0.299. For seven tests, summing the failure fractions of the seven classes gives 1.43 expected failures versus 7 × 22/198 ≈ 0.78 for uniform sampling.
- `combinatorial`: for coefficients from −3 through 3, count **real** roots. The 343 triples give 174, 10 and 110 quadratics with two, one and no roots, 42 linear equations, 6 nonzero constants and 1 all-zero error by specification. The six nonempty groups describe outcomes, not a guarantee that six tests find every fault.
- `pairwise`: one row covers six of 24 parameter-value pairs. Enumerating C(16,4) = 1,820 four-row subsets gives a maximum of 22. The five-row answer covers 24 but misses `(A,B,C) = (T,T,F)`. Returning to the exercise restores the student's choices.
- Use one reversible 440 ms click per change in the revised scenes. Keep the code still as its evidence changes, move the coefficient range with the shrinking specification, and keep the selected grids under their respective strategies. The end frame returns to the withdrawal exercise. Background references: [IBM on software testing](https://www.ibm.com/topics/software-testing), Fowler's rules (source slide 27), [further reading](https://andrewbegel.com/info461/readings/index.html).
