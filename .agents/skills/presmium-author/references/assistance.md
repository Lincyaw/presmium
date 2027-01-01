# Editing with the studio and an agent

A connected Studio shows real MCP activity in its existing app bar and highlights stable page, block and step targets. Numeric page/step selectors are resolved to canonical IDs for this feedback. Following pauses when the author types, scrolls or navigates; respect that pause. Local drafts, dialogs, recordings and conflicts keep their ownership. Activity is a transient observation of the tool call, not proof that a build or voiceover job finished: read the tool receipt and the job's actual state. Do not add delays or extra edits just to animate the indicator.

Use **edit page/title** for a page title and **edit document/change** for a batch. Copy the ref from a prior read when intent depends on that version. The action saves through the same transaction and history as the editor. In this guide, **verb type/action** addresses a tool with `ref:{type}`, `action` and the remaining fields in `input`. Use `find({describe:true,ref:{type},verb,action,schema:true})` for its current contract.

Register a new component with `upsertDefinition` and a new image with `addAsset`. Use `replaceAsset` only for an existing asset. Combine them with `insertBlock` in **edit document/change**. Include up to 15 `fileChanges` alongside `operations` to save the sources in that same transaction. Use `{path,content,base:null}` for a new file, or the exact saved file version as `base` for an update. Include the document directory in the workspace file path, e.g. `papers/demo/figures/Fig1E.tsx`. Inside the definition use `figures/Fig1E.tsx`.

Check the action's `approval` and `approvalStatus` with **find** and `describe:true`. The local owner's credential covers **edit image/import** and, when file writes are enabled, creating or updating workspace sources and configuration files. For **edit file/change**, use workspace-relative paths and `create:true` only for new files. For **edit document/change** or **edit document/apply**, use operations and `fileChanges` with the current file version as `base` for updates or `base:null` for creation. Check `withFiles` for operations and streams with files. Whole-document replacements retain their regular approval policy. Wait for a pending approval to finish. Do not repeat a denied or expired request automatically.

For a long saved block or field, use `read(result.next)` to retain the source and field path. Concatenate the decoded text fragments before parsing JSON. A bare offset reads the latest save. After **edit page/preview** use the returned `next.ref`, `next.action` and empty input. If `next.requiredInput` names `confirmDeletion`, inspect the deletion and obtain consent first.

## Streaming pages

In the compact Studio authoring context the host supplies the target, stream ID and offset. Use `presmium__run({operations:[...],done:true})` for a single edit. For animations send the opening frame first and append stops to the active page. Each intermediate batch sets `done:false`. Read current content with `presmium__read({})` or select a page by `section` (1-based) or `sectionId`. To continue a paged read, pass its `next` object unchanged. Obtain fields with `presmium__find({variant:"page.update",schema:true})`. A page title and a scene heading are separate values. Change both in one batch when asked, e.g. `[{op:"page.update",pageId:"methods",title:"Methods"},{op:"component.update",blockId:"pipeline",parameters:{title:"Methods"}}]`. Use `page.select` before appending to an existing page. Use `text.update`, `step.update` and `script.update` for existing contents.

With the full MCP tool set, use **run document/stream** to add pages and animations directly to the open document. In the built-in editor start with stream, omit `clientId` and send each batch directly. Content-only edits in the bound editor need no extra approval. The user can undo each turn in document history. Inspect saved content only to reuse specific existing definitions, assets or references. If a field is unclear, inspect its contract with `find({describe:true,ref:{type:"document"},verb:"run",action:"stream",variant:"step",schema:true})`.

In the final `done:true` batch, use `{op:"figure",id,title,svg}` for standalone XML with `xmlns="http://www.w3.org/2000/svg"`, or `{op:"component",id,definitionId,parameters,tsx}` for a new default-export React component. The editor creates `figures/<id>.svg` or `figures/<definitionId>.tsx` and registers it in the same save. Choose fresh names. For React, optionally add `parameterSchema`, an ordered array of state IDs in `states` and a starting `state`. Reuse the definition by ID without sending code again.

An external client supplies the document directory in `ref.document`. When several editors are open, use `find({ref:{type:"window",document}})` and pass the intended connected editor’s `clientId` in each input. It must advertise `pages.stream`. External clients use workspace write permissions for each batch. If source edits require review, stop and use the regular review workflow. Show the first composition as soon as it makes sense on screen. For example, send this call using fresh IDs.

```js
await run({
  ref: { type: "document" }, action: "stream",
  input: { streamId: "build-1", offset: 0, done: false, operations: [
    { op: "page", id: "build", title: "CI builds the package from a commit" },
    { op: "figure", id: "pipeline", nodes: {
      repo: { type: "repository", x: 150, y: 216, width: 200, height: 112, label: "Source" },
      ci: { type: "service", x: 480, y: 216, width: 190, height: 96, label: "CI runner" }
    } }
  ] }
})
```

Wait for `state:"done"` and `acknowledged:true`. Use `nextOffset`, the count of accepted instructions. If the call returns a pending `ref`, read it until the editor acknowledges the batch. If that final receipt omits `nextOffset`, use `offset + operations.length` once. Stop on a stale, lost or rejected receipt and inspect the editor before sending anything else. Never resend blindly or run batches in parallel.

```js
await run({
  ref: { type: "document" }, action: "stream",
  input: { streamId: "build-1", offset: 2, done: true, operations: [
    { op: "step", id: "trigger", title: "Push triggers CI",
      edges: { pipeline: { push: { from: "repo", to: "ci", dashed: true } } } },
    { op: "step", id: "package", title: "Produce the package",
      changes: { pipeline: { output: { type: "artifact", x: 810, y: 216, width: 178, height: 134, label: "Package", color: "ok" } } },
      edges: { pipeline: { write: { from: "ci", to: "output" } } } }
  ] }
})
```

- Keep one `streamId` of up to 80 ASCII letters, digits, dots or hyphens. Send 1–24 instructions per call, preferably under 3,000 JSON characters. Set `done:true` on the last batch. After a successful save, continue the same stream at the next offset for follow-up changes.
- Each `page` creates the first step. Include `firstStepId` to address it later. Add `text`, `math`, `code`, `image` or `component` blocks on the current step. Reference existing assets and component definitions. Use `script` for spoken text. Repeat `page` for other slides. Give each page, block and step a document-unique ID.
- Use `component` with a `definitionId`, public `parameters` and an optional named `state`. For project definitions copy the ID and declared states from the document. The built-in `presmium.figure` definition is available in a blank document and reused across pages. The `figure` shortcut creates the same component. See [figure coordinates](../../presmium-figure/SKILL.md#1-editable-figures).
- To explain a paper mechanism with editable objects, use `figure` and the [research objects](../../presmium-figure/references/studio.md). Give each test, score, observation and claim a stable ID. Change its status, fraction or mask in the next step.
- For whole-slide paper templates send one page with its component per batch. Use `presmium.paper.cover`, `problem`, `method`, `evidence` and `conclusion` under the same prefix. For specialized diagrams discover the catalogue through `find({describe:true,ref:{type:"document"},verb:"run",action:"stream",variant:"component"})`. Set `variant` to the full template ID for an example and valid states, plus `schema:true` for fields. Use the paper’s own data. Omitting the state saves the full picture. Manual slides reveal one animation state per click. Playback, video preview and export advance through the same states automatically within the authored timing. Use an initial state and explicit `step.states` for individually editable steps, timing or narration. The editor registers each used definition. Keep scene code out of the document.
- To reuse a saved instance, pass its `definitionId`, `fromBlockId` and `parameters:{}`. Add public overrides to `parameters`. An optional `fromStepId` selects the picture and state of a step on that page. This preserves private and read-only values without putting them in a tool call. Use a fresh block ID and a distinct figure name for SVG export. Never set a scene implementation path.
- A `step` carries forward the last picture. Use `hide` and `show` for block IDs and set `states` or `parameters` by block ID. Each top-level parameter replaces that field. For figures, `changes` takes partial fields by block ID then node ID. Add new nodes with all required fields. Pass `edges` by block ID then connection ID with a complete `{from,to}` connection or `null` to remove it. Keep these shortcuts separate from complete `nodes` and `edges` maps in `parameters`.
- Use `component.update` to correct the same instance across its steps. Include `stepId` to affect a single step. Supply a declared `state` (or `null` to reset), public `parameters` or nested `changes`. Keep `parameters` and `changes` in separate instructions. For example, `{op:"component.update",blockId:"pipeline",changes:[{op:"set",path:["nodes","ci","color"],value:"ok"}]}` recolors the CI runner while preserving each connection. The `node.update` shortcut performs the same kind of edit. Across steps, a nested edit applies where its parent object exists. A path with no matching parent is rejected. Keep implementation code, private fields and read-only fields out of these updates.
- Check `saved:true` on the last acknowledged batch. Describe the result briefly. Do not duplicate pages through file edits, request manual insertion or resend a batch after a lost reply.

## Connecting to Studio

Native stdio is the default for local AI tools. For an external HTTP MCP client, use the Streamable HTTP URL and token-file path printed by Studio. Read a service-state JSON file's `token` field, or a plain token file as its credential, and send `Authorization: Bearer <token>`. When Studio starts its own workspace service, the default URL is `http://127.0.0.1:4321/mcp`, preserved with its token for the same launch directory across restarts and upgrades. A Studio borrowing an existing workspace service retains that service's URL and credential. With `--host 0.0.0.0`, use the printed network MCP URL from other machines. When another workspace holds port 4321, Studio can use a free port and prints that its MCP address differs; use an explicit `--preview-port` for a fixed address.

For stdio clients, configure `presmium mcp <absolute-workspace-or-document-path>` once. An explicit path keeps the target independent of the client's working directory; the generated project configuration may instead use the project as its working directory. The command finds the nearest enclosing `presmium.workspace.yaml`, or serves the document directory when there is none. It reuses Studio or `presmium serve` for that workspace, or starts the workspace service using its own Presmium installation. Initialization waits for that service, so the first tool catalog has workspace authoring and captures. Use the connected native MCP tools directly.

Multiple stdio clients share a workspace service. A client closes only the service it started and releases its workspace lease; clients using an existing service leave it running. If that owner exits, surviving stdio clients can acquire a replacement for subsequent requests. Studio started later with its default local listener settings borrows the same service; closing that Studio leaves the service running. Its original stdio owner must stay open: closing that owner stops the borrowed service and ends Studio. Studio does not migrate to the replacement host. For explicit Studio `--host`, `--preview-port` or `--preview-url` settings, stop the current service and start Studio with those settings first. A service from an older Presmium version may need to be stopped before the current Studio can attach.

Service identity includes the process, so stdio discovery follows restarts with the same URL and token. Every sent business request remains on its original connection and is never replayed. After an unknown outcome, inspect saved content, history or task state before deciding on another action. Only readonly subscriptions are re-established automatically.

Paid generation, execution, credential changes and browser control keep their own policies. `--allow <kinds>` configures only a service this process starts; an existing service keeps its policy. Open Studio for an approval window or browser-only author actions. Use `presmium mcp --compiler-only <document>` explicitly for standalone document compilation without workspace services; its execution kinds retain their explicit `--allow` policy. The standalone `presmium-mcp` executable reuses an existing service or uses this explicit compiler mode; automatic workspace startup belongs to the main `presmium mcp` command.

Install Presmium once with `pnpm add -g @lincyaw/presmium`; Studio is included. Run `presmium studio <workspace-or-document>`; open the complete address it prints. Editing and preview need no model. The document editor uses one native BlockNote editing surface across the whole document, including cross-block selection and native history/comments. An animation or chart preview's toolbar has Comment on step for the whole content block or one step.

In Studio, AI source edits use a private candidate workspace while the author keeps editing. A stale publication returns the current author source to the candidate; read it again and retry the intended change. Required review keeps candidate edits separate until acceptance; rejecting them preserves the author's saved content. Each published writing tool has its own version.

Web and agents modify the same `index.pmd`. Read the current document version, submit semantic edits or a full JSON document using the workspace's document transaction API, and retain unsaved input on conflict. `baseDocumentVersion` is the authoring CAS version, not a runtime IR digest.

When connected to a workspace MCP host, discover saved entities with `read document/get`, then read complete values with `read document/field`. Retain source on every continuation and use returned offsets to assemble explicit JSON-text fragments before parsing once. A changed source returns 409; restart the read rather than combining versions. The full `read document/full` remains available to SDK consumers but may exceed the agent's tool-result budget. Changes use `edit document/preview` and `edit document/apply` through the Web transaction and return saved-source verification; generic large change inputs/results are not yet bounded. Compilation is a separate result. Do not substitute mouse automation or an edited runtime snapshot for an available author action. Compiler-only stdio reports these authoring services unavailable.

## Split pages into a new document

In Studio use `presmium__read({ref:{type:"skill",id:"presmium-author"},input:{path:"references/document.md"}})` for bundled references. Use `read({})` for the current source, `read({ref:{type:"document"}})` for page IDs and `find({input:{nearby:true}})` for parent IDs. A directory goes in `ref.document`. Other documents marked `select-first` require a new selection for ordinary edits.

When offered, use `edit({ref:{type:"document",source},action:"previewSplit",input:{sections:["page-id"],title:"New title",parent:"parent-id"}})` then the same request with action `split`. Keep at least one page. Pass `after` for a preceding sibling. Assets and supporting files are copied, hand-written parent lists are separate. Read both checks and the returned tree preview ref. A saved split with a failed check needs inspection before another write. A shell disconnect also requires inspecting affected files before retrying. For a batch edit inspect one operation with `find({describe:true,ref:{type:"document"},verb:"edit",action:"change",variant:"updateText"})`.

## Screenshots

Use the native MCP tool `run` with `ref.type` set to `capture`. In a multi-document workspace, copy the desired document directory from `find({})` into `ref.document`. For one page, pass its stable ID or its 1-based number **as a string** in `input.section`. To inspect the live arguments, use `find({describe:true,ref:{type:"capture"},verb:"run",action:"slides",schema:true})`.

From a workspace with Studio or `presmium serve` running, these examples save PNGs in separate directories:

```sh
presmium mcp call run '{"ref":{"type":"capture"},"action":"slides","input":{"section":"1","steps":[0]}}' --out shots/slides
presmium mcp call run '{"ref":{"type":"capture"},"action":"reading","input":{"section":"1","width":390}}' --out shots/reading
presmium mcp call run '{"ref":{"type":"capture"},"action":"overview"}' --out shots/overview
```

- **Slides.** Omit `steps` for every step’s rest frame. Use `at` for milliseconds into each selected step’s animation (up to 12 frames per call). Compare with `arrive:"backward"` in a separate call without `at`. A `capture-page-reloaded` error means backward navigation reloaded the page. Use `measure` with a CSS selector for bounds and text, `appearance:"dark"` for the dark theme, `scale:2` for fine detail or `clip` for a region. With `captions:false`, the result still includes narration as text.
- **Reading.** The service scrolls through one reading page to load its components, then captures it at rest, up to 8000 pixels high. The default width is 1280 CSS pixels.
- **Overview.** The contact sheets show each page’s last step by default. Use `input.steps:"all"` for every step. The result also identifies the full-size frames in reading order.

For retained review evidence, set `input.retain:true` and use `capture.manifestFile` from that call. A scene that fails to bundle appears in the capture’s `problems`; **run diagnostics/check** reports the file and line. For `capture-preview-failed`, use **read diagnostics/get**.

## Media and author actions

For files on the client's machine, use `run upload/prepare({kind:'image'|'audio'})`, open its URL to
select a file, and read readiness with the same operation's `{upload}`. SDK consumers can use
`uploadMedia(document, kind, File, signal?)` directly. Import ready bytes through the existing
`edit image/import({upload})` or `edit audio/import({upload})`. For `run voice/clone`, each of
`sample` and `consent.statement` can use `{upload}` directly, or retain its workspace-relative file
path; each clone input is limited to 10 MiB. Do not import clone inputs as canonical assets first, and
use only the actual speaker's consent. Owners can stage audio for separately approved training even
when canonical writes require review; imports retain their review checks. Do not send base64 through
model arguments. Studio fixes clone inputs before its spending confirmation; the host handles preparation
and cleanup without extra model calls or parameters. If preparation expires, request fresh approval.
The import applies its own approval policy and records the change in history. The temporary upload leaves the document unchanged. Links last ten minutes, allow one transfer and expire when the service stops. See
`docs/authoring-actions.md` section 7 for limits and ownership.

For existing workspace audio or images, call `edit audio/import({path})` or
`edit image/import({path})` with a same-document workspace-relative path. Include the document
directory: for `document: "papers/re-search"`, use `path: "papers/re-search/figures/result.png"`.
Files in a workspace `.cache` outside that document are unavailable; stage them inside the document or
use a ready upload. No separate capability,
source or inspection request is needed. The host pins source and actual SHA-256/bytes during preflight and
rechecks them at commit. To adopt recorded audio, call `edit audio/adopt({stepId, assetId})`; source and
asset hash are managed internally. Ordinary results are compact. Pass optional `source` for intent based
on a prior read, and `details:true` for verification details. Advanced `request` preserves the original
explicit native contract; do not mix it with ordinary fields. Inspect these alternatives with `find` and `schema:true`. A conflict or lost response requires checking saved assets/steps,
not automatically repeating an import. Import only registers an asset; insert an image block with its
assetId and alt text separately, and explicitly choose an audio asset before adopting it as narration.

Every tool that writes the document (`edit document/apply`, `edit page/apply`, `edit page/copy`, `edit authoring/apply`, `edit history/undo`, `edit history/redo`, `edit history/revert`, `edit audio/import`, `edit image/import`, `edit audio/adopt`, `edit clip/change`, `edit transcript/adopt`) checks the request before the author is asked: a stale source, a changed or missing file, a wrong SHA-256, an unknown or changed plan, a missing deletion confirmation, a history target that is no longer next or an uncommitted edit returns its error at once, without an approval request. Fix the request (read the current source, plan again) instead of asking the author to approve it. The write checks again after approval: if the document changed while the author was deciding, it returns 409 and writes nothing.

`run transcription/start`, `run voiceover/start` and `run voice/preview` follow the same order: a stale source or IR revision, a changed audio digest, an unknown asset, page or step binding, an engine that cannot transcribe, a transcription already running for the document, a reused, cancelled or failed intent, or an unknown, expired or changed preview quote returns its error without an approval request. `build` checks its saved source, targets and inputs first as well: an unknown target returns `job-target-unknown` (422, with the targets the document can be made into), and when every target already has a job for that exact source it returns those jobs with `reused: true` without asking or building again. Naming an engine that cannot transcribe or synthesize, or one that is not configured, returns 422 (`transcription-engine-unsupported`/`-unknown`, `voice-engine-unsupported`/`-unknown`, not retryable): pick an engine from the capabilities instead of retrying; 503 means the speech service itself is unavailable. Cancel tools ask only when there is something to cancel: an unknown job id returns 404 at once, and a job that already ended (or is already cancelling) returns its current state without asking. Some failures carry a `detail` and an author-readable `message` in the document's language, for example `workspace-file-missing` (`detail.path`) or `history-target-changed` (`detail.revision`, `detail.which`: read the history again); relay that message to the author rather than the code.

Read an existing real plan with `read production/get({request:{source}})`; explicitly read the IR resource first if it needs preparation. Use its actual binding with `edit clip/preview` and authorized `edit clip/change`. Removal needs no valid plan and retains the original asset. Validation retains no plan, and apply repeats media and timing checks. For voices, `read voiceover/capabilities` and `find voice/list` share Web discovery without compilation or synthesis; configured engines do not prove a provider request will succeed. Voice selection and generation remain separate.

For generation, copy the source, IR revision and scope targets from `run voiceover/prepare`, then use authorized `run voiceover/start` with a client intent. List jobs with `find({ref:{type:"voiceover"}})` and read a returned job with `read({ref})`; `run voiceover/cancel` can precede admission and remains available when current JSON is invalid. Web and MCP share the same process-local task owner and monotonic sequence. A completed job still needs actual cache/production-plan verification. Audition uses `read voice/quote` then separately authorized `run voice/preview`; read its bounded audio resource instead of requesting data URIs, and do not describe generation as observed browser playback. The old synchronous `lecture_synthesize` plugin tool is no longer exposed.

For saved audio, read `read transcription/capabilities` and the actual provider declaration first. A configured engine is not proof that authentication or recognition succeeded. Only `run transcription/start` starts paid recognition, after host authorization; never supply `confirmed` or `origin` in model arguments. Use `find transcription/list` to discover bounded live task summaries; continue with `nextCursor` as `cursor`. New earlier tasks appear on a fresh first page, and a removed cursor returns 409. No source or verification parameter is needed for paging. Use `read transcription/get` to poll complete native details and `read transcript/get` to read an exact immutable candidate. Read only needed fields with optional `path` (for example `["result", "segments", "0"]`); large values use bounded JSON-text fragments. Continue with `nextOffset` and the same candidate ID, revision and path, then parse the assembled text. No additional source or verification token is needed. Cancellation uses `run transcription/cancel`; keep the original intent when an answer is lost. A pre-admission cancellation has no fabricated task, and broken current JSON can still be inspected or cancelled by known task ID.

Adopt a candidate through `edit transcript/preview` and `edit transcript/adopt`, using the shared source, candidate revision, draft revision and returned plan ID. Explicitly choose stable steps and preserve or resolve existing pronunciation/cue atoms; a conflicted preview has no applicable plan. Do not flatten protected atoms, invent word times or silently change the voice source. Selecting a real TTS voice and generating it remain separate explicit operations. Required agent review remains a host gate, not a payload flag.

Keep page, block, step, narration, asset and definition IDs stable. Save acknowledgement must match document, request and input version. A delayed save or generation result cannot clear a newer draft or become the current snapshot.

The page menu's Duplicate page action copies the canonical page with new owned entity IDs and remapped internal teaching bindings, including narration, cues and production settings. Definitions and assets remain shared; discussions stay anchored to the original content, and existing incoming references keep their original targets. Unknown plugin payloads are preserved without guessing references from strings. Editing and duplicating a page do not require a successful runtime compilation.

Expand an animation card's step captions/script area to edit canonical narration and its start timing through horizontal choices. Advanced hold and trailing-pause controls belong to video production. The fields show their actual inherited source. An explicit step start overrides inherited narration settings only for that step; restoring inheritance keeps shared narration, voice, cue and media settings. Unaccepted numeric input in production remains a separate form draft across step navigation and refresh; it is never written into `index.pmd`. Resolve it or explicitly restore inheritance before presenting.

For pending production inputs use `run window/control` with `production-drafts.inspect`, `.read` or `.discard`.
Discover the selected variant with `find` and `describe:true`; inspect returns at most ten metadata entries without
input values. Choose its opaque `draft` for an explicit bounded JSON read, or discard with `confirm:true`.
The native stores cover step hold/pause, caption timing, recording range, voice choices, media clip
proposals and human transcription corrections; recording ranges are memory only. Transcription reads include the candidate revision, target segments, edited nodes and protected-atom choices. Adopt through the existing transcription review owner; the immutable provider result is unchanged. Reopened native corrections recheck localStorage; failed local input stays in memory and concurrent window input is never silently overwritten. Each media clip proposal has its own handle; discarding one
keeps sibling inputs. Voice and media forms still recover through their own native reopen flow. Discard resets the open field to its saved value (the original candidate proposal for transcription) without saving the document. Composition, an active
save, a changed source or unavailable storage can refuse it and retain the proposal. Local inspect/read
still work with invalid saved JSON. Use a fresh inspect after input changes; these stores contain current
proposals, not historical backup branches.

For comment drafts use `run window/control` with `comment-drafts.inspect`, `.read`, `.restore` or `.discard`.
Inspect returns metadata and a `restorable` flag without comment text, anchor signatures or baselines.
Ordinary restore needs only the returned `draft`: the client selects a unique native target and preserves
current input before adopting a new branch. It can reopen a closed new text or place-comment form;
reply and existing-comment editing use their mounted native composers. A changed text anchor is refused.
Discard retires only that exact version, then clears its open form or restores the saved comment text.
Composition, saving, read-only state, storage failure or changed input can refuse mutation. Local reads
still work when saved JSON is invalid. Inspect `details:true` and the paired `composerId/expectedCurrent`
binding are for diagnostics; do not copy them into ordinary calls. Restoring is separate from saving.

Preview compilation is independent. When it fails, retain valid document content, show readable diagnostics and identify the previous snapshot's version. Do not fix a preview by writing generated IR or silently replacing the authoring file with editor-private state.

For agent changes, state the affected objects and intended result, inspect the actual diff and validate the same document. Never infer a paid provider capability from a prototype or silently synthesize narration while editing.

For browser navigation, discover `run window/control` with `variant: "document.open"`, `"document.close"` or
`"window.read"`. An unbound external workspace owner can open a served document from home using
`action.document` (the root document is `""`); omit the top-level document. With several windows, choose
`clientId` from `find window/list({scope: "workspace"})`. Its default list is compact; `details:true`
is for transport diagnostics. A pending window result returns `{handle}`: pass it unchanged to
`read windowRequest/get` or `run windowRequest/cancel`, never resend the action. Navigation
uses native retained document state without implicitly saving or discarding drafts; composition, pending
forms, recordings and asset writes can block it. A document-bound assistant cannot navigate other documents.

## Importing existing files

In a multi-document workspace, use the home page's **Import Documents / 导入文稿** to choose PowerPoint (`.pptx`), Word (`.docx`), UTF-8 Markdown (`.md`, `.markdown`) files or a folder. Each file becomes one editable document, preserving folder hierarchy; a single imported document opens at once. Each PowerPoint slide becomes a page with its title, text, nested bullet lists, tables and pictures, and the slide's speaker notes become that page's script; a deck with speaker notes comes in with Video Production / 视频制作 already turned on, ready for voiceover. An imported deck can be presented and exported back as PDF or PowerPoint. Choose the whole folder when Markdown references local images or other files. Each batch creates independent copies; it does not replace earlier imports. Limits are 1000 files and 32 MiB, both before and after conversion. Check the completion notice for unresolved links/images. Anything the import could not convert (a chart, SmartArt, an embedded object, media, a picture browsers cannot show) is left as a comment by **Import / 导入** on the page it was on; add it back, for example as a screenshot, then resolve the comment.

From a shell, `presmium import notes --out site` uses the same converter and prints the workspace document patterns. Markdown keeps supported content semantics, including tables, code and math, rather than byte-for-byte syntax or third-party rendering. Word keeps headings, paragraphs, lists, tables, emphasis, links and embedded images; it does not retain page layout or load external files. PowerPoint does not keep positions, fonts, animations or transitions; charts, SmartArt and media become comments on their pages. Old `.doc` and `.ppt` files must first be saved as `.docx` and `.pptx`. Exact input copies are kept under each document's `originals/`; further editing uses the converted document. Details: repository `docs/ir.md`, section 7.

To have the AI write a document from files that cannot be imported as they are (PDFs, slides, pictures, notes), use the home page's **Write from Source Material / 从来源材料写作**: choose up to 20 files (32 MiB in total) and, if you like, say what you want. Studio creates a new document at the end of the top level, keeps the files unchanged in its `materials/` folder, opens it and sends the AI a request that lists the files and your words. The card needs the AI Assistant with a model; without one it opens Settings → Models. When the AI receives such a request, it reads every listed file first, then writes the document's title, pages and text; the files stay as the document's source material and nothing in the document refers to them.
