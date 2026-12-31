# Writing in the current document

For a self-contained request, start with `presmium__run`. A fresh page replaces the untouched starter. For animated diagrams send the opening frame first and append steps on the same page. For a static slide send its page and component together. Use `done:false` when another batch follows. Finish once with `done:true`. A saved receipt confirms the document structure.

Use `figure.nodes` for individually editable objects. For custom vectors, send standalone `figure.svg` with the SVG namespace or a default-export React `component.tsx` with a fresh `definitionId`. These create files in the final `done:true` batch. Check `withFiles` for the current write policy.

Give each page one claim. Show comparisons with alignment, progression with movement, and choices with their consequences. Keep the same objects and colors across pages. Preserve necessary conditions and units. Remove labels and prose that repeat the picture. Use the reader's language and only supplied evidence.

For revisions read just the target with `presmium__read({section:2})` if needed. Pass the returned `next` object unchanged to continue. Revise by ID. Combine related title and content changes in one batch and preserve unrelated pages and steps. For specialized authoring outside the editor request the specific file with `input.path`.
