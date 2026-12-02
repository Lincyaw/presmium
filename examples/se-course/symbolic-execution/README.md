# Symbolic Execution

An English classroom lecture based on `SymbolicExecution.pdf`, Pinjia He, CUHK Shenzhen: 24 pages and 97 steps.
The running program connects symbolic states, path constraints, concolic input generation and hybrid search.

`index.pmd` contains the pages, steps, reading text and speaker notes.
`scenes/` contains the animations; `components/PathLab.tsx` contains the classroom exercise.
The design and source-page mapping are in [storyboard.md](storyboard.md).

From the repository root:

```sh
pnpm exec presmium check examples/se-course/symbolic-execution
pnpm exec presmium build examples/se-course/symbolic-execution --to web,slides
pnpm exec presmium serve examples/se-course
```

Open this lecture's slides in the printed workspace address.
Advance with the arrow keys or PageDown; PageUp returns to the preceding step.
The PathLab page accepts integer x and y values, provides the three source presets and a Reset button, and shares its values between presenter and projection windows.
The answer step reveals the source witness `(30,15)`.

All narration is written for live teaching; no speech has been synthesized.
The historical SAGE example follows the source lecture, and the hybrid coverage multipliers from its page 88 are omitted because the slide provides no experimental setup.
