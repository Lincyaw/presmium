# Dataflow Analysis 3: Live Variables

An English classroom lecture adapted from the 90-page Dataflow Analysis 3 PDF by Pinjia He, CUHK Shenzhen, with static analysis material credited to Yue Li, Nanjing University. The lecture contains 17 pages and 72 teaching steps.

The story follows a current value into a future read, derives the backward live-variable equations, and traces the original five-block control-flow graph through three sweeps. The second sweep adds `k` to `IN[B4]`; the third sweep changes no `IN` set.

The editable source is [index.pmd](index.pmd). It holds the page order, reading text, steps, speaker notes and scene bindings. [storyboard.md](storyboard.md) records the source-page mapping, terminology, object continuity and review decisions. The shared [data.ts](scenes/data.ts) contains the code and computed iteration trace; `node verify-facts.mjs` checks the six local examples and all three sweeps against the PDF.

From `examples/se-course/`:

```sh
pnpm exec presmium check dataflow-analysis-3 --json
pnpm exec presmium build dataflow-analysis-3 --to web,slides
pnpm exec sirv dataflow-analysis-3/dist --dev --port 4485
```

Open `/slides/?view=present` for class or `/web/` for reading. Right and Left advance or reverse a teaching step. Each question appears before its answer; the teacher can pause before advancing. Pages use step animation without custom clickable controls.

The delivered PowerPoint and PDF in `dist/` contain one page per teaching step. PowerPoint speaker notes contain the corresponding narration. Those exports show the held step states; the browser presentation also plays the movements between them. No synthesized voiceover is generated.

The per-course [progress record](../progress/dataflow-analysis-3.json) reserves this PDF and lists the delivered outputs and verification scope. Other course agents use their own documents and records.
