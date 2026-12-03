# Dataflow Analysis 5

Why does dataflow iteration stop, and which solution does it find? This English lecture converts the 137-page source into 24 pages and 97 presentation steps, with animations, speaker notes and a reading version from the same `index.pmd`.

The story follows one analysis tuple and one powerset lattice through partial orders, bounds, lattices, monotonicity and the proofs of least and greatest fixed points. The final page connects the theorem’s assumptions to the dataflow algorithm.

Run these commands from `examples/se-course`:

```sh
pnpm exec presmium check dataflow-analysis-5 --json
pnpm exec presmium build dataflow-analysis-5 --to web,slides
pnpm exec presmium serve dataflow-analysis-5
```

In presentation mode, use the arrow keys to advance or reverse one step. The slide overview allows direct jumps. Questions appear before their answers, so pause before advancing on the relation checks and the final fixed-point exercise. Each step’s explanation is available as speaker notes.

PowerPoint and PDF exports are written to this document’s `dist/` directory. Each of their 97 pages represents one resting state; PowerPoint includes the corresponding speaker notes. Continuous motion plays in the browser presentation.

The delivered files use the reviewed browser captures. The native export in this environment rendered the scenes’ textual fallbacks, so it was not used for the delivered files. The PowerPoint figures are full-slide images; their editable scene sources remain in this document.

Source: `DataflowAnalysis5.pdf`, Pinjia He, CUHK Shenzhen; static-analysis material credited to Yue Li, Nanjing University. Figures are redrawn. Per-page source references are in the reading text; the production plan is [storyboard.md](storyboard.md). Run `node dataflow-analysis-5/verify-facts.mjs` to recompute the finite mathematical examples. Verification scope and remaining limitations are recorded in [reviews/verification.md](reviews/verification.md).
