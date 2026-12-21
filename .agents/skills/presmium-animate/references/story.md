# From thesis to storyboard

Use this guide for **timed video pieces** (explainers, paper videos, promos, product demos and data stories). For speaker-controlled presentations follow [Click-driven slides](clicks.md) and, for academic talks, [Research slides](../../presmium-author/references/research-slides.md).

This file decides *what* a piece proves and *how* its beats unfold before writing code. Motion craft and sound live in [Lengths](lengths.md), element/operation tables and four-part dynamic checks in [Planning and acceptance](acceptance.md), writing register and terminology in [Writing](../../presmium-author/references/writing.md), math/physics motion in [Procedural](procedural.md), and multi-agent coordination in [Team](team.md). The worked narrated example is `gallery/story/index.pmd` (a 2-minute flow-matching explainer built from real training data).

## The process

Each stage ends in a check; writing scene code comes after the storyboard, not first. When the user explicitly requests automatic completion or no stops, choose the storyline and run the animatic/preview checks internally without adding routine approval gates (preserving explicit preview requests, spending limits and publication authority; see `presmium-paper-to-xiaohongshu` for the configured paper workflow).

| Stage | Produce | Gate |
|---|---|---|
| 0. Brief | Piece kind (below), audience & prior knowledge, before → after belief, primary form and target length range; state assumptions in one line | Before and after fit on one line each |
| 1. Thesis | "看完后，观众明白 X，因为他们看到了 Y" (X ≤ 25 汉字) and one And–But–Therefore sentence | A stranger can restate it; ABT has one *But* |
| 2. Central picture | The one visual where X becomes a visible changing property, plus its money frame | A 3 s cold glance recovers X without a paragraph |
| 3. Shape | Storyline (or 3 distinct options when interactive), turn position (40–60% in), spatial convention, colour roles and term table | The turn happens in the picture, not only in words |
| 4. Storyboard | Step sequence + element and operation tables ([Planning and acceptance](acceptance.md)) | Rest frames read silently and every core operation is executable |
| 5. Script | Per-step narration, timing (`with-animation` / `after-animation`) and cues | Read-aloud length fits each state |
| 6. Animatic | Rest frames + rough timed core operations with narration | Structure and causal operations hold before polish |
| 7. Motion | Transitions between rest frames ([Lengths](lengths.md)) | Every move states its meaning; delete purely decorative motion |
| 8. Review | Spec check, cold checks and four-part dynamic review ([Planning and acceptance](acceptance.md#4-review-four-different-things)) | Cold viewer retells object, operation, result and thesis |

**Kinds of piece** (defaults overridden by the user's brief or reference):

| | Teaching segment | Explainer / paper video | Promo / teaser | Product demo | Data story |
|---|---|---|---|---|---|
| Opens on | Concrete case or question | Puzzle or key result | Result or striking image; brand by 5 s | Finished result, then start | Encoding, then first turn |
| Holds | Dead still | Dead still | Still or subtle breath; still camera | Still on each result | Paused at turning points |
| Rhythm | One idea per 6–15 s step | 8–10 s segments; pattern break every 60–90 s | Measured (`lengths.md`), burst of hits | One close-up per action, camera follows pointer | Constant clock, paused not slowed |
| Text | Short labels beside parts | Short labels, colour-matched terms | One short line at most | Real UI text; captions when silent | Axis names, units, direct labels |
| Sound | Narration, no music | Narration, quiet bed at most | Music bed + designed effects | Narration + ducked bed + UI sounds | Narration or silent |

## 1. Thesis and central picture

- **A claim, not a topic.** "讲讲缓存" cannot be storyboarded; "缓存让重复读取变快，因为第二次取同一本书只要伸手到桌上" can. Put the single *But* where the expectation breaks.
- **Make the claim a visible property that changes**: a length, count, position, error whisker or surviving object identity. If the picture needs a paragraph to explain what changed, keep searching.
- **Concrete before abstract.** Start from one case, photon, request or sample; bring in the general rule or formula last as a label on a picture already understood.
- **Introduce → name → use.** Show what a concept comes from through visible motion, land its name beside it, and only then use that label in readouts or narration. Never print a symbol before introducing it.
- **Honest, state-derived numbers.** Compute readouts from the same seeded run or verified source that draws the picture (never fake precision or invent gains). Show baselines on equal scales, label illustrative inputs once in the explanation, and surface real trade-offs or limitations.
- **Confront misconceptions directly.** For a confident wrong intuition, hold a brief prediction before revealing the mechanism; for a circulating myth, state the fact first, mention the myth once, and show the cause.

## 2. Core narrative shapes

Choose the simplest structure that matches what must change in the viewer's mind, rather than forcing a fixed slide order:

| Archetype | Use for | Core progression |
|---|---|---|
| **And–But–Therefore (ABT)** | Short claims (10–60 s), paper teasers | Known premise → what breaks it → consequence/result → hold |
| **Predict → observe → explain** | Counter-intuitive science, bugs, misconceptions | Concrete case → commit to prediction → visible refutation → mechanism → transfer |
| **Bottleneck / mechanism → compare** | Method & systems papers, algorithms, courses | Problem or measured cost → concrete case through mechanism → side-by-side against baseline → trade-off/scope |
| **Gap → instrument → finding** | Benchmark, dataset, empirical & theory papers | What prior evidence misses (or puzzle) → why the new method/instrument is trustworthy → key finding & limits |
| **One picture over time / compare** | Data stories, rankings, history | Establish axes & encoding → run constant clock pausing at turning points (or juxtapose on equal scales) → takeaway |
| **Problem → operate → proof** | Product demos, promos, launches | Familiar pain (or finished outcome first) → real product acts on the same objects → measured result → CTA |

Keep one visual **form** through the piece (continuous take, carry chain where each shot's surviving object opens the next, match cuts, or one frame that rebuilds itself). When adapting a user-supplied reference clip, extract its operations, spatial continuity and timing first ([Planning and acceptance](acceptance.md#1-extract-the-reference-before-adapting-it)) instead of copying only its palette or title card.

## 3. Storyboard and worksheet

Every step rests on the final frame of its state, which is also the slide and reading still. Every rest frame must read alone in 3 seconds (except an open prediction step, which must not leak the answer). Preserve a visual trace of motion (trails, ghost states, round pips, chart points) so stills keep the argument. Keep evidence, axes and moving paths above the bottom 10% live-caption band; use shapes, keywords and numbers on screen and leave sentences to narration.

Record the design in `storyboard.md` before coding (keep actual content, steps and parameters in `index.pmd`):

```text
A. Brief      delivery mode & kind; target length; audience & prior knowledge; before → after; misconception
B. Claim      看完后，观众明白 ___，因为他们看到了 ___。 | ABT | narrative archetype & turn time
C. Picture    central picture & money frame; state-derived readouts; spatial convention; colour roles;
              verified data sources; LOOK (concrete numbers) & BANNED defaults; term table (per writing.md)
D. Steps      | # | State | Time | Rest frame | Operation (cause → effect) | Introduces | Narration & cue | Carry into next |
              + Element design & Operation design tables (acceptance.md)
E. Checks     durations sum; silent rest-frame strip; read-aloud fit; rough timed operations;
              4-part review (facts, layout, runtime, explanatory motion)
```

For multi-agent production, expand this file with shared-module ownership and review-round logs ([Team](team.md)). Inspect `gallery/story/index.pmd` for a complete worked example whose reading notes contain its filled worksheet and whose Three.js scene reads real run data.

## 4. Script, pace and cold review

- **Budget by speaking rate.** Plan ~3.5 汉字/s (~2.5 English words/s) including holds; measure the chosen voice rather than guessing.
- **Write to the corners of the picture.** Explain cause, magnitude and consequence—never narrate what is already obvious ("如图所示，红点变多"). Never print full narration sentences over moving graphics; place at most short labels beside their parts.
- **Sync by meaning.** Use `narrationStart: "with-animation"` for mechanisms and `"after-animation"` when a surprising result should land before words name it. Follow formal domain terminology and register from [Writing](../../presmium-author/references/writing.md).
- **Weed.** Cut interesting tangents off the causal chain, decorative clips, and background music under dense explanations. If a promo voiceover outruns its pictures, trim the script rather than stretching motion.
- **Pace.** Give teaching moves that the eye must track 600–900 ms plus a dwell; keep teaching rest frames still; pause rather than slow down at data turning points; vary shot length or view every 60–90 s in longer pieces.
- **Review from a cold seat.** Never ask "看懂了吗". Run the cheapest checks first: **3 s glance** (rest frame alone), **silent thumbnail strip** (story without sound), **radio test** (sound alone catches empty "这里/如图"), **pause mid-motion** (cause visible?), and **retell** ("讲给没看过的人听"). Log findings as `t · where · problem → exact change · what stays` (P0/P1/P2), then complete the four-part dynamic acceptance in [Planning and acceptance](acceptance.md#4-review-four-different-things).
