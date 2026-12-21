# Making one piece with several agents

Agree on the delivery mode before assigning pages. For presenter-controlled talks give every contributor [Click-driven slides](clicks.md) and, for academic talks, [Research slides](../../presmium-author/references/research-slides.md). For timed explainers use [Story](story.md), [Lengths](lengths.md) and [Planning and acceptance](acceptance.md).

A long piece (many pages, dozens of steps) splits cleanly between **one coordinator** (owns `storyboard.md`, shared modules, consistency across pages and reviews) and **page agents** (each owns a few pages and their scene files). The author owns subject-matter decisions.

## 1. The storyboard comes first

Maintain one root `storyboard.md` that every agent reads before starting and after every update. Write sections A–G before dispatching pages; append section H after each review round (section 6).

- **A. Brief.** Delivery mode, audience, prior knowledge, verbatim numbered author requirements (later corrections take priority) and opening structure.
- **B. Claim.** For research talks, the coordinator first [extracts the argument](../../presmium-author/references/research-slides.md#1-extract-the-research-argument-before-planning-slides) from the paper. Map the challenges to the insight, the roles of the parts and the evidence. Before assigning scenes, [check the order](../../presmium-author/references/research-slides.md#check-the-order-of-the-argument) against the abstract. Give each contributor the previous stopping frame, the next inference, which case data to preserve and which later results to withhold. Recheck these transitions after assembly. Final headings alone must read as a logical abstract.
- **C. Central picture & running example.** Recurring objects, visual meanings, shared coordinate/data owner and verified numbers (mark any illustrative local data once in narration/text).
- **D. Names, colours & space.**
  - *Term table*: one canonical name per concept, banned synonyms/calques, introducing page/step and one-sentence definition (follow [Writing](../../presmium-author/references/writing.md), section 2). Separate confusable roles by name, colour and icon.
  - *Colours & space*: map every semantic role to a design token (`color(name)` / `var(--pm-color-*)`, never raw hex) and fix one spatial convention (e.g. left = input/before, right = output/after).
- **E. Common rules (numbered for reports).** Point contributors to: the brief, [Writing](../../presmium-author/references/writing.md#5-the-presentation-version), [Libraries](libraries.md), [Gallery index](gallery-index.md), and either [Click-driven slides](clicks.md) (talks) or [Lengths](lengths.md) + [Planning and acceptance](acceptance.md) (timed films). Enforce: one idea per step; one clear change at a time with surviving objects; keep evidence in the upper 88% above the bottom 10% captions; zero source lines/footnotes/small editorial labels; introduce → name → use; arbitrary step seeks reconstruct state purely from step and time.
- **F. Ownership & workflow.** File ownership (section 2), MCP transaction protocol (section 3), self-check loop (section 4).
- **G. Page assignments.** Grouped page order with, per page: key (= scene filename), claim heading, dependencies, newly introduced terms, and step table (`Step | Rest frame & operation | Introduces | Narration points`). Owners design drawing and motion; they may split a step but never merge, reorder or change its claim without the coordinator.
- **H. Review conventions.** Appended per round (`H1`, `H2`, …) taking precedence over earlier entries.

## 2. Shared modules and ownership

Before dispatching, the coordinator creates the shared modules so every page draws recurring visuals identically:
- `scenes/kit.ts`: scoped 16:9 frame, type scale, role→token colour map and shared UI helpers (prefix all shared classes like `.sm-mark--ok` so local styles never collide).
- `scenes/<picture>.ts`: central picture geometry, partial/full draw helpers, selector/coordinate functions (`sel.slot(id, i)`, `slotCenter(id, i)`) and the running example's data.

Ownership rules:
- Each agent edits **only** its own `scenes/<key>.ts` and assigned pages; report bugs in shared modules to the coordinator instead of patching them.
- **Only the coordinator** edits shared modules, keeping backwards-compatible exports until affected pages migrate and notifying every agent immediately.
- Keep every on-screen string of a scene in one constant object at the top of its file so term sweeps and renames are one-line edits.

## 3. One document, many writers

`index.pmd` is the sole editable source—never create per-page content mirrors or generator scripts that reconstruct `index.pmd`.

- **One shared MCP service.** Connect every agent to the same workspace via `presmium mcp <absolute-workspace-path>` (keeping the owning stdio connection open; Studio can borrow it). Agents never restart the shared service, run competing `presmium dev` builds, or add `--allow` to bypass pending/refused approvals.
- **Transactional edits.** Create pages with `edit page/preview` + `apply`; edit blocks, steps, narration, definitions and scene files together via `edit document/preview` + `apply` pinned to the read `source` version. On a **409 conflict**, re-read with `read document/field`, re-plan on the new version and apply the fresh plan—never retry an old plan. Keep edits scoped to one page at a time to avoid collisions.
- **Without MCP**, only the coordinator writes `index.pmd`: page agents edit only their own `scenes/<key>.ts` and report structured entity changes by stable ID.

## 4. Each agent's loop

Run on your own pages after every edit:
1. **Check compilation.** `run diagnostics/check` → `read diagnostics/get`. Fix `presmium.preview.code` bundle errors (file + line) first.
2. **Reread words in order.** Verify every term is defined at first mention from table D, zero banned synonyms/calques, zero empty defensive sentences, and claims follow prior pages.
3. **Inspect every rest frame.** Use `run capture/slides` (≤ 12 steps/call) and `measure` for tight boxes. For presenter-controlled slides run the [deletion test](../../presmium-author/references/writing.md#deletion-test) on each stop. Capture `arrive: 'backward'` separately without `at` to verify reverse navigation. Use `run capture/reading` at 1280 and 390 when web view matters.
4. **Inspect motion.** Capture planned before/during/after moments with direct arrival and `at` (never combine `backward` and `at`). Delete any move that lacks a clear causal/explanatory reason.
5. **Report.** For each page: step count and 1-line rest-frame descriptions, retained capture manifest + files, diagnostics result, shared-module issues, storyboard departures and open gaps.

## 5. Coordinator during production

- Dispatch each agent with `storyboard.md`, its pages/files and required guides.
- Read every report and inspect its captures; settle cross-page visual or wording drift immediately in `storyboard.md` and broadcast newly discovered library pitfalls to all active agents.
- Read the whole document's narration in order after each batch to catch terms used on one page before another defines them.
- **Review before final export:** close independent cold-read and low-cost timed-preview findings, freeze document/code/assets/narration, then run one full narrated export and inspect the actual media. Never run final export in parallel with open review fixes.

## 6. Review rounds

After each review (cold read or author), append `H1`, `H2`, … at the end of `storyboard.md` stating precedence over earlier sections (and cross-link any reversed earlier rule so agents never guess). Escalate subject-matter calls to the author; send page fixes back to the original page agents while they retain context. Before showing a round to the author, sweep `index.pmd` and `scenes/*.ts` top-level text objects for every banned synonym, calque and colloquial term in table D.

## 7. The cold read

Use a **fresh agent** (new reviewer every round) that took no part in creation and sees **only** the rendered output and narration—never source code, `storyboard.md` or notes.

**Prepare one coherent candidate:**
1. Capture all resting frames with `run capture/overview` (`steps: 'all'`, `captions: false`, `images: false`, `retain: true`) and pass only the exact files listed in `capture.manifestFile` plus its `narration.md`. Never glob a mixed scratch folder.
2. Keep timed `at` motion samples and separate `arrive: 'backward'` rest captures explicitly labelled. Verify both `capture.source` and `capture.codeBundle` match across supplied captures ([Planning and acceptance](acceptance.md#4-review-four-different-things)).
3. Supplement these still-frame passes with the dynamic operation questions in `acceptance.md` before accepting explanatory motion.

**Before pass 1 for research talks**, share only the frames through the overview or the midpoint of speaking time, whichever comes first. Withhold later frames, the full manifest and the narration. Ask the reader to explain the work in their own words in 30 seconds. The coordinator checks the answer against the [first-half questions](../../presmium-author/references/research-slides.md#5-review-as-a-first-time-viewer) without giving away the terms or number of challenges. Treat a critique that precedes its premise, a missing central challenge, an unclear contribution or an unexplained connection between parts as P0. Then give the reader the full candidate for the reviews below.

**Pass 1 — Understanding** (write in the document's language):
```text
You are seeing this piece for the first time as <audience>. Do not read source code, storyboards or notes; use only <retained capture manifest + listed rest-frame PNGs> and its narration, in recorded order, inspecting every image.

Page by page:
- State what the page claims in one sentence of your own.
- List every concept, shape or label that is unclear or used before introduction (step + location).
- List visual/layout/caption/contradiction defects (step + location).
- Predict the next page before viewing it, then note whether you were right.

At the end:
- Summarize the whole argument in 3–5 sentences (problem, method, why it works) and retell <core process>.
- List what remains unclear and rank fixes P0 (blocks main line), P1 (concept unclear), P2 (visual flaw) as "file · where · problem → suggested change". Change no files; skip praise.
```

**Pass 2 — Names and register** (same reviewer):
```text
Without changing files, check wording:
1. Concepts called by multiple names or one word carrying two meanings (with locations).
2. Non-field wording or mixed metaphor systems → table of everyday field terms.
3. Colloquial titles, labels, legends, metrics or narration (excluding quoted character speech) → formal replacements.
4. In Chinese narration, any person referred to as 它.
Add findings as P0/P1/P2.
```

**Pass 3 — Definitions, information and argument** (same reviewer):
```text
Without changing files, check logic and density:
1. Each page's claim and dependencies: flag contradictions, dropped premises or unsupported claims (contradictions are P0).
2. Every term's first visual appearance: flag terms used before definition or never defined.
3. Empty defensive sentences ("does not mean", "only shows"), strawman contrasts or scope disclaimers → delete or narrow the earlier claim.
4. Word-for-word calques → the field's natural term.
5. For presenter-controlled slides, flag explanations that duplicate visible evidence, anticipate a later step or linger after the focus changes. Identify the step and what the viewer can already infer without the line.
Add findings as P0/P1/P2.
```

**Act on the report:** settle P0 contradictions/role ambiguities into one rule in `storyboard.md` (H), escalate method questions to the author, update table D for wording fixes, dispatch fixes to page owners, then capture a fresh retained candidate for a new reviewer.
