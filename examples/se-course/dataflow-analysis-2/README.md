# Dataflow Analysis 2: Reaching Definitions

20 pages and 75 steps follow one question: which assignment can still reach a program point after branches and loops? The source is Pinjia He's `DataflowAnalysis2.pdf` (122 pages), including material credited to Yue Li. The course uses the original five-block, eight-definition example.

The browser presentation preserves animated propagation and a solver the instructor can advance by block or pass. English narration is stored in each step. The reading version explains the same figures in prose.

From the software-engineering course workspace:

```sh
pnpm exec presmium check dataflow-analysis-2 --json
pnpm exec presmium build dataflow-analysis-2 --to web,slides
pnpm serve
```

Presentation: `/dataflow-analysis-2/slides/?view=present`. Use the arrow keys or PageUp/PageDown; direct links accept `section` and zero-based `step`. On the solver page, Next block computes one block, Next pass completes a sweep, and Reset restores the selected step's initial snapshot. The reading version starts its solver at empty sets.

The PDF and PowerPoint exports contain one slide per step. Each PowerPoint slide includes its narration as speaker notes. These exports preserve settled pictures; use the browser presentation to operate the solver and show continuous motion.

- [Editable document](index.pmd)
- [Story and source mapping](storyboard.md)
- [Verification scope](reviews/verification.md)
- [Claim and production status](../progress/dataflow-analysis-2.json)

No synthesized narration or lecture video was generated. Generated exports belong in `dist/`.
