# Requirements & Modeling

English software engineering lecture adapted from the supplied 64-page course by Pinjia He, CUHK Shenzhen. The 25 pages and 90 steps follow one question: how does a user's request become behavior we can check?

Open the browser presentation at `/se-course/requirements-modeling/slides/`. Use the arrow keys or PageUp/PageDown to move through steps. Remove `slides/` for the reading version. Spoken notes are stored with every step in [index.pmd](index.pmd).

The identifier exercise on page 24 offers the seven examples from the original course. Select a token, use **Step** to consume one character, **Run** to consume the rest, and **Reset** to return to the initial state. Page 24 also has prepared steps, so the explanation works before any controls are used.

The source entry is `index.pmd`; `scenes/` and `components/` implement its diagrams. [storyboard.md](storyboard.md) records the source-page mapping, the planned states, and review decisions. [../progress/requirements-modeling.json](../progress/requirements-modeling.json) records ownership and delivery status. The original images in `images/` are extracted from the supplied slides and attributed at their point of use.

From this directory, with the repository dependencies installed:

```sh
pnpm exec presmium check . --json
pnpm exec presmium build . --to web,slides
```

The browser form preserves the step animation and exercise. PDF and PowerPoint are static exports; PowerPoint includes the speaker notes.

The delivered PDF and PowerPoint contain a still of every teaching step, captured from the browser presentation. Use the browser form for animation and interaction.
