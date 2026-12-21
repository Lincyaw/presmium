---
name: presmium-animate
description: "Choose, storyboard, implement and review animation in a Presmium index.pmd document: step states, code walkthroughs, explorable explainers, paper videos, product promos/demos, data stories, paper-figure camera tours, procedural/physics/IK/Fourier scenes and 1–60 s films using GSAP, Anime.js, Motion, D3, Three.js or Remotion; timing/stateDuration, narration sync, sound/music, multi-agent teams and dynamic cold-read review. 讲义与视频动画、分镜故事板、科普/论文视频、产品宣传片与界面演示、数据故事、论文原图镜头讲解、物理/数学程序化动画、选动画库与239个现成效果索引、变速与配音同步、配乐音效、多Agent协作与动态验收时使用。"
---

# Teaching with animation

Work top down: each layer decides the next, and its details are in the reference it names. Read the teaching document's `index.pmd` and the relevant project code before choosing anything.

## Choose the reference

| What you need / 触发场景 | Read |
|---|---|
| Find a ready effect, 239 gallery scenes, 14 scenario decks or shared `kit/`/`lib/` · 找现成动画效果、查画廊源码与工具库 | [Gallery index](references/gallery-index.md) |
| Pick a library (GSAP, Anime.js, Motion, D3, Three.js, Remotion, `defineScene`) and avoid seeking pitfalls · 选动画库与避坑 | [Libraries](references/libraries.md) |
| Pick a visual treatment by topic (code, algorithms, math, ML, data, product UI, camera moves, promos) · 按学科/场景选表现方式 | [Scenarios](references/scenarios.md) |
| Plan thesis, central picture, narrative shape, script, pacing and cold-viewer review · 策划论点、叙事结构、讲稿与冷读 | [Story](references/story.md) |
| Start from 34 filled-in storyboards (popular science, papers, courses, data, products) · 查 34 份现成分镜模板 | [Storyboards](references/storyboards.md) |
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
- A step rests on the final frame of its state, and that frame is at once the still on the web page, the slide and the held shot of the video. So a piece is designed as a strip of rest frames, and motion is what carries one into the next.
- Every state is reconstructible when selected in any order: the look is a function of the step and the time only. An earlier playback side effect is not state.
- Keep every frame free of source lines, footnotes and small editorial labels. When adapting an example, remove any inherited credits or caption strips. Check the edges and the space below each figure at every stop. See [slide writing](../presmium-author/references/writing.md) for what belongs in the explanation.

## 2. What to show

- Reveal existing text or list items when order is the lesson. Bind explicit content/item IDs and step states.
- Highlight or replace code when the lesson is a program's changing state. Code highlights and variants reference stable step IDs.
- Use a scene when objects must move, morph or be connected. Its definition declares implementation, parameter Schema and stable state IDs; a component block supplies instance parameters.

## 3. The kind of piece

A teaching segment, an explainer or paper video, a promo, a product demo and a data story differ in how they open, hold, pace, use text, sound and pictures. Name the kind in the brief; it sets those defaults, and the person's brief or a reference overrides them ([Story](references/story.md), Kinds of piece).

## 4. From brief to storyboard

[Story](references/story.md) is the process, each stage ending in a check: brief, thesis, central picture, three storylines for the person to pick, a storyboard of rest frames with what carries each boundary, the script, an animatic the person approves, motion, review against the spec and with cold viewers. [Storyboards](references/storyboards.md) has filled-in examples for popular science, papers, courses, data stories and products; [Scenarios](references/scenarios.md) the usual pictures for each subject.

For a complete teaching explainer or paper video, read [Planning and acceptance](references/acceptance.md) before scene code. Save `storyboard.md` with both the step sequence and the element design tables: each object's meaning, visual encoding, start/end states, operation, narration trigger, result timing, evidence and continuity. Rest-frame keywords alone are not a motion plan. Each core explanation must visibly establish the situation, perform the operation, expose its result and let it be read. If a reference work is specified, analyse its operations and object/spatial continuity before adapting its look. Automatic workflows choose and review internally; honour a person's explicit preview request without adding routine approval stops.

A piece too large for one agent is made from one storyboard file every agent reads, with a term table that gives each term its definition and first page, shared scene modules that only the coordinator changes, edits through the MCP author actions, a reading of its own words every agent does against the storyboard, review rounds appended to the storyboard and a cold read by a fresh agent in three passes: [Team](references/team.md).

## 5. Motion, rhythm and sound

[Lengths](references/lengths.md): what each second shows at 1, 5, 10, 30 and 60 s, the rules every piece follows, the polish list, measured rhythm, carrying beats instead of replacing them, an operated camera, product screens, sound and music, and how to build and export a film.

## 6. Implementation

Keep animation code in `scenes/<name>.ts` or another project file, using the installed `@lincyaw/addon-motion/scene` public exports (`defineScene`, `gsapScene`, `animeScene`, `motionScene`, `d3Scene`, `threeScene`, `remotionScene`); read the actual public types before choosing one. [Gallery index](references/gallery-index.md) indexes all 239 canonical gallery scenes, the 14 scenario decks and shared `kit/`/`lib/` helpers in one page; [Libraries](references/libraries.md) picks the library by the picture and lists each one's pitfalls; [Timeline](references/timeline.md) aligns steps and narration; [Procedural](references/procedural.md) covers motion computed from mathematics and where assets come from. Scene sources live in `gallery/<library>/scenes/` and `gallery/catalog/<deck>/scenes/` (ready pieces whose text, images and data are parameters; `catalog/paper-figure` explains a paper's own figure and ships the crop tool `tools/figure.py`). The gallery's documents show them by scenario: `algorithms`, `data`, `math-ml`, `text`, `emphasis`, `structure`, `product`, `transitions`, `paths-3d` and `craft`, each scene forwarded from its source by a one-line file; `gallery/lengths` (pieces by length and the shared `kit/`), `gallery/films`, `gallery/story` (the worked narrated example) and `gallery/timeline` are documents of their own. Inspect the closest real example instead of inventing an API. The repository’s `examples/gallery/animation-library` links to this same gallery; `pnpm studio` copies it into a workspace with regular files for editing. Keep reusable effect sources here and method guidance in `references/`; complete public courses and product examples belong in `examples/gallery/`.

How long a state plays is a document setting, not scene code: `metadata.presmium["presmium.motion"].stateDuration` (`"1s"`, `800`), inherited from the workspace's `defaults:` down to a page's `config`, plays every state into that length while the timeline stays at the definition's `data.durations`, so nothing is cut. A scene places each beat as a fraction of its state (`T(state, sec)`, never `T(state, sec) + 0.6`) and keeps `data.durations` at its nominal pace; [Timing](references/timing.md) has the setting, its precedence over voice and preview, and the two rules a scene owes it. Register an explicit component definition in `definitions` with a file implementation reference, parameter Schema and declared states. Insert a component block pointing to it; put its state on the corresponding section's steps. Stable state IDs describe implementation states, not the component's position in the document. Existing migrated numeric bindings retain explicit `legacyIndex`; do not rename their numbers into guessed semantic states. Use design tokens for styling, reuse the project's semantic icons and public host controls, dispose timelines, subscriptions, canvas/WebGL resources and timers, provide readable static fallback data and report unsupported rendering capabilities.

## 7. Voice, verify and deliver

Narration is structured in `narrations`; steps name narration IDs. Cue targets use stable block IDs. Timing and voice inheritance belong in `production`, never a second timing object on a step or scene. While the narrated lecture plays, each scene state lasts until its step's voice ends: place beats at fractions of their state (`at(k) + f * durations[k]`) and never rewrite `durations` to the voice ([Timeline](references/timeline.md)). The voice comes from the workspace's speech engine (Volcengine built in, or an OpenAI-compatible service); see `presmium-author/references/lecture.md` for synthesis, playback and export, and `presmium-author/references/writing.md` for how narration is written.

Validate the edited document (`presmium check` or `run diagnostics/check` also bundles each scene and reports one that doesn't compile, with its file and line), then look at the actual result. To inspect a moment 250 ms into the first step, call `run({ref:{type:"capture"},action:"slides",input:{section:"1",steps:[0],at:[250]}})`. The [screenshot guide](../presmium-author/references/assistance.md#screenshots) covers saving the images. By default, `run capture/slides` gives the rest frame of each step of a page and, with `at`, frames that many milliseconds into a step's animation, drawn by the step clock as a lecture export draws them, so they are reproducible; `measure` returns the boxes of elements (a CSS selector) in slide pixels, for positions and overlaps. Capture the steps in any order you like, since each picture is made from its step and time alone; `arrive: 'backward'` checks that going back to a step shows its frame, and `run capture/reading` shows the scene on the reading page, also at a phone width (390). Without the MCP server, build only the relevant form, open it, jump forward and backward in arbitrary order, and inspect the static fallback if it matters (exports print it). Do not claim an animation works merely because JSON validation or compilation succeeded, and do not write browser scripts for pictures the tool takes.

For complete explanations, apply the separate fact, layout, runtime and explanatory-motion checks in [Planning and acceptance](references/acceptance.md#4-review-four-different-things). Review low-cost timed operations and close the independent cold-read findings before freezing the source and resources for the full narrated export. Do not run final export alongside an unfinished review. Retain important captures with `retain: true` and give the reviewer their returned manifest, not a mixed directory of old and new pictures. Timed direct captures use `at`; backward arrival checks resting frames in a separate call without `at`. A contact sheet cannot pass motion: the cold viewer must retell which object was operated on, what changed and how the result follows. Static cards, a whole figure with all conclusions permanently visible, or a shared entrance preset used instead of the core operation fail this check even when the data and typography are correct.

```sh
presmium check lesson --json
presmium dev lesson
presmium build lesson --to web
```
