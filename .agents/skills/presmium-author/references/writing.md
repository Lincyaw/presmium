# Writing a teaching document

One `index.pmd` gives every page two versions:

- the **reading version** (the web page, and the notebook when the document lists it) is read by someone alone, with nobody to explain it. It is written like a book;
- the **presentation version** has two uses. A speaker-controlled slide builds evidence in steps. A narrated lecture follows the voice. For paper talks use [Research slides](research-slides.md).

The two versions share the page order, the headings, the figures, the code, the formulas and the animations. They differ in their words. This guide covers what both have to get right (sections 1 and 2), how one page carries both versions (section 3), each version's own rules (sections 4 to 6) and the review before handing the document over (section 7). The format of the entities named here is in [Document format](document.md); building an animation is `presmium-animate`.

## 1. Before writing

Establish these points from the brief, the conversation and the existing project. Ask only about missing information that would change the argument or delivery. Honor requests to discuss before writing.

- **Audience**: who reads or watches, and what they already know. A term the audience doesn't know gets defined at its first use; a term they know is used without comment.
- **Core claim**: the one sentence the audience should understand at the end, with its reason: "读完后，读者明白 X，因为看到了 Y". A topic ("讲讲缓存") is not a claim; "第二次取同一本书只要伸手到桌上，所以缓存让重复读取变快" is.
- **Forms that matter**: which of the reading page, the slides and the lecture video the author will actually hand out (`metadata.renderers` lists what the document builds: `web`, `notebook`, `slides`, `lecture`). Write the versions that are used; don't fill in a version nobody will see.
- **One argument per slide.** Write its claim and identify the evidence, comparison and reasoning needed to establish it. A single argument can take several sentences and many steps. Split when the audience has a new question or the evidence no longer fits legibly. Combine adjacent fragments of the same explanation.
- **Terms**: a table of the concepts the document uses, each with its one name, the synonyms and calques not to use, the page and step where it first appears and the sentence that defines it there (section 2, "Name each concept once"). A document written by several people or agents doesn't stay consistent without it.

## 2. The information principle

Every sentence, label, example, figure and page has a reason to exist: it changes what the audience understands, how they judge something, or what they can do. Content whose removal changes none of these is deleted. Layout, narrative and polish serve this rule and never override it. This applies to both versions.

### Let the layout tell the story

Use these checks when composing a document, figure, animation or slide. First decide what the audience should notice or be able to do. Cover the explanatory prose and read the picture. If the relationship disappears, change the arrangement first. Preserve the evidence, accessible descriptions and the context a reader needs to understand the page independently.

| # | Decision | Check the result |
|---|---|---|
| 01 | Cut duplicate explanations. | Cover the caption, then the heading. Keep each fact where it does the most work. The page heading and figure title should have distinct jobs when visible together. |
| 02 | Strip labels from headings. | Start with the claim. Omit section prefixes, eyebrow text, category chips and decorative corner tags. Preserve an official title or exact wording the author requests. |
| 03 | Show relationships in the layout. | Align alternatives on a common baseline, group causes with their effects, and follow the same object along a process. Use arrows only for direction or dependency. |
| 04 | Draw the evidence. | Use an annotated detail for location, a slope for change, or a moving object for a transformation. Keep enough words to resolve ambiguity. |
| 05 | Make choices visible. | When there is a choice, show the alternatives in place. Mark the selection and show its consequence. Keep names and keyboard access for interactive controls. |
| 06 | Give each frame one focus. | Ask what the viewer should see first. Let one object, contrast or change dominate. Retain the context needed to interpret it. |
| 07 | Reserve callouts for information that changes the reading. | Mark an exception, changed condition or selected state. Keep essential names, units, scales, comparison groups and accessible labels. |
| 08 | Remove nested frames. | Try proximity and alignment before adding borders. Keep a boundary only when it conveys containment or an interaction. |
| 09 | Size by importance. | Give the main evidence more space than its supporting detail. Use equal areas for comparable peers when unequal sizes would imply a difference. |
| 10 | Reflect the subject. | Reuse the product's real objects, proportions, interactions and visual conventions. In a paper talk, preserve the semantics of the source figures. |
| 11 | Remove decorative shadows. | A shadow should clarify depth, overlap or an active layer. Check whether the grouping survives without it. |
| 12 | Write from the reader's situation. | Name the conflict they face, the change they will see or the decision they need to make. Replace generic feature claims with the concrete case. |
| 13 | Drop decorative gradients and glow. | Use position, contrast and solid color to guide attention. Preserve a calibrated color scale when it encodes data. |
| 14 | Remove decorative emoji. | A symbol should identify something or communicate a state. Keep a text equivalent for meaningful icons. |
| 15 | Remove invented numbers. | Trace each measurement to supplied or verified evidence. Check derived values and units. Omit missing values or ask when essential. Never promote template data into a result. |
| 16 | Keep corners restrained. | Follow the product's radius scale and the object's shape. Avoid turning headings, labels and content into pills. |
| 17 | Space by relationship. | Keep a label close to its object and leave more room between groups. Preserve regular intervals on axes, aligned rows and time scales. |
| 18 | Use visual references. | When the author provides a preferred image, identify its hierarchy, alignment, spacing and emphasis. Adapt those choices to the new evidence. If none is supplied, use the project's visual language and proceed. |

For example, a viewer judging a wheel location can compare a marked wheel on a vehicle diagram with the conflicting subtitle beside it. Keep that same frame during the next step and cover just the misleading words. The viewer can now see what evidence remains. A diagram used for orientation must stay distinguishable from a recorded frame.

### Organize around the claim

- **Order by how the audience comes to understand**, not by how the work was done, what was tried first or the history of the field. The reader needs the current state; how it was reached stays out unless the path itself is the lesson.
- **Plan a research talk top down.** [Extract the argument](research-slides.md#1-extract-the-research-argument-before-planning-slides) before writing headings. Follow the abstract’s reasoning. Use the opening to establish the first limitation. Show what the alternative improves before explaining its failure. Follow it with a dedicated [problem definition slide](research-slides.md#from-the-opening-to-the-formal-problem). Explain the general task, inputs, objective, constraints and success criterion in the paper's terms.
- **Explain the difficulty and the contribution.** Give the challenges their own place in the argument. For each one, state what breaks and why. Connect that diagnosis to the central insight. Define the contribution and show how its parts work together in the first half. Then follow an input through the parts that need explanation and reconnect the result to the whole. Keep one case while tracing a dependency. Pair each relevant detail with the evidence for the wider finding.
- **Return to the problem.** Close with the answer, its evidence and any conditions needed to interpret it. Remove generic recaps and standalone summary cards that add no information.
- **Show why it matters.** Make the consequence clear. On a slide, a heading paired with a highlighted comparison can do this on its own.
- **Compare by goals**: when methods or views differ, explain the difference through what each is for, its conditions and its trade-off ("X 用内存换速度，数据小时更合适"), not through a verdict of better or worse.
- **No self-undermining**: no "只是一些浅见", "可能没什么价值", "unfortunately", "merely". A scope limit is stated once, plainly, where it applies.

### Cut sentences that carry nothing

Search the draft for these markers. Most hits are deleted or rewritten; keep a hit only when the test below says the reader needs it.

| Pattern | Markers | Repair |
|---|---|---|
| Defending against a misreading nobody had | 不代表、不意味着、并不是说、不等于、只说明、不能说明、测不出来; this does not mean, we do not claim, only shows | Delete. If the earlier claim really invites the misreading, narrow that claim instead |
| Hedging label or subtitle | 示意、数字为示意、逐级判断为示意、引文为转述、仅供参考 under a heading, beside a number or in a legend; illustrative, paraphrased, for reference only | Delete. Say once, where the illustration begins, what is illustrative; a paraphrased quote loses its quotation marks instead of gaining a disclaimer |
| Strawman contrast | 不是 A 而是 B、并非 A 而是 B; not A but B | When nobody holds A, state B directly. When A is a real, common belief, keep it and say whose belief it is |
| Narrated history | 起初、后来发现、我们首先尝试; initially, we first tried | Keep only the result |
| Signpost | 值得注意的是、需要指出的是、不难看出; it is worth noting, note that | Delete the signpost and state the thing |
| Meaning stamp | 综上所述、这体现了……的重要性、为……奠定了基础; in summary, this highlights | Delete when it repeats the topic; otherwise write the conclusion it hints at |
| Empty intensifier | 本质上、显然、事实上; fundamentally, clearly, in fact | Delete unless the claim is surprising |
| Pointer without a claim | 如图所示、结果见表 3; as shown in the figure | Write what the figure shows, with its number, and attach the figure to that sentence |
| General praise | 高效、强大、灵活、无缝; powerful, seamless, robust | Write the specific property and its number, or delete |

The test for each hit: **would a reader who has read everything up to here plausibly believe what this sentence answers?** If not, the sentence answers a question nobody asked: delete it. Negations that state an advantage ("无需标注", "no retraining") or a condition in a definition are information; keep them.

The same pattern comes a page at a time: a closing section on what the results cannot show defends the whole piece. Write what the work answers instead, each question with the measure that answers it; a limit the reader needs is stated once, as a condition of the claim it limits.

### Choose the medium

When a paragraph has been rewritten three times and still reads heavy, it belongs in another medium: a comparison of three things is a table, a system of parts is a diagram, a process is an animation or a numbered list, a relation between quantities is a formula or a chart. Stop polishing prose in the wrong medium.

### Name each concept once

A second name tells the audience there is a second thing. In a 19-page explainer written by nine agents, one concept was 委托 on one page and 报障 on another (likewise 认定 and 确认, 回溯 and 返工, 观察 and 现象), and one cost tier had four names; a cold viewer ranked this the largest obstacle to understanding.

- **One name per concept** across the whole document: titles, labels, legends, narration and reading text. Keep it in the term table (section 1) with the synonyms not to use.
- **One concept per name.** "Agent" meant both the agent that drafted the material and the agent under test, drawn in the same colour with the same icon, and viewers concluded that the tested agent wrote its own questions. Two roles get two names, and in pictures two colours.
- **Define a term where it first appears.** The first title, label, line of narration or paragraph that uses a term says what it is, in one sentence; later pages use it without comment. A term appears nowhere before the step that defines it, and a page title's terms are defined in that page's first step. A 24-page storyboard written for eight agents first used the method's own name (搜索) on page 4 and explained it on page 10, and used a score (惊奇度) one page before the page that defined it: a reader of the web page meets each as an unexplained word. On a `scrolly` page the narration is the reading text, so the definition goes in the narration (section 6).
- **Sweep at the end**: search the narration, the slide text and the words in scenes for every synonym the table rules out. A hit is renamed, not explained.

### Formal words in the audience's terms

- **Titles, labels, legends, metric names and narration use formal written words.** A colloquial label reads as vague or as a joke, and a metric name is something the audience will quote. Only a character's quoted speech, in a speech bubble, keeps the person's own colloquial words.

  | Colloquial | Formal |
  |---|---|
  | 结论对不对 / 过程折腾了多少 | 结论正确性 / 过程代价 |
  | 和体感对齐 / 能核验 / 能重复 | 与用户感知一致 / 可核验 / 可复现 |
  | 好糊弄 / 乱刁难 / 每次不一样 | 易被说服 / 无依据质疑 / 输出不稳定 |
  | 拉不开 / 拉开 | 无区分度 / 有区分度 |
  | 找对人就是本事 | 定位应协查的团队属于考察内容 |
  | 上游的认定一撤走，下游就站不住了 | 上游结论撤回后，下游结论随之失效 |
  | 一局怎么玩：调查、解释、举证 (a page title) | 单局流程：排查、提交结论、出示证据 |
  | 走错的代价：悄悄认定与回溯 (a page title) | 错误结论的代价：静默确认与结论推翻 |

- **The audience's own words, one metaphor system.** Use the everyday terms of the audience's field (an operations engineer says 排查, 协查 and 结案), not a vocabulary borrowed from elsewhere. A metaphor that helps (an evaluation as a game, the user as its non-player character) is mapped once, on one page, term by term; the other pages use the field's words. An explainer that mixed the vocabularies of games, courts, Kubernetes and operations left its viewers translating between four.
- **The field's own words, not calques.** In Chinese, use the term the field already uses in Chinese (an experiment's arm is 对照组, not 臂); keep an English term the field keeps in English (agent, harness, logit, FLOPs); a concept with neither gets a plain name for what it is (a facet becomes 问题定义). A calque reads as translated and leaves the reader to translate it back. Put the calques a draft is tempted by in the term table, as words not to use. A first rewrite often keeps the English structure in Chinese words, so read it again; the narration of a paper film went through these:

  | English behind it | Calque | First rewrite | Chinese |
  |---|---|---|---|
  | compute and hint enter a sigmoid | 算力和提示量一起进入 S 形函数 | 算力和提示量相加后放进 S 形函数 | 先把算力和提示量加权相加，再把得到的值代入 S 形函数 |
  | the noise floor | 噪声底 | 噪声水平 | 随机作答水平 |
  | held-out models | 留出的模型 | | 未参与拟合的模型 |
  | consistent with zero | 与零分相容 | | 能拟合接近零的准确率 |
  | a second yardstick of capability | 衡量能力的第二把尺子 | | 提示量也能衡量模型能力 |
  | hinted / plain sampling | 带提示的排序、普通采样 | | 提示辅助排序、原题采样 |
- **A person is named, not 它.** In Chinese, refer to a person by their role (用户, 值班工程师), never 它, which makes them a thing.

## 3. One page, two versions

Each piece of content goes to the version that needs it. Blocks carry `only`, a list of the forms (renderer ids) that show them; a block without `only` appears in every form.

| Content | Reading | Presentation | Where it lives |
|---|---|---|---|
| Heading, figure, animation, code, formula, table | ✓ | ✓ | An ordinary block, no `only` |
| Explanatory paragraphs | ✓ | | A text block with `only: ["web", "notebook"]` (`["web"]` when the document has no notebook) |
| Local explanations, labels and selected findings | | ✓ | A text block limited to the presentation forms in use |
| The spoken explanation | | ✓ (heard) | The step's narration (`narrations`, named by `narrationIds`) |

- **Share the picture, split the words.** The reading version can explain it in paragraphs. Place a short explanation beside the relevant part of a slide when the reader needs it to understand the result.
- **Narration extends the visible argument.** It is spoken in the lecture video, read by a presenter from the Presenter View, and becomes the speaker notes of an exported PowerPoint. The reading page shows it only on a page with the `scrolly` layout, in the step track beside the figure (section 6); elsewhere it is not shown, so the reading version must not depend on it.
- **Steps follow the shared content.** Drive steps with the figure, the animation or blocks both versions show, and attach the form-limited text to those same steps. A step that only reveals form-limited content is dropped from the other forms: if step 2 of a page only shows slide keywords, that page has one step fewer on the reading page, and the two versions no longer step together.
- **Name both presentation forms.** The lecture video uses its own `lecture` view, so a block limited to `["slides"]` is left out of the video; write `["slides", "lecture"]` for text the video should show too.
- **Check both versions**: preview the reading page and the presentation of every page you changed (section 7). A page whose reading version is a list of keywords, or whose slide is a wall of paragraphs, put its words in the wrong blocks.

When the author writes only one version (a handout with no slides, or a talk with no reading page), skip `only` and write that version by its own rules below.

## 4. The reading version

The reading version is a book chapter. A reader alone must understand it without the slides, the narration or a teacher.

### Register

- **Written language, formal wording.** Write as a textbook does: complete sentences, exact terms, no chat, no filler, no exclamation marks, no emoji, no rhetorical questions that the next sentence answers.
- **Chinese is written in Chinese order** (书面中文). Put the topic first and the comment after it ("协调进程在扫描期间一直持有这把锁", not "这把锁在扫描期间被协调进程持有"). Turn a stack of 的-modifiers into a predicate ("这个模块处理用户提交、还没通过校验的请求", not "一个用于处理由用户提交的且尚未通过校验的请求的模块"). Avoid English structures in Chinese words:

  | Translationese | Write |
  |---|---|
  | 对 X 进行了优化、执行一个操作 | 优化了 X、use the verb itself (提交、重启、校验) |
  | 通过……的方式、基于 X 的方法 | 用……、X 方法 |
  | 使得……成为可能、提供了……的可能性 | 让……、可以 |
  | 在本节中，我们将讨论 | Delete it and start |
  | 一个 (for "a"), ……们 on things, 被 for every passive | Usually delete; prefer the active voice |
  | 不仅……更是……、在……的时代、让我们一起…… | State the fact once |
  | Four-character stacks (高效稳定、灵活强大) | The specific property |

- **English is written in English order.** Use the subject–verb–object order and idiom of an English textbook; don't carry Chinese topic chains or 的-stacks into English. Prefer active verbs and concrete subjects.
- **Punctuation**: Chinese uses full-width punctuation throughout and 顿号（、）between coordinate items. Neither language uses the dash (—, –) as sentence punctuation: split the sentence, use a colon or parentheses, or delete the aside.
- **One term, one word** (section 2). Give a term once with its translation if needed, "缓存（cache）", then keep one form. Identifiers (commands, field names, function names) stay verbatim in code formatting and are never translated.

### Paragraphs

- **Topic sentence first.** Each paragraph opens with its claim; the rest supports it. A reader skimming the first sentences gets the argument.
- **Concrete before abstract.** One case, one request, one number before the general rule; the formula comes after the picture it labels.
- **Define at first use**, once, and introduce few new terms per page.
- **Vary sentence length** and keep reasoning in paragraphs. Bullet lists are for items that are truly parallel; a chain of causes flattened into bullets loses the chain.
- **Let the page wrap the text.** No manual line breaks, padding spaces or shortened words to fix a short last line; a break that suits one width breaks another.

## 5. The presentation version

### One claim and the evidence for it

Turn the argument into headings before choosing a layout. Read them in order as a short abstract. In a research talk, the opening sequence should establish the problem, the challenges and what the authors contributed. A sequence of facts about individual examples can leave all three implicit. For each heading, identify the visible evidence that lets a viewer verify it. Narrow the claim if the figure supports less.

- **Heading.** Align the heading to the left margin of the content and keep that anchor across slides. Prefer one line, a concrete subject and an active verb. Use a short statement without terminal punctuation. Move rhetorical questions, suspense and transitions into the spoken script. Preserve punctuation in official paper titles and questions reproduced as study material.
- **Heading and figure.** Read the claim on its own. Leave out section labels. Where the editor shows both titles, use the page heading for the takeaway and the figure heading to identify the evidence. Check the presentation separately, since a full-slide figure can supply the only visible heading. See [research titles](research-slides.md#let-the-claim-mark-the-transition).
- **Supporting text.** Omit the subtitle by default. Delete it if a viewer can still interpret the slide. If context is essential, keep just that context. Put units and any sample sizes or conditions needed to interpret a measurement beside it. Reserve secondary details for the script. Keep explanations near the relevant object and avoid repeating the heading.
- **Sequence.** State the conclusion and reveal supporting evidence, or begin with an observation and change the heading as the decisive evidence appears. In the second case, going back restores the observation and its evidence together.

For example, a speaker can ask “Would more model calls help?” while the slide says “Lifting the limits brings modest gains”. The chart shows which runs recovered and the change across all tasks. “Results” alone leaves the audience to supply the point.

### Composing the slide

- **Write only the missing inference.** Express each point once per frame. Start with the evidence and its arrangement. Try motion, a highlight or an arrow, then a short label. Add a sentence beside the relevant object only if the relationship or its significance would still be unclear. A heading and a chart may already do the job. Apply this at every font size, including full-width summaries.
- **Introduce, then name, then use.** At first appearance, show an unfamiliar object with its name and make its role clear through a visible action, symbol or short definition. In a method overview, name the parts as you show what each does. Their internal calculations can wait. A label that relies on something not yet shown (“F3 = 5” before the facts have been numbered) stops a viewer at that slide.
- **Size figures for their job.** Put an icon to work in a diagram. Pair a measurement with a meaningful comparison. Crop or enlarge the relevant region when detail disappears. An oversized symbol, a lone number or a miniature paper screenshot rarely explains an argument. Keep groups together with alignment, spacing and weight. Reserve lines for axes, connections or meaningful boundaries. Omit decorative separators, Markdown block quotes, vertical bars beside prose and corner branding.
- **Build in steps.** Start with an interpretable situation. Reveal or change one meaningful block per click using explicit item or block IDs. A step can change only the picture. Keep the evidence for the final comparison and retire explanations as their purpose ends. Use [click-driven motion](../../presmium-animate/references/clicks.md) for a manual presentation. Synchronize to speech only for a narrated production.
- **Vary consecutive pages.** Never repeat the same layout or the same animation pattern on adjacent slides. Keep the heading anchor and object meanings consistent. Change the reading task and operation, such as a focused process followed by a linked table and chart. A color change alone leaves the pattern intact. Use paired examples specifically to explain a contrast. Merge redundant pages.
- **Protect the evidence.** In manual presentations, keep content and movements in the upper 88%. The next 2% is clear space and the bottom 10% belongs to live captions. Backgrounds can fill the canvas. Respect larger template margins. Check the longest caption in [presentation mode](lecture.md).
- **No fine print on slides.** Remove source lines, footnotes, corner tags, detached section labels, figure and table references, and editorial notes such as “Related Work · Astropy S16 · Illustrative message change”. Do not move them to a smaller font or a different edge. Keep axes, units, legends and labels that identify the objects. State conditions that change the interpretation in ordinary body type.
- **Check the numbers.** Verify measurements against the data or report. Introduce a hypothetical example once in the explanation or narration. Explain how an estimate was calculated. Drop quotation marks around paraphrases.

### Deletion test

Before handing over speaker-controlled slides, inspect **every rendered stop** in order, including text drawn inside figures and animations. Mute narration and hide captions. Cover each explanatory line in turn.

1. Can the intended viewer still tell what changed and why it matters? If so, cut the line.
2. Does the heading, picture, label or another sentence already make the same point, even in different words? Keep the clearest version.
3. Would a highlight, arrow or local label convey the missing relationship? Try it before adding prose.
4. Does the line depend on evidence that arrives later? Wait until that evidence appears.
5. Is the line still needed when focus moves or the overview returns? Remove it at the first stop where its job is done.

Keep first-use definitions, axes, units, legends, denominators and conditions needed to interpret the evidence. Use freed space to regroup or enlarge useful detail. Recheck the edited sequence in silence, including the final frame on its own. Restore the smallest missing clue if the reasoning breaks.

Then turn on captions and compare each step with the spoken script. Let the speaker supply context, causes and transitions. Cut redundant slide prose while preserving faithful captions and any meaning a silent viewer needs. Recheck neighboring steps after each change.

## 6. The narration

Narration is a separate script for the ear, written for the presentation version. It is not the reading paragraphs read aloud: the reading version is written for the eye and is too dense to follow by listening.

- **Spoken rhythm, formal words.** Shorter sentences than the reading version, one idea each, the subject near the verb, everyday connectives (所以、可是、接下来). The words stay formal (section 2): spoken rhythm doesn't license colloquial terms such as 折腾 or 拉不开, and a person is 用户 or their role, never 它. It remains standard Chinese or English: no filler words, no translationese, no chatty asides.
- **Orient the listener and explain the change.** Identify an unfamiliar chart's axes, units and marks when they first matter. Explain the rule, cause or consequence. A speaker can ask which patch deserves credit, then point out that several tests count the same warning. Keep the decisive inference visible for a silent reader. For narrated video, make sure listeners can follow without reading the screen.
- **No pointing at nothing.** "这里"、"如图"、"看这个" only when the step reveals or highlights that thing at that moment. A cue (a node inside the narration that triggers an action, such as pointing at a block, when the voice reaches it) can do the pointing.
- **Separate reading time from motion.** A presenter decides how long to stay on each stop. Notes do not set the duration of a click. For voiced video, allow roughly 6–15 seconds per explanation (20–50 Chinese characters or 15–40 English words). Check the actual voice and adjust the script or segment when needed.
- **A length target gives way to the definitions.** When a piece runs long, cut repetitions and asides, never what the viewer needs to follow: what a term or a baseline is, what a metric means, the conditions of the claim. A paper film cut to 3:06 had dropped its teacher model, the definition of the standard scaling law and the meaning of Kendall's τ; with them back it ran 5:45, inside its six-minute ceiling, and the target of three minutes was exceeded on purpose. Measure the synthesized voice before cutting, and don't speed it up to fit.
- **Write for the voice.** Spell out what a synthesized voice can misread: numbers with units ("百分之九十"), symbols, abbreviations and English terms inside Chinese. A word that must be shown one way in the captions and spoken another uses a pronunciation node in the narration (`pronunciation { display, spoken }`) instead of changing the visible text.
- **Narration that is also read.** On a page with the `scrolly` layout, the reading page keeps the figure in place while a track of the page's steps scrolls beside it, each step showing its narration. There the narration is read as well as heard: each step's narration is complete sentences that make sense beside that step's frame, and a number or symbol keeps its written form, with the spoken form in a pronunciation node.
- **Questions turn the talk**: "那如果数组已经排好了呢？" before a turn, with a short pause after it.
- **Wording can differ, the claim can't.** Narration may order, simplify and repeat differently from the reading version, but it states the same facts and numbers. When one changes, check the other.

### A narrated explainer, step by step

Put each step's rest frame (a capture) beside its narration and go through the steps in order, after the first draft and after every round of changes:

1. **The picture carries the evidence.** Keep necessary labels, units and explanations next to the corresponding objects. Remove redundant transcripts.
2. **The narration guides the listener.** Introduce the relevant marks, explain what changes and why, and keep names and facts consistent.
3. **Calques before anything else.** Search the titles, keywords and narration for English expressions put into Chinese word for word (section 2: 进入 S 形函数, 噪声底, 留出的模型), noun stacks and passives (section 4), and rewrite them in Chinese word order with the field's Chinese terms; then read the rewrite once more, since a first rewrite can still be a calque.
4. **Every term is defined in the step where it first appears** (section 2), on the screen or in the narration.
5. **For authorized voice production**, measure the synthesized voice. Cut repetitions before definitions.

Generating voiceover from narration, choosing voices and producing the video are in [Lecture production](lecture.md). Changing narration text never generates audio by itself.

## 7. Review before handing over

Review from the seat of someone who hasn't seen the document, not from the seat of the writer.

1. **Read the reading version alone**, start to end, in the reading preview, with the slides and narration out of mind. Mark every place where a term is undefined, a step of reasoning is missing or a sentence depends on something said only in the narration.
2. **Review each stop.** For speaker-controlled slides run the [deletion test](#deletion-test). Listen to the script separately and check that every spoken reference has a visible target at the right time. For a narrated video, go through the steps with the list at the end of section 6.
3. **Sweep both versions** with the marker table, the term table's banned synonyms and calques and the colloquial words of section 2, and for Chinese, the translationese table of section 4. Include the words inside scenes, which a search of the text blocks misses. Each marker hit is judged by the test of section 2, not deleted on sight: a search finds candidates, and reading the sentence in its place decides.
4. **Read for definitions** in page order as someone who has seen only the earlier pages. At each unfamiliar term's first mention, can the viewer tell what it means from the words or the demonstration? Fill gaps where they first occur.
5. **Check the structure** against the latest instructions. A paper cover introduces the work. The opening motivates the work. The next slide defines the research task independently of the example. [Check each transition](research-slides.md#check-the-order-of-the-argument) against what the viewer already knows. Trace prior evidence, method and results through the closing answer. Check adjacent layouts and actions, and confirm that related steps end in a complete, readable argument.
6. **Read only the final slide headings.** They should tell the story without the narration, subtitles or a separate outline. Check that each silent final frame supports its heading and preserves important conditions. For a changing heading, inspect the observation, the transition and the conclusion in both directions.
7. **Ask a fresh reader** (a person, or a subagent given only the built output) to retell the core claim in their own words and to predict what the next page shows. "Clear" is not a pass; a correct retelling is. For a long piece, `presmium-animate/references/team.md` (section 7) has a prompt for a page-by-page cold read, a second pass on names and register, and a third on definitions, information and the argument.
8. **Validate and preview**: `presmium check <document>`, then the reading page and the presentation of the changed pages. Labels and code must be visible, steps reversible and every page's final step complete.

Keep IDs when revising: comments, steps and narration stay attached to their blocks. See [Document format](document.md) for the entities and [Publishing](publishing.md) for the outputs.
