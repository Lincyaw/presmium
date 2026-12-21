# Writing a teaching document

One `index.pmd` gives every page two versions:

- the **reading version** (the web page, and the notebook when the document lists it) is read by someone alone, with nobody to explain it. It is written like a book;
- the **presentation version** (the slides, and the narrated lecture video made from them) is watched while a speaker or a voice explains it. It shows keywords, pictures and motion, and the explanation is spoken.

The two versions share the page order, the headings, the figures, the code, the formulas and the animations. They differ in their words. This guide covers what both have to get right (sections 1 and 2), how one page carries both versions (section 3), each version's own rules (sections 4 to 6) and the review before handing the document over (section 7). The format of the entities named here is in [Document format](document.md); building an animation is `presmium-animate`.

## 1. Before writing

Write these down before the first page. When the request doesn't give the audience or the forms, ask the author once, in one message, before planning pages; for everything else, state your assumptions in one line and continue.

- **Audience**: who reads or watches, and what they already know. A term the audience doesn't know gets defined at its first use; a term they know is used without comment.
- **Core claim**: the one sentence the audience should understand at the end, with its reason: "读完后，读者明白 X，因为看到了 Y". A topic ("讲讲缓存") is not a claim; "第二次取同一本书只要伸手到桌上，所以缓存让重复读取变快" is.
- **Forms that matter**: which of the reading page, the slides and the lecture video the author will actually hand out (`metadata.renderers` lists what the document builds: `web`, `notebook`, `slides`, `lecture`). Write the versions that are used; don't fill in a version nobody will see.
- **One idea per page**: list the pages as one sentence each before writing any of them. If a page needs two sentences, it is two pages.
- **Terms**: a table of the concepts the document uses, each with its one name, the synonyms and calques not to use, the page and step where it first appears and the sentence that defines it there (section 2, "Name each concept once"). A document written by several people or agents doesn't stay consistent without it.

## 2. The information principle

Every sentence, label, example, figure and page has a reason to exist: it changes what the audience understands, how they judge something, or what they can do. Content whose removal changes none of these is deleted. Layout, narrative and polish serve this rule and never override it. This applies to both versions.

### Organize around the claim

- **Order by how the audience comes to understand**, not by how the work was done, what was tried first or the history of the field. The reader needs the current state; how it was reached stays out unless the path itself is the lesson.
- **Open with what matters.** The speaker raises the problem the audience cares about. The first content slide makes it concrete with an observation or claim and an example the audience can inspect.
- **Explain a method before its steps.** A method is what it consists of, the rule by which each part is derived and how each part is checked; the steps of applying it come after that, on one running example. A sequence of step cards (the generic flow on one side, the example on the other) lists what to do without saying why it works, and was rejected for that. Open such a piece with one concrete case of a person doing the task, which carries the question the audience cares about, then what makes it hard, then the model and the one question it has to answer, then the method.
- **End by reinforcing**: the last page restates the core claim and what is most worth remembering. It doesn't change position, add caveats or end on a general moral.
- **State why it matters**: say what the claim rests on and what it lets the audience understand or solve. Don't leave the reader to infer the value from a table or a figure.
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
| Keywords and short labels for the screen | | ✓ | A text block with `only: ["slides", "lecture"]` |
| The spoken explanation | | ✓ (heard) | The step's narration (`narrations`, named by `narrationIds`) |

- **Share the picture, split the words.** The figure or animation is the page's argument and appears in both versions. The reading version explains it in paragraphs; the presentation version labels it with a few words and explains it aloud.
- **Narration is the presentation's explanation.** It is spoken in the lecture video, read by a presenter from the Presenter View, and becomes the speaker notes of an exported PowerPoint. The reading page shows it only on a page with the `scrolly` layout, in the step track beside the figure (section 6); elsewhere it is not shown, so the reading version must not depend on it.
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

Write the final headings before choosing a layout. Read them in order as a short abstract. Each one should advance the argument from the problem through the method and evidence to a conclusion within the scope of the study. For each heading, identify the visible detail that lets a viewer verify it. Narrow the claim if the figure supports less.

- **Heading.** Align the heading to the left margin of the content and keep that anchor across slides. Prefer one line, a concrete subject and an active verb. Use a short statement without terminal punctuation. Move rhetorical questions, suspense and transitions into the spoken script. Preserve punctuation in official paper titles and questions reproduced as study material.
- **Supporting text.** Omit the subtitle by default. Delete it if a viewer can still interpret the slide. If context is essential, keep just that context. Put sample sizes, units and conditions beside the measurement they qualify or in the script. Keep explanations near the relevant object and avoid repeating the heading.
- **Sequence.** State the conclusion and reveal supporting evidence, or begin with an observation and change the heading as the decisive evidence appears. In the second case, going back restores the observation and its evidence together.

For example, a speaker can ask “Would more model calls help?” while the slide says “Lifting the limits brings modest gains”. The chart shows which runs recovered and the change across all tasks. “Results” alone leaves the audience to supply the point.

### Composing the slide

- **Little text.** A heading that states the page's point, then keywords and key phrases: short labels beside the part of the picture they name, a number with its unit, a formula's named terms; legends, tick labels and tables keep their usual text. No paragraphs, no full sentences repeating the narration, no cards of several lines: a slide of two columns of three-line cards is six paragraphs in boxes, and was rejected as such. A label that is a sentence becomes a phrase: in a paper film "曲线分开：模型能力差异清楚可见" became "曲线分离 · 能力差异可见", and "区分度提高，顺序基本不变" became "区分度提高 · 顺序稳定". Text on screen that duplicates the narration makes it harder to follow than the narration alone; the explanation belongs in the narration. Set limits in characters before writing (one explainer used a label of at most 4 汉字, a value of at most 14, and at most one new line of explanation a step) and keep to them.
- **Introduce, then name, then use.** A concept first appears through the picture: where it comes from and what it consists of, shown by motion or by a reveal. Its keyword appears beside it after that, and only then do other labels, numbers and the narration use it. A label that relies on something not yet shown ("F3 = 5" before the facts have been numbered) stops a viewer at that slide.
- **Graphics where the content has a shape.** When the words describe a relation, turn it into a picture: a flow for a process, a diagram for parts, a timeline for order, a chart for numbers, an animation for change (`presmium-animate`). Graphics carry information and show relations; a paragraph inside a box is still a paragraph. A page whose role is the words themselves (a definition, a rule, a short list of steps, a question, a summary) stays text: don't add a decorative picture or screenshot to fill it.
- **Reveal with the voice.** Use steps so each part appears when the narration reaches it, not everything at once on the first beat. One teaching state per step; a reveal binds the explicit IDs of the list items or blocks it shows, never their positions. Narration plays in the order of the step's `narrationIds`.
- **Vary the arrangement when the content allows.** The arrangement is how a slide's content is organized: a flow, a comparison, a timeline, a chart, a figure with labels, a code walkthrough, a single statement, a keyword list. (It is not the page's `layout` field, which has only four values.) When several pages in a row share an arrangement because their content has a relation the arrangement hides, reorganize them by that relation; changing colours or icons doesn't make it a different arrangement. Text-only pages in a row are fine when each one's role is its words; never invent a relation or a picture just to vary the look.
- **Use the whole slide.** Captions are an overlay the presenter can switch off, so don't keep an empty band at the bottom for them or push the content toward the top. An explainer that kept the bottom 18% free left every slide empty there. Where captions would cover something essential, rearrange the layout.
- **No fine print on slides.** Remove source lines, footnotes, corner tags, paper section names, figure and table references, and editorial notes such as “Related Work · Astropy S16 · Illustrative message change”. Do not move them to a smaller font or a different edge. Keep axes, units, legends and labels that identify the objects. State conditions that change the interpretation in ordinary body type or in the narration.
- **Check the numbers.** Verify measurements against the data or report. Introduce a hypothetical example once in the explanation or narration. Explain how an estimate was calculated. Drop quotation marks around paraphrases.

## 6. The narration

Narration is a separate script for the ear, written for the presentation version. It is not the reading paragraphs read aloud: the reading version is written for the eye and is too dense to follow by listening.

- **Spoken rhythm, formal words.** Shorter sentences than the reading version, one idea each, the subject near the verb, everyday connectives (所以、可是、接下来). The words stay formal (section 2): spoken rhythm doesn't license colloquial terms such as 折腾 or 拉不开, and a person is 用户 or their role, never 它. It remains standard Chinese or English: no filler words, no translationese, no chatty asides.
- **Describe the picture, then say what it shows.** In a narrated video the narration is also the captions, and a viewer who looks away, or follows the captions, gets the frame only from it. When a picture first appears, say what is drawn (the axes, what a colour or a point stands for), then what it shows, then what the picture can't show: the cause, the size, the consequence. Every keyword on the screen is spoken in that step's narration, in the same words. A paper film's draft said "预训练损失随算力平滑下降" over a new chart; the narration that worked says "纵轴换成预训练损失，八个模型连成一条平滑下降的曲线". Pointing at a change without its rule ("如图所示，红点越来越多") is not describing it: say the rule behind it ("一个人传三个，三个传九个").
- **No pointing at nothing.** "这里"、"如图"、"看这个" only when the step reveals or highlights that thing at that moment. A cue (a node inside the narration that triggers an action, such as pointing at a block, when the voice reaches it) can do the pointing.
- **Budget by time.** A step usually speaks for 6 to 15 seconds: about 20 to 50 汉字 in Chinese (3.5 a second, pauses included) or 15 to 40 words in English (2.5 a second); measure the chosen voice afterwards. A step lasts as long as its narration, so a long script stretches the step while the picture stands still: split the step or trim the script.
- **A length target gives way to the definitions.** When a piece runs long, cut repetitions and asides, never what the viewer needs to follow: what a term or a baseline is, what a metric means, the conditions of the claim. A paper film cut to 3:06 had dropped its teacher model, the definition of the standard scaling law and the meaning of Kendall's τ; with them back it ran 5:45, inside its six-minute ceiling, and the target of three minutes was exceeded on purpose. Measure the synthesized voice before cutting, and don't speed it up to fit.
- **Write for the voice.** Spell out what a synthesized voice can misread: numbers with units ("百分之九十"), symbols, abbreviations and English terms inside Chinese. A word that must be shown one way in the captions and spoken another uses a pronunciation node in the narration (`pronunciation { display, spoken }`) instead of changing the visible text.
- **Narration that is also read.** On a page with the `scrolly` layout, the reading page keeps the figure in place while a track of the page's steps scrolls beside it, each step showing its narration. There the narration is read as well as heard: each step's narration is complete sentences that make sense beside that step's frame, and a number or symbol keeps its written form, with the spoken form in a pronunciation node.
- **Questions turn the talk**: "那如果数组已经排好了呢？" before a turn, with a short pause after it.
- **Wording can differ, the claim can't.** Narration may order, simplify and repeat differently from the reading version, but it states the same facts and numbers. When one changes, check the other.

### A narrated explainer, step by step

Put each step's rest frame (a capture) beside its narration and go through the steps in order, after the first draft and after every round of changes:

1. **The screen holds keywords and key phrases** (section 5). Legends, tick labels, numbers with units and tables keep their text; any sentence moves into the narration.
2. **The narration describes the frame**: what is drawn, then what it shows. Every keyword on the screen is in that step's narration, in the same words (above).
3. **Calques before anything else.** Search the titles, keywords and narration for English expressions put into Chinese word for word (section 2: 进入 S 形函数, 噪声底, 留出的模型), noun stacks and passives (section 4), and rewrite them in Chinese word order with the field's Chinese terms; then read the rewrite once more, since a first rewrite can still be a calque.
4. **Every term is defined in the step where it first appears** (section 2), on the screen or in the narration.
5. **The length is measured, not guessed**: synthesize the voice, time it, and cut repetitions and asides, never definitions (above).

Generating voiceover from narration, choosing voices and producing the video are in [Lecture production](lecture.md). Changing narration text never generates audio by itself.

## 7. Review before handing over

Review from the seat of someone who hasn't seen the document, not from the seat of the writer.

1. **Read the reading version alone**, start to end, in the reading preview, with the slides and narration out of mind. Mark every place where a term is undefined, a step of reasoning is missing or a sentence depends on something said only in the narration.
2. **Watch the presentation with the sound off**: each slide should show its point through the heading and the picture. Then **listen without looking**: the narration should not rely on "这里" or "如图" pointing at nothing. For a narrated video, go through the steps with the list at the end of section 6.
3. **Sweep both versions** with the marker table, the term table's banned synonyms and calques and the colloquial words of section 2, and for Chinese, the translationese table of section 4. Include the words inside scenes, which a search of the text blocks misses. Each marker hit is judged by the test of section 2, not deleted on sight: a search finds candidates, and reading the sentence in its place decides.
4. **Read for definitions**, in page order, as someone who has seen only the earlier pages: at each term's first mention, does that sentence say what it is? A term met before its definition, or never defined, is fixed where it first appears.
5. **Check the structure**: one idea per page, the core claim on the first page and again on the last, every concept introduced before it is used, a method explained before its steps, and no run of slides whose shared arrangement hides a relation their content has (section 5).
6. **Read only the final slide headings.** They should tell the story without the narration, subtitles or a separate outline. Check that each silent final frame supports its heading and preserves important conditions. For a changing heading, inspect the observation, the transition and the conclusion in both directions.
7. **Ask a fresh reader** (a person, or a subagent given only the built output) to retell the core claim in their own words and to predict what the next page shows. "Clear" is not a pass; a correct retelling is. For a long piece, `presmium-animate/references/team.md` (section 7) has a prompt for a page-by-page cold read, a second pass on names and register, and a third on definitions, information and the argument.
8. **Validate and preview**: `presmium check <document>`, then the reading page and the presentation of the changed pages. Labels and code must be visible, steps reversible and every page's final step complete.

Keep IDs when revising: comments, steps and narration stay attached to their blocks. See [Document format](document.md) for the entities and [Publishing](publishing.md) for the outputs.
