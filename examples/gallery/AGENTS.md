# Presmium Gallery

Every `index.pmd` is its document's editable authority. Documents are filed by category, one folder each; the first entry of `metadata.tags` names the category and `placement.rank` orders them.

- `tutorials/` (教程): seven hands-on lessons in order: `editing`, `content`, `steps`, `code`, `narration`, `classroom`, `publishing` (with an English translation). One short line per page says what to look at or do; the demo carries the rest. Features they show are indexed in `features.json`.
- `cases/` (范例): complete work. `fourier/` is the Fourier lesson with its English translation; `bubble-sort/` and `animation-libraries/` are narrated courses; `promo/` is the product film (read its storyboard before editing its scenes); `riddle-paper/` is a two-minute English paper video (Volcengine voiceover in `.presmium/speech/`, one scene of eight states in `scenes/film.ts`, planned in `storyboard.md`).
- `cases/a4-paper/` is a single-page research note with a 120 BPM score. The reader compares four styles using synced blocks. Set `blocks.paper.parameters.paperStyle` for slides and video. Keep `layout.ts`, `components/`, `scenes/` and `audio/` together when copying.
- `animation-library/` (动画参考) comes from the presmium-animate skill gallery. In the source checkout it is a symlink; the editable workspace copy contains regular files. Keep shared scene imports intact.

To add an example, put a folder with its `index.pmd` under the matching category folder, set the category tag and a rank, keep page text to one line that the demo does not already show, and run `presmium check <folder>`.

In each lecture's directory:

- `index.pmd` is the document. Its ordered sections, content blocks, steps, narration and production settings are the editable authority. Narration cues explicitly click, point or pause at their authored positions.
- `scenes/<name>.ts` implements an animation definition referenced from `index.pmd`. Its declared states map to stable document steps; scene-internal animation durations stay with the definition, while narration start, holds, pauses and voice source belong only in `production`.
- `components/*.tsx` are the lecture's own components, such as the counter whose named action the narration clicks.
- `.presmium/speech/` and `.presmium/speech.lock.json` are the synthesis cache of the narration (voice `edge`, Microsoft Edge's read-aloud voice through a local bridge). A sentence that is not in the cache needs a speech engine to be said: without one, the check reports it, and the rest of the lecture still plays. Keep the cache with the lecture.
