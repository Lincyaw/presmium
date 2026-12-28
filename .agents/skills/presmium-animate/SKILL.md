---
name: presmium-animate
description: "Choose, storyboard, implement and review Presmium motion in index.pmd. Click-driven academic slides, LaTeX formula animation, code walkthroughs, data stories, paper videos, films, gallery, GSAP, Anime.js, Motion, ECharts, D3, Three.js, Remotion, timing, voice sync and team review. 手动点击放映、公式推导动画(LaTeX/KaTeX)、论文幻灯片与视频、图表联动、分镜、程序化动画、选库与 240 个现成效果、变速、配音同步、多 Agent 分工和动态验收。"
---

# Teaching with animation

Use the [visual writing checks](../presmium-author/references/writing.md#let-the-layout-tell-the-story). Keep one object in view while its state changes. Remove written explanations when the movement already shows the change.

Outside the connected editor, begin a revision by reading the latest brief, the document’s `index.pmd` and relevant project code.

With the [compact Studio tools](references/studio.md), send the first picture before further steps. Use `presmium__run({operations:[...],done:true})`, with `done:false` on intermediate batches. The host supplies the stream ID and offset. Query templates with `presmium__find({variant:"method"})` and read live pages with `presmium__read({section:2})`.

With the full MCP tool set, [stream pages into the document](../presmium-author/references/assistance.md#streaming-pages) using `run document/stream`. For self-contained requests call stream first, skipping file and window inspection, shell commands and further skill discovery. Show the first composition promptly with `page` and `component`. Use an existing definition or `presmium.figure` for editable nodes. Append `step` instructions to move the same objects and `page` instructions for the rest of a talk. Use `fromBlockId` with the matching definition to reuse an existing instance and override only its public parameters. The last batch saves the turn automatically. Continue with the same stream ID for revisions.

**For presenter-controlled slides use [Click-driven slides](references/clicks.md).** One click performs one reversible action on one clock, normally 440 ms and at most 500 ms. No staggering, delays or automatic follow-up. Hold until the next click. Keep content and movement in the upper 88%, with live captions in the bottom 10%. Preserve the object's identity. A change in focus can carry the whole step. Retire explanations as their purpose ends. Vary both layout and animation pattern between neighboring pages. These rules take priority over film pacing, storyboard timings and multi-agent examples below.

**For a paper talk, [extract the research argument](../presmium-author/references/research-slides.md) before choosing animations.** Follow the opening with a separate slide defining the task and success criterion. Follow the paper's reasoning across clicks. Establish the need for a new comparison before showing its outcome. [Link a familiar case to the evidence](references/clicks.md#link-a-case-to-the-evidence) for each challenge it illustrates, then show the insight and the whole approach. By the midpoint, viewers should know what the contribution is and how its parts work together. Zoom in only where a detail explains a decision or a result. Explain each unfamiliar term as its object first appears. In the conclusion, revisit one earlier figure at a time. Shrink each into its place so the problem, approach, result and outlook remain visible together.

## Choose the reference

| What you need / 触发场景 | Read |
|---|---|
| Design a talk or animate a paper slide · 论文放映、图表高亮联动、单击推进 | [Click-driven slides](references/clicks.md) and [Research slides](../presmium-author/references/research-slides.md) |
| Find a ready effect, 240 gallery scenes, 14 scenario decks or shared `kit/`/`lib/` · 找现成动画效果、查画廊源码与工具库 | [Gallery index](references/gallery-index.md) |
| Pick a library (GSAP, Anime.js, Motion, ECharts, D3, Three.js, Remotion, `defineScene`) and avoid seeking pitfalls · 选动画库与避坑 | [Libraries](references/libraries.md) |
| Plan thesis, central picture, narrative archetype, worksheet, script and cold checks (timed video) · 策划论点、叙事原型、分镜与冷读 | [Story](references/story.md) |
| Plan object/operation tables, extract a reference clip's motion, run 4-part dynamic acceptance · 元素操作表、参考拆解与动态验收 | [Planning and acceptance](references/acceptance.md) |
| Craft 1/5/10/30/60 s pieces, polish, rhythm, carry transitions, operated camera, product screens, sound & music · 时长节奏、转场镜头与配乐音效 | [Lengths](references/lengths.md) |
| Compute motion from math (IK/FABRIK, Verlet, springs, Bézier, SDF, boids, L-systems), asset sources & PDF figure crop (`tools/figure.py`) · 物理/数学程序化动画与论文裁图 | [Procedural](references/procedural.md) |
| Align steps, scene beats and narration voice duration · 步骤、节拍与配音时长对齐 | [Timeline](references/timeline.md) |
| Pace a deck globally via `metadata.presmium["presmium.motion"].stateDuration` · 用 `stateDuration` 统一变速 | [Timing](references/timing.md) |
| Coordinate multiple agents on one long explainer (shared modules, MCP transactions, 3-pass cold read) · 多 Agent 并行制作与三轮冷读 | [Team](references/team.md) |
| Editable static/step-built SVG diagrams (no motion timeline) · 可拖拽编辑的静态/分步 SVG 图 | `presmium-figure` |
| End-to-end paper link to narrated video, cover and Xiaohongshu draft/publish · 论文链接一键做视频并发布小红书 | `presmium-paper-to-xiaohongshu` |

## 1. Ground rules

**Build each content slide around one claim.** Its heading states the point, its visual provides the evidence, and motion shows how the evidence leads to the result. The speaker asks questions and links slides. Keep headings left-aligned across slides and through transitions. Prefer one short declarative line without terminal punctuation. Omit subtitles unless the picture needs context. Preserve official titles and questions used as experimental material.

Show the claim first and build its evidence, or start with a neutral observation and turn it into the claim on the same step that reveals the decisive evidence. Keep the object and heading position stable. Seeking back must restore both. Check that the final headings alone tell the story and that the muted frames support each claim. See [presentation writing](../presmium-author/references/writing.md#5-the-presentation-version).

- Presmium-owned normalized document IR is the only editable authority; animation implementations are referenced project files. Keep page titles, narration, steps, parameters, timing and comments in `index.pmd`. Do not add per-page content files, a MyST directive or Markdown as a second input, or a generator that reconstructs the saved document from them.
- A step rests on the final frame of its state. If a scene fades to blank, set the block’s `parameters.readingState` to a visible state such as `hold` for the initial reading preview. Playback and explicit step selection still include the exit.
- Every state is reconstructible when selected in any order: the look is a function of the step and the time only. An earlier playback side effect is not state.
- Keep every frame free of source lines, footnotes and small editorial labels. When adapting an example, remove any inherited credits or caption strips. Check the edges and the space below each figure at every stop. See [slide writing](../presmium-author/references/writing.md) for what belongs in the explanation.

## 2. What to show

- Reveal existing text or list items when order is the lesson. Bind explicit content/item IDs and step states.
- Highlight or replace code when the lesson is a program's changing state. Code highlights and variants reference stable step IDs.
- Use a scene when objects must move, morph, grow or be computed between states. Its definition declares implementation, parameter Schema and stable state IDs; a component block supplies instance parameters. For algorithms, precompute the trace in JS at build so seeking stays a pure function of time.
- **Skip a scene when simpler blocks fit**: static/step-built diagrams belong in `presmium-figure` (`PmFigure`), live emphasis uses structured `spot`/`point`/`ink` narration cues on stable block IDs, and static equations belong in typed math blocks. When a formula itself must highlight terms, step through a derivation or morph matching terms across steps, render LaTeX inside a scene with `ctx.math(tex, { display })` (`\htmlClass` / `\htmlData{term=...}`) and `matchMathTerms()` (see `gsap` `math-morph` in [Libraries](references/libraries.md)). Remotion scenes do not load external media; real maps need your own GeoJSON; learner interaction belongs in document component blocks like code runners, step execution, predictions and quizzes.

## 3. The kind of piece

Name the delivery mode in the brief. For a manual talk follow [Click-driven slides](references/clicks.md) through verification. For timed video use the appropriate kind in [Story](references/story.md). An explicit user brief overrides the defaults.

## 4. From brief to storyboard

For timed pieces [Story](references/story.md) covers the brief, thesis, central picture, core narrative archetypes, worksheet, script and cold checks (see `gallery/story/index.pmd` for a worked narrated example), and [Gallery index](references/gallery-index.md) maps effects and topics directly to all 240 reusable scenes.

For a complete teaching explainer or paper video, read [Planning and acceptance](references/acceptance.md) before scene code. Save `storyboard.md` with both the step sequence and the element design tables: each object's meaning, visual encoding, start/end states, operation, narration trigger, result timing, evidence and continuity. Rest-frame keywords alone are not a motion plan. Each core explanation must visibly establish the situation, perform the operation, expose its result and let it be read. If a reference work is specified, analyse its operations and object/spatial continuity before adapting its look. Automatic workflows choose and review internally; honour a person's explicit preview request without adding routine approval stops.

A piece too large for one agent is made from one storyboard file every agent reads, with a term table that gives each term its definition and first page, shared scene modules that only the coordinator changes, edits through the MCP author actions, a reading of its own words every agent does against the storyboard, review rounds appended to the storyboard and a cold read by a fresh agent in three passes: [Team](references/team.md).

## 5. Motion, rhythm and sound

For films only, [Lengths](references/lengths.md) covers rhythm, camera work, product screens, sound, music and film export.

## 6. Implementation

Keep animation code in project files such as `scenes/<name>.ts`. Use public exports from `@lincyaw/addon-motion/scene` and read their public types. Inspect the nearest real scene using [Gallery index](references/gallery-index.md) and choose by the viewer's task in [Libraries](references/libraries.md). Adapt the operation to the subject, drawing new objects and supplying the paper's own data. In the repository, this skill’s `gallery/` points to the editable sources in `examples/gallery/animation-library`. Installed skills contain regular copies. Keep reusable effect sources here, method guidance in `references/` and complete public examples in `examples/gallery/`.

For presentations set `metadata.presmium["presmium.motion"].stateDuration` to `440` by default. See [Timing](references/timing.md) for inheritance, nominal scene duration and voice. For a narrated piece place beats at fractions of the state's duration. Register an explicit component definition in `definitions` with a file implementation reference, parameter Schema and declared states. Add a component block that references the definition. Use stable, descriptive state IDs in the section's steps. Declare states in the order of the implementation's frames and keep their durations in that same order. Multiple steps can refer to one state. Use design tokens for styling, reuse the project's semantic icons and public host controls, dispose timelines, subscriptions, canvas/WebGL resources and timers, provide readable static fallback data and report unsupported rendering capabilities.

## 7. Voice, verify and deliver

For manual slides use [motion review](references/clicks.md#review-the-actual-slides), including the [deletion test](../presmium-author/references/writing.md#deletion-test) at every stop. Narration text alone never requests synthesis.

For narrated productions, keep the script in `narrations` and reference it from each step. Bind cue targets to stable block IDs. Use `production` for timing and voices. Read [Timeline](references/timeline.md) and [Lecture production](../presmium-author/references/lecture.md) before synchronizing motion or generating speech.

Use `presmium check` or `run diagnostics/check` to validate the document and bundle its scenes. Then examine the actual result. [Screenshots](../presmium-author/references/assistance.md#screenshots) covers capture and saving. Use `run capture/slides` for rest frames, direct arrival with `at` for timed frames, `measure` for box geometry and `run capture/reading` for the web view including phone width. Use the native tools for pictures they support. Without MCP, preview the relevant form and seek in both directions. Check static fallbacks where relevant.

For complete explanations check [facts, layout, runtime and motion](references/acceptance.md#4-review-four-different-things) separately. Capture backward arrivals without `at`. Retain important captures with `retain: true` and pass their manifest to a fresh reader. They should retell which object changed, how and why. A contact sheet cannot verify motion. Resolve findings before any requested export.

```sh
presmium check lesson --json
presmium dev lesson
presmium build lesson --to web
```
