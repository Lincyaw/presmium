# Cold read: "Testing Basics", 19 pages, 83 pictures

## How I read

- I opened all 83 pictures in order. The notes were read in batches after the pictures, not after each single picture: pages 1 and 2 together, then page by page.
- Pictures are 978×550, so small text was judged at that size.
- I opened no source or storyboard. Nothing in the coldread folder was changed.
- Points marked [outside] come from general knowledge, not from the deck, and were not looked up.
- The position of the failures on the 198 grid and the size of the classes were read off the pictures by eye; the numbers derived from them were computed.

## Corrections to the first version of this report

- Item 17 said that developers write the unit test on page 10. Page 10 does not say who writes it. That argument is withdrawn and the item is reworded.
- The first version said I recomputed the numbers with a script. At that time the 24-bit digits, the minimum tests for 10 and 20 parameters, the "one of three faults" claim and the count of 22 failures had been worked out by hand. They have since been computed and they agree.
- Item 7 now says that "not feasible, even for trivial programs" is in the notes of 53, not in the picture.

## Blockers

1. **57-strategies-5, Random, "goal: cover corner cases".** 54 says inputs are drawn uniformly, and 59 says ten uniform picks find nothing 30% of the time. A student would memorise a false statement. Fix: "goal: sample without bias".
2. **63-boundary-0.** The title says edges, but the dots sit in the middle of below, within and above. No step of page 16 states the rule "test at the boundary and just beside it". Fix: put values at min−1, min, max, max+1, and state the rule.
3. **74-pairwise-0 notes against 69-combinatorial-1.** The notes call testing all 16 "combinatorial testing", while 69 lists "combinatorial selection" as a way to reduce combinations. These are opposite meanings. Fix: 74 "exhaustive"; 69 "pairwise selection".
4. **24-limits-4.**
   - It equates symbolic execution with program analysis if automated and code review if manual. Those are broader activities.
   - The picture says "two regions cover every input"; the notes say only integers. Read as JavaScript (`function`), `count(2.5)` returns −0.5, and at 2^54 the decrement has no effect, so the loop never ends. Both were run in Node.
   - Fix: "symbolic execution is one analysis technique", and restrict the input to small integers.
5. **61-equivalence-class-3, "7 tests, 2 find failures".** The pick in E was lucky (7 of 32 fail). One random pick per class finds 1.43 failures on average; 63% of the time it finds only C. Next to "1.1 on average" on 59, it compares one good run with a mean. Fix: show 1.43 for 7 class picks against 0.78 for 7 random picks, or say the E pick was fortunate.

## Should fix

### Claims and argument

6. **20–24-limits.** `count` has no specification, so the ticks on 21 have no expected result, and no bug is ever shown. A viewer asks whether "returns input" for negatives is the bug. Fix: state the spec and show one failing input.
7. **22-limits-2 against 53-strategies-1.** "Infinitely many possible inputs" against 2^64 inputs. The notes of 53 also say "not feasible, even for trivial programs", while the same step's own example takes 198 runs. Fix: "too many"; "even for a method with two ints".
8. **28-v-model-3, "confirm units are correct".** This contradicts page 7. Fix: "check units against the detailed design".
9. **59-equivalence-class-1 notes, "they sit in clusters".** Only C is a cluster; the other 12 failures are scattered. Fix: "not evenly spread; one block fails completely".
10. **61–62-equivalence-class.** Classes are "expected to behave alike", yet A, B, E and F mix pass and fail. 62 explains only C, E and G. 83 then concludes that inputs "stand for the rest", although the representatives of A, B and F pass while other inputs of those classes fail. Fix: say a class is a hypothesis, and cover A, B and F on 62.
11. **65 then 66-boundary.** 65 shows and explains MIN_VALUE, then 66 asks the class to find it. Fix: swap them. Also name the language as Java; in C this overflow is undefined [outside].
12. **68-combinatorial-0.** Classes and boundary testing give "many input values", but page 15 got down to 7 tests. The missing idea is several parameters, each with its own values. Fix: name parameters here.
13. **73-combinatorial-5.** The result, 343 down to 6 tests, appears only in the notes. Fix: print "6 tests". Also say "real solutions", and do not call a = 0, b = 0 a linear equation.
14. **77-pairwise-3, "4 tests: not possible".** True, but unsupported on the page. Fix: add a one-line reason, or "checked all choices of 4".
15. **75-pairwise-1 notes, "Many faults need only two parameters to interact".** No evidence in the picture. 78 celebrates 8 tests and never says that three-way faults can be missed. Fix: add a source and that limit.
16. **81-summary-2 against 69 and 53.** 69 lists random selection, semantic constraints, combinatorial selection; 81 lists exhaustive enumeration, semantic constraints, pairwise combinations. Random is dropped, and "exhaustive" returns after being called not feasible. Fix: one list, same names.
17. **47-who-tests-3, "tests best".** Asserted without support. "Vested interest in not finding any" is stated as a fact about all programmers, and the notes' "hiding mistakes" goes further than the picture's "not finding any". Fix: "sees what the author overlooks".
18. **57-strategies-5.** The title says four ways, the table and notes compare three. The big grid is empty and looks unfinished. Fix: add an Exhaustive column or remove the grid.

### Missing or misplaced information

19. **42–43-fowler.** Only card headings are visible, and the notes do not give the rules. "Incomplete tests" reads like advice to write incomplete tests. In a handout this page has no content. Fix: one sentence per card, full rule text in the notes, and a source.
20. **44–47-who-tests.** "Functional testing" and "acceptance testing" occur only in the notes, so the viewer cannot tell what each step is about. Blank who/where/against-what boxes look like errors. Fix: show the test name; write "not specific" in blanks.
21. **44 against 50–51.** On 44 a test case includes "results to check"; on 50–51 the oracle is separate from the test case. Fix: one definition.
22. **25–30-v-model.** Boxes are renamed without notice: System Design to Software Architecture, Requirements Elicitation to Requirements Specification, Detailed Design to Detailed Design Model. Requirements Elicitation is not a design level. Unit Test takes "Subsystem Code" (28), and so does Integration Test (29). The notes of 29 add "in the end, the whole system", which is not drawn and overlaps system testing. Fix: label each box "activity → document"; use "unit code" on 28.
23. **32–35-harness.** "Harness" is in the title only and never labelled. Fix: draw a frame around driver and stubs.
24. **36 to 37-unit-test.** The card "unit test" turns into "test driver" for the same `withdrawTest()`. Fix: keep both cards.
25. **41-unit-test-5.** The first use of "fault" comes with cryptic labels ("adds", "no check", ">= for >"). The notes' "one of the three faults" is correct, but the picture shows "no fault injected". Fix: open with one fault switched on.
26. **04-patriot-0.** "Scud" is never explained. The Scud's path crosses the radar sector, so a viewer asks why it was ignored after being seen. The page also never says what testing should have done, such as running for 100 hours. Fix: gloss Scud, draw the shifted search window, add that sentence. The GAO report's figure for 100 hours is 687 m, not 584 m [outside]; the speaker should be ready.
27. **08-why-bugs-0.** The title asks why software has bugs, the notes ask why they are called bugs, and the example is hardware. The picture states "recorded by Grace Hopper", while the notes retreat to "the slide credits". Fix: "logbook associated with Grace Hopper"; make the etymology its own page.
28. **10-why-bugs-2.** Costs do not answer the title. Log bars make $440M look close to $1B, and "million" and "billion" are mixed. "Knight", "Airbus A400M" and "Heartbleed" get no explanation; the last two have no year, and there are no sources. Mt. Gox 2014 was largely a theft [outside]. Fix: move to page 3, one unit, add sources.
29. **13 and 14-eras.** "Testing a separate activity" (1957) against "testing separated from debugging" (1979): which came first? "Testable" (16) is undefined, and the story stops at 2000 without a source. Page 2's "find as many bugs as possible" turns out to be one era's view. Fix: one contrast per era, plus a takeaway.
30. **79-summary-0.** "Independently testable feature" (79) and "test case specification" (81) are new terms in the summary. Pages 8–13 are not recalled at all. Fix: introduce both on page 13, or rename the page as a functional-testing recipe.
31. **65-boundary-2.** "Its own mirror image" sits under −2147483647, so it reads as describing that value. The notes say zero is also its own mirror, but only MIN_VALUE has a loop. Fix: move the label and add a loop at 0.

## Minor

32. **53:** 2^64 at 10^9 per second is 584.55 years, so 585. It also collides with "584 m" on 07.
33. **07:** "Patriot battery" on 04 becomes "radar" for the same icon. "Scale fixed so that 100 h (584 m) fits" reads as a production note.
34. **05:** The binary point sits on a cell wall.
35. **09:** No years or names; "14 years later" than what?
36. **19:** "Inspection" and "program analysis" are undefined.
37. **23:** The `value ? …` example is unrelated to `count`.
38. **28–31:** The purpose of "Reset" beside "Back to V" is unclear.
39. **31:** Performance is shown as the only non-functional test.
40. **32:** Failure is brown here, red elsewhere. **35:** success is a blue tick, green elsewhere.
41. **47:** "Data that makes the program work" is cryptic.
42. **49:** "Integration strategy" is unexplained. The icons on 49–51 are unexplained.
43. **60–61:** Class letters squeeze between circles and touch some.
44. **66:** The dashed axis has a leftover gap.
45. **70:** Mostly empty.
46. **83:** Bare course URL, no title or author.
47. **35, 41, 58, 66:** The notes ask for an interaction, but the picture shows only the start state; add a result to the notes.

## Pass 1: what each page says

| Page | Pictures | One sentence |
|---|---|---|
| 1 cover | 01 | The question is which few inputs to try. |
| 2 what | 02–03 | Testing checks that software does what it should; in plain words, find bugs. |
| 3 patriot | 04–07 | A rounding error per tick grew to 0.34 s in 100 h, and a Scud was ignored. |
| 4 why-bugs | 08–11 | Bugs have a history and a cost, and come from limited prediction and from mistakes. |
| 5 eras | 12–16 | The aim of testing changed through five periods up to 2000. |
| 6 testing-analysis | 17–19 | A program is verified by running it or by analysing it, by hand or by machine. |
| 7 limits | 20–24 | Passing tests cannot show the absence of bugs; analysis can cover all inputs. |
| 8 v-model | 25–31 | Unit, integration and system tests answer detailed design, system design and requirements. |
| 9 harness | 32–35 | A driver and stubs let a unit run without the components around it. |
| 10 unit-test | 36–41 | A unit test has a driver, data and an oracle, and may miss faults. |
| 11 fowler | 42–43 | Eight rule headings by M. Fowler; their content is not visible. |
| 12 who-tests | 44–47 | Different tests differ in who performs them, where, and against what. |
| 13 test-steps | 48–51 | A test needs a target, a strategy, cases and an oracle. |
| 14 strategies | 52–57 | Inputs can be chosen exhaustively, randomly, from requirements, or from code. |
| 15 equivalence-class | 58–62 | Failures are uneven, so divide inputs into classes and test one of each. |
| 16 boundary | 63–67 | Errors gather at boundaries, for example `abs` of the smallest integer. |
| 17 combinatorial | 68–73 | The meaning of the problem groups 343 combinations into 6 cells. |
| 18 pairwise | 74–78 | Covering every pair of values needs far fewer tests than all combinations. |
| 19 summary | 79–83 | From a functional requirement, through representative values, to test cases. |

## Pass 2: words with two meanings, concepts with two names

| Issue | Where |
|---|---|
| bug / flaw / mistake / error / fault / failure, never separated; "failure" is defined as an input | 03, 08, 11, 14, 41, 58, 63 |
| "error" also means clock offset and error message | 06, 70 |
| "functional": a system-test stage, a strategy for all stages, a kind of requirement | 31, 55, 57, 79 |
| "class": Java class, equivalence class, subclass, the students | 36, 60, 63, notes |
| region / group / class / cell for one idea | 24, 55, 60, 72 |
| test level / stage | 25, 31, 57 |
| unit / subsystem / component | 28, 32, 36 |
| test data / input data / inputs / picks / values | 38, 44, 52, 58, 63 |
| oracle / expected results / results to check | 39, 44, 51 |
| test / test case / row | 44, 50, 74 |
| requirements / specification / intent | 17, 30, 64 |
| inspection / code review | 19, 24 |
| client / customer | 45 |
| developer / programmer (same brown figure) | 46, 47 |
| stub that "mocks" | 34 |
| edge / boundary / boundary condition / corner case | 43, 57, 63, 67 |
| combinatorial selection / combinatorial testing / pairwise | 69, 74, 81 |
| purple and blue: testing/analysis, number regions, branches, cells | 18, 24, 56, 72 |

## Pass 3: the chain

- The cover question is dropped until page 14. Pages 8–13 are a catalogue without a thread. Fix: show page 13 right after page 7 as a map, and mark the position on it later.
- Later pages contradict or drop earlier ones in items 1, 3, 5, 7, 8, 10, 12, 16, 18, 21 and 29.
- Lost: 24, 57, 60–62, 68–69.
- Bored: pages 5, 8 (seven steps), 11, 12.
- Densest pages: 15, 17, 10 (its last step).
- Emptiest pages: 2, 11, 5 (the cover is excluded).
- Density suits a class otherwise; pages 5 and 11 could be one step each.

### Numbers

- Correct: the 24-bit digits and the error per tick, 0.34 s, 584 m (from 1.7 km/s), 198, 22, all class sizes, 30%, 1.1, 343 and its six cells, 24 pairs, the five rows, the impossibility of four, the minimum of 5, 6 and 8 tests (4 checked by trying all rows; 10 and 20 from the known formula), and "one of the three faults".
- Wrong: 584 years (item 32).
- Not checkable from the material: dates, casualties, losses, eras, the Scud speed. Only page 2 (IBM) and page 11 (M. Fowler) name a source.

## Pages that read well

Pages 1, 6, 9 (apart from "harness") and 13. Also steps 05–06 (Patriot), 38–40 (unit test), 52 and 54–56 (strategies), 58 (picking game), 71–72 (cubes and cells) and 75–76 (pairs).
