# Dataflow Analysis 4: Available Expressions

17 pages and 67 steps explain when an expression result can be reused, derive forward gen/kill and intersection, solve the original five-block loop, and compare reaching definitions, live variables and available expressions.

The editable source is [index.pmd](index.pmd). It contains the reading text, steps and presenter narration. [storyboard.md](storyboard.md) records the page plan, source-page references and review decisions. The source PDF is `DataflowAnalysis4.pdf` by Pinjia He, CUHK Shenzhen, with teaching material credited to Yue Li, Nanjing University.

From `examples/se-course`, using Node 24.22.3 or later:

```sh
pnpm exec presmium check dataflow-analysis-4 --json
pnpm exec presmium build dataflow-analysis-4 --to web,slides
pnpm exec presmium serve dataflow-analysis-4 --port 4514
```

Open the printed address, then choose the presentation. Captions are hidden by default for live classroom teaching; the script remains in Presenter View and PowerPoint notes. Arrow keys advance or go back; the presenter's view includes each step's script. Every explanation has a useful default state and needs no additional clicks.

The fixed expression order is `p−1, z/5, 2*y, e⁷*x, y+3`. Run `node verify-facts.mjs` in this folder to recompute gen/kill, both iteration sweeps and the fixed point from the statement sequence.

Generated PowerPoint and PDF files are saved in `dist/`. PowerPoint contains one picture per teaching step, with the corresponding script in speaker notes. The browser presentation preserves the explanatory animation.
