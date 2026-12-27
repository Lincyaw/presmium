# Presmium

多模态文档编辑与演示系统：每份文稿是一个文件夹中的 `index.pmd`（JSON 格式的可编辑文稿 IR），它是唯一内容入口；文稿在工作区中组成文稿树并继承上级的设置（`docs/ir.md` 2.1 节），由 `@lincyaw/compiler` 派生运行快照，由可插拔的渲染端生成网页（主媒介：预先打包的查看器，即网站外壳 + IR 运行时 `@lincyaw/viewer`，文稿是数据）、幻灯片（同一个查看器的幻灯片页）、notebook 等媒介，支持实时渲染。插件组件在网页与幻灯片两种形态中共用。

## 必读

- 可编辑文稿 IR 与运行快照：`docs/ir.md`、`packages/kernel/src/contracts/document.ts`
- 领域模型（DDD）：`docs/domain-model.md`
- 架构、契约、测试策略：`docs/architecture.md`
- 工作台（基于 DeepSeek Harness）的设计与 UI/UX：`docs/studio.md`
- Web 与 MCP 共用的作者动作（修改、录音转写、配音、历史、诊断）：`docs/authoring-actions.md`
- 控件、样式与素材规范：`docs/design-system.md`
- 界面术语与文案（zh-CN 与 en 的名称、命令、状态词、不用的词与写法）：`docs/glossary.md`
- 云端与部署：`docs/cloud.md`；网站主题与发布：`docs/site-themes.md`；预览调试：`docs/debugging.md`
- 契约源码：`packages/kernel/src/contracts/` 与汇总导出它们的 `packages/kernel/src/contracts.ts`、`packages/kernel/src/ir.ts`、`packages/host/src/contracts.ts`
- `docs/` 只放规范：描述系统现在是什么，不写过程记录、验证报告、基准结果与实施计划

## 文稿的视觉表达

让布局自己说话。能用画面讲清楚的，就删掉重复说明。动笔前先看用户给的参考图，提取主次、对齐和疏密。没有参考图时沿用文稿或产品已有的视觉语言。按[视觉写作的 18 项检查](.agents/skills/presmium-author/references/writing.md#let-the-layout-tell-the-story)审阅正文配图、架构图、幻灯片和动画。

- 每屏突出一个关系或变化。用对齐表达比较，用位置表达归属，用移动表达过程。涉及选择时，把选项、选中状态和结果放在一起。文案落到读者遇见的具体问题。
- 主证据占主要空间。组内靠近，组间拉开。取消层层套框、等大卡片墙、过大圆角、无用阴影、渐变、发光和装饰性表情。对等比较保留相同尺度，数据的编码与图例要准确。
- 标题直接写发现，去掉小标签和分类前缀。只为例外、关键变化或选中项加醒目标记。保留对象名称、必要条件、单位和无障碍说明。数字必须有依据，不用模板数值填空。
- 交付前静音看每个停帧。遮住解释句，关系仍然清楚就删掉那句。看不懂时先调整布局和画面，再补缺失的信息。阅读版保留独立理解所需的论证。

## 幻灯片的核心设计原则

- 先读本次对话中的全部适用要求，后续修正优先。做论文演示稿先读 [论文报告指南](.agents/skills/presmium-author/references/research-slides.md)、[单击动画指南](.agents/skills/presmium-animate/references/clicks.md) 和 [Visual Kit](examples/papers/materials/README.md)。手动放映、讲授视频和社交平台发布分别处理。只要求幻灯片时交付可编辑文稿和预览，不自动配音、导出或发布。
- 先确定读者已知的背景，从能理解的具体问题出发，讲清动机、已有研究及其缺口、方法、实验与结论适用范围。一页完成一个论证，一步推进一个认知变化。相关内容在同页逐步展开，最终画面同时保留证据、结论和必要的简短解释。
- 先逐句读摘要，用引言补齐推理，在 `storyboard.md` 写明每一步已经知道什么、还缺什么、为什么引出下一步。先说明已有方案的局限，再让读者看懂替代方案解决了什么，随后展示它仍然存在的问题。分配页面前和静音逐步回放时，都按这条顺序检查标题、画面和转场。
- 在一段推理中沿用同一案例，保留对象和数据，随问题改变布局和动作。可在左侧高亮案例细节，右侧同步展示对应的论文原图和结论。区分个例能说明的机制与总体数据支持的范围。下一步需要不同证据时再换例子。
- 正文标题统一左对齐，尽量用一行简短的主动陈述句，不加句末标点。避免设问、空泛的章节名和对正文的复述。封面保留正式题名，实验需要展示的原始问题保留原文。副标题默认省略，仅在缺少必要背景就看不懂本页时使用。影响结论的样本量、条件和限定范围就近写入图表，其余细节交给讲稿。
- 可以先给结论再展开证据，也可以先陈述观察，在证据出现的同一步把标题变成结论。讲稿承担提问和转场。保留轴名、单位、图例与必要条件。画面不放来源、脚注、品牌角标、注释性小字、Markdown 引用竖线或装饰性分隔线。
- 用读者能看懂的证据衡量信息密度。同一帧里同一条推论只讲一次。优先用图形、动作、高亮或局部短标签表达，一次点击可以完全不加字。仍有推理缺口时才在证据旁用正常字号补充。焦点转移时撤下已完成任务的解释，合回总图时保留比较依据。留白过多就重排或放大有效证据。
- 论文开场可以是案例、开场白或现状。开场结束后紧接一张独立的问题定义页，依据原文说清研究对象、给定条件、目标、成功标准和仍未解决的难点，再展开背景、方法和实验。用陈述句写出实际问题，不用空泛的章节标题。读者脱离开场案例也应能复述问题。
- 观众陌生的术语首次出现时，在对应实物、图形或动作旁用短句或有明确含义的标记解释，静音也能理解。末页回到开场的问题，说明做法、关键结果和由局限引出的下一步。四象限结论页用前文的图和证据逐一回顾，每幅讲完缩回自己的位置，最后四幅图和短结论同时可读。明确区分已验证的发现和待验证的展望。
- 论文报告默认英文，独立封面列正式题名、作者和单位，原创抽象图表达本篇核心机制。已确认的会议和年份只放在封面。根据论文设计主题色、图标和可复用组件，统一字体层级。按阅读任务决定图形大小。相邻两页不得重复版式或动画模式。
- 手动放映中一次点击只做一个可逆动作，默认 440 毫秒，最长 500 毫秒。关联对象共用进度，保持对象连续，适度淡入淡出。禁止错峰、延迟和自动串行动画。正文与运动轨迹限于上方 88%，中间 2% 留空，底部 10% 放可调字幕。
- 交付前逐条核对用户要求。逐个停帧做[删除测试](.agents/skills/presmium-author/references/writing.md#deletion-test)，静音关字幕，遮住解释句后仍能读懂就删，再开字幕检查重复。只读最终标题应能复述论证，静音看各页终帧应能理解推理。检查连续页面、动画起中末帧、回退、明暗主题、窄屏和最长字幕。

## 约定

- 提交与推送：每次完成一项改动，先按改动范围验证，再提交（`git commit`）并推送（`git push`）。只提交本次任务的改动，不夹带已有的无关改动。
- 日常改动完成后验证、提交、推送，到此结束。只有用户明确要求发版时才升级版本、上传 npm 和更新标签。提交、推送与明确要求的发版已获授权，不逐项询问。不要因一次任务结束而自动发版。
- 公开包的发布内容有改动时，在同一提交中按 `.changeset/README.md` 记录直接受影响的包，留待发版时汇总。随包发布的技能内容只记 `@lincyaw/skills`。文稿、示例、文档、测试、脚本、CI、配置与未发布技能本身不记变更。
- 各包独立升级。发版前先看 `pnpm release:plan`，只发布本批实际升版的公开包和因依赖不兼容必须联动的包。预检、上传、Git 标签与 npm 标签使用同一版本提交的清单。禁止全仓递归发布、按仓库缺包补发或给无关包改标签。部分失败时说明已完成与剩余步骤，从同一提交恢复。
- 依赖优先：能用现成组件就用，通过公开接口定制；不 fork、不打补丁、不引用依赖的内部路径。
- 不考虑许可证：选依赖与外部工具（包括 GPL 的 FFmpeg 等）只看能力与维护状况，不因许可证排除，文档与代码注释中也不以许可证为理由。
- 查框架接口先读本地文档 `vendor/docs/`（DeepSeek Harness 与 MCP TypeScript SDK 的文档，缺失时运行 `pnpm docs:fetch`），不读框架的编译产物。
- 分层（`docs/architecture.md` 第 3 节，`scripts/check-layering.mjs` 检查）：`src/domain` 为纯 TS；组件与 `src/client` 只通过 `@lincyaw/host` 获取步骤状态与服务；任何包都不用 `vitepress` 与 `@slidev/*`（网页与幻灯片两种形态都是查看器）；插件包之间不互相引用。
- 界面文本有中文与英文（`docs/architecture.md` 5.7 节）：每个包维护自己的 zh-CN 与 en 文本，按 `<html lang>`（由文稿头部的 `lang` 决定，默认 `zh-CN`）选择，没有对应文本时看 `navigator.language`；组件可以用 `@lincyaw/host` 的 `useLocale`、`useMessages(catalog)`。编译时写入产物的文本按文稿的 `lang`。用词与写法按 `docs/glossary.md`，`node scripts/check-i18n.mjs --strict`（在 `pnpm test` 中）在目录与规范不一致时失败，逐条判断过的误报连同原因写在 `scripts/check-i18n.allow.json`；服务端或浏览器给出的失败原因按代码映射为目录文本，不把原文显示给作者；命令行的语言由 `@lincyaw/kernel/node` 的 `systemLocale` 决定。
- 前端样式（与 aegis-ui 相同的纪律）：设计令牌是视觉的唯一来源，在 `packages/design/src/tokens.css`（颜色令牌的名字另在 `tokens.ts` 的 `COLORS`，表在 `docs/architecture.md` 的设计系统一节）。组件与界面的 CSS 不写原始颜色（十六进制、`rgb()` 等）、px 与 ms/s，px 只出现在 `@media` 断点中；颜色混合、控件与图标尺寸、栏高与窗格宽、圆角、阴影、时长都引用令牌，没有合适的先在 `tokens.css` 加一个，暗色只覆盖颜色与阴影。React 组件中图标与标志的大小由 CSS 的尺寸令牌决定，不在组件里写数字。`scripts/check-tokens.mjs` 检查工作台与 studio 外框的样式，其他包的旧样式改动时迁入它的范围。
- 先修组件再修页面：先读 `docs/design-system.md`，检查 `@lincyaw/design` 的 `pm-ui-*`、工作台通用组件（`packages/workbench/src/components.tsx`）是否缺能力；缺项先在公共层与 Figma 组件变体中补齐，再组合页面。业务 CSS 只负责布局，不通过后代选择器、业务类或内联样式临时改写公共按钮、输入框等控件的外观和状态；触及遗留样式时按本次范围迁入公共层。界面改动在亮色与暗色、桌面与 768 px 以下的四种组合中看过才算完成。
- 幻灯片与动画画面不标出处，不加注释性小字。去掉页脚、角标、图下的来源行、章节与图表编号、示意标签和制作备注。必要的条件写进正文或讲稿，保留读图所需的轴名、单位和图例。逐步检查所有停帧。
- 步骤可逆：组件的视觉状态是步骤的纯函数。
- 技能：面向讲义作者、讲者与开发者的技能在 `.agents/skills`（Codex 读取），`.claude/skills` 是指向它的软链接，`AGENTS.md` 是指向本文件的软链接；改动指令、命令或开发流程时同步更新技能，`scripts/check-skills.mjs` 检查二者一致。Claude Code 插件在 `plugins/presmium`（市场清单 `.claude-plugin/marketplace.json`）：`skills/` 是指向 `.agents/skills` 中随包发布技能的软链接（与 `packages/skills` 的 `presmium.skills` 一致，同一脚本检查），`.mcp.json` 用 `pnpm dlx @lincyaw/presmium mcp`（Presmium 自己的包不受 pnpm 的 `minimumReleaseAge` 延迟） 提供 MCP 工具，`commands/` 是斜杠命令；增删随包技能时同步这里的链接。
- 源码以 `.ts`、`.tsx` 直接发布，不预编译；相对导入写 `.ts` 扩展名。
- 测试：不写新测试，日常不运行测试套件；改动弄坏的已有测试直接删除，不去适配。验证靠真实运行（构建文稿、启动服务、在浏览器中打开）与性能测量，另加相关的轻量结构检查（`scripts/check-*.mjs`）。已有测试是集成测试（真实运行 CLI、构建产物、服务、浏览器，不 mock 宿主框架），只在用户明确要求时运行：默认单个 worker，只构建用例需要的文稿与形态；除非用户要求全量验证，不运行 `pnpm test`、`pnpm verify`、完整 `pnpm e2e` 或示例两讲的完整构建与检查（`pnpm demo:build`、`pnpm demo:check`），也不以收尾或合并前检查为由运行它们。报告实际运行、通过与未运行的范围。

## 命令

- `pnpm check:structure`：只运行文稿校验器生成同步、分层、技能、插件、发布元数据、令牌、界面文本与类型检查，不运行测试套件。日常 CI 在此之后打包并安装消费者项目，对其中的文稿执行检查与网页、幻灯片构建；完整测试套件仅在手动运行 CI 时勾选 `full`。

- `pnpm studio [目录]`：启动浏览器编辑工作台，首次自动在 `.presmium/gallery-workspace` 准备 `examples/gallery` 全部示例的独立副本（自己的 git 仓库，带合成缓存与给 AI 的 `AGENTS.md`；动画参考为真实文件，旧 `.presmium/example-workspace` 保留），后续复用；可指定文稿或工作区，支持 `--port`、`--host`、`--help`。打开终端打印的完整网址，`Ctrl+C` 停止；编辑和预览不需要模型。设置 `PRESMIUM_TELEMETRY_URL`（运营者的 OTLP/HTTP 日志地址）后，作者在工作台的操作与每个会话的 AI 轨迹持续上传并可互相关联（`docs/studio.md` 6.7 节）；不设置时不采集。

- `pnpm test`：分层检查 + 技能检查（`scripts/check-skills.mjs`，技能在 `.agents/skills`）+ 插件声明检查（`scripts/check-plugins.mjs`）+ 包的发布检查（`scripts/check-packages.mjs`，按 `.changeset/README.md` 的表）+ 令牌检查（`scripts/check-tokens.mjs`，工作台与 studio 外框的 CSS 不写原始颜色、px 与时长）+ 界面文本检查（`scripts/check-i18n.mjs --strict`）+ 类型检查（`scripts/check-types.mjs`，`tsconfig.json` 与 `packages/workbench/tsconfig.json`，不报依赖包源码内部的错误）+ 集成测试（Vitest，`packages/<pkg>/test/`）；消费者打包安装独立使用 `pnpm consumer`
- `presmium migrate [目录] [--check]`：把旧格式的文稿（`lecture.json`、格式版本 1）与列出 `documents:` 的工作区文件升级为当前格式；仓库中的文稿都已是当前格式，新增或从外部带入的旧文稿用它升级。
- `pnpm demo:build`、`pnpm demo:check`、`pnpm demo:ir`：公开示例工作区在 `examples/gallery`，按类别分目录：`tutorials/` 七课教程、`cases/` 范例（傅里叶小课、两讲带讲授的课程、宣传片与论文视频）、`animation-library/` 14 份按场景整理的动画参考（索引见 `examples/gallery/README.md`）。`check`、`ir` 只针对两讲带讲授的课程（`cases/bubble-sort`、`cases/animation-libraries`）；`build` 构建整个工作区网页，再为这两讲补充幻灯片、notebook 与讲授，并为小课、宣传片与论文视频补充放映和讲授。站点在 `examples/gallery/dist/web/`，完整课程的其它形态汇入 `<讲义>/slides/`、`<讲义>/notebook/`、`<讲义>/lecture/`。讲解语音来自随讲义提交的合成缓存；改过的句子需要配置真实引擎并明确重新生成。
- `pnpm e2e`：构建私有回归文稿后运行 Playwright。功能专用文稿放在 `e2e/fixtures/<组>/`；旧 BPE 文稿只保留在 `e2e/fixtures/regression/` 用于回归验证。Chromium 运行全部用例，冒烟另在 `PRESMIUM_E2E_BROWSERS`（默认 `firefox,webkit`）中已安装且能启动的浏览器运行。并行测试用 `PRESMIUM_E2E_SLIDES_PORT`、`PRESMIUM_E2E_WEB_PORT` 指定端口。性能用例最后运行，单独运行时加 `--no-deps`。
- `pnpm verify`：全部
- `pnpm changeset`（记录改动）、`pnpm release:plan`（查看待发包）、`pnpm release:check`（只打包本次版本提交中的升版包，不上传）、`pnpm consumer [<目录>] [--studio]`（打包后在单仓之外用 pnpm 安装 `presmium`，得到一个消费者项目；默认包含 Studio，含其依赖约 865 MB；`--studio` 保留兼容，另将 Studio 声明为直接依赖）
- 从源码使用命令：`pnpm add -g ./packages/presmium` 之后的全局 `presmium` 就是这份源码（`presmium new`、`studio`、`check`、`dev`、`build`、`serve`，默认包含 Studio）；命令始终使用自身安装，不自动转交项目版本，需项目版本时显式运行 `pnpm exec presmium`。面向使用者的命令只写 pnpm 与 `presmium`，不写 npm、npx 与单仓中的路径
- 桌面版（`docs/studio.md` 11.4 节）：`pnpm --filter presmium-desktop dev` 打开未打包的应用，`pnpm --filter presmium-desktop build` 为本机平台生成安装包（Linux 需要 WebKitGTK 4.1 的开发包）；六个平台的安装包由 `.github/workflows/desktop.yml` 构建
- 工作台（实验性，`docs/studio.md`）：`presmium studio [目录]` 启动 DeepSeek Harness 加 Presmium 的 bundle 与工作区服务，只打印一个网址；Studio 随主包安装，无需另外安装。独立安装 `@lincyaw/studio` 时仍提供 `presmium-studio`
