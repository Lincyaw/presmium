# Presmium 架构

本文档定义编译管线、包结构、分层、跨上下文契约、插件约定、测试、服务端与安全。领域概念见 `domain-model.md`，文稿与运行快照见 `ir.md`，工作台见 `studio.md`，作者操作（Web 与 MCP、配音、录制、历史、诊断）见 `authoring-actions.md`，控件与视觉见 `design-system.md`，云端见 `cloud.md`。

**定位**：

- 核心（编译器、渲染端、IR 运行时、CLI）与产物不依赖模型，不引用 DeepSeek Harness（dsh）。不改源码的功能（放映、课堂、运行代码、读者问答、讲授录制）属于产物，改源码的属于工作台。
- 工作台 `presmium studio` 是 dsh 的定制发行版，实验性，三个包为 0.x。
- 本地服务只供运行它的用户（运营者）使用，代码与 agent 以他的身份运行；安全措施是纵深防御，不做租户隔离。多人使用时每人一个容器（`@lincyaw/cloud`）。
- 读者得到静态站点，问 AI 用自己填写的模型服务，在浏览器中完成。

**原则**：

1. **依赖优先**：经公开接口使用现成组件，不 fork、不打补丁、不引用内部路径。
2. **微内核**：内核只提供服务注册、锚点、检查、故障隔离。多个插件共用的业务契约与无状态纯函数也放在内核，因为插件之间不互相引用；内核运行时不使用它们。
3. **业务功能都是插件**，官方与第三方同一套接口；插件经服务接口协作，实现可替换。
4. **纯文本、可复现**：同一提交渲染结果一致。
5. **文稿 IR 唯一权威**：`index.pmd`（`PresmiumDocument`）是唯一内容入口；运行快照由编译器派生，不是第二入口。
6. **边界是标准协议**：Jupyter 内核协议、MCP、nbformat 输出、WebVTT、git。每种边界一个客户端，厂商接口只在一个适配器中。

## 1. 编译管线

```
index.pmd + 引用的代码与媒体
   │ kernel：Schema 与领域校验   workspace：版本事务与历史
   │ compiler：状态解析 → 插件步骤 → 编译时执行（缓存）→ 运行校验
   ▼
运行快照 IRDocument（packages/kernel/src/ir.ts）
   ├── web              网页：预先打包的查看器
   ├── render-slides    幻灯片：查看器的幻灯片页；PDF、图片、PowerPoint
   ├── render-notebook  .ipynb
   └── 插件渲染端        如 addon-lecture 的 lecture
```

保存不等待编译，渲染端只读快照。网页与幻灯片是同一查看器的两种页面，共用插件组件与宿主适配（`packages/web/src/client/host.ts`）。`dev`、`serve` 进程中另有服务端（第 10 节）；静态产物不依赖它，相关功能隐藏或降级。

### 1.1 查看器与资源

**查看器**（`packages/web/src/node/viewer-app.ts`，页面在 `src/app/`）为一组插件打包一次，文稿只是数据；工作台、`dev`、`serve` 与构建的站点都用它。

- Vite 构建，组件按需分块，共享模块经导入映射给出；缓存在 `$XDG_CACHE_HOME/presmium/viewer-app/`，按源码与插件指纹命名。主包在打包时准备官方插件的浏览器与服务端渲染资产，命令默认把它作为只读预打包目录；`PRESMIUM_VIEWER_SEED` 可指定其它目录。预打包只包含声明的插件集合，复用时核对核心与插件的版本或源码指纹，安装位置不影响匹配；额外插件与源码变化按需重新构建。
- **文稿代码包**（`document-bundle.ts`）：文稿组件与插件的 `documentModules`，代码变了才重建，只改文字不重载。检查、预览与构建共用文稿的 `.presmium/web/code/` 缓存，每次构建使用独立临时目录并在结束时清理。缓存复用核对实际导入的外部模块选择：未使用的共享模块增减可复用，已查询导入的共享名称或打包归属变化时失效；源码、TypeScript 配置与缺失依赖的恢复仍须核对。代码包身份包含输入版本与解析记录，输出相同的不同输入版本各有自己的清单。一个文件打包失败只影响载入它的部分：整体打包失败时，入口与文稿模块载入的每个部分（组件、场景、插件模块）各自单独打包，失败的部分改为以失败原因（文件、行与原因）拒绝的载入，像运行时出错的组件一样显示失败，其余照常。失败记在代码包中，预览、构建与检查都报告为 `presmium.preview.code` 错误，每个出错的文件一条。
- 复用失败代码包前，用 Vite 的公开解析器按构建条件重新解析其中的缺失导入。补齐文件、目录入口、包内子路径或安装已声明的依赖后会重新打包；仍无法解析时复用原诊断，不扫描依赖目录树。
- 代码包复用同时核对每个源模块当前解析出的 TypeScript 配置，包括最近的 `tsconfig.json`、JSONC 与继承配置；有效选项变化或配置修复后重新打包。配置由 `get-tsconfig` 的公开接口解析，配置指纹进入代码包的不可变地址。
- **站点**：查看器在 `_app/<键>/`；每份文稿有 `ir.json`、`search.json`（MiniSearch）、`_code/<键>/document.js`。每页先 SSR，浏览器再 hydrate。
- **加载优先级**：页面先以高优先级预载查看器入口、它的直接依赖与 IR；文稿代码和场景模块以低优先级并行预载，后续讲授资源按当前位置的缓冲情况预取。
- **当前画面**：独立幻灯片页面在初次挂载前应用地址中的页面与步骤，避免先准备第一页。代码包按模块记录发布图片及其静态依赖；页面框架加载完成后，只预载地址所选页的图片，随后由场景复用同一请求。网页的 SSR 水合仍先使用服务端状态，再应用地址中的位置。
- **站点服务**（`site-server.ts`）：`<base>__app/` 下有 `ir`（`ETag`）、`events`（SSE）、`search`、`source`。工作台预览的文稿页面在文稿自己的路径下（`<文稿路径>?presmium-view=workbench&document=<目录>`），它相对自身引用的地址（例如场景从 `public/` 取的图片、到其他页面的链接）因此与网站上一致，不依赖请求的来源页面；`__app/view?document=<目录>` 重定向到这个地址。`dev` 中把 `/__presmium/` 代理到服务端。
- **预览**：`preview` 等查看器与当前代码包就绪才答复，不以旧版本冒充当前版本；`prefetch=1` 只开始准备。每个面板最多两个 iframe，缓存身份包括文稿、渲染端与连接模式。编辑、阅读与放映切换共用预览池；隐藏时暂停，返回时刷新 IR、确认当前快照后恢复。只有声明 `presmium.preview.restartable: true` 的包组成的预览可暂停复用。

**调度**：一个宿主进程一次一份顶层编译，`priority: 'interactive'` 优先；`compile({ signal })` 可取消，取消的结果不入缓存；保存事件合并 10 ms，新修改取消旧编译。

**资源档**（`@lincyaw/kernel/node` 的 `threadBudget`、`spawnInteractiveNode`）：交互档（工作区服务、dsh、查看器构建）按空闲处理器的四分之三取线程，至多 8；后台档（构建、导出、代码执行）单线程、低优先级。`PRESMIUM_MAX_THREADS` 设上限。都是软限制。

## 2. 仓库结构

| 包 | 作用 |
|---|---|
| `kernel` | 共享内核：文稿、IR 与插件契约、服务注册、锚点、检查、共用纯函数；`./node` 是 Node 工具 |
| `host` | 宿主接口、React hooks 与通用组件 |
| `design` | 令牌、`pm-ui-*` 类、字体、图标，无框架 |
| `compiler` | 校验、快照编译、插件加载、编译时执行、渲染端调度、导出 |
| `viewer` | IR 运行时：渲染、运行时视图、实时更新 |
| `web` | 网页渲染端：查看器、站点外壳、宿主适配、站点构建与服务；`./slides` 是幻灯片页 |
| `render-slides`、`render-notebook` | 幻灯片（含导出）与 notebook 渲染端 |
| `cli` | `presmium` 命令；`./testing` 供集成测试 |
| `presmium` | 完整安装入口，带 Studio、渲染端与官方插件；始终使用当前命令所属安装，不自动转交项目版本 |
| `create-presmium` | 新建讲义、工作区或插件项目 |
| `server` | 服务端：插件路由与代理、来源检查、确认、控制通道、MCP 挂载 |
| `mcp` | MCP 工具与资源；`presmium-mcp` |
| `workspace` | 工作区服务 `presmium serve`：文档、文稿树与引用索引、历史、审阅、任务、工作区站点 |
| `language-server` | `index.pmd` 的语言服务 |
| `vscode` | VS Code 扩展（私有，平台 VSIX） |
| `skills` | 从 `.agents/skills` 打包的四项技能 |
| `classroom-server` | 课堂同步（y-websocket） |
| `workbench` | 工作台 React 面板与工作区客户端，不认识 dsh |
| `dsh` | dsh 的 bundle：宿主部分与预编译的客户端部分 |
| `studio` | `presmium studio`：组装 profile，监管 dsh 与工作区服务 |
| `cloud` | 云端控制台（私有，`cloud.md`） |
| `addon-code` | 代码引用：锚点、锁定提交、漂移 |
| `addon-exec` | 运行面板、分步执行、录制输出；Pyodide 与脚本 Worker |
| `addon-exec-local` | 本地容器执行与环境复刻 |
| `addon-exec-wasi` | WebAssembly 中的 C、C++、Ruby、SQLite |
| `addon-exec-webgpu` | WGSL 与 jax-js，构建时在 Chromium 中录制 |
| `addon-exec-jupyter` | 远端 Jupyter 内核与浏览器终端 |
| `addon-content` | 图表、思维导图、媒体、网页组件 |
| `addon-motion` | 按步内时间画出的动画场景 |
| `addon-guide` | 模拟光标、聚光、提示 |
| `addon-stage` | 讲台：备注、冻结画面、黑屏、圈画 |
| `addon-session`、`addon-classroom` | 课堂会话与同步；笔记、测验、练习、提问、反馈 |
| `addon-assistant` | 读者问答（`ASK`） |
| `addon-lecture` | 讲授轨、录制、回放、视频导出 |
| `addon-speech` | 语音路由、引擎适配、合成缓存 |
| `addon-publish` | 离线、高对比度、导出、视觉差异 |

npm 名为 `@lincyaw/<目录名>`，例外是 `create-presmium` 与 `presmium-vscode`。其他目录：`templates/`（`env/`、`workspace/`、`plugin/`、`site/`）、`examples/gallery/`、`site/`（文档站）、`e2e/`、`scripts/`、`.changeset/`（`README.md` 是公开与私有的表）、`.agents/skills/`。

公开包一组固定版本；工作台三个包各自 0.x。源码以 `.ts`、`.tsx` 发布；查看器资产、`presmium-vscode` 与 dsh 的客户端部分在打包时生成。CLI 经 jiti 加载 TS，版本、帮助、新建与技能命令按需载入自己的入口，启动时不载入编译器与工作区服务。检查与 IR 命令不载入工作区服务；单份文稿构建经 `@lincyaw/workspace/config` 判断目标，工作区构建、开发服务、语音与 MCP 依赖在相应动作中载入。轻量调用可使用内核公开的 `./contracts/document`、`./locale`、`./node/locale` 与 `./document-tree` 入口。Node 子进程以 `--import` 加载 `@lincyaw/kernel/node` 的 `strip-types.mjs`。`package.json` 的 `presmium.generated` 列出打包时生成的路径。

## 3. 包内分层

```
packages/addon-<ctx>/
├── src/domain/    纯 TS
├── src/shared/    两端都运行的代码（可选）
├── src/node/      Node 适配器：编译步骤、执行器、检查、运行时文件、服务端贡献
├── src/client/    浏览器适配器：plugin.ts、viewer.ts、服务实现
├── components/    组件，按文件名注册，两种形态共用
└── vite.config.ts 可选：查看器构建的 Vite 插件
```

`exports`：`./domain`、`./client`、`./presmium`（默认导出 `PresmiumNodePlugin`）。插件对 `kernel`、`host`、`viewer`、`compiler` 是对等依赖。

`scripts/check-layering.mjs` 的规则：

| 规则名 | 内容 |
|---|---|
| `all UI uses React` | 不引用 Vue |
| `domain is pure TS` | `src/domain/` 不引用 UI 框架、`@lincyaw/host`、Node 内置模块与目录外的相对路径 |
| `shared code runs in Node and in the browser` | `src/shared/` 同上，另不引用 `@lincyaw/kernel/node`；相对路径只到 `shared/`、`domain/` |
| `kernel is framework-free` | kernel 除 `src/node/` 外不引用 UI 框架、Node 内置模块与 `src/node/` |
| `kernel/node is framework-free`、`node adapters are framework-free` | `src/node/` 不引用 UI 框架 |
| `no package uses Slidev or VitePress (both forms are the viewer app)` | 不引用 `vitepress`、`@slidev/*` |
| `no package uses an addon` | 测试之外不引用 `@lincyaw/addon-*` |
| `relative imports stay in their package` | 相对路径不离开本包 |
| `node packages are framework-free` | `server`、`mcp` 不引用 UI 框架与 `viewer`、`web`、`host` |
| `only cli and workspace use the server` | 只有它们引用 `@lincyaw/server` |
| `only server and dsh use mcp` | 只有它们引用 `@lincyaw/mcp` |
| `plugins use contracts, not the hosts` | `addon-*` 不引用 `server`、`mcp`、`workspace`、`web` |
| `protocol clients stay in their adapter` | `@modelcontextprotocol/*` 只在 `mcp`；`@jupyterlab/services`、`@xterm/*` 只在 `addon-exec-jupyter`；`mediabunny` 只在 `addon-lecture`、`addon-speech/src/node/engines/` 与 `workspace/src/node/video-inspection.ts`；`msedge-tts` 只在 `addon-speech/src/node/engines/`；动画库只在 `addon-motion/src/client/`；`simple-git` 只在 `src/node/` |
| `DeepSeek Harness only in dsh and studio` | `@deepseek-ai/*` 只在 `dsh`、`studio` 的源码与依赖中 |
| `the workbench's panels know no host` | `workbench` 不引用 Vue、dsh、`@lincyaw/host` |
| `the design system only uses framework-free icons` | `design` 只引用 `lucide` |
| `outputs do not use the workbench` | `web`、`viewer`、`render-*`、`addon-*` 不引用 `workbench` |

语音提供方的接口只在 `addon-speech/src/node/engines/`。读取编译结果的纯函数在 `kernel/src/reading.ts`，`mcp` 因此不依赖 IR 运行时。

## 4. 跨上下文契约

契约以源码为准：`packages/kernel/src/contracts/`（汇总于 `contracts.ts`，入口 `@lincyaw/kernel/contracts`）、`kernel/src/ir.ts`、`packages/host/src/contracts.ts`。

| 模块（`contracts/`） | 内容 |
|---|---|
| `document*.ts` | `PresmiumDocument` 及读取、批注、历史、图片、语音、音频 |
| `plugin.ts`、`service.ts` | `PluginDefinition`、`PresmiumNodePlugin`、`defineService` |
| `anchors.ts`、`checks.ts`、`diagnostics.ts` | 锚点、检查、诊断快照 |
| `execution.ts` | `RunRequest`、`RunResult`、`RunContext`、`Executor`、进程沙箱、具名环境 |
| `server.ts` | 成员、路由、服务端上下文、确认、SSE、MCP 访问 |
| `speech.ts`、`voice*.ts`、`transcription*.ts` | 语音、音色、转写、配音 |
| `agent.ts` | 智能体、焦点、审阅与修改历史 |
| `operations.ts`、`steps.ts`、`production*.ts` | 操作与讲授轨、步骤、制作计划 |
| `preview.ts` | 预览协议 |
| `authoring*.ts`、`projects.ts`、`workspace.ts` | 作者操作与工作区 |
| `classroom.ts`、`presenter-panels.ts`、`offline.ts`、`locale.ts` | 课堂、演讲者面板、离线、语言 |

文稿插件以结构化定义、编译步骤和运行时组件提供能力。`KERNEL_VERSION` 是插件契约版本，与包版本分开。

### 4.1 插件与服务

`PluginDefinition = { manifest, setup(ctx), dispose? }`；清单声明 `provides`、`requires`、`kernel` 范围、`capabilities`；`PluginContext` 提供 `config`、`provide`、`get`、`tryGet`、`events`、`log`、`mode`。一个令牌只有一个实现。

### 4.2 Node 端插件

编译器只复用没有加载问题的插件发现结果；缺失、无效或不兼容的插件在下一次编译时重新发现，补齐或修复插件不要求重新创建编译器。

| 字段 | 作用 |
|---|---|
| `version`、`kernel` | 内核范围不满足时不加载（`check-plugins.mjs` 检查） |
| `passes` | 编译步骤；`after: 'execute'` 在执行之后 |
| `executors`、`environments` | 编译时执行器；具名环境提供方 |
| `resolvers`、`anchors`、`checks` | 锚点与检查 |
| `renderer`、`rendererExtensions` | 渲染端（`check` 随文稿的检查运行）；为其他渲染端的组件转换 |
| `assets`、`documentModules` | 运行时文件；随文稿变化的模块 |
| `exporters` | 重输出，作为工作区任务运行（13.3 节） |
| `services` | Node 服务；`ctx.settings` 是运营者设置 |
| `server` | `/__presmium/<插件 ID>/` 下的路由与代理 |
| `tools` | agent 工具，经 MCP 暴露 |
| `operator` | 列在 `settings.presmium.workspace.plugins` 时每份文档都加载 |

Node 入口与浏览器公开导出共用 `@lincyaw/kernel/node` 的 `packageExport`，按各自条件解析 `exports` 并校验目标在包内。

插件按文稿 `plugins` 从文稿目录向上找 `node_modules`；项目没有安装的官方插件与渲染端（`@lincyaw/presmium` 的依赖）从运行它的 Presmium 安装中取，项目另装了一份时也用安装中的版本。安装由 `CompilerOptions.bundled` 给出；`presmium` 命令启动时把它写进 `PRESMIUM_INSTALLATION`，本进程与它启动的进程中没有给出 `bundled` 的编译器（例如讲授视频导出器自己的编译）也用它，所以 `presmium new` 新建、没有 `pnpm install` 的工作区可以直接做全部导出。依赖或范围不满足时报告 `presmium.plugins` 诊断，构建继续。

导出任务失败时，可以归因的失败带稳定的代码（`CompileJob.code`）：导出器与编译器抛出 `@lincyaw/kernel` 的 `JobFailure`（缺少插件或渲染端为 `job-plugin-missing`，`playwrightChromium` 找不到 Playwright 或浏览器启动失败为 `job-browser-missing`，MP4 缺少 FFmpeg 为 `job-ffmpeg-missing`，讲授没有配音为 `job-no-voiceover`，讲稿缺配音的诊断是 `presmium.lecture.voiceover`；讲稿没有选择音色为 `job-voice-unset`，文稿没有加载语音服务插件 `@lincyaw/addon-speech`、读不到已生成的配音为 `job-speech-missing`），`ENOSPC` 为 `job-disk-full`。渲染端抛出的 `JobFailure` 由 `build` 记在它的错误诊断的 `failure` 上，渲染端报告的错误诊断也可以直接带 `failure`；没有产物时 `missingOutput` 取第一条带 `failure` 的错误诊断作为代码；工作区服务用 `jobFailureCode` 取出代码写入任务，`error` 保留原文。工作区根目录取 `CompilerOptions.workspaceRoot`，否则向上找 `presmium.workspace.yaml`（不越过 git 根）；产物中的路径相对化，不随检出位置变化。

文件组件的运行节点携带 `definition.kind`。插件编译步骤据此处理自己的定义种类，通用 lowering 只保留实现与参数。动画插件在普通步骤之前解析场景路径、选择场景组件并清理场景步骤参数。

### 4.3 锚点与检查

锚点写作 `scheme:target`，解析为 `exact`、`moved`、`fuzzy`、`lost`，后两种必须诊断。随文稿提交的 `.presmium/` 有 `anchors.lock.json`、执行缓存 `freeze/`、本地化资源 `assets/`、圈画 `drawings/`，新检出构建时不访问远程、不重新执行。另一环境的录制默认沿用并警告；`Executor.revision` 不同的不沿用。

文稿的检查（`presmium check`、MCP 的 `check_document`）运行插件的 `checks`、发布检查与文稿所用渲染端的 `Renderer.check`（得到整份文稿）。网页与幻灯片渲染端的检查在 `.presmium/web/check/` 打包文稿自己的代码，与查看器一样按名字导入 Presmium 与文稿插件的模块（来自 Presmium 的安装，项目不必安装插件），每个打包失败的文件报告为一条 `presmium.preview.code` 错误，带文件与行。

### 4.4 宿主接口

`HostAdapter`（`host/src/contracts.ts`）给组件 `mode`、`lang`、`useCursor`、`useStep`（文档视图为 `Infinity`）、`useViewRole`、`useStaticRender`、`useSectionConfig`、`useSharedState`、`getService`。`@lincyaw/host` 另有：

- `useStepState`、`StepScope`：块内步骤状态。
- `useStepTime`：步内时间；现场按页面时间，回放与导出由 `STEP_CLOCK` 驱动，停定、后退与减少动态效果时为 `Infinity`。
- `useDrivenStepLength`：驱动 `STEP_CLOCK` 的播放给每步的长度（`StepClockDriver.stepLength`，按幻灯片序号与步骤，毫秒）。只有讲授计划派生的讲授轨（`script`）在播放或停在某一步时给出，为该步从开始到配音结束的时间；配音等动画结束才开始的步骤（`after-animation`）、没有配音的步骤、录制的讲授、截图、读者试看与手动步进都没有。
- `useActions`：具名动作，报告 `click`，讲授经它重放。
- `useSharedState` 的 `scope`：`view`、`local`（本机窗口，BroadcastChannel）、`remote`（经同步传输跨设备）。
- `useServer`、`useLocale`、`useMessages`、`siteBase`、`PmBoundary`、`registerPresmiumPlugin`、`startHost`、`stopHost`。

`STEP_CLOCK` 与 `OPERATIONS` 是宿主的唯一实现，插件不能替换。

`STEP_CLOCK.registerPreparation(slide, prepare)` 为指定幻灯片注册画面预热，返回取消注册函数；`wait(work, slide)` 将异步准备归属到该页，`prepare(slides)` 并发触发所选画面并等待这些页与无归属任务就绪。`prepare(slides, { wait: false })` 只触发准备，`settled(slides)` 按页等待并传递相应失败；不传范围的 `settled()` 供截图与导出等待全部任务。动画组件通过它提前构建临近画面、加载场景模块并解码图片。GSAP 核心安装全局对象后，一次加载共用的插件模块，保持插件注册顺序。

讲授播放器按时间线向前预载约 30 秒的音频与画面，同一窗口最多预载四个音频文件、预热三页画面。先准备播放器实际停留的当前页；当前位置的音频至少缓冲约两秒（不足两秒时缓冲到片段结尾），且当前画面就绪，才后台预取后续音画。普通讲授播放只等待当前页与当前音频；作品预览命令另等全部画面就绪后答复。服务端音频经文稿与版本绑定的资源 URL 交给原生媒体元素，沿用 Range 读取；旧的自定义服务客户端未提供资源 URL 时仍经 `fetch` 读取。后续切步与跳转沿用同一准备流程，缓冲时停止画面和时间轴，音频时钟恢复后继续；中英文控件显示缓冲状态。已完成的音频再次激活时先对齐片段位置，不能把上一次的结束状态当作本次播放结束。

静态讲授发布为不超过 32 MB、单 Opus 轨的 Ogg 配音片段另写前置元信息的 M4A：使用 Mediabunny 强制复制音频包，保留时间戳与原 Ogg，不重新配音或编码。派生文件按输出内容摘要命名，并在派生 `track.json` 的可选 `playbackMedia` 中登记原片段路径、替代路径与 MIME 类型；浏览器支持该类型时使用替代文件，否则使用原文件。缓存位于构建工作目录的 `audio-delivery/`，按原文件内容与封装格式版本复用。派生文件沿用原片段已有的发布许可与同意校验，作者文稿、语音缓存、来源摘要和服务端版本绑定均不改变。

**课堂写入规则**：服务端只接受能完整并入房间的更新；学员只写属于自己参与者 ID 的条目，`quizzes` 只有主讲能写；违反时拒绝整个更新并断开。读取方先收窄每个值。规则写在 `contracts/classroom.ts`。

### 4.5 公共服务令牌

| 令牌 | 提供方 | 使用方 |
|---|---|---|
| `executor` | 执行与环境插件 | 代码块、运行面板、练习 |
| `session`、`classroomStore` | 会话插件 | 课堂功能 |
| `navigation`、`toolbar`、`presenterPanels`、`syncTransports` | 宿主 | 插件、会话 |
| `operations`、`stepClock`、`status` | 宿主 | 操作报告与重放；步内时间；状态摘要 |
| `speech` | 语音插件 | 讲授、agent 工具 |
| `ask` | 读者问答插件 | 提问面板、课堂 |
| `revisions`、`documentFiles`、`documentLocks` | 工作区（Node） | 修改历史；写文档目录；单一写入方 |
| `approvals`、`mcpEndpoint` | 服务端（Node） | 确认；会话 MCP 令牌 |
| `changeReview` | 工作区服务（Node） | 审阅（10.7 节） |
| `processSandbox` | 运营者插件 | 编译时执行 |

宿主令牌在 `host/src/contracts.ts`，其余在内核。Node 令牌登记在编译器为每份文稿建立的注册表中。

### 4.6 执行

- `RunRequest.executor` 精确选择执行器；不可用时返回 `failedRun`，回退到录制，不改用其他执行器。
- 同一执行会话的运行共享解释器状态、按序执行。
- 分步执行的步数检查按沙箱实例隔离缓存，键包含文稿目录、代码、参数、事件上限和超时；每个沙箱最多保留 128 项，失败或截断的结果移出缓存。
- `RunResult.outputs` 是 nbformat v4 输出；HTML 经 DOMPurify 清洗后显示。
- 具名环境由头部 `execute.environments` 声明，不含凭据；凭据方式 `none`、`env`、`proxy`、`prompt`、`hub`，凭据只在服务端。
- 编译时代码只得到清理过的 `RunContext.env`；有 `PROCESS_SANDBOX` 时经它运行。
- Node、Pyodide 与容器共用 `@lincyaw/kernel/runner.py`。
- `Executor` 的可选 `revision`、`runsIn`、`params` 分别给缓存、面板标注与参数显示。

### 4.7 服务端契约

插件的 `server(ctx)` 返回路由（Fetch API 处理函数，`role`、`maxBody`）与 `ProxySpec`（代加请求头）。浏览器经 `useServer()` 访问：`fetch` 带 `Presmium-Document` 头，`events` 与可选的 `resourceURL` 经查询参数选择同一文稿；后者供原生媒体 GET 使用，继承页面现有认证与代理路径，服务端照常检查路由权限与版本。`config` 是文稿 metadata，能编辑文稿的人都能改；`settings` 是运营者设置，文稿不能覆盖。

### 4.8 语音、智能体与历史

工作台“语音服务”保存火山引擎语音 API Key 至运营者目录的 `speech/credentials.json`（`0600`），经文件锁、修订比较及原子替换写入。所有者路由只返回状态。`presmium speech key set|clear|status [<目录>]` 经同一个 `OperatorSpeechSettings` 读写这个文件（运营者目录按 `presmium voiceover` 编译文稿时的方式取得：目录所在的工作区，`PRESMIUM_OPERATOR_DIR` 可另指定），密钥只从标准输入读入、不回显，`status` 只说明是否配置及来源。共享 Node secret 解析器优先使用保存值，再回退启动环境；保存的 Key 不继承环境 App ID。配置变化刷新目录与适配器，不隐式合成或验证服务权限。

- `SPEECH` 提供合成、转写、音色与配音缓存的清理（`pruneCache`）；引擎由运营者以 `PRESMIUM_SPEECH_<ID>_URL`、`_KEY`、`_PROVIDER` 定义。语音 `lang` 是 BCP 47。
- 内置引擎 `edge` 无需设置：经 `msedge-tts` 从 Node 直接使用微软 Edge 朗读的免费音色（只合成，不转写），Edge 给出的 WebM 中的 Opus 由 mediabunny 原样移入 Ogg，再写入 AI 生成标识，不需要 FFmpeg。它排在运营者定义的引擎之后，所以没有别的合成引擎时它是默认；运营者定义 `PRESMIUM_SPEECH_EDGE_URL` 与 `_PROVIDER`（本机桥接服务）时由运营者的定义取代，`PRESMIUM_SPEECH_EDGE_MODEL=none` 关闭它。Edge 的音色（如 `zh-CN-YunxiNeural`）不论来自内置引擎还是经 OpenAI 兼容的桥接服务，都按同一规则命名（“云希”，另有性别与语言），不用桥接服务自带的英文标签。它的缓存身份不同于运营者定义的配置，同一请求已提交并锁定的配音照常使用，不必重新生成。
- 读者问答在浏览器中经读者自己的服务，不经站点服务端。
- agent 工具的元数据标明种类（读取、操作、计费），确认按种类。
- 每次接受的修改记录在独立的本地历史库，不推进项目 Git 分支。历史条目由 Git 对象存储，尾注 `Presmium-Origin`，会话修改另有 `Presmium-Session`、`Presmium-Turn`。
- 每次历史查询从 Git 读取当前记录，再建立本次查询的提交标识与撤销栈索引；缩写标识沿用历史顺序中的第一个匹配，撤销、重做和文稿操作按同一顺序计算。

### 4.9 操作与讲授轨

操作词汇：`go`（IR 运行时）、`run`（执行）、`spot`、`hint`（引导）、`point`、`ink`（讲授）、`click`（组件动作）。讲授插件把操作与时间录为讲授轨，回放经 `OPERATIONS.replay` 与 `STEP_CLOCK`。制作计划的边界是 `ProductionPlan`、`ProductionBinding`（`ir.md`）。

## 5. 插件约定

### 5.1 浏览器端注册

| 入口 | 查看器怎样使用 |
|---|---|
| `src/client/plugin.ts` | 默认导出 `PluginDefinition`，经 `registerPresmiumPlugin` 注册 |
| `components/*.tsx` | 文件名即组件名，第一次显示时载入 |
| `src/client/viewer.ts` | 默认导出 `ViewerPlugin`，IR 运行时启动前调用 |
| `vite.config.ts` | 默认导出 `{ plugins }`，加入查看器构建 |

`ViewerPlugin` 可以注册视图、节点渲染器、组件、按键动作与图层（`viewport`、`view`、`slide`、`bar`）；抛错的被跳过。组件重名取插件列表中第一个并警告；文稿自己的 `components/` 以插件 ID `deck` 登记。组件只依赖 `host`、`kernel` 与 React。

### 5.2 配置

全局 `metadata.presmium[pluginId]`，页面 `sections[id].config[pluginId]`，实例 `blocks[id].parameters`；`useSectionConfig` 给出合并结果。讲授时序只在 `production`。

### 5.3 步骤可逆

视觉状态是步骤的纯函数；动画是（步骤，步内时间）的纯函数，时间只取 `useStepTime()`。读者的本地步进不写回宿主。

动画场景的状态 k 在阅读页、手动步进与无配音时按定义的 `durations[k]` 播放。有 `useDrivenStepLength` 时（讲授的播放与导出、视频制作的预览），与动画同时开始的 TTS 使 `PmScene` 状态 k 自动填满第一个显示它的步骤的实际配音长度，可以缩短也可以延长；声明的长度只作后备，显式 `production.minimumHoldMs` 和其它定长组件仍决定最低停留，其后的停顿与停留中保持终态。`after-animation`、录音和含连续 `next` 提示的页面保留声明的动画时序。场景构建时每个状态的预算取声明长度与配音长度的较大值，`durations`、`at`、`total` 属于这个场景时钟；查看器把实际步内时间逐状态映射到该时钟，所以短配音连同固定长度补间一起加速，后续状态的边界保持独立。新场景换上之前，旧场景按实际步内时间映射到它自己的时钟，按帧导出等 `STEP_CLOCK.settled()` 时也等到新场景建好，所以没有一帧取自旧时间线。场景把节拍放在状态长度的比例处（`at(k) + f · durations[k]`），节拍就随配音移动，配音之后不必改写 `durations`；阅读页、手动步进的幻灯片、静态渲染与截图仍按定义的时长。

### 5.4 错误隔离

IR 运行时给每个插件组件包 `PmBoundary`，抛错只影响自己；`resetKey` 变化时恢复。

### 5.5 减少动态效果

读 `usePrefersReducedMotion()`，开启时显示终态；只有按帧导出的视频照常画动画。

### 5.6 媒介限定

块的 `only` 限定媒介，讲授视频的媒介是 `lecture`；排版提示在页面 `layout.renderers`。一个步骤显示的内容块都限定在其他媒介、又没有讲稿、录音与音频片段，也不是 `{cue}next` 转入的步骤时，讲授中没有这一步（讲授计划第 6 节）。

### 5.7 界面语言

- 文稿语言只由头部 `lang` 声明，默认 `zh-CN`，写入 IR `meta.lang` 并设置 `<html lang>`。
- 浏览器界面语言为 `zh-CN` 或 `en`：`<html lang>` 以 `zh` 或 `en` 开头时取之，否则看 `navigator.language`，仍不能确定时为英文。
- 每个包维护自己的 `{ 'zh-CN': …, en: … }` 目录；组件中用 `useMessages(CATALOG)`，组件外用 `CATALOG[currentLocale()]`。只有 `@lincyaw/host` 观察 `<html lang>`。
- 用词按 `glossary.md`；`scripts/check-i18n.mjs --strict` 检查，误报写在 `scripts/check-i18n.allow.json`。
- 服务端或浏览器的失败原因按代码映射为目录文本，不显示原文。
- 编译时写入产物的文本按文稿语言（`deckLocale`）；命令行语言由 `@lincyaw/kernel/node` 的 `systemLocale` 决定。

### 5.8 静态导出

PDF、图片与 PowerPoint 中组件显示 IR 的 `fallback`（`useStaticRender()` 为 true），插件负责降级内容完整。打印页是幻灯片页加 `?print`，就绪时 `<html>` 有 `data-presmium-printed`。

一页的内容放不下画布时缩小到放得下。放映最多缩小到 70%（`SLIDE_MIN_SCALE`），再放不下的部分在页面中滚动，文字不再缩小：页标题随滚动下移留在顶部，下方还有内容时页面底部渐隐并提示“向下滚动查看更多”（`.pm-slide__more`）；演示者视图中的当前页与下一页（缩略图）、视频制作的预览（`externalControls`，与导出的视频相同）、打印、图片、PowerPoint、视频截图（`?capture`）与讲授视频的录制（`?export`，`VIDEO_EXPORT_PARAM`）整页缩小，不滚动，页标题总在画面中。一页要缩小到 85% 以下才放得下时，预览按页报告一条警告（`presmium.slides.crowded`，带页面的 `section`），写明放映时文字缩小到多少、是否要滚动，建议拆分；工作台的问题列表列出它与“转到此页”。放映量它显示的每一步；不放映时，`SlideFitProbe` 在页面空闲时于屏幕外逐页排出最后一步（组件按打印显示后备内容；文稿有讲稿时留出字幕位置），等这一页的字体与图片加载完再量，新修订到达即重新开始：工作台的预览页面带着它，编辑时工作台在作者停止输入约 2 秒、文稿保存并编译后，把这一版本的预览以 `presmium-slide-fit=<nonce>` 载入一个隐藏的页面，只量幻灯片并把结果发回（`SlideFitAnswer`），作为预览诊断报告；继续输入、新版本或换文稿时取消。这一报告按页保留（`PreviewDiagnostics.keep: 'page'`）：重新编译清除预览诊断时，服务保留文稿仍有的页面的警告并改记新修订，作者改过的页面也保留，直到下一次测量替换它们，警告不在作者输入时与两次测量之间消失。可滚动的页面从顶部开始；放映中某一步显示的内容在可见范围之外时，页面滚动到让它可见（保持它的顶部在页标题之下可见），其余由观众自己滚动。

字幕打开时，幻灯片（`data-captioned`）在底部为一行字幕留出位置，内容在它之上缩放：位置取烧录字幕（`--pm-caption-burn-*`，按幻灯片高度的帧）与放映字幕（`--pm-caption-slide-*`，按画布的缩放 `--pm-slide-scale`）中较高的一个，按文稿的字幕大小。放映自己的字幕按它的开关；讲授播放时按 `TIMED_CAPTIONS.shown`（播放器的字幕开关、视频制作的预览、烧录字幕的导出）。整页画面（`full`）不留。

PowerPoint 按打印页的排版逐页读取（`@lincyaw/web/slides` 的 `layout`，`slide-layout.ts`），查看器的页脚（`.pm-slide__footer`：文稿标题、步骤点与页码）不读取，PowerPoint 自己给幻灯片编号：标题、段落与列表（层级、编号起点、粗体、斜体、下划线、删除线、颜色、字号、行高、链接）是文本框，表格是原生表格（合并单元格、底色、边框、内边距），整张显示的 PNG、JPEG、GIF 图片按原文件插入，带底色或边框的容器是矩形；公式、图表、SVG 图形、视频、组件与行内含公式或图片的段落按页面上的样子截图，放在原来的位置。每页的备注是它各步讲稿的文字，按步骤顺序（`@lincyaw/kernel` 的 `stepScript`；没有各步讲稿的旧文稿用讲解块）。演示者视图的讲稿栏用同一来源，当前一步高亮，“下一步”显示下一步的讲稿。

### 5.9 浮层与组件拥有的代码

不占版面的组件标为 `layer: 'overlay'`。组件默认拥有子块中的代码块，不给它们运行控件与录制输出；只组织内容的容器写 `ownsCode: false`。媒体组件离开活动范围时暂停。

### 5.10 设计系统

令牌（`packages/design/src/tokens.css`，颜色名在 `tokens.ts` 的 `COLORS`）是视觉的唯一来源；`pm-ui-*` 类与组件在 `design`、`host`，工作台的 React 版在 `workbench/src/components.tsx`。通用交互用 Radix，图标用 Lucide，字体随包发布。业务 CSS 只管布局。细节见 `design-system.md`；`scripts/check-tokens.mjs` 检查受管样式。

## 6. 示例文稿约定

- 公开示例工作区 `examples/gallery/`：按类别分目录：`tutorials/` 七课教程、`cases/` 范例（课程、小课、宣传片与论文视频）、`animation-library/` 14 份按场景整理的技能动画参考；索引在 `README.md`，功能与页面的对应在 `features.json`。
- `pnpm studio` 首次复制到 `.presmium/gallery-workspace`（独立 git 仓库），链接的动画参考物化为普通文件；之后复用，旧 `.presmium/example-workspace` 保留。
- `demo:check`、`demo:ir` 只处理两讲；`demo:build` 构建工作区网页，再为两讲补充幻灯片、notebook 与讲授，并为小课和宣传片补充放映与讲授。
- 功能回归用 `e2e/fixtures/<组>/`；旧 BPE 文稿只在 `e2e/fixtures/regression/`。
- 讲解语音来自随讲义提交的合成缓存。

## 7. 测试策略

- 不写新测试，日常不运行套件；改动弄坏的已有测试直接删除。
- 验证靠真实运行（构建、启动服务、浏览器打开）与性能测量，另加结构检查。报告实际运行与未运行的范围。
- 已有测试只在用户要求时运行，默认单个 worker，只构建需要的文稿。
- 日常 CI（推送、PR 与定时）执行 `pnpm check:structure`，再用 `pnpm consumer` 把实际发布包安装到单仓之外，对消费者文稿执行检查及网页、幻灯片构建。它的成功表示结构、打包、安装与这份文稿的构建通过，不代表全量测试通过。完整套件仅通过 CI 的手动入口勾选 `full` 运行。

| 层级 | 内容 | 命令 |
|---|---|---|
| 结构检查 | `check-layering`、`check-skills`、`check-plugins`、`check-packages`、`check-tokens`、`check-i18n --strict`、`check-types` | `pnpm check:structure`，或相关的 `node scripts/check-*.mjs` |
| 集成 | Vitest，`packages/<包>/test/` | `pnpm test` |
| 消费者安装 | 打包后在单仓之外安装 `presmium` | `pnpm consumer` |
| 端到端 | Playwright，`e2e/`；性能用例最后运行 | `pnpm e2e` |
| 升级闸门 | dsh 相关用例（`@gate`），升级 dsh 时运行 | 同上 |

外部边界用说同一协议的真实实现：真实服务与 HTTP、`templates/env/compose/` 的 `jupyter_server`、MCP SDK 客户端、临时 git 仓库、假语音引擎 `presmium-speech fake`、锁定版本的 dsh 加脚本化假模型。缺 Docker、GPU 或凭据时跳过并说明。

## 8. 辅助命令

| 命令 | 包 | 作用 |
|---|---|---|
| `presmium-export` | `addon-publish` | 幻灯片导出 PDF、PNG、PowerPoint |
| `presmium-diff` | `addon-publish` | 两个提交的视觉差异 |
| `presmium-lecture export` | `addon-lecture` | 与 MCP `build(video)` 共用逐帧导出讲授视频；采用文稿的 `metadata.renderers.lecture.video` 设置（见 [ir.md](ir.md) 第 6 节），显式参数优先；`--contact-sheet` 另写一张 PNG，由 FFmpeg 从视频截取每步起点后 0.3 秒与中点的画面并标注页面与步骤 |
| `presmium-lecture timing` | `addon-lecture` | 按导出所放的讲授计划（只读已生成的配音）逐步列出讲稿字数、配音秒数、每秒字数、动画与步骤时长，再给出合计与视频时长；`--json` 输出 JSON |
| `presmium-speech fake`、`clone`、`consent` | `addon-speech` | 假引擎；训练克隆音色；登记同意 |
| `presmium-classroom-server` | `classroom-server` | 课堂同步 |
| `presmium mcp`、`presmium-mcp` | `mcp` | 原生 stdio MCP：主命令在初始化前启动或复用工作区作者服务，独立入口复用已有服务；`--compiler-only` 显式独立编译。生命周期与审批见 [Studio 第 9 节](studio.md#9-mcp-与-dsh-的工具一致) |
| `presmium mcp tools`、`call` | `mcp` | 在命令行中列出、调用当前目录正在运行的服务的 MCP 工具：结果以 JSON 写到标准输出，图片用 `--out` 存为 PNG 文件；工具失败时退出码为 1，没有服务时为 2；名为 `tools` 或 `call` 的文稿目录写作 `presmium mcp ./tools` |
| `presmium-language-server` | `language-server` | 语言服务 |

讲授视频逐帧等待步骤时钟、场景准备、浏览器绘制与字体加载，再通过 Playwright 的公开 CDP 会话调用 Chromium 的 `Page.captureScreenshot`，采用 `optimizeForSpeed` 的无损 PNG 压缩。只截取配置的视口，分辨率、帧率、字幕与编码参数不随加速改变；截图超时结束任务，关闭浏览器前释放会话。浏览器 WebM 后备与 FFmpeg 共用这条截图路径。联系表的解码与拼图异步运行，不阻塞工作区的请求；导出取消信号也终止这些 FFmpeg 子进程并清理临时帧。

## 9. 已知风险

### 9.1 框架内部接口

dsh 客户端中没有文档的接口（工厂格式、ui-slots、外壳模块表、`root` 子槽位与 `ctx.layout`）只在 `@lincyaw/dsh` 的客户端部分，由升级闸门守护。

### 9.2 设计取舍

- 跨插件契约放在内核，插件之间不互相引用。
- 网页渲染端只读 `presmium.publish.offline` 一个键，不为它建扩展机制。
- `.pm-section[data-section]`、`.pm-block[data-block]`、`.pm-slide[data-section][data-slide][data-step]` 是公开标记，笔记、讲授与工作台共用。
- 不自动切换执行器。

### 9.3 残余风险

- 同一 uid 的代码（编译时执行、agent、文稿目录中的插件、devcontainer）能读用户能读的一切；只有进程沙箱能隐藏。
- agent 写进被 git 忽略的路径不出现在审阅中。
- 文稿组件与工作区同源，能以本机作者身份调用路由。
- `serve --host` 没有登录，到得了端口的设备都是本机作者；给不信任的学习者上课用学生版静态站点与单独的课堂服务。

## 10. 服务端与部署

### 10.1 进程与拓扑

| 进程 | 作用 |
|---|---|
| `presmium dev` | 一份文稿：编译、站点服务、服务端 |
| `presmium serve` | 工作区：同上加文档、历史、审阅、任务；唯一端口，默认 4310 |
| `presmium studio` | 监管 dsh 与工作区服务，只打印一个网址 |
| `presmium-classroom-server` | 静态托管文稿的课堂同步 |
| Jupyter Server | 远端执行 |

```
presmium dev:   浏览器 → 站点服务 → /__presmium/ 代理 → 服务端
presmium serve: 浏览器 → 服务端 ─┬ /__presmium/<插件 ID>/…、/__presmium/presmium.server/{hello,control}、/mcp
                                  └ 其余路径 → 同进程的工作区站点服务
```

默认只监听本机；`serve --host <地址>` 在局域网可用，启动时警告没有登录。`serve --host 0.0.0.0` 监听全部 IPv4 接口并打印各接口地址。

### 10.2 挂载

- 路由用 Fetch API，经 `@hono/node-server` 转换；流式用 SSE。
- 反向代理用 `http-proxy-3`，HTTP 与 WebSocket 都代加头，浏览器拿不到凭据。
- 启动命令给服务端 `ServerHost`（文档、编译、检查、构建、运行代码块）。
- `mcp` 声明 `McpHost`；服务端在 `ServerHost`、控制通道与 `APPROVALS` 上实现并挂在 `/mcp`，显式 `--compiler-only` 在编译器上实现。默认主 CLI 经 workspace 的公开服务入口准备宿主，MCP 包不反向依赖 workspace。每个请求一个无状态 MCP 服务器。
- 服务端把地址、MCP 访问令牌、进程号与启动时捕获的主包版本写在状态文件中（`serve` 在用户缓存目录的 `presmium/serve/<根目录摘要>/server.json`，`dev` 在文稿的 `.presmium/server.json`，路径由 `@lincyaw/kernel/node` 的 `serveStateDir`、`devStateFile` 给出），关闭时删除。`presmium mcp` 以工作区租约协调宿主并读取状态转接 stdio 与 `/mcp`，按进程身份发现替代服务；每个已发业务请求保持原连接，不重放。自建宿主在独立子进程加载当前安装，随拥有它的 stdio 退出，借用者不关闭已有服务，后续请求可重新取得宿主。升级按版本交接，在业务操作结束、停止接纳新操作并完整释放租约后切换；原生 stdio 连接可继续转接新服务，已见新版后不回退旧宿主。
- 后启动的 Studio 仅在默认本机监听设置下借用同版本工作区服务，新版启动先自动交接旧版服务，使用状态文件中与 MCP 所有者令牌分开的 `launcherToken` 创建 Harness 会话，文件权限为 `0600`；不改 `/tokens` 的启动凭据校验。Studio 关闭只释放自己的会话与工作台，不关闭借用服务。原 stdio 所有者退出会结束该服务与借用它的 Studio；Studio 不迁移宿主。显式监听设置与旧服务缺少启动凭据时明确拒绝借用。
- `dev`、`serve` 自带同协议的课堂同步。
- 写文档目录经 `DOCUMENT_FILES`，例外是课堂归档与圈画。

### 10.3 请求来源与权限

- 检查 `Host` 与 `Origin` 是本机（`--host` 时另接受监听地址与本机名字），挡住 DNS 重绑定与跨站请求（`packages/server/src/auth.ts`）。
- 唯一成员是所有者；挂载点按 `Route.role`、`ProxySpec.role` 检查。
- 服务端与 MCP 只给完整文稿；学生版由 `build --audience student` 生成。
- MCP 令牌由 `MCP_ENDPOINT.issue` 签发，绑定成员、模式与文档。

### 10.4 控制通道与确认

页面连接 `/__presmium/presmium.server/control`（SSE 加 POST），报告位置、视图角色与 `STATUS`；MCP 经它读位置与课堂并跳转。`APPROVALS` 按种类策略：`off` 不提供，`ask` 经控制通道请求，50 秒无回答视为拒绝（低于 dsh 的 60 秒工具超时）；没有可以回答的窗口时 MCP 立即以 `approval-unavailable` 失败，不等待。策略来自工作区配置的 `approvals`，`presmium dev --allow`、`presmium serve --allow` 覆盖它。确认入口在 `PmToolbar` 与工作台应用栏。

### 10.5 部署

`presmium serve [目录]`；只有 `index.pmd` 的目录作为单文档工作区。运营者目录在任何工作区之外，不被提交。远端环境模板在 `templates/env/`。静态产物发布到任意静态托管。

### 10.6 编译时执行的信任模型

编译时代码以本机用户身份全部执行，不经确认。每个 Node 端执行器只给 `RunContext.env`，有进程沙箱时经它运行。 服务端运行使用独立 HOME；Unix 校验本用户所有的 `0700` 目录，Windows 通过系统 .NET API 原子创建私有 ACL，并在每次使用前校验本目录和子文件的继承授权，拒绝目录连接及其他账户的授权。已有目录的内容与权限不被改写。MCP 的 `build` 写在工作区之外的状态目录，`run_code` 不读写录制。agent 的 shell 按 dsh 权限与 bundle 的确认策略。

### 10.7 修改审阅

`packages/workspace/src/node/review/`：会话的候选目录位于工作区 `.presmium/agent-workspaces/`，有独立 git 与来源文件版本。DSH 默认加载官方 `dsh-deltabox` 插件；Presmium 的 runtime 通过公开的 `projectRootFor` 绑定候选根，并在 `acquireFor` 中先为位于原工作区的会话取得候选根，使 Harness 早于绑定的文件调用也不会在原工作区启动 DeltaBox。macOS 使用 `cbcow-through`，原生 Shell、文件工具与正文 MCP 都访问同一个真实候选目录，工作目录不随原生检查点重建而变化。文件 provider 基于官方 `fs-sandbox`，额外限定 `workspace-write` 只写规范化后的候选树（包括经链接访问的路径），不因平台临时目录而扩大写入范围；DeltaBox 状态目录受保护。文件动作与候选 MCP 写入由 `runMutable` 包住，保留读取观察、版本比较与原生回滚。Linux 与 Windows 继续使用 `cbcow-private` 的原生文件系统与 Shell。 Agent 的逻辑工作目录通过宿主持有的固定入口映射到当前私有视图，换代与父子 Agent 交接不改变该目录；公开文件目标与原生授权仍属于各自的 Agent。Shell 在授权前完成命令与目录解析，保留官方执行器的候选根边界与授权对象，执行时不再修改。每个写入工具完成后，DeltaBox 先接受到候选目录，再进入 Presmium 的校验、审阅与发布事务。原工作区持续接受作者保存。候选 git 树记录检查点；拒绝与恢复只写候选目录。发布先确认作者输入已保存，再在原工作区短事务中执行全部文件的版本检查、写入与 `REVISIONS` 提交；任一来源过期时不发布，AI 重新读取后重试。审阅记录在 `presmium/reviews/`，包含候选地址与来源版本，重启后恢复。插件的单次修改任务仍使用文稿锁。

DeltaBox 自带的 turn-stopping 审阅行关闭，保留 Presmium 的单一接受与拒绝入口。macOS 的候选目录由跨进程租约协调：原生执行结束并关闭会话、释放租约后，原服务才可刷新、审阅、拒绝、恢复或删除候选；等待租约可取消。候选服务复用同一目录，文件与 Shell 工具按根会话串行，协作、等待与外部工具不占这个队列。`bash` 与 `network_bash` 使用相同的写入事务。其他平台在工具写入或来源刷新后的下一模型步骤边界重建私有视图、候选服务和绑定。插件使用原生后端：macOS 需要 APFS/FSEvents，Linux 需要 FUSE，Windows 需要 WinFsp；不静默退回未隔离的执行器。 当前锁定的 `deltabox-lite@0.3.0` 未发布 Windows ARM64 原生组件，默认 ARM64 Node 安装不能启动该后端；运行时没有公开的 addon 替换配置口。Windows ARM64 的看门狗、目录入口与 ACL 能力不改变这一上游安装限制。

候选服务由 bundle 设置 `PRESMIUM_AGENT_CANDIDATE=1`，在自己的目录中允许正文动作提交，是否需要作者确认由原服务发布时的审阅设置决定。作者历史、运行任务和浏览器状态由原服务负责。

## 11. 安全

| 风险 | 措施 |
|---|---|
| 其他网站或进程调用本机端点 | 只监听本机；校验 `Host`、`Origin`；`/mcp` 要令牌 |
| agent 误改或越权 | dsh 权限与确认（`studio.md`）；修改经审阅、提交、可撤销 |
| 文稿关闭安全设置 | 安全相关项是运营者 `settings`，文稿不能覆盖 |
| 编辑者或 agent 的代码 | 清理过的环境变量；可选进程沙箱 |
| 凭据被引向别处或泄露 | 文稿只写名字，凭据与地址由运营者配对，代理代加；凭据不进文稿与产物；`check` 对像凭据的字段告警 |
| 提示注入 | 学习者的问题只发给读者自己的模型服务，不到 agent |
| 数据外发 | dsh 遥测关闭（`DSH_TELEMETRY_MODE=DISABLED`）；服务提供方在界面标明；工作台遥测只在设 `PRESMIUM_TELEMETRY_URL` 时 |
| 不可信富输出 | DOMPurify |
| git 执行仓库脚本 | 关闭钩子与 fsmonitor |
| 符号链接 | 写文档目录经 `DOCUMENT_FILES`，不跟随 |
| GPU 拖垮 | 限制派发规模，超时销毁设备 |
| 音色滥用 | 克隆音色默认关闭，每个需本人同意记录 |
| 教师内容到达学习者 | 学生版构建并扫描泄漏 |
| 请求体耗尽内存 | 默认至多 1 MiB（`Route.maxBody`） |
| 改写别人的课堂条目 | 4.4 节的写入规则 |
| 读到不该读的文件 | `{code-ref}` 经编译器读取器，锚点不能指向 `.git` |

## 12. 依赖选型

只用公开接口，不 fork；版本以 `package.json` 与锁文件为准。

| 依赖 | 用途 |
|---|---|
| React、Vite、jiti | 组件与查看器；构建；CLI 加载 TS |
| `myst-transforms`、`myst-common` | 快照的引用转换 |
| `@cfworker/json-schema`、`json-schema-library`、`fast-json-patch` | 文稿校验；参数路径查询；参数草稿派生操作 |
| mdast-util-*、micromark-extension-gfm | 浏览器中的 Markdown 输出与讲稿 |
| MiniSearch | 站内搜索与 MCP `search` |
| send、sitemap、launch-editor | 静态文件；`sitemap.xml`；在编辑器打开源码 |
| CodeMirror 6 | 就地编辑代码 |
| Radix Primitives、Lucide、Fontsource | 通用交互；图标；字体 |
| DOMPurify、ansi_up、eventsource-parser | 清洗 HTML；ANSI 样式；SSE 解析 |
| BlockNote、RJSF、dnd kit、react-resizable-panels | 正文与批注编辑；参数表单；排序；分栏 |
| hono、`@hono/node-server`、http-proxy-3 | Fetch 适配；反向代理 |
| `@modelcontextprotocol/server` | MCP |
| DeepSeek Harness、esbuild | 工作台；dsh 客户端构建 |
| simple-git | 代码引用读 git |
| Pyodide、Runno、jax-js | 浏览器 Python；WASI；张量与 WebGPU |
| `@jupyterlab/services`、`@xterm/xterm`、`ws` | Jupyter 协议；终端；Node WebSocket |
| playwright-chromium、pptxgenjs | 录制 WebGPU、打印、逐帧截图、读取图形 SVG；PowerPoint |
| Mediabunny、FFmpeg（作者安装） | 录音录屏与无 FFmpeg 时的合成；视频编码 |
| `@noble/hashes` | 浏览器中的 SHA-256 |
| `@volcengine/speechsaasprod*` | 火山引擎音色列表 |
| `msedge-tts` | 内置语音服务：微软 Edge 朗读的音色与合成 |
| drauu | 圈画 |
| GSAP、Anime.js、Motion、Three.js、Remotion、D3 | 动画场景 |
| Yjs、y-websocket | 课堂同步 |
| docker-stacks、`jupyter_server`、gVisor（可选） | 远端环境模板 |

`pnpm-workspace.yaml` 固定 ProseMirror View 的版本，让 BlockNote 与 Tiptap 共用一份实例。

## 13. 工作台与 dsh

设计、预览协议、bundle、确认、UI/UX 与升级闸门见 `studio.md`。

### 13.1 三层

| 层 | 包 | 版本 |
|---|---|---|
| 核心 | `kernel`、`compiler`、`cli`、`presmium`、`server`、`mcp`、`language-server`、`workspace`、`classroom-server`、`create-presmium` | 1.x |
| 产物 | `web`、`viewer`、`render-*`、`host`、插件 | 1.x |
| 工作台 | `design`（与产物共用，1.x）、`workbench`、`dsh`、`studio` | 0.x |

只有 `dsh`、`studio` 依赖 dsh。

### 13.2 进程与契约

- 启动器监管 dsh 与工作区服务（各自进程组与看门狗）；bundle 的宿主部分在 `packages/dsh/src/node/`，客户端适配在 `src/client/`；`DSH_HOME` 在 `$XDG_STATE_HOME/presmium/studio`。
- 工作区服务以 `serve --preview-origin` 在回环上运行，经 `PRESMIUM_SERVICE_TOKEN` 认证；预览页 `frame-ancestors` 只允许该源与站点自身（首页可以嵌入文稿的放映）。
- 预览协议 `kernel/src/contracts/preview.ts`：`postMessage` 驱动 iframe，修订号是 IR 的哈希，步号带 `trail`。
- 模型来自 `PRESMIUM_MODEL_URL`、`_KEY`、`_PROVIDER`。

### 13.3 编译任务

重输出是工作区任务（`packages/workspace/src/node/jobs.ts`）：排队，一次一个，有状态、进度与日志；产物在 `outputs/<任务>/`，每种输出保留最近 3 个。路由 `jobs`、`jobs/cancel`、`jobs/events`；MCP 的 `build`、`get_builds` 用同一套任务。
