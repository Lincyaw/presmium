---
name: presmium-author
description: "Write, edit, present and produce a Presmium teaching document: the sole index.pmd with its pages, blocks, steps and narration; its reading version (web page, notebook) and presentation version (slides, narrated lecture video); writing style for both; voiceover, captions, classroom, export and publishing. Use it to write or revise a lecture, plan pages, write slide text or narration, check, preview, present, record, generate voiceover or export. 写讲义、改文稿、写正文与幻灯片文字、写讲稿、配音、字幕、放映、上课、导出、发布时使用。"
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

## Choose the work

| The author asks to | Read |
|---|---|
| Write a lecture, revise text, plan pages, write slide text or narration | [Writing](references/writing.md) first, then [Document format](references/document.md) |
| Show code, reference project files or run code | [Code](references/code.md) |
| Show something moving or explain a process | `presmium-animate` |
| Draw an SVG figure that builds up step by step, exported as SVG files | `presmium-figure` |
| Make one large piece with several agents in parallel | `presmium-animate/references/team.md` |
| Generate voiceover, choose voices, set captions, record or make the video | [Lecture production](references/lecture.md) |
| Turn a paper link into an animation, voiceover, cover and brief introduction, then post to Xiaohongshu | `presmium-paper-to-xiaohongshu` |
| Build a site, slides, PDF, PowerPoint, notebook, translation or student version; prepare offline | [Publishing](references/publishing.md) |
| Write or restyle a site's homepage (`site/home.json`), choose its theme | [Publishing, Write the homepage](references/publishing.md#write-the-homepage) |
| Run a class with quizzes, polls and students following along | [Classroom](references/classroom.md) |
| Details of every studio and MCP action: conflicts, approvals, audio and image import, transcription | [Assistance](references/assistance.md) |
| Implement a component or service | `presmium-develop` |

## Writing in one paragraph

Each page has one idea and two versions. The reading version is written like a book: formal written language, Chinese in Chinese word order and English in English word order, every sentence carrying information. The presentation version shows a claim as its heading, keywords and pictures, and moves with steps; its explanation is the narration, a separate spoken script rather than the reading text read aloud. Both use one name per concept throughout, and formal words of the audience's field (its own terms, not calques) in titles, labels and narration; a concept is shown before it is named and used, and its first mention defines it. Neither version defends against a reading nobody would make. Shared figures, animations and code are written once; reading paragraphs are limited to `["web", "notebook"]` (or `["web"]` when the document doesn't build a notebook), slide keywords to `["slides", "lecture"]`. [Writing](references/writing.md) has the rules and the review.

## Work through the tools

When the MCP server `presmium` is connected, change the document through its author actions, the same actions the studio's buttons use. The default `presmium mcp` starts or reuses the project's workspace service before initializing its tool catalog. A new project's `.mcp.json` connects Claude Code to it. The server's instructions list this order too; each tool describes its own parameters.

1. **Find the target.** `get_context` gives the current saved page, step, narration, aligned stable narrationIds and actually reported selection; script output is capped at 12 blocks and 2000 UTF-16 characters. When no editor is connected or several targets are possible, name the document/page explicitly; `list_documents` lists documents. Pending editor state is not saved draft content.
2. **Read the context the edit needs.** An explicit single-page title change goes straight to `rename_page` with `section` (page number from 1, or stable ID) and `title`. For content, use `get_document_outline` and `read_document_part` for the complete values you will change and the relevant surrounding pages. An advertised tool does not require a separate capability request. The external MCP catalog is compact. Find additional actions with `operations`, inspect one by name for generated argument summaries, and request `schema:true` only for a complete input definition. For a tool with variants, select the needed action with `name` and `variant` (for example `editor_action` and `body-drafts.read`); its arguments come from the original schema, without returning the other actions. Dispatch through the matching read/edit/spend/write/agent operation tool. CLI `presmium mcp tools <tool>` returns a summary, `--schema` the complete input schema and `tools --all --json` the full catalog.
3. **Save in one call.** Use `edit_document` with `setTitle` for document, page and step titles. Pass `target: {kind:"document"}` or `{kind:"page"|"step", id}` with a stable ID. Batch related titles and content edits into one save. Use `rename_page` for a single page by number, `edit_narration` for a unique exact phrase replacement/deletion or `remove` of one whole script block by stable ID (preferred after a read) or 1-based index, and the discovered `edit_document` operation for canonical operations on text, blocks, steps, narration, timing and assets. Narration edits default to the current editor page/step; missing targets or ambiguous original text are refused. Phrase and whole-block modes are exclusive. Use canonical `setStepNarrations` for the complete ordered list of existing script IDs, including an empty list; omitted links are removed while content used by other steps remains. New blocks can be created with `setNarration` earlier in the same atomic batch. Comments, voice, caption scale and component parameters also have generated one-call actions such as `comment_create`, `voice_set` and `caption_scale_set`. The server reads the current source, preflights, saves and verifies the saved source internally; no separate plan/apply/readback requests are needed. Pass optional `source` when the intent depends on a prior read. A 409 requires a fresh read and an explicit decision, never an automatic retry. The owner's MCP credential already authorizes canonical document editing; execution and paid generation keep their confirmation policies. A simple edit returns saved/changed and editor status; request details only for diagnostics. Versions, hashes, plans and source readback stay on the server for ordinary edits. Plan/apply tools remain for complex reviewed changes, page creation/move/deletion and duplication; deletion retains explicit confirmation. A refused approval is final for that request.
4. **Use the returned evidence.** For a simple edit, report its saved value and editor feedback; do not run whole-document checks or captures by default. Run `check_document` and `get_diagnostics` for code or structural changes, reported failures, or when requested. Fix what you caused; report what you cannot fix. Pending or unavailable editor feedback does not invalidate a successful save or justify repeating the write.
5. **Inspect appearance when the task needs it.** For layout and animation work, `capture_slides` returns the changed page at rest, with `at` for animation moments and `measure` for element boxes. `capture_reading` checks reading layout and phone width; `capture_overview` reviews a deck. Capture only the affected scope. Saved source and reported editor synchronization do not prove visual layout or playback. Don't script a browser for this.
6. **Voiceover and outputs are explicit.** Editing narration never generates audio. Read `get_voiceover_status`, tell the author the engine, the voice and the number of sentences (a cloud engine charges for them), and call `start_voiceover` only after the author agrees; without an MCP host, `presmium voiceover` gives the same report and generates with `--yes`. `build` and `get_builds` make and list outputs. Details in [Lecture production](references/lecture.md) and [Publishing](references/publishing.md).

Discover `undo_document_change` for saved history and `get_document_history` for its entries. `editor_action` controls advertised browser actions, supplying connection/revision/source metadata internally and waiting briefly for a real acknowledgement. Pending returns a request reference to inspect; never resend an action merely because its acknowledgement was lost. Use its `native-history.undo/redo` actions for the mounted editor’s native stack, and `view.set` to change the actual view. Its `recording.*` actions share the native microphone candidate and audition; read state through existing client reads. Cancel an exact pending request through `cancel_authoring_client_request`, then inspect its real acknowledgement. Cancellation does not roll back a saved transaction. Required-review workspaces refuse browser source writes.

For native body recovery, use the same `editor_action`: `body-drafts.inspect` returns bounded metadata, then `body-drafts.read` reads an explicitly selected reference in fragments. `body-drafts.restore` recovers a backup into the real editor after preserving its current branch; it does not save. `body-drafts.discard` requires `confirm: true`; a current reference restores saved content, another reference retires that exact backup. `body-drafts.retry` explicitly saves the selected current branch and refuses a changed source or input; required review disables it. Pass only the exact draft reference and business action. Source and connection guards stay internal. See `docs/authoring-actions.md` section 11 for fragment formats and completion semantics.

For project files, discover `list_files` and `read_source` for current paths and bounded raw-text fragments, including invalid documents. Pin the returned version for later fragments. `edit_source` accepts a unique find/replace or complete content, with `create:true` for an exclusive new file; `edits[]` saves up to 16 related files as one transaction. Its source/version checks stay on the server. This requires an external unbound owner and workspace write confirmation, and respects required-review policy. Valid documents use canonical actions; raw document writing only repairs an existing invalid served entry. Read current source/history before repeating a write after a lost reply or `current:false`. `get_project_capabilities` lists selectable templates and `nextTemplatesOffset`; use the existing project creation action with the chosen name.

Workspace review tools are reserved for an external, unbound owner credential. Discover `get_review` for a small summary, then page files/steps or read one exact file diff as needed. Discover `change_review` to accept, reject or restore a checkpoint after workspace write confirmation; reject/restore require `confirm:true`. The server supplies the candidate binding. An optional snapshot pins an earlier read; changed or running candidates are refused. Document-bound assistants cannot accept their own work. After a lost reply, inspect the review/history before deciding another action.

For uncommitted file changes, discover `get_workspace_changes` and `change_workspace_changes`. Ordinary saves and accepted AI edits record independent local history without advancing the project's Git branch or index. Commit needs only `action:commit` and `message`; discard needs `action:discard` and `confirm:true`. Optional paths select exact files; omission captures the current set before confirmation. Versions, index guards and filtered commit blobs are managed internally. Use an optional snapshot only to pin a prior read. Independent changes preserve unrelated staging. Unsupported entries are marked; choose other files explicitly. These writes require an external unbound owner and workspace confirmation, and respect required review. Lost replies require inspecting changes/history before another write. `refreshed:false` means discard succeeded but the document-list notification failed. Saved-history undo and review acceptance remain separate operations.

Skill discovery returns short summaries; use `list_skills` with a name and `details:true` only when the complete resource file list is needed. `build` reads the current saved source internally; pass its optional source only to pin an earlier decision.

Configure native stdio once with `presmium mcp <absolute-workspace-or-document-path>`. A project made by `presmium new` has `.mcp.json` for Claude Code when launched from that project; otherwise use `claude mcp add presmium -- presmium mcp <absolute-path>` or `codex mcp add presmium -- presmium mcp <absolute-path>`. The command uses the nearest enclosing workspace configuration, or the document directory when there is none. It reuses Studio or `presmium serve`, or starts the workspace service before initialization so editing and capture actions are available from the first catalog. Open Studio when an action needs a browser window or approval. Automatic startup preserves approval policy; `--allow` only configures a service this process starts. `presmium mcp --compiler-only <document>` explicitly selects standalone reading, checks and exports without workspace authoring.

Use the native MCP tools already connected to the AI client. For a script or pipeline without an MCP client, `presmium mcp tools` lists the running service's tools from the project's directory, `presmium mcp call <tool> '<JSON arguments>'` prints a result as JSON, and `--out <dir>` saves returned pictures as PNG files. After a service interruption, inspect saved content or task history before deciding whether an unknown-outcome action still needs to be performed; business requests are never automatically replayed. See [Assistance](references/assistance.md) for connection ownership and recovery.

The CLI accepts both the listed compact tools (`operations`, `read_operation`, `edit_operation` and the other permission dispatchers) and original operation names, selecting their endpoint automatically. Inspect either with `presmium mcp tools <tool> --schema`.

Paths in `plan_document_change.change.fileChanges`, source tools and workspace media imports are relative to the workspace root, including the document directory: with `document: "papers/re-search"`, a scene file change uses `papers/re-search/scenes/story.ts` and an image import uses `papers/re-search/figures/result.png`. Files must remain within the selected document's scope; stage external cache figures there or use a ready upload. A definition's implementation path inside `index.pmd` remains document-relative (`scenes/story.ts`).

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
5. Keep unknown versioned component data intact. Report an unsupported capability; never delete data to make a view editable.
6. Never hand-edit `dist/` or derived snapshot fields (numeric `at`, `span`, step maps, published URLs, playback times). A failed compile doesn't undo a valid saved edit, and a previous successful preview may be stale: check which version it shows.
7. Voices and engines come from the workspace's speech service; never invent a voice catalogue or claim an option works without checking. Operator credentials and endpoints stay outside the document.
8. Check the real output: visible text, captions, step navigation and audio. Report what was run and what was not.
