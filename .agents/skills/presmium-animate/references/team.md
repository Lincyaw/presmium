# Making one piece with several agents

Agree on the delivery mode before assigning pages. For presenter-controlled talks give every contributor [Click-driven slides](clicks.md) and, for academic talks, [Research slides](../../presmium-author/references/research-slides.md). Use the shared storyboard to record the latest instructions, the work each page must do and its neighbors. Compare layout and operation across assignment boundaries. The film examples below apply only to timed productions.

A long explainer (many pages, a hundred steps) can be made by a coordinator and several agents working in parallel, one or a few pages each. This reference comes from a 19-page teaching explainer of about 110 steps, made by nine agents and reviewed in two rounds. Its first version was split well, but without shared names or rules for the register: most of the second round went into making nine agents' words agree, and a cold viewer ranked the drifting names as the top obstacle. The storyboard outline below puts those rules into the first version.

The coordinator writes the storyboard and the shared modules, dispatches the pages, settles inconsistencies between pages and runs the reviews. Each agent makes, checks and reports on its own pages. The author decides the claim and anything about the subject itself.

## 1. The storyboard comes first

One file at the project's root, `storyboard.md`, that every agent reads before it starts and again whenever it changes. Write sections A to G before any page is assigned; section H grows after each review (section 6). [Story](story.md) is the process behind the brief, the claim, the picture and the step tables; this is what the file must hold so that many agents make one piece.

**A. Brief.** Specify the delivery mode and what the audience already knows, the initial problem, what changes their understanding and what they should be able to explain. Consolidate the author's applicable instructions, giving later corrections priority. For a research talk start with the cover, a motivating example or observation, a separate problem definition slide with the objective and success criterion, background and prior work, the design, evidence and scope.

**B. Claim.** Write the thesis and the chain of claims and evidence that establishes it. Read the final headings in order to check its logic.

**C. Objects and examples.** Define the recurring components, their visual meanings, data and shared owner. Keep the same objects as a mechanism unfolds. Use another example where it better explains a different section. Verify all data, recording sources in the storyboard. Introduce an assumed example once in the ordinary explanation or narration.

**D. Names, colours and space.**

- **The term table**: every concept, its one name, the synonyms and calques not to use, the page and step that introduce it, and the sentence that defines it there (`presmium-author/references/writing.md`, section 2). A term appears nowhere before that step, and a page title's terms are defined in the page's first step. Two roles that could be confused (the agent drafting the material and the agent under test) get two names, two colours and two icons.
- **The register**: titles, labels, legends, metric names and narration in the formal written words of the audience's field, its own terms rather than calques (对照组, not 臂, for an experiment's arm); only a character's quoted speech in a bubble keeps colloquial words. A metaphor system (a game, a court) is mapped term by term on one page; the other pages use the field's own words.
- **Colours**: one colour, one meaning, as a table of roles (truth, wrong, the user, the agent under test) each mapped to a design token in the shared kit, through `color(name)` or `var(--pm-color-<name>)`, never a raw hex.
- **Space**: one convention, such as left for upstream, input and before, right for downstream, output and after.

**E. Common rules**, short and numbered so reports can cite them:

1. Read the brief, [presentation writing](../../presmium-author/references/writing.md#5-the-presentation-version), [libraries](libraries.md) and the nearest real example. Use [clicks](clicks.md) for manual talks or [lengths](lengths.md) for films.
2. One idea per step; its rest frame reads alone in 3 seconds.
3. Give the eye one change to follow. Preserve shared objects. Bind related labels and linked views to the same progress value. Fade new or departing information gently.
4. Keep the explanation needed to infer the result beside the evidence. Omit source lines, branding, small editorial notes, quotation bars, decorative rules and transcripts. Read the final frame in silence.
5. Introduce the object and its name together before referring to it elsewhere. Keep names and positions stable.
6. The method before its steps: what the method consists of, the rule each part is derived by and how it is checked, then the steps.
7. The names and register of D, in every label and every line of narration.
8. Narration supplies questions, transitions and details. A reader should still understand the slide without it. After the opening, verify that a new viewer can state the paper's general problem without repeating the example.
9. For manual slides use one reversible action per click, normally 440 ms and at most 500 ms. No staggered entrances or automatic sequences. The presenter controls reading time. For video follow the approved beat plan and audio.
10. Any step in any order: the picture is a function of the step and the time only ([Libraries](libraries.md)).
11. Keep evidence and motion within the upper 88% of the slide, a 2% gap, and live captions in the bottom 10%. Check the longest caption.
12. Colours only from D, type sizes only from the kit's scale.
13. The pitfalls in [Libraries](libraries.md), and every new one the coordinator forwards.
14. Information: no sentence that defends against a reading nobody would make, no position set up only to be rejected, no list of what the piece does not show (`presmium-author/references/writing.md`, section 2). A negation stays when it states an advantage, a condition, or a position someone holds, named.
15. A term's first mention defines it, with D's sentence; on a `scrolly` page that is in the narration.

**F. Files and workflow**: who owns which file (section 2), how the document is changed (section 3), the checks, the captures and the report (section 4).

**G. Pages.** Plan a page for each argument. Include an overview where it helps the audience navigate. For each page give the scene key, left-aligned statement heading, earlier claims it relies on, terms it introduces, layout, main operation and final evidence. Change both layout and animation pattern between neighbors. Record each step in the following table.

| Step | Rest frame and motion | Introduces (each new concept, and the motion that brings it in) | Narration points |
|---|---|---|---|

The owner designs the drawing and motion. Coordinate splits, merges and changes of order in the shared storyboard. Keep dependent steps on one canvas when possible.

**H. Conventions after review**, appended by the coordinator (section 6).

## 2. Shared modules and ownership

Share the implementation of recurring objects. A talk can use several distinct pictures. Before assigning work, the coordinator prepares the modules needed for this piece.

- `scenes/kit.ts`: the frame (16:9, sized in `cqw` and `cqh`, its CSS scoped to the scene), the type scale, the colour roles of D mapped to design tokens, and small helpers used everywhere (a chip naming a role in its colour);
- `scenes/<picture>.ts`: the central picture's geometry, functions that draw it whole or in parts, selector functions for animating its parts, coordinate functions (the centre of a slot, the edge of a node), and the example data of C.

Scenes import them with relative `.ts` imports ([Libraries](libraries.md), Rules for every library, shared modules). Ownership is by file:

- Each agent writes only its own `scenes/<key>.ts` and its own pages of the document. A helper it needs goes into its own scene file; a bug it finds in a shared module goes into its report.
- Only the coordinator changes shared modules. A change reaches every page that imports it: tell every agent what changed, and keep the old exports working until the pages have moved. When the explainer's board was enlarged to fill the frame, the pages that had computed slot positions themselves had to be redone; the pages that used the shared coordinate function moved with it.
- Every word a scene puts on screen sits in one object at the top of its file: renaming a term is one edit there, and the term sweep (section 6) reads one place per scene.

## 3. One document, many writers

There is one `index.pmd`, so writers must not overwrite each other.

- **One service.** Give every agent the same explicit workspace path in its native stdio connection, `presmium mcp <absolute-workspace-path>`. It reuses Studio or `presmium serve`, or prepares the shared workspace service before its first catalog; agents use the connected native tools. The coordinator opens Studio with default local listener settings when browser actions or an approval window are needed; it borrows the existing service. Keep the original owning stdio connection open for the team's work: its exit stops that service and ends a borrowing Studio. Agents do not manually start, stop or restart the shared service and do not run `presmium dev` or builds; the service compiles changed files so everyone sees the current pages. Canonical editing uses the owner's authorization; source-file writes, execution, paid generation and browser control retain their policy. Agents never add `--allow` to bypass a pending or refused approval. After an interruption, inspect history before repeating an action with an unknown result.
- **Author actions are transactions.** A page is created with `edit page/preview` and `edit page/apply`; its blocks, steps, narration and the definition of its scene with `edit document/preview` and `edit document/apply`, which can carry the page's scene file in the same change so that the definition and its code land together. A plan names the source version it was read from. When another agent saved in between, the apply returns 409: read again with `read document/field`, plan again on the new version and apply that, never the old plan. Changes kept to one page at a time rarely collide.
- **Without the MCP server**, the coordinator alone edits `index.pmd`. Each agent changes its own scene files and reports the intended page changes by stable entity ID. Before applying those changes, the coordinator reads the latest saved document and updates only the named entities, preserving all other fields and author edits. Page order, titles, narration, steps, parameters, timing and comments stay in the document. Concurrent Web editing requires the author service and its versioned actions.
- **One editable source.** Keep page content in `index.pmd`; scene code, data and media remain referenced project files. Do not maintain per-page content mirrors or scripts that reconstruct an existing document from another content source. Checks, builds and publishing consume the saved document without rewriting it.

## 4. Each agent's loop

An agent goes through these after every change, on its own pages only:

1. **Check the document.** `run diagnostics/check`, then `read diagnostics/get`; fix the problems on these pages. A scene whose code doesn't bundle (a syntax error, a missing module) is reported by `run diagnostics/check` and `presmium check` as a `presmium.preview.code` error with its file and line; it fails alone, so the other pages still preview and present, and its own page shows the failure (the capture's `problems` say why). Fix it before anything else.
2. **Reread the words.** Read your pages' narration, titles and on-screen words in order, as someone who has seen only the pages before them, against the storyboard: is each term's first mention its definition from D, and does no term appear before that step? Does any sentence defend against a reading nobody would make, set up a position nobody holds, or list what the piece does not show (E.14)? Is any word a banned synonym or a calque? Does each step's claim follow from what earlier pages stated, without contradicting them? Rewrite what fails; a sentence kept on purpose goes in the report with its reason. This is a reading, not a search: a marker word found by searching is only a candidate, and the sentence in its place decides.
3. **Look at every step.** `run capture/slides` on each page returns every step's rest frame (12 pictures a call; name `steps` for a longer page). Each must read in 3 seconds, with nothing overlapping or cut off; `measure` with a CSS selector gives the boxes of elements when an overlap is hard to see. Capture again with `arrive: 'backward'` and no `at`, then compare the resting frames. When the reading page matters, `run capture/reading` at 1280 and 390. Change and capture again until every frame passes.
4. **Check the motion.** Rest frames don't show it. Use direct arrival with `at` for the planned before/during/after moments of an operation, and read the timeline: every move has a reason that means something (a cause, the same object, things converging); delete the moves that have none. Do not combine `backward` and `at`, or describe separate backward rest and direct timed captures as a timed backward test.
5. **Report** in this form: for each page, its number of steps and one line describing each rest frame; the retained capture manifest and files for this candidate; the check result; the sentences kept after rereading the words, with their reasons; problems found in shared modules; where the page departs from the storyboard and why; what isn't done or isn't good enough.

## 5. The coordinator during production

- Dispatch each agent with the storyboard, its assigned files, the shared rules, the appropriate delivery guide from E.1, and the preceding and following pages. At integration check every instruction against the actual result, including page boundaries.
- Read every report and look at its pictures. Settle a difference between pages (one part drawn two ways, one thing named two ways) at once: decide, write it into the storyboard, tell the agents concerned.
- Forward a pitfall one agent hit to every agent still working, at once; finding it nine times costs more.
- After each batch of reports, read the narration of the whole document in order for terms that one page uses before another page defines them: such a term belongs to neither agent alone. Settle it in the term table and tell both.
- Run the independent cold read and low-cost timed review (section 7 and `acceptance.md`). Resolve findings before delivery. For a manual talk check the editable source and live preview. Only for a requested narrated export, freeze the source and assets after review, then render and inspect the actual media.

## 6. Review rounds

Each review, the cold read and then the author's, ends in a new section at the end of the storyboard (H1, H2, …) that says it takes precedence over everything above it. Then send every agent concerned the list of fixes for its own pages. Fixes go back to the agents that made the pages, which still have their context; a new page goes to a new agent with its step table. When a round reverses an earlier convention, edit the earlier entry to point at the new one: in the explainer one round said 观察, not 现象, a later term table mapped 观察 to 现象, and agents had to guess which held.

Decisions about the subject itself (a rule of the method, what counts as a cost) belong to the author: ask, don't settle them in a convention.

Before the author sees a round, sweep for terms: search the narration and text in `index.pmd` and the on-screen words in `scenes/*.ts` for every banned synonym and calque in the term table, and for the colloquial words the register rules out. A hit is renamed, not explained. Whether a first mention defines its term, whether a sentence carries information and whether the argument holds are judged by reading, in the cold read's third pass (section 7), not by a search.

What the explainer's two rounds had to add, usable as a checklist for the first version:

- **The picture**: the whole frame used; shared coordinate functions instead of computed positions; no text in a thumbnail too small to read (below about 12 px): enlarge it or keep only the outline.
- **Roles, colours and names**: confusable roles separated by name and colour; the colour table; a fixed text (the ticket) and the metric names taken from the shared constants; near-synonyms settled.
- **Facts stated one way everywhere**: each contradiction the cold read found, decided into one statement (what the agent under test can see, what the state holds, why a wrong conclusion can pass, where a language model takes part). A property that holds by design but hasn't been measured is said to be so.
- **One drawing per recurring part**: a gate that had been drawn three different ways became one barrier: closed dark, open green, refusing red with a shake.
- **The author's decisions**, the term table (before → after) and the table of page titles.
- **Rules decided in discussion**, written as content the pages must show, with a step table for any new page.

The lessons: the term table and the register belong in the first version (D), and "introduce, then name, then use" belongs in every step table, as its own column.

A second explainer (24 pages, eight agents) added three rules in the middle of production, each at the cost of a message to every agent and a rewrite of finished pages: the information rule (E.14), definitions at first mention (D, E.15) and calques in the term table. Its review also had to read the argument as a chain (section 7, third pass): a background page said random reading cannot tell how much was missed, while the method's own bound on the misses came from uniform reading. These are in the outline above, so a first version starts with them.

## 7. The cold read

A fresh agent that took no part sees only the pictures and the narration, in order, and reports what a first-time viewer gets. It finds what the makers can't see: contradictions between pages, one word with two meanings, names that drift, concepts used before they were introduced or never defined, sentences that carry nothing, elements nobody explained. In the explainer it found three problems that blocked the main line, more than twenty concepts left unclear and a dozen flaws in pictures, most of which the agents' own page-by-page checks had missed.

**When**: after a round of production or fixes, before freezing the candidate for a full final export or showing the requested preview. Review low-cost material first; do not start the final render while these findings are still open. A new reviewer each round: one that saw the last version already knows the answers.

**Prepare the material:**

1. `run capture/overview` with `steps: 'all'`, `captions: false`, `images: false` and `retain: true` takes every step at rest and retains this review's evidence in the service cache. Without `steps: 'all'` it takes each page's last step. Read `capture.manifestFile` and use its exact file list; do not copy captures into a shared scratch directory or scan unrelated PNGs already there. Keep samples from a different document, scene-code or resource version out of this candidate's review set.
2. Label rest frames and timed samples separately. A deliberate intermediate state must not be judged as a failed rest frame. For motion review, retain direct `at` samples around each operation; for reverse navigation, make separate `arrive: 'backward'` rest-frame captures without `at`.
3. Supply the corresponding narration and the manifest identifying this candidate's source, request context and files. The overview's `narration.md` associates each rest picture with its words. Match both `capture.source` and `capture.codeBundle` across the supplied captures, as described in `acceptance.md`; source alone does not verify scene-code identity. A missing `capture` or binding leaves that match unverified: obtain coherent evidence before requesting a current-version verdict.
4. Give no source code, storyboard, term table or explanatory notes to the cold viewer. The manifest identifies the evidence; it does not supply the intended interpretation. Supplement the still-frame passes below with the timed material and dynamic questions in `acceptance.md` before accepting explanatory motion.

**First pass: understanding.** Replace the angle brackets; write the prompt in the document's language when the report should be in it.

```
You are seeing this explainer for the first time, as a viewer and a reviewer. You are <the audience, e.g. a researcher who evaluates LLM agents and knows incident troubleshooting, but hasn't seen this design>. You took no part in making it. Don't read any source code, storyboard or notes; use only the material below.

Material: <retained capture manifest and its listed rest-frame PNGs>, the rest frame of each step of one candidate. Read only those listed files, in their recorded presentation order, and the corresponding narration. Do not glob the directory or mix other captures into the verdict. Timed samples are separately identified and are not rest frames. Look at every listed rest picture in order with the Read tool; skip none.

First, page by page. After each page (all pictures with the same page number), write:
- what the page says, in one sentence of your own;
- every concept, shape or label that first appears here and that you don't understand, or that is used before it was introduced (the step, and where in the picture);
- problems in the pictures: overlapping text or text too small to read, elements whose meaning is unclear, a colour whose meaning changes, a contradiction with the narration (the step, and where);
- before you look at the next page, predict what it will say; after it, note whether you were right.

At the end:
- the claim of the whole piece in your own words, in three to five sentences: the problem, the method, why the method solves it;
- the steps of <the core process, e.g. how one task becomes a state machine>;
- what you still don't understand;
- the problems to fix, the most serious first: P0 (blocks the main line), P1 (leaves one concept unclear), P2 (a flaw in a picture). Write each as "file · where · problem → suggested change".

Change no files. Be specific; don't praise what works.
```

**Second pass: names and register**, sent to the same reviewer once the first report is in, because wording is a cost of understanding too:

```
Check the wording once more, still changing no files:
1. Names: which things are called by several names on different pages? Which word means different things on different pages? List each, with where.
2. Field terms: which words would <the audience's field, e.g. an operations engineer> not use day to day? Are several metaphor systems mixed (a game's, a court's, Kubernetes')? Give a table that replaces them with the field's everyday words.
3. Register: which titles, labels, legends, metric names and lines of narration are colloquial? Give a table of formal replacements. A character's quoted speech in a bubble may stay colloquial; leave it out.
4. In Chinese narration, is a person referred to as 它?
Add these to the problem list as P0, P1 or P2.
```

**Third pass: definitions, information and the argument**, sent to the same reviewer after the second:

```
One more pass, still changing no files:
1. The argument: write each page's claim in one sentence and the earlier pages it rests on. Where does a later page contradict, or quietly drop, what an earlier page stated? Where is a claim made without the step, picture or number that supports it?
2. Definitions: for each term, the first picture where it appears. Does that step's narration say what it is? List the terms used before they were defined and those never defined.
3. Sentences that carry nothing: which sentences defend against a reading nobody would make (does not mean, only shows, cannot tell), set up a position nobody holds in order to reject it, or list what the piece does not show? For each, say whether to delete it or to narrow the earlier claim instead.
4. Calques: which terms are word-for-word translations that people in <the audience's field> would not say? Give the field's own word.
Add these to the problem list; a contradiction in the argument is a P0.
```

**Use the report:**

1. A P0 is usually a contradiction or a role ambiguity: decide one statement for the whole piece, write it into the storyboard (H) and send it to the pages concerned. A contradiction in the argument is corrected where the wrong statement is made, usually the earlier page.
2. A problem with the method itself, such as a rule whose reason no longer holds, goes to the author; don't decide it.
3. The wording problems become one term table in the storyboard, which every page follows; definitions and calques go into its columns, which the next round's agents and reviewer read against.
4. Fixes go to the agents that made the pages.
5. After the fixes, make a retained capture set for the new candidate and give its manifest and material to a new reviewer. Retire the affected old evidence; do not overwrite a current conclusion with pictures from the prior round.
