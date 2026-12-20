# SpecGuardBench：agent 造的检查，忠不忠于规格

## A. 简报与论点

- 观众：使用 coding agent（Claude Code、Codex）的开发者，以及关心 agent 评测与验证的研究者。
- 论文：*SpecGuardBench: Can Coding Agents Construct Reliable Validation Harnesses from Natural Language Specifications?* ICLR 2027 投稿（匿名评审稿，`/Users/lincyaw/Downloads/_ICLR_2027__Spec_Code_Alignment`）。
- 观看前：测试全过就说明代码是对的；要验证代码，写测试就行了。
- 观看后：测试通过不代表符合自然语言规格；可靠的验证需要**忠实于规格的检查** + **充分探索的场景**，而八家 coding agent 造的 harness 在超过 63% 的任务上都做不到忠实，瓶颈在检查，且检查在镜像参考实现。
- ABT：coding agent 的产出靠测试兜底（AND 测试全过被当成可以合并）；BUT 测试与具体例子绑定、必然不完整，违规实现能通过原测试套件；THEREFORE SpecGuardBench 要 agent 从规格造验证 harness，测出无人在 >63% 的任务上忠实、detection 比 faithfulness 高 11–25 点、把违规实现当参考时 faithfulness 掉 19–31 点。
- 中心画面：同一扇「检查闸门」——场景从左边送进去，闸门按规格做出 accept / reject 判定。三种实现（金实现、合法替代、违规实现）都从这扇门过；后面所有统计（faithfulness、false alarm、漏检、参考消融）都是这扇门的判定结果。
- 长度：约 3 分 45 秒，16:9，1920 × 1080；英文旁白 + 烧入英文字幕；片头片尾沿用本工作区品牌卡版式（`kit/opening.ts`、`kit/closing.ts`），标题、副标题与讲稿为英文。
- 语言：全片英文；画面关键词、字幕、讲稿一致用英文术语（见 C）。
- 解释规则：**每个物体有固定图标，全片一致**（见 E）；每个新概念第一次出现时，用「图标 + 术语 + 一句英文短语解释」的定义条（definition chip）贴在画面该物体旁，讲稿同一句里给出定义（见 F）。

## B. 参考作品的操作拆解

| 既有片段 | 对象与含义 | 可见操作 | 采用规则 |
|---|---|---|---|
| 论文视频（`cases/riddle-paper`） | 同一张回复卡贯穿全片 | 卡上的行逐条重写，再缩成统计点 | 一个对象贯穿；先操作、后结果；颜色一义一色 |
| 本工作区开头/结尾（`kit/opening.ts`、`kit/closing.ts`） | 系列品牌卡与一句话总结 | 标题从卷轴落到纸面；结尾总结升起 | 沿用版式；旁白改英文 |
| 论文原图 `figures/task_form.pdf`、`figures/overview_specbench.pdf` | 任务总体图、构造流水线 | 镜头一次只框一个区域，原图标注与动画共用图例 | 各用一页，不放在同一页堆叠 |

本片原图取自论文源码 `figures/task_form.pdf`（s2 任务与评判）与 `figures/overview_specbench.pdf`（s4 构造流水线），裁切后放 `papers/specguard-bench/figures/`；其余为自绘。

## C. 视觉系统与术语

配色（一义一色，全片不变）：

- 蓝 `#3a7bd5`：规格条文（spec）、规格引文
- 绿 `#2f9e6e`：满足规格的实现（金实现、合法替代实现）与忠实（faithful）
- 红 `#d1495b`：违规实现（violating implementation）与误报（false alarm）
- 琥珀 `#c99200`：漏检（missed violation）、witness 场景、场景输入
- 灰 / 墨：检查、harness、既有测试、图表中的 detection

空间：左 → 右为「实现 → 检查闸门 → 判定」；要读的字放在 77% 高度以上；底部留两行字幕。

图标规范：

- 只用线描（1.6–2.0 单位描边、圆角端点），与画面同色系，不用 emoji 与位图。
- 同一物体在所有步骤用同一图标；尺寸只在 CSS 令牌里改，不在组件里写数字。
- 图标本身不解释含义，含义由旁边的术语 + 短语定义条给出；定义条只在首次出现时出现，后续复用图标。

术语（文档里首次出现先给定义再命名，讲稿同）：

| 术语 | 含义 |
|---|---|
| 原子规格 atomic specification | 从 FeatureBench 整条规格拆出的、可被单独违反的一条要求 |
| 参考实现 reference implementation | 任务给的含指定功能的实现；主实验是金实现，消融中换成违规实现；agent 不知道是哪一种 |
| 金实现 gold implementation | 按构造满足规格的实现 |
| 违规实现 violating implementation | 只违反目标原子规格、且能通过原测试套件的实现 |
| 合法替代实现 valid alternative implementation | 只改规格不约束的代码、仍满足规格的实现 |
| 差分见证 differential witness | 能区分金实现与违规实现的输入场景 |
| 验证 harness | 场景生成器 + 与场景无关的可执行检查 |
| 场景 scenarios | 一次调用的具体参数 |
| 检查 checks | 收到任意场景就执行调用并按规格断言 |
| detection / false alarm / faithfulness / edge coverage | 拒绝违规 / 拒绝满足规格的实现 / 两者兼得 / 场景执行到的控制流边比例 |
| Lite Set | 100 题的分层抽样集，用于消融 |

## D. 数字依据

| 数字 | 值 | 出处 |
|---|---|---|
| 任务数 / 仓库 / FeatureBench 实例 | 291 / 13 / 30 | §3.3、§3.2 |
| 规格类别 | 228 behavioral（78%）、41 structural（14%）、22 implementation constraint（8%） | §3.3 |
| 八类验证逻辑 | functional postcondition 143（49.1%）、input validation 52（17.9%）、interaction protocol 32（11.0%）、interface signature 23（7.9%）、state postcondition 18（6.2%）、frame condition 14（4.8%）、relational property 5（1.7%）、call order 2（0.7%） | 附录 Table（Table 5） |
| 构造漏斗 | 30 实例 → 953 原子规格 → 346 通过合成与审计 → 291 有合法替代 | §3.3；953/346 来自构造段落 |
| Lite Set | 100 | §3.3 |
| 主表：detection | 57.0–81.8% | Table 1 |
| 主表：false alarm | 15.1–31.6% | Table 1 |
| 主表：faithfulness | 42.3–62.9%（文中 42–63%） | Table 1 |
| 主表：edge coverage | 70.6–86.4% | Table 1 |
| detection − faithfulness | 每 agent 11–25 点 | §4.2 / Table 1 计算 |
| false alarm 占失败 | 34–66% | Fig. 3(a) |
| 场景替换 witness 后 | 6/8 agent 多数漏检仍在；场景至多占失败 19–46% | Fig. 3(b)、§4.3 |
| 违规参考消融（Lite Set） | faithfulness −19～−31 点；拒绝金实现 12–41% | Table 2 |
| 步数预算 30/50/80 | 变化很小，预算很少卡住 | §4.4.2、Fig. 4 |
| 人工复核 | 50 题、94.7% 一致、49/50 违规实现确认、102/102 合法替代确认 | §3.2 |

- s0 的规格句与三条测试为**教学示意**（自拟），不是论文里的题；画面上标「illustrative」。
- 所有上屏数字随后由 `scenes/data/derive.py` 从表中数字重算并打印对照。

## E. 元素、图标与设计

| 稳定对象 | 图标（固定画法） | 含义与形态 | 颜色 / 位置 | 初态 | 依据 |
|---|---|---|---|---|---|
| spec-card | 文档卡：左上折角 + 左侧竖条 + 引号「"」 | 一条原子规格的英文引文 | 蓝，左上 | 固定 | §3.1 |
| tests | 竖排三条带圆点勾选的行，每行右端一枚 ✓ 徽标 | 原测试套件 | 灰，左侧 | 全绿 | §3.2（示意） |
| impl-gold | 实心圆角卡，右上角绿底白 ✓ 徽标 | 金实现 | 绿，左中 | 隐藏 | §3.1 |
| impl-violating | 红卡，右上角白底红 ✗ 徽标，卡边一道缺口 | 违规实现 | 红，左中 | 可见 | §3.2 |
| impl-alt | 虚线边圆角卡，右上角绿底「≈」徽标 | 合法替代实现（同规格、异代码） | 绿，左中 | 隐藏 | §3.2 |
| gate | 双立柱竖直闸门，门楣上「checks」小标签与一枚 ✓ 徽标 | 检查闸门 | 墨，中 | 固定 | §3.1 |
| scenarios | 一列琥珀色短输入条（arg 1、arg 2 …），沿箭头流向闸门 | 场景流 | 琥珀，左 | 空 | §3.1 |
| verdict | 圆形印章：绿「accept」、红「reject」 | accept / reject 判定 | 绿 / 红，右 | 隐藏 | §3.1 |
| witness | 琥珀色分叉箭头：一条输入分成两条输出 | 差分见证（能区分 gold 与 violating 的输入） | 琥珀，闸门上方 | 隐藏 | §3.2 |
| type-bars | 八行横条，每行左侧类别小标签 | 八类验证逻辑计数 | 横向，中 | 未展开 | 附录 Table |
| funnel | 漏斗五段（FeatureBench → 953 → 346 → 291）带两个小闸门 | 构造流水线 | 横向，中 | 逐段落位 | §3.3 |
| agent-rows | 每行 `>` 终端提示符图标 + agent 名 + 灰/绿成对条 | 8 个 agent 的结果 | 纵向 8 行，中 | 未展开 | Table 1 |
| fail-split | 一条横条分两段：红段（false alarm）+ 灰段（其余） | 失败构成 | 行尾，中 | 固定基线 | Fig. 3 |
| ref-flip | 参考卡上的双向翻转箭头徽标（gold ↔ violating） | 参考实现被换 | 左上 | gold | Table 2 |
| budget-bars | 三根小柱（30 / 50 / 80 步）共用一条水平轴 | 步数预算 | 右下 | 隐藏 | Fig. 4 |
| opening / ending | 系列品牌卡（kit 现有） | 片头片尾 | 版式沿用 | held | `kit/` |
| brand | 左上角标（kit 现有） | 系列角标 | 全程 | 固定 | `kit/brand.ts` |

## F. 新概念首次出现与画面解释

每条定义条 = 图标 + 术语（英文）+ 一句英文短语（≤ 7 词）；首次出现时贴在物体旁，出现后停留到该步结束，后续步骤只保留图标与术语。讲稿在首次出现的那一句里给出同样的定义。

| 概念 | 首次出现步 | 图标（同 E） | 画面短语解释（英文） | 讲稿定义（英文，首次出现句中） |
|---|---|---|---|---|
| atomic specification | s0 | spec-card | one requirement, violated on its own | “one sentence of the specification” |
| existing tests | s0 | tests | cases the project already checks | “the tests that come with the repository” |
| violating implementation | s0 | impl-violating | passes tests, breaks the spec | “this violating implementation passes every original test” |
| scenarios | s1 | scenarios | concrete inputs for one call | “scenarios supply the concrete arguments of one call” |
| checks | s1 | gate | assert the spec on any input | “checks judge any scenario against the specification” |
| faithful | s1 | verdict（accept + reject） | rejects violations, accepts what's permitted | “checks that faithfully capture the specification” |
| thorough | s1 | scenarios 旁的覆盖面弧线 | exercises the relevant code | “scenarios that exercise the relevant code thoroughly” |
| validation harness | s2 | gate + scenarios 组合 | scenarios + checks | “builds a validation harness” |
| reference implementation | s2 | 参考卡 + 问号标签 | the implementation you are shown | “a reference implementation that it is not told is correct or violating” |
| gold implementation | s2 | impl-gold | satisfies the spec by construction | “the gold implementation” |
| valid alternative implementation | s2 | impl-alt | satisfies the spec, different code | “valid alternatives that satisfy the specification by different code” |
| detection | s2 | 灰条 | rejects the violating one | “detection: rejects the violating implementation” |
| false alarm | s2 | 红条 | rejects something permitted | “false alarm: rejects an implementation the specification permits” |
| faithfulness | s2 | 绿条 | rejects violations, no false alarms | “faithfulness requires both” |
| edge coverage | s2 | 小刻度弧 | code the scenarios execute | “edge coverage: the control-flow edges the scenarios execute” |
| verification logic types | s3 | type-bars 八类 | kinds of property a check asserts | “eight types of verification logic” |
| Lite Set | s3 | 100 格小网格 | 100-task subset for ablations | “a 100-task Lite Set supports the ablations” |
| FeatureBench | s4 | 文档叠层 | source of feature specifications | “built automatically from FeatureBench” |
| differential witness | s4 | witness | an input where the two differ | “injects a violation and a witness that separates it from the gold” |
| audit | s4 | 另一模型族印章 | a second model confirms | “a second model from another family confirms” |
| mirror | s7 | ref-flip | checks copy the reference shown | “the checks follow whichever implementation the agent is shown” |
| step budget | s8 | budget-bars | maximum model calls per task | “more steps do not close the gap” |

## G. 步骤与元素操作

讲稿为英文草稿，实际时长由配音决定；节拍为句内比例。

| 步 | 估时 | 对象操作 | 结果时机与结束状态 | 讲稿要点（英文草稿） | 持续对象 |
|---|---|---|---|---|---|
| opening | 0:00–0:09 | 品牌封面：标题 *SpecGuardBench*、副标题问题句、ICLR 2027；旁白开场 | 标题与副标题落位 | This is SpecGuardBench, a benchmark that asks whether coding agents can build validation harnesses that faithfully capture a natural language specification. | 品牌 |
| s0 | 0:09–0:28 | spec-card 滑入并出定义条；三条测试逐条打勾并出定义条；impl-violating 卡入（出定义条），三条测试全过；witness 一行在闸门前出现，输出与 gold 分叉 → 红叉 | 三条勾全亮后才出现红叉；每条定义条在该物体落位后出现 | Passing tests is the standard evidence that code is correct. But a test suite only checks the cases it happens to include. This violating implementation passes every original test, and still breaks one sentence of the specification. | spec-card、impl-violating |
| s1 | 0:28–0:44 | 场景流从左边送入 gate，出 scenarios / checks 定义条；gate 给出 accept（绿）与 reject（红），出 faithful 定义条；下方标 thorough | 两种判定都出现后再标两行 | Reliable validation needs two things: checks that faithfully capture the specification, accepting what it permits and rejecting what it forbids; and scenarios that exercise the relevant code thoroughly. | gate、impl 卡 |
| s2 | 0:44–1:12 | 原图 `task_form.pdf` 或自绘：spec / repo / reference（问号标签）→ harness（场景生成器 + 检查）→ 三类实现（gold、violating、alt）与四个指标；reference、gold、alt、四个指标依次出定义条 | 四个指标在 harness 落位后出现 | In each task, an agent gets an atomic specification, the repository, and a reference implementation that it is not told is correct or violating. It builds a validation harness: a scenario generator, and checks that judge any scenario against the specification. The harness is scored against the gold implementation, the violating one, and valid alternatives that satisfy the specification by different code. | 同一闸门 |
| s3 | 1:12–1:34 | 291 / 13 / 8 计数出现；228 / 41 / 22 堆叠条；八类验证逻辑计数条依次生长并出定义条；Lite Set 100 出定义条 | 数字落位后条才长满 | SpecGuardBench has 291 tasks from 13 real-world repositories, covering 8 types of verification logic: 228 behavioral specifications, 41 structural, and 22 implementation constraints. Functional postconditions make up almost half, followed by input validation and interaction protocols. A 100-task Lite Set supports the ablations. | 统计区 |
| s4 | 1:34–2:04 | 原图 `overview_specbench.pdf` 或自绘 funnel：FeatureBench → 原子规格 953 → 注入违规 + 差分见证 → 两个过滤（原测试套件、见证差分）→ 另一模型族审计 → 346 → 合法替代 → 291；FeatureBench、witness、audit 依次出定义条 | 每段落位后才划到下一段 | Tasks are built automatically from FeatureBench. A model splits a specification into atomic specifications, then injects a violation and a witness that separates it from the gold implementation. A candidate is kept only if the original tests miss it, and a second model from another family confirms it breaks that specification alone. 291 tasks survive; their sibling violations become the valid alternatives. | funnel |
| s5 | 2:04–2:32 | 8 行 agent：detection（灰）与 faithfulness（绿）成对条依次生长；标 42–63%、11–25 点、edge 70.6–86.4% | 每行两根条落位后再下一行 | Across eight coding agents, none produces faithful harnesses on more than 63% of the tasks: faithfulness runs from 42% to 63%. Detection is higher than faithfulness for every agent, by 11 to 25 points. The scenarios do reach the code: edge coverage is 71 to 86%. | agent-rows |
| s6 | 2:32–2:56 | 每行旁加失败构成条：false alarm（红）占 34–66%；witness 标记出现，6/8 agent 多数漏检仍在；场景至多 19–46% | 红段先填满再写百分比 | False alarms make up 34 to 66% of each agent's failures. And when the scenarios are replaced with witness scenarios that expose the violation, for six of the eight agents most missed violations still remain. Scenarios account for at most 19 to 46 percent of failures: the bottleneck is the checks. | 同一行 |
| s7 | 2:56–3:20 | ref-flip：参考实现卡从 gold 换成 violating（同卡换色，出 mirror 定义条），右侧 faithfulness 条下落 19–31 点，gold rejection 条升至 12–41% | 换色完成后数字才变 | The checks follow whichever implementation the agent is shown. Give the violating implementation as the reference, and every agent loses 19 to 31 points of faithfulness, and rejects the unseen gold implementation on 12 to 41 percent of the tasks. | 参考卡与数字 |
| s8 | 3:20–3:38 | budget-bars（30/50/80）几乎不变并出定义条；收束到一句话：no more, no less；切到 ending 品牌卡：一句话总结与系列署名 | 结论句出现后才切 ending | More steps do not close the gap. A faithful check asserts no more and no less than the specification requires. | ending |
| notes | 仅网页 | 「来源与说明」页：论文、数字来源、教学示意、条件 | held，不进视频 | — | 来源 |

## H. 验收与分工

- 现状：仅完成分镜（含图标与概念解释表），尚未生成 `index.pmd`、原图裁切、场景与配音。
- 待办：原图裁切（`task_form.pdf`、`overview_specbench.pdf`）→ `scenes/data/derive.py` → 文稿与讲稿 → 场景（协调者先定画风，再分页并行）→ 原图与冷读 → 配音 → 对时 → 导出。
- 未验收：画面、布局、动效、配音、成片均未检查。
