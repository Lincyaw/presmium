---
name: presmium-author
description: "Write, edit, import, present and produce a Presmium teaching document or paper/talk slide deck: the sole index.pmd with its pages, blocks, steps and narration; reading (web, notebook) and presentation (slides, narrated lecture video) versions; writing style, code blocks, voiceover, captions, classroom, screenshots, importing PPTX/DOCX/Markdown or writing from source materials (PDFs/papers), site homepage/themes, export and publishing. 写讲义、根据论文/PDF做学术报告幻灯片(slides)、改文稿、导入PPT/Word/Markdown或来源材料、写正文与讲稿、配音、字幕、截图检查、放映、上课、站点主题、导出与发布时使用。"
---

# Authoring a Presmium document

A **document** is a folder containing `index.pmd`: the only editable source of a teaching document. Everything readers see is derived from it by the compiler: the **reading version** (the web page, and a notebook when listed) and the **presentation version** (the slides, and the narrated **lecture** video made from the slides and the narration). Don't create `lecture.md`, `slides.md` or any second copy of the content.

Web edits and author actions save this same document. Read its latest saved content before changing it. Keep titles, body, steps, narration, parameters, comments and production settings there; checks, builds and publishing read it without regenerating its content. Project scripts may create a new document or request explicit changes through the author actions, with the original source version retained when the change depends on a previous read. They must not reconstruct an existing document from separate page descriptions. Without an author service, one coordinator edits the latest document and preserves unrelated fields.

A **workspace** has `presmium.workspace.yaml`; every `index.pmd` below it is a document, and documents nest in a document tree by their own `placement` (see [the document format](references/document.md)). Settings a document leaves out are inherited from its parent documents and the workspace's `defaults:`. The **studio** is the browser editor started by `presmium studio`.

Terms used throughout:

| Term | Meaning |
|---|---|
| Page | A section of the document; pages are ordered by `sectionOrder` |
| Block | One piece of content on a page: `text`, `image`, `code`, `component` (an animation or interactive part) or `container` |
| Step | One state of a page: which blocks are visible, which state each component shows, which narration is spoken. Slides advance step by step |
| Narration | The spoken script of a step: heard in the lecture video, shown to the presenter, never on the reading page |
| Form | What the document is built into, by renderer id: `web` (reading page), `notebook`, `slides` (presentation), `lecture` (narrated video from the slides). `metadata.renderers` lists the forms a document builds; a new document lists all four |
| Presenter View | The presenter's window while presenting slides: current and next slide, the narration as notes |

## Core principle for slides

Design the argument before the layout. Give each content slide one claim the audience can verify from its figure, comparison, code or example. State the claim in the heading, show the reasoning through the steps, and let the speaker ask questions and connect ideas. Read the final headings in order as a short abstract. Then mute the talk and locate the evidence for each heading.

Align headings to the left edge of the content throughout the deck. Use a short, active statement on one line when possible, without terminal punctuation. Skip generic section names and rhetorical questions. Preserve official titles and verbatim questions that are themselves study material. Omit the subtitle by default. Keep one only if its absence would make the evidence hard to interpret. Put conditions next to the relevant data or in the narration. See [slide writing](references/writing.md#5-the-presentation-version).

## Choose the work

| The author asks to | Read |
|---|---|
| Write a lecture, revise text, plan pages, write slide text or narration | [Writing](references/writing.md) first, then [Document format](references/document.md) |
| Turn a paper, PDF or arXiv link into talk slides (without Xiaohongshu posting) | [Writing](references/writing.md) and [Importing existing files](references/assistance.md#importing-existing-files); paper narrative shapes & examples in [Story](../presmium-animate/references/story.md#3-choose-a-narrative-shape) and [Storyboards](../presmium-animate/references/storyboards.md#papers); cropping arXiv PDF figures & figure camera tours in [Procedural](../presmium-animate/references/procedural.md#assets-and-sources) and [Gallery index](../presmium-animate/references/gallery-index.md) |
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

## Split pages into a new document

In Studio use `presmium__read({ref:{type:"skill",id:"presmium-author"},input:{path:"references/document.md"}})` for bundled references. Use `read({})` for the current source, `read({ref:{type:"document"}})` for page IDs and `find({input:{nearby:true}})` for parent IDs. A directory goes in `ref.document`. Other documents marked `select-first` require a new selection for ordinary edits.

When offered, use `edit({ref:{type:"document",source},action:"previewSplit",input:{sections:["page-id"],title:"New title",parent:"parent-id"}})` then the same request with action `split`. Keep at least one page. Pass `after` for a preceding sibling. Assets and supporting files are copied, hand-written parent lists are separate. Read both checks and the returned tree preview ref. A saved split with a failed check needs inspection before another write. A shell disconnect also requires inspecting affected files before retrying. For a batch edit inspect one operation with `find({describe:true,ref:{type:"document"},verb:"edit",action:"change",variant:"updateText"})`.

## Writing in one paragraph

Each page has one idea and two versions. The reading version is written like a book: formal written language, Chinese in Chinese word order and English in English word order, every sentence carrying information. The presentation version shows a claim as its heading, keywords and pictures, and moves with steps; its explanation is the narration, a separate spoken script rather than the reading text read aloud. Both use one name per concept throughout, and formal words of the audience's field (its own terms, not calques) in titles, labels and narration; a concept is shown before it is named and used, and its first mention defines it. Neither version defends against a reading nobody would make. Shared figures, animations and code are written once; reading paragraphs are limited to `["web", "notebook"]` (or `["web"]` when the document doesn't build a notebook), slide keywords to `["slides", "lecture"]`. [Writing](references/writing.md) has the rules and the review.

Keep slides free of source lines, footnotes and small editorial labels. Put essential conditions in the explanation or narration. Check each slide at presentation size using the [slide writing rules](references/writing.md).

## Work through the tools

Connect with `presmium mcp <absolute-workspace-or-document-path>`. The native client, CLI and Studio expose four tools. In the reference guides, **verb type/action** means call `verb` with `ref: {type}`, `action`, and the action's fields in `input`.

1. Use `find({})` to list documents. Use `read({})` for the active editor page and step. With several documents, take the directory from the document ref.
2. Find pages with `find({ref:{type:"page"},query:"Light"})`. Use the returned ref for `read({ref})` or `edit({ref,action:"title",input:{title:"Optics"}})`. Keeping the returned source pins the edit to what you read.
3. For several related changes use **edit document/change** with `input.operations`. For a reviewed operation, preview it and apply its returned plan after reviewing the affected content. After a conflict or lost response, read the saved state before another edit.
4. For outputs use **run build/start** with `input.to`, then pass a returned job ref to `read` for progress. To screenshot the first slide at step 0, call `run({ref:{type:"capture"},action:"slides",input:{section:"1",steps:[0]}})`. Use `reading` for a reading page or `overview` for a contact sheet.
5. Discover other objects with `find({describe:true,query:"voice"})`. Add `ref:{type}` to see its actions, and `verb` and `action` to inspect inputs. Each action enforces its own approval. Generated audio and its adoption are separate steps.

Scripts use the same JSON. See the [screenshot commands](references/assistance.md#screenshots) to save PNGs from a running workspace.

Paths in `edit document/preview.change.fileChanges`, source tools and workspace media imports are relative to the workspace root, including the document directory: with `document: "papers/re-search"`, a scene file change uses `papers/re-search/scenes/story.ts` and an image import uses `papers/re-search/figures/result.png`. Files must remain within the selected document's scope; stage external cache figures there or use a ready upload. A definition's implementation path inside `index.pmd` remains document-relative (`scenes/story.ts`).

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

Commands use `pnpm` and `presmium`; `pnpm add -g @lincyaw/presmium` includes Studio, renderers and official plugins. The global command uses its installed version; use `pnpm exec presmium` to choose the project version. A project made by `presmium new` works without `pnpm install`: the official plugins and renderers come from the running Presmium, so every export works at once; run `pnpm install` only for the project's own extra packages or to pin its version. `presmium studio <dir>` prints one address to open in the browser (`--verbose` adds the MCP address, its token file and the log file). `presmium script export lesson` writes the narration as one file to polish (`lesson/dist/script.md`); `presmium script import lesson` writes the edited paragraphs back. `presmium voiceover lesson` only reports what generating the voiceover would do (voice service, voice, sentences and characters without audio; a cloud service charges by the character); tell the author, and run it again with `--yes` only after they agree. It generates in the command's own process through the same execution as the studio's Video Production, so no studio or `presmium serve` needs to run; the speech key comes from the workspace's operator directory (`presmium speech key set`). With the voiceover generated, `presmium-lecture export lesson` writes the video ([Lecture production](references/lecture.md)).

## Rules for the source

1. Work with the document's entities: `sectionOrder` and `sections` (pages), `blocks`, `steps`, `narrations`, `assets`, `definitions`, `production`. Map keys equal their `id`. Page order and child order are ID arrays.
2. Keep IDs when changing or moving anything: comments, steps, narration and translations stay attached through them.
3. Text is typed rich text with stable paragraph, list and table IDs, never Markdown in a string. A block has one parent; reuse a definition or an asset instead of giving one block two parents.
4. Each page has at least one step. A step names the visible blocks, the component states and the narration IDs; a component's state names are the ones its definition declares, never guessed positions. Timing and voices belong only in `production`.
5. For editable diagrams use the built-in `PmFigure` from `presmium-figure`. Edit the same `nodes` and `edges` in the current step that Studio edits. Read the current source and keep manual changes outside the request. Keep unknown versioned component data intact. Report an unsupported capability; never delete data to make a view editable.
6. Never hand-edit `dist/` or derived snapshot fields (numeric `at`, `span`, step maps, published URLs, playback times). A failed compile doesn't undo a valid saved edit, and a previous successful preview may be stale: check which version it shows.
7. Voices and engines come from the workspace's speech service; never invent a voice catalogue or claim an option works without checking. Operator credentials and endpoints stay outside the document.
8. Check the real output: visible text, captions, step navigation and audio. Report what was run and what was not.
