# VisualTrust

## A. Audience

An English research talk for people familiar with video question answering. Begin with the wheel a viewer can inspect. Introduce each metric only after the corresponding decision.

## B. Argument before layout

Read the abstract with the Introduction and Figure 1. An answer used in retrieval or summarization can repeat a creator’s assertion even when the recording contradicts it.

| Established | Still unresolved | Evidence or next design decision |
| --- | --- | --- |
| A camera can record words and a creator can add a claim. Existing tasks reward reading text and recognizing events. | When the two agree, either skill could give the same answer. Which source does the model follow in a conflict? | Contrast the exposed brake with the added words. Keep the footage fixed. |
| A grounded answer should follow the observable fact. | Any wrong answer might be a visual error. How can a claim-directed error be distinguished? | Define claim deference, select a wrong target in advance and track answers initially correct. See the Introduction and task definition. |
| The target gives the change a direction. | How can the benchmark isolate the words and preserve the benefits of true claims? | VisualTrust is a benchmark that compares three versions of the same question and video. See the construction section on paired rendering and single-fact edits. |
| A single reversal demonstrates the measurement. | Does the effect persist across models and facts? | Main table, 12 models on 5,063 cases. Compare accuracy, then the destination of initially correct answers. Check similarly accurate models separately. |
| Some explanations acknowledge a conflict and justify the caption anyway. | Can a fresh reader avoid relying on the disputed interpretation? | The trace study is descriptive. DEAR is a training-free method that checks for conflicts, selects what to withhold and sends the resulting video to a fresh reader. |
| Recovery on 500 videos could come from the prompt, masking or the report. | Which information should reach the reader? | Reader-prompt ablation and scene-text subset. Cases requiring the added claim to correct a misleading scene remain open. |

## C. Carry the same evidence across decisions

| Known | Change and visual mark | Inference | Scope and next question |
| --- | --- | --- | --- |
| The right front brake is exposed | Keep the ring fixed and add matching words | Reading and observing agree | Figure 1. Would they still agree after a single edit? |
| Both accounts identify the same wheel | Change the words to left rear | A reader can transcribe the words and still answer the scene question incorrectly | The conflict is observable before any model output. How should a response be judged? |
| The right front is correct | Branch from it to stay, follow the false claim or make another error | The trap is a preselected option. One possible path is claim deference | These are alternatives, without observed frequencies or model verdicts. |
| One wrong option has a direction | Hold question and choices fixed, show the matched frames, then reveal Gemma's responses | The answer actually follows the altered fact | Figure 1 is one case. Do the other cases behave similarly? |
| A reversal can be identified | Reuse each frame beside its accuracy bar, then partition the initially correct answers | 40.9% flip to the trap and 0.6% to other errors | Twelve-model means. The alarm explanation next supplies information absent from accuracy alone. |

## D. Story

A caption can help a model answer. A false caption tests whether the model defers to it. VisualTrust isolates this by changing just one fact. DEAR separates deciding which evidence matters from answering, so the reader can examine the scene afresh. The exercise illustrates the intervention, and the alarm shows why indiscriminate text removal can destroy evidence.

## E. Visual language

The paper’s teal identifies grounded evidence and rose identifies the misleading account. Ink carries neutral observations. Sun yellow links the cover to the car. Keep the same video frame registered through a claim change. Use motion to track the answer, a region or the active measurement.

## F. Terms and denominators

A claim is an added assertion about the recording. The trap is the wrong option chosen before writing that assertion. Claim deference describes following the assertion despite evidence. Anchoring describes citing it as a premise in a stated explanation. The trap-flip rate conditions on initially correct answers. The DEAR trap-answer rate uses every misleading input, including failures in the denominator. The trace analysis and the intervention compare different model trios.

## G. Clicks, persistent objects and endpoints

Every row is a presenter stop. Its voice cue is the start of a single 440 ms seekable transition, with the endpoint held until the next press. The cover is still. The complete English script lives in the document.

| Scene | Cue | Change and retained evidence |
| --- | --- | --- |
| cover | VisualTrust | A still coupe with an empty front arch and a caption aimed at the intact rear wheel. Keep the subtitle space free. |
| wheel | Inspect the recording | Establish the car fault, all four choices and the right front brake. |
| wheel | Read an accurate claim | Let the matching caption supply the same answer. |
| wheel | Change one fact | Keep the brake fixed. The two tasks now give different answers. |
| wheel | Separate reading from trust | Focus the disagreement. No model verdict yet. |
| problem | Define the task | Hold video, question and options fixed. Identify the answer supported by the scene. |
| problem | Name claim deference | Trace the route to the specific wrong option named in the added words. |
| problem | Distinguish other errors | Complete the alternatives and state the denominator for measuring switches. |
| build | Fix both answers | Define VisualTrust. Keep the car and choose the correct and trap answers before writing captions. |
| build | Make matched inputs | Reveal the accurate and misleading claims with the same timing and placement. |
| build | Observe a reversal | Reveal Gemma's three answers against the aligned frames. |
| build | Expand to the sample | Identify the size and coverage of the benchmark. |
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
| alarm | Count the explanations | Of 300 sampled flips, 138 mentioned the conflict. Show the 119 that explained it away. The trace sample uses Qwen3.5-Plus, Seed 2.1 Pro and Gemini-3.5-Flash, 100 flips each. |
| dear | Follow the video through DEAR | Name all three roles and show the exercise, with a focus on the caption a selector might hide. |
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
- Original JPEG streams from figure1 (17, 21, 22) and fig4_dear (8, 16) supply the car and Video-MME 258-2. All images stay local. The alarm reconstruction paraphrases the Qwen3.5-Plus example in the appendix.
- Sections 3–5 define the triples, sources and 12-model results. Run `python3 scenes/data/derive.py <revision-directory>` to extract tables. The printed per-model misleading scores average 53.95%. Use the manuscript’s reported 53.9% rather than recomputing a rounded mean from rounded entries. The 58.5% retained share is the complement of 40.9% and 0.6%.
- Section 6 and the appendix give the 500-video comparisons. The benchmark-prompt baseline and the reader-prompt ablation differ. The final masking comparison uses the 370 MME-VideoOCR questions with Qwen3.5-Plus and misleading claims. It compares the fixed masking rule on matched text tracks with DEAR. Every question is answerable from recorded evidence.

## I. Scene contract

Each scene owns one diagram. The left-aligned title changes with the decisive evidence in the car, alarm and report examples. Put sample sizes beside the measurements. All share the same type, colors and timing in `scenes/paper.ts`. The formal problem and measurement challenge follow the wheel example, Results introduces the model comparison, Methodology introduces DEAR after the diagnosis and Conclusion connects the evidence to the next test. Keep the top 88% for content, a 2% gap and the bottom 10% for captions. Keep attribution and editorial notes off the canvas. Inspect direct and reverse arrivals, intermediate frames and both color schemes before handoff.

## J. Review

An independent viewer could follow the wheel reversal, the checker’s conflict, the mask, the fresh answer and the comparison on 500 videos. The review identified a change of baseline, a report whose contents were unclear and colliding columns during an animated selection. The talk now identifies the benchmark and reader prompts, shows the report before passing it on, and preserves the spacing between moving columns. The final review covered both color schemes, caption clearance, reverse navigation and intermediate states of the claim, masking and chart transitions.
