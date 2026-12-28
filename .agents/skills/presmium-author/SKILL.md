---
name: presmium-author
description: "Write, import, revise and present a Presmium index.pmd document. Use for English research talks from papers or PDFs, slide design, diagrams and explanations, reading and presentation versions, captions, notes, classroom, screenshots, voice, export and sites. 根据论文或 PDF 做学术报告幻灯片、设计封面、编排图文和逐步讲解、编辑讲义与讲稿、导入文件、放映、字幕、截图验收、配音、导出与站点发布。"
---

# Authoring a Presmium document

A **document** is a folder with one editable source, `index.pmd`. The compiler derives the reading version (web and optionally notebook) and presentation version (slides and optionally narrated lecture). Keep all content in that source.

In the Studio document assistant, use the [compact Studio guide](references/studio.md). Call `presmium__run({operations:[...],done:true})` directly, with `done:false` for intermediate batches. For animation send the opening picture first, then append steps to the open page. The editor manages the stream and cursor. Use `presmium__find({variant:"method"})` for templates and `presmium__read({section:2})` for current content including uncommitted edits. Combine `page.update` and `component.update` in one batch for paired title changes. The general MCP, file and build instructions below apply outside this compact tool set.

For new pages or animation requested in a connected editor, [stream pages into the document](references/assistance.md#streaming-pages) with `run document/stream`. In a bound editor, call stream first for self-contained requests. Skip file, window, shell and skill discovery. Show the first composition, then append steps and further pages to the same draft. Reuse a definition with `component` and edit a draft instance with `component.update`. The last batch saves the turn automatically. Continue with the same stream ID for revisions. In the Studio document assistant, update existing pages directly by ID. External streams only edit their own pages. For other saved pages external clients use regular editing actions.

Read the latest saved document before editing. Keep titles, blocks, steps, narration, parameters, comments and production settings there. Scripts can scaffold new documents or submit explicit versioned edits via author actions. Never regenerate an existing document from page descriptions. Without a service, one coordinator edits the latest source and preserves unrelated fields.

A **workspace** has `presmium.workspace.yaml`. Its documents form a tree by `placement` and inherit parent and workspace defaults. See [document format](references/document.md). Open the editor with `presmium studio`.

Terms used throughout:

| Term | Meaning |
|---|---|
| Page | A section of the document; pages are ordered by `sectionOrder` |
| Block | One piece of content on a page: `text`, `image`, `code`, `component` (an animation or interactive part) or `container` |
| Step | One state of a page: which blocks are visible, which state each component shows, which narration is spoken. Slides advance step by step |
| Narration | The spoken script of a step: heard in the lecture video, shown to the presenter, never on the reading page |
| Form | What the document is built into, by renderer id: `web` (reading page), `notebook`, `slides` (presentation), `lecture` (narrated video from the slides). `metadata.renderers` lists the forms a document builds; a new document lists all four |
| Presenter View | The presenter's window while presenting slides: current and next slide, the narration as notes |

## Visual writing

**Let the layout tell the story.** Start with the reader's situation and one focus per frame. Show a relationship through position, size, spacing or motion. Show choices and their effects in place. Use the supplied reference images and the subject's own visual language. Remove duplicate prose, title tags, nested frames and decorative effects. Keep essential labels, verified numbers, units and accessible descriptions. Use the [18 visual checks](references/writing.md#let-the-layout-tell-the-story) for figures, reading pages, slides and animations.

## Core principle for slides

Start with the audience's knowledge and the problem they recognize. Give each slide one complete argument. Build its evidence in meaningful steps on the same canvas. Make the final comparison understandable in silence. Read the final headings as a short abstract. Save questions and transitions for the speaker.

**Give each explanation a distinct job.** Let the figure, motion or highlight show the change. A click can add no words. Add a short local explanation only for a gap the audience would otherwise miss. Before delivery run the [deletion test](references/writing.md#deletion-test) at every stop, first in silence and then with captions.

Align content headings left. Prefer one short active statement without terminal punctuation. Preserve official titles and quoted study questions. Let the claim itself signal a change of subject. Omit subtitles unless the picture needs context. Put conditions beside the relevant evidence. Avoid fine print, branding, decorative dividers and quotation bars. Vary the layout and the operation on every neighboring pair. See [slide writing](references/writing.md#5-the-presentation-version).

**For a paper talk, start with [Research slides](references/research-slides.md).** Trace the reasoning in the abstract and introduction in `storyboard.md` before choosing cases, headings or motion. Show why a baseline is useful before exposing its limit. Keep a case across related steps and pair each observation with evidence for its scope. [Check the order](references/research-slides.md#check-the-order-of-the-argument) in both the plan and the rendered opening. After the illustrated cover and a brief opening, give the task and success criterion their own slide. Make the challenges explicit, show why current practice falls short and explain the central insight. By the first half of the talk, the audience should be able to define the contribution in one sentence and explain how its parts work together. Check this before going into details. Spend scarce time on that understanding first.

Default to English. Explain unfamiliar terms beside the evidence at first use. Bring back earlier figures to assemble a final slide covering the problem, approach, finding and outlook. Use the paper's own visual language. Check the project's Visual Kit and worked talks when available. Follow [click-driven motion](../presmium-animate/references/clicks.md). A click performs one reversible action, normally 440 ms and at most 500 ms. Keep content in the upper 88% and live captions in the bottom 10%. Deliver the editable talk and preview. Voice, export and publication require their own requested workflow.

## Choose the work

| The author asks to | Read |
|---|---|
| Write a lecture, revise text, plan pages, write slide text or narration | [Writing](references/writing.md) first, then [Document format](references/document.md) |
| Turn a paper, PDF or arXiv link into talk slides | [Research slides](references/research-slides.md), [presentation writing](references/writing.md#5-the-presentation-version), [click-driven motion](../presmium-animate/references/clicks.md) and [import](references/assistance.md#importing-existing-files). For a source image use [figure extraction](../presmium-animate/references/procedural.md#assets-and-sources). |
| Show code, reference project files or run code | [Code](references/code.md) |
| Show something moving, explain a process, storyboard a video/promo/paper explainer or tour a paper figure | `presmium-animate` |
| Draw a static/step-built diagram, edit shapes in Studio (`PmFigure`) or export SVG files | `presmium-figure` |
| Make one large piece with several agents in parallel | `presmium-animate/references/team.md` |
| Generate voiceover, choose voices, set captions, record or make the video | [Lecture production](references/lecture.md) |
| Turn a paper link into an animation, voiceover, cover and brief introduction, then post to Xiaohongshu | `presmium-paper-to-xiaohongshu` |
| Build a site, slides, PDF, PowerPoint, notebook, translation or student version; prepare offline | [Publishing](references/publishing.md) |
| Write or restyle a site's homepage (`site/home.json`), choose its theme | [Publishing, Write the homepage](references/publishing.md#write-the-homepage) |
| Run a class with quizzes, polls and students following along | [Classroom](references/classroom.md) |
| Import PowerPoint (`.pptx`), Word (`.docx`) or Markdown, or write from source materials (`materials/`) | [Assistance, Importing existing files](references/assistance.md#importing-existing-files) |
| Capture slide/reading/overview screenshots (`run capture/*`) or verify layout and motion frames | [Assistance, Screenshots](references/assistance.md#screenshots) |
| Details of every studio and MCP action: conflicts, approvals, audio and image import, transcription | [Assistance](references/assistance.md) |
| Implement a component or service | `presmium-develop` |

For splitting an existing document use [Split pages](references/assistance.md#split-pages-into-a-new-document).

## Writing in one paragraph

The reading version uses formal book prose. The presentation version builds a visual argument with brief, local explanations. Narration supplies context, questions and transitions in spoken language. Use one name per concept, show it before using it and define it on first use. Share figures, code and animations across versions. Limit reading paragraphs to the reading forms in use and slide text to the requested presentation forms. See [Writing](references/writing.md).

Keep sources and editorial notes off the slide. Verify facts against the paper and keep provenance in working notes. Review against the latest user instructions.

## Work through the tools

Connect with `presmium mcp <absolute-workspace-or-document-path>`. The native client, CLI and Studio expose four tools. In the reference guides, **verb type/action** means call `verb` with `ref: {type}`, `action`, and the action's fields in `input`.

1. Use `find({})` to list documents or `find({query:"Optics",input:{titleOnly:true}})` to search titles. Omit `titleOnly` to include folders and indexed content. Check the directory when titles repeat. Use `read({})` for the active editor page and step.
2. Copy `ref.document` from the intended hit into a page search such as `find({ref:{type:"page",document:"courses/optics"},query:"Light"})`. Use the returned page ref for `read({ref})` or `edit({ref,action:"title",input:{title:"Optics"}})`. Keeping the returned source pins the edit to what you read.
3. For several related changes use **edit document/change** with `input.operations`. For a reviewed operation, preview it and apply its returned plan after reviewing the affected content. After a conflict or lost response, read the saved state before another edit.
4. For outputs use **run build/start** with `input.to`, then pass a returned job ref to `read` for progress. To screenshot the first slide at step 0, call `run({ref:{type:"capture"},action:"slides",input:{section:"1",steps:[0]}})`. Use `reading` for a reading page or `overview` for a contact sheet.
5. Discover other objects with `find({describe:true,query:"voice"})`. Add `ref:{type}` to see its actions, and `verb` and `action` to inspect inputs. Each action enforces its own approval. Generated audio and its adoption are separate steps.

Scripts use the same JSON. See the [screenshot commands](references/assistance.md#screenshots) to save PNGs from a running workspace.

Workspace edits and media imports include the document directory in their paths, e.g. `papers/talk/scenes/story.ts`. Inside `index.pmd`, implementation paths are document-relative (`scenes/story.ts`). Stage external media inside the selected document or use an upload.

Without an MCP host that has author actions (working on files in a project), edit `index.pmd` directly and use the command line:

```sh
presmium new lesson --type document --title 'Lesson'
presmium check lesson --json
presmium dev lesson
presmium build lesson --to web
presmium build lesson --to slides
presmium ir lesson --out runtime-snapshot.json
presmium script export lesson
presmium script import lesson
presmium voiceover lesson
presmium voiceover lesson --yes --prune
presmium speech key status .
presmium studio .
```

Use `pnpm` and `presmium`. The global command uses its own installation. Use `pnpm exec presmium` for the project version. `pnpm add -g @lincyaw/presmium` includes Studio, renderers and official plugins. Install a project's extra dependencies with `pnpm install`. `presmium studio <dir>` prints the URL to open. Use `presmium script export lesson` and `presmium script import lesson` to edit the narration via `lesson/dist/script.md`. For requested audio, `presmium voiceover lesson` previews usage. Confirm authorization for any charges before using `--yes`. See [Lecture production](references/lecture.md) for engines and video export.

## Rules for the source

1. Work with the document's entities: `sectionOrder` and `sections` (pages), `blocks`, `steps`, `narrations`, `assets`, `definitions`, `production`. Map keys equal their `id`. Page order and child order are ID arrays.
2. Keep IDs when changing or moving anything: comments, steps, narration and translations stay attached through them.
3. Text is typed rich text with stable paragraph, list and table IDs, never Markdown in a string. A block has one parent; reuse a definition or an asset instead of giving one block two parents.
4. Each page has at least one step. A step names the visible blocks, the component states and the narration IDs; a component's state names are the ones its definition declares, never guessed positions. Timing and voices belong only in `production`.
5. For editable diagrams use the built-in `PmFigure` from `presmium-figure`. Edit the same `nodes` and `edges` in the current step that Studio edits. Read the current source and keep manual changes outside the request. Keep unknown versioned component data intact. Report an unsupported capability; never delete data to make a view editable.
6. Never hand-edit `dist/` or derived snapshot fields (numeric `at`, `span`, step maps, published URLs, playback times). A failed compile doesn't undo a valid saved edit, and a previous successful preview may be stale: check which version it shows.
7. Voices and engines come from the workspace's speech service; never invent a voice catalogue or claim an option works without checking. Operator credentials and endpoints stay outside the document.
8. Check visible text, captions and step navigation in the real preview. Verify audio for narrated productions. Report what was and was not run.
