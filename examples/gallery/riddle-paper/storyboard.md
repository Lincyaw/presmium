# Riddle Me This: two-minute paper video, storyboard

## A. Brief

- Kind: paper video (explainer). English narration, voiced by Volcengine (`seed-tts-2.0`, voice Tim,
  `en_male_tim_uranus_bigtts`, natural speed, with a style instruction: a researcher presenting a paper to colleagues,
  natural and warm, curious on questions, light stress on key numbers; it is the voice's `style` in `index.pmd`), with
  burned captions; each scene state follows its sentence's length. "9.98%" is spoken as "nine point nine eight percent"
  (the voice garbled the digits).
- Audience: developers and researchers who use coding agents (Claude Code, Codex).
- Before: "Agent replies are hard to read because of odd words and jargon."
- After: "A fluent reply can still be a riddle; most of the trouble is missing context, and asking for more detail
  makes it worse. UnRiddler fixes it from the dialogue's shared state."
- Length: about 2:05 with the voice (63.5 s on the silent timing), 16:9, 1920 × 1080: a narrated cover, then eight
  states of the same scene, the last one a narrated end card.

## B. Claim

看完后，观众明白通顺的回复也可能是谜语，病根多在上下文，因为他们看到同一段回复的五处说法各要回头查一次，而“说详细点”只让读数变高。

ABT: coding agents do more and developers read every report, AND they decide from it; BUT 31% of sessions hold a reply
that must be decoded, mostly for missing context, and style prompts make it worse; THEREFORE ground the reply in the
dialogue's shared state (UnRiddler, 14.29% → 9.98%).

Shape: one element all the way through (the riddle reply of the paper's Figure 1). Turn at 31 s (the "more detail"
prediction).

## C. Picture

- Central picture: the riddle reply with five underlined spans, each pulling a yellow lookup line to the chat
  history, the code search or the test records. The number of lines is the decoding effort.
- Money frame: end of state 5, the same card in the clear wording with the lookup counter at 0.
- Spatial convention: the reply card on the left; evidence (sources, field, meter, shared state) on the right.
- One meaning per colour: blue = the developer; orange = opaque wording (C1); red = cryptic / missing context
  (C2–C5); yellow = lookups (decoding effort); green = clear reply / UnRiddler; grey = baselines.
- TERMS: "cryptic reply" (not riddle response, unclear answer); "lookup"; "shared state"; "UnRiddler".
- LOOK: light surface, the paper's Figure 1 hues, no glow, no particles; one move at a time.
- No source citations on screen (figure, section or table numbers); sources live in E below and on the reading page.

## D. Steps

Times are those of the voiced cut (each state lasts as long as its sentence); the silent timing is in `index.pmd`.

| # | Time | Rest frame | What moves (cause → effect) | Narration | Carries into next |
|---|---|---|---|---|---|
| cover | 0–11.6 | "A paper in two minutes", title, subtitle, authors, CUHK-Shenzhen; a small agent reply with five underlined lines and a yellow "?" | title rises → subtitle, authors → reply card slides in, its lines underline, the "?" pops | This is Riddle Me This, a paper from CUHK-Shenzhen. It asks: when a coding agent reports back, can developers understand it? | the title flies into the corner mark |
| s0 | 11.6–20.2 | Dev question; agent's five-line reply | bubble enters, reply lines rise one by one | You ask your coding agent what changed in the cache adapter, and whether you can merge it. It replies in five short lines. | the card stays |
| s1 | 20.2–34 | five spans labelled C1–C5, five yellow lines to three sources; "Lookups 5" | span i underlines → its line draws → source pulses, counter +1 | Every line is fluent, yet none of them stands on its own. Each one sends you back to the chat history, the code search or the test records. The paper calls these cryptic responses, and sorts them into five kinds. | the card shrinks into one red dot |
| s2 | 34–49.3 | 48 session strips (illustrative), 34 of 317 replies red, 15 sessions outlined; 10.6% / 31.3% / 59% | dots fill → cryptic ones turn red → sessions holding one get outlined | How common are they? Across 11,472 real coding sessions, about one reply in ten is cryptic. Yet 31% of sessions have at least one, and for the highest-rate models, 59%. | the red dots fly out |
| s3 | 49.3–61.7 | 34 dots in one row: 11 orange (31.7% opaque wording), 23 red (68.3% no opaque wording) | dots line up → split → labels → which object · which tests · why | And it is mostly not jargon: only 31.7% contain opaque wording. The other 68.3% leave out context: which object, which tests, and why. | dots converge back into the card |
| s4 | 61.7–79.1 | card again; bubble + "Explain in more detail."; meter Vanilla 14.29% vs Detailed 19.13% | card re-forms → the "more detail" chip → the Vanilla bar → the red bar grows past it | So why not ask the agent to explain in more detail? On 300 replayed sessions, replies with no extra instruction, which the paper calls Vanilla, are cryptic 14.3% of the time. The detailed prompt raises that to 19.1%. | the card stays; the chip leaves |
| s5 | 79.1–97.5 | shared-state panel (goal, objects, constraint, status, risk check); the card in clear wording; "Lookups 0" | row i lights → line i rewrites → counter −1 | The paper's answer is UnRiddler, an agent skill. It tracks the dialogue's shared state, the goal, the objects, the constraints and what has been verified, and checks for risks before replying. No fine-tuning is needed, and the same five lines now need no lookups. | the clear card shrinks into the UnRiddler bar |
| s6 | 97.5–116.5 | seven bars of Table 2, a dashed Vanilla line; per-model before → after | baseline bars grow → UnRiddler bar grows last, below the line | UnRiddler comes in below every baseline: 9.98%, down from 14.29%. The detailed prompt, Caveman and Humanizer all do worse than Vanilla. The gain is large on GPT-5.6-sol and Fable 5.0, and small on Opus 4.8. | the green bar becomes the title's underline |
| s7 | 116.5–124.7 | title card | title rises over the green line, holds | The takeaway: judge coding agents not only by whether their code works, but by how much effort their reports ask of the reader. | end |

## E. Numbers and sources

| On screen | Value | Source |
|---|---|---|
| sessions, replies | 11,472 / 76,158, 11 model versions | §3.3, Table 3 |
| cryptic replies | 10.6% (10.62%) | §5.1, Fig. 3 |
| sessions with ≥ 1 | 31.3% (31.34%) | §5.1, Fig. 3 |
| highest-rate models | 59% (Opus 4.8 59.26%, Fable 5.0 59.20%) | Fig. 3, Table 3 |
| with / without opaque wording | 31.7% / 68.3% of cryptic replies | §5.1, Fig. 4 |
| Vanilla / Detailed / Caveman / Humanizer / Karpathy / ELI5 / UnRiddler | 14.29 / 19.13 / 15.29 / 14.54 / 12.51 / 12.18 / 9.98 % | Table 2 (300 replay turns, 3 models) |
| per model | GPT-5.6-sol 8.22→3.44, Fable 5.0 17.52→9.96, Opus 4.8 17.13→16.53 | Table 2 |
| the dialogue | constructed example | Fig. 1 |

The session field is illustrative (48 strips, mean length 6.6 as in Table 3); its red share 34/317 = 10.7% and its
outlined share 15/48 = 31.3% match the paper's rates, and 34 red in 15 sessions ≈ 2.25 a session as in Table 3
(8,086 / 3,595).

Left out on purpose (reading page only): the linear probes (ROC-AUC 0.80; 0.81 in §1 vs 0.82 in §5.3, inconsistent
in the draft), the detector's precision and recall, the context-length analysis.

## F. Review log

- Round 1: rest frames of every step taken from the exported video. Fixed: a caption split "31 / percent" (numbers now display as 31%, spoken as "31 percent"); the Vanilla line crossing the 12.51% and 12.18% labels (labels now sit on the surface colour).
