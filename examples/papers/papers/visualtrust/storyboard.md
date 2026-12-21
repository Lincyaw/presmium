# VisualTrust

## A. Audience

An English research talk for people familiar with video question answering. Begin with the wheel a viewer can inspect. Introduce each metric only after the corresponding decision.

## B. Change in understanding

A model may read every word accurately and still choose a false answer. The viewer should be able to identify a directed error, choose a denominator and explain why returning a report can undo masking.

## C. Argument

Changing a caption moves answers toward a specific alternative. After the wheel example, define the task on any question about a recorded scene. Trace the originally correct answer to three possible destinations, then use that same group as the denominator. Matched inputs establish the direction of the change. A separate checker and a reader with restricted evidence can recover much of the accuracy.

## D. Story

Captions can help. A caption can also contradict a visible fact. To distinguish these cases we change one fact, measure where the answer goes and test what information should reach a fresh reader.

## E. Visual language

The paper’s teal identifies grounded evidence and rose identifies the misleading account. Ink carries neutral observations. Sun yellow links the cover to the car. Keep the same video frame registered through a claim change. Use motion to track the answer, a region or the active measurement.

## F. Terms and denominators

A claim is an added assertion about the recording. The trap is the wrong option chosen before writing that assertion. Claim deference describes following the assertion despite evidence. Anchoring describes citing it as a premise in a stated explanation. The trap-flip rate conditions on initially correct answers. The DEAR trap-answer rate uses every misleading input, including failures in the denominator. The trace analysis and the intervention compare different model trios.

## G. Clicks, persistent objects and endpoints

Every row is a presenter stop. Its voice cue is the start of a single 440 ms seekable transition, with the endpoint held until the next press. The cover is still. The complete English script lives in the document.

| Scene | Cue | Change and retained evidence |
| --- | --- | --- |
| cover | VisualTrust | A still coupe with an empty front arch and a caption aimed at the intact rear wheel. Keep the subtitle space free. |
| wheel | Inspect the car | Hold the car and locate the exposed brake. A crossed caption symbol means no assertion was added. |
| wheel | Add an accurate claim | Keep the photo registered. A check mark ties the added words to the matching visible fact. |
| wheel | Change the wheel named on screen | Keep the brake visible. A cross signals that the new words contradict the scene. |
| wheel | Name the error | Connect the two answers and name claim deference. |
| problem | Fix the scene question | Carry the correct answer from the opening into a comparison with a misleading claim. A grounded answer stays correct. |
| problem | Separate the possible errors | Branch from the same correct answer to the preselected trap and to other wrong options. |
| problem | Measure claim deference | Trace the change to the trap and show its count over all cases correct without the claim. |
| build | Track the ball | Read three moments in order, marking the ball before and after occlusion. |
| build | Choose both answers first | Keep the filmstrip. Fix the two answer roles before writing text. |
| build | Edit one fact | Extend the base to two matched sentences. Highlight only the pivot. |
| build | Repeat across five sources | Place the case in the benchmark population. |
| effects | Start without a claim | Anchor the no-claim bar at zero. |
| effects | Add an accurate claim | Grow the true-claim bar on the same scale. |
| effects | Reverse the claim | Extend the false-claim bar to its shorter endpoint. |
| effects | Follow only initially correct answers | Partition the originally correct group by destination. Label the small residual outside the mark. |
| models | Compare no-claim accuracy | Place Seed and Gemini 3.5 on the no-claim scale. |
| models | Measure the same models again | Separate their positions by flip rate while retaining the two model identities. |
| models | Locate the lowest flip rate | Mark Gemini 3.8 at the lowest rate. |
| models | Check all twelve models | Restore the remaining models around these reference points. |
| alarm | Read the alarm | Show the phone with the recorded time. |
| alarm | Read the overlay | Fit the second time over the view without covering the clock. |
| alarm | Reconstruct the stated explanation | Connect the proposed start to the visible time and the wrong answer. |
| alarm | Count the explanations | Retain both times as the count widens to the 138 explanations acknowledging a conflict. |
| dear | Follow the video through DEAR | Draw the possible paths and the original exercise. |
| dear | Check for a conflict | Move focus to the conflicting accounts and show the bypass. |
| dear | Select evidence for this question | Register the masked frame on the original. Keep the arms in place. |
| dear | Start the reader fresh | Show only retained evidence reaching the fresh reader. |
| dear | Reconnect the two paths | Restore the full path with the short and long call counts. |
| results | Answer directly | Populate the direct results for three models. |
| results | Compare accuracy under misleading claims | Link each baseline to its DEAR endpoint. |
| results | Check unframed inputs | Update both views to no-claim accuracy. |
| results | Check truthful claims | Select accurate claims and identify the one decline. |
| results | Count every trap selection | Return to false claims. Compare trap answers across all 500 misleading inputs per model. |
| report | Use the same reader prompt | Anchor the original video under a single reader prompt. |
| report | Pass along the report | Add the report with the original video in place. |
| report | Withhold the claim and the report | Move to the masked video with the report withheld. |
| report | Restore only the report | Return the report to the masked input and compare the two outcomes. |
| close | Return to the car | Return to the car and its exposed brake. |
| close | Keep the text that matters | Restore the clock and contrast the source needed for each question. |
| close | Test that choice on scene text | Compare direct masking and selective withholding on the scene-text subset. |
| close | State the boundary | Keep both sources and state the untested reverse case. |
| conclusion | Problem | Return to the wheel and recall how an added claim changed an initially correct answer. |
| conclusion | Approach | Settle the wheel at upper left and bring back the original and masked views of the lift from DEAR. |
| conclusion | Result | Reduce the masking comparison into the upper right and compare direct and DEAR accuracy for Qwen3.5-Plus on the same 500 misleading inputs. |
| conclusion | Outlook | Settle the chart at lower left. Revisit the alarm and propose testing a caption that correctly mentions snooze and misstates the time. |
| conclusion | Overview | Settle the proposed test at lower right and keep a short takeaway beside each of the four figures. |

## H. Evidence

- Title and experiments follow the supplied ICLR revision. The anonymous manuscript omits the author block. The [public preprint](https://arxiv.org/pdf/2610.21159) provides the byline and affiliations only. Its eleven-model results predate this revision.
- Original JPEG streams from figure1 (17, 21, 22), fig2_construction (7, 9, 10) and fig4_dear (8, 16) supply the car, Perception Test video 1879 and Video-MME 258-2. All images stay local. The alarm reconstruction paraphrases the Qwen3.5-Plus example in the appendix.
- Sections 3–5 define the triples, sources and 12-model results. Run `python3 scenes/data/derive.py <revision-directory>` to extract tables. The printed per-model misleading scores average 53.95%. Use the manuscript’s reported 53.9% rather than recomputing a rounded mean from rounded entries. The 58.5% retained share is the complement of 40.9% and 0.6%.
- Section 6 and the appendix give the 500-video comparisons. The benchmark-prompt baseline and the reader-prompt ablation differ. The final masking comparison uses the 370 MME-VideoOCR questions with Qwen3.5-Plus and misleading claims. It compares the fixed masking rule on matched text tracks with DEAR. Every question is answerable from recorded evidence.

## I. Scene contract

Each scene owns one diagram. The left-aligned title changes with the decisive evidence in the car, alarm and report examples. Put sample sizes beside the measurements. All share the same type, colors and timing in `scenes/paper.ts`. Motivation follows the wheel example, Results introduces the model comparison, Methodology introduces DEAR after the diagnosis and Conclusion connects the evidence to the next test. Keep the top 88% for content, a 2% gap and the bottom 10% for captions. Keep attribution and editorial notes off the canvas. Inspect direct and reverse arrivals, intermediate frames and both color schemes before handoff.

## J. Review

An independent viewer could follow the wheel reversal, the checker’s conflict, the mask, the fresh answer and the comparison on 500 videos. The review identified a change of baseline, a report whose contents were unclear and colliding columns during an animated selection. The talk now identifies the benchmark and reader prompts, shows the report before passing it on, and preserves the spacing between moving columns. The final review covered both color schemes, caption clearance, reverse navigation and intermediate states of the claim, masking and chart transitions.
