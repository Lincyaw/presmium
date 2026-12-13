# 版本与发布

Presmium 的包用 [Changesets](https://changesets.dev) 管理版本与变更记录。公开的包（`@lincyaw/*`、`presmium` 与 `create-presmium`）是一组固定版本（`config.json` 的 `fixed`），一起发布、版本相同；1.0 从 `1.0.0-rc.0` 开始，处在预发布模式（`pre.json`，标签 `rc`）。源码以 `.ts`、`.tsx` 直接发布，不预编译；各包内部的依赖写 `workspace:`，发布时换成版本：`workspace:*` 成为确切的版本，插件对 Presmium 的对等依赖 `workspace:^` 成为 `^<版本>`。

## 哪些包发布

下表列出工作区的每个包，`scripts/check-packages.mjs`（`pnpm test` 的一部分）按它检查：公开的包有 Apache-2.0 许可证（`license` 字段与包内的 `LICENSE`）、作为 npm 页面的 `README.md`、同一个版本、与根目录一致的 `engines.node`、完整的元数据（`description`、`repository`、`homepage`、`bugs`、`keywords`、`publishConfig`），`files` 只含发布所需并包含 `exports` 与 `bin` 指向的文件；插件（有 `./presmium` 入口的包）对 `@lincyaw/kernel`、`host`、`viewer`、`compiler` 的依赖是对等依赖，与应用共用一份。

| 包 | 发布到 | 说明 |
|---|---|---|
| `@lincyaw/cloud` | 否 | 托管产品的控制台：账号、共享与创建副本、MCP 接入；每个用户的完整 Presmium Studio 由 JupyterHub 运行（实验性） |
| `@lincyaw/kernel` | npm | 共享内核：IR 与插件契约、服务注册、锚点、检查 |
| `@lincyaw/host` | npm | 插件组件的宿主接口与设计系统的 React 组件 |
| `@lincyaw/design` | npm | 设计系统：令牌、`pm-ui-*` 的类、字体与图标，产物与工作台共用，没有框架（`docs/studio.md` 3.1 节） |
| `@lincyaw/compiler` | npm | 由 `index.pmd` 派生运行快照、插件加载、编译时执行、检查与渲染端调度 |
| `@lincyaw/cli` | npm | `presmium` 命令；`./testing` 供插件的集成测试运行 CLI |
| `@lincyaw/viewer` | npm | IR 运行时 |
| `@lincyaw/web` | npm | 网页渲染端 |
| `@lincyaw/render-slides` | npm | 幻灯片渲染端：查看器的幻灯片页面，导出 PDF、图片、PowerPoint 与图形 SVG |
| `@lincyaw/render-notebook` | npm | notebook 渲染端 |
| `@lincyaw/server` | npm | `presmium dev` 与 `presmium serve` 的服务端 |
| `@lincyaw/mcp` | npm | agent 环境（MCP）与 `presmium-mcp` |
| `@lincyaw/workspace` | npm | 工作区服务 `presmium serve` |
| `@lincyaw/language-server` | npm | 语言服务 |
| `@lincyaw/skills` | npm | 官方作者（含写作、放映与讲授）、动画、图形与插件开发技能及参考资源；MCP、Studio 与 VS Code 共用，支持保留已有内容的工程技能安装 |
| `@lincyaw/classroom-server` | npm | 课堂同步服务 |
| `@lincyaw/addon-stage` | npm | 插件：讲台 |
| `@lincyaw/addon-code` | npm | 插件：代码引用 |
| `@lincyaw/addon-exec` | npm | 插件：执行面板与浏览器中的 Python |
| `@lincyaw/addon-exec-local` | npm | 插件：本地容器 |
| `@lincyaw/addon-exec-wasi` | npm | 插件：WebAssembly 运行时 |
| `@lincyaw/addon-exec-webgpu` | npm | 插件：浏览器 GPU |
| `@lincyaw/addon-exec-jupyter` | npm | 插件：远端 Jupyter 环境与浏览器终端 |
| `@lincyaw/addon-guide` | npm | 插件：引导 |
| `@lincyaw/addon-content` | npm | 插件：富内容 |
| `@lincyaw/addon-motion` | npm | 插件：动画场景（GSAP、Anime.js、Motion、Three.js、Remotion） |
| `@lincyaw/addon-publish` | npm | 插件：离线、高对比度、导出与视觉差异 |
| `@lincyaw/addon-session` | npm | 插件：课堂会话与同步 |
| `@lincyaw/addon-classroom` | npm | 插件：课堂功能 |
| `@lincyaw/addon-assistant` | npm | 插件：AI 助手与读者问答 |
| `@lincyaw/addon-lecture` | npm | 插件：讲授轨与导出视频 |
| `@lincyaw/addon-speech` | npm | 插件：语音服务 |
| `@lincyaw/dsh` | npm | DeepSeek Harness 的 bundle：工作台的宿主部分（工具、确认策略、文稿上下文、技能、路由）与客户端部分（根布局、面板、主题与品牌）；0.x、实验性，版本号不随统一版本（`docs/studio.md` 12 节）；技能由 `@lincyaw/skills` 从 `.agents/skills` 统一打包，客户端部分在打包时预编译（`build/client.mjs`，`docs/studio.md` 7.8 节） |
| `@lincyaw/studio` | npm | `presmium studio`：组装 Presmium 的 profile，启动并监管 DeepSeek Harness（精确版本的依赖）与工作区服务，只打印一个网址；命令 `presmium-studio`（`pnpm add -g @lincyaw/studio`），随 `@lincyaw/presmium` 默认安装，不依赖它（`presmium studio` 传入自己的命令，单独的 `presmium-studio` 用 PATH 上的 `presmium`）；`presmium studio` 使用当前主包自带的版本；0.x、实验性，版本号不随统一版本 |
| `@lincyaw/workbench` | npm | 工作台的 React 面板与工作区服务的客户端（首页、文件树、源码编辑器、问题、预览）；0.x、实验性，版本号不随统一版本，由 `@lincyaw/dsh` 的客户端部分打包使用 |
| `@lincyaw/presmium` | npm | `pnpm add -g @lincyaw/presmium`：`presmium` 命令连同 Studio、三个渲染端与全部官方插件；文稿与工作区中找不到的插件从它的依赖中找，命令始终使用自身所属的安装，不自动转交给项目中的版本；`presmium new` 运行 `create-presmium` |
| `create-presmium` | npm | `presmium new` 与 `pnpm create presmium`：新建讲义、工作区或插件项目（不在 `@lincyaw` 作用域中：`pnpm create presmium` 运行的就是这个名字的包；它的模板在打包时从各自的源复制，在源码仓库中直接用源） |
| `presmium-vscode` | 否 | VS Code 扩展：按平台预打包为 `.vsix`，含语言服务、网页渲染端与完整 Studio 运行时，附加到 GitHub Release；不发布到 npm，扩展市场发布另行处理 |
| `presmium-desktop` | 否 | 桌面版 Presmium Studio（Tauri 2）：Windows、macOS 与 Linux 的安装包，自带 Node 与完整的 `@lincyaw/presmium`，由 `.github/workflows/desktop.yml` 构建并附加到 GitHub Release；不发布到 npm |
| `presmium-gallery` | 否 | 统一公开示例：课程、导览、小课、宣传片与技能动画参考（`examples/gallery`） |
| `presmium-animate-gallery` | 否 | presmium-animate 技能自带的效果合集，每个动画库一讲，在这里构建以检查场景（`.agents/skills/presmium-animate/gallery`）；技能发布时不带依赖与构建产物 |
| `presmium-regression-fixture` | 否 | 集成测试的私有文稿与依赖（`e2e/fixtures/regression`） |
| `presmium-docs` | 否 | 文档站（`site/`），一个 Presmium 工作区，`pnpm --filter presmium-docs build` 构建 |
| `presmium-papers` | 否 | 三分钟读完一篇论文（`examples/papers/`），一个 Presmium 工作区：每篇论文一份文稿与一段三分钟的配音动画，制作流程见 `examples/papers/CLAUDE.md` |
| `presmium-se-course` | 否 | 软件工程课（`examples/se-course/`），一个 Presmium 工作区：由 PPT 转成的英文放映课，转换流程见 `examples/se-course/SOP.md` |

不在工作区中的测试替身也不发布：`packages/*/test/fixtures/**` 与 `e2e/fixtures/**` 中的插件与文稿都是 `private`，例如消费者安装测试的第三方插件 `presmium-plugin-hello`（`e2e/fixtures/consumer/plugin`）。

## 记录一处修改

改动进入公开包的发布内容（`packages/` 下公开包的源码与文件，以及随 `@lincyaw/skills` 发布的技能，见 `packages/skills/package.json` 的 `presmium.skills`）时，在提交中加一个变更记录：

```sh
pnpm changeset          # 选包与升级类型（patch、minor、major），写一句面向使用者的说明
```

它在 `.changeset/` 中写一个 Markdown 文件，随提交入库，选择受影响的包。只改文档、示例、测试、脚本、CI 与其他配置，或不随包发布的技能，没有公开包内容变更时，不记变更、不发版，提交并推送即可。

## 发布流程

根目录 `AGENTS.md` 已持续授权提交、推送与按批次发版，无需逐次确认。每项改动按范围验证后提交并推送。中间提交只累积变更记录，不运行以下发布步骤。同一轮任务中相关的功能和修复全部完成、整批验证通过后，若有公开包内容变更，统一执行一次以下流程。用户明确要求立即发版时按其要求执行。已有的无关改动不纳入提交或发布；工作区混有这类改动时，从本次提交建立独立工作树完成以下步骤。

1. `pnpm changeset version`：按累积的变更记录升级全部公开包的版本（预发布模式中为 `1.0.0-rc.<n>`），写各包的 `CHANGELOG.md`；然后 `pnpm install` 更新锁文件，提交。

   并行维护时先合并最新主分支，再生成版本并将版本提交推送到主分支，随后再启动耗时的桌面构建，以此确定版本归属。推送被拒绝时重新合并并生成下一版本，不强制推送，也不让两个不同源码占用同一版本。桌面发布可先创建对应标签的草稿，按该不可变标签运行工作流；所有平台安装包通过验证后再公开草稿与更新清单。
2. `pnpm release:check`：`pnpm -r publish --dry-run --no-git-checks`，按发布的样子打包每个公开的包而不上传。消费者安装测试用同样的压缩包在单仓之外的项目中安装、检查、构建与运行：日常 CI 使用 `pnpm consumer` 安装后实际检查并构建网页与幻灯片；`pnpm e2e` 中保留 `e2e/consumer.spec.ts`。`pnpm consumer [<目录>]` 单独做一个这样的项目。
3. `pnpm changeset publish`：发布版本尚不在 npm 上的包（预发布模式中带 `rc` 标签），然后 `git push --follow-tags`。
4. 让 `pnpm add -g @lincyaw/presmium` 与新项目装到这一版：`node scripts/release-latest.mjs`。npm 有时过几分钟才列出刚发布的版本，在那之前设置的 `latest` 指向安装不到的版本。脚本对每个公开包（`scripts/check-packages.mjs` 检查的那些）的当前版本轮询 npm，直到按安装时读取的元数据全部列出（默认最多等 30 分钟，`--timeout <分钟>`；包之间依赖确切版本，所以全部列出后才设置任何一个），再对每个包运行 `pnpm dist-tag add <包>@<版本> latest`，预发布期间同时设置 `rc`（`pre.json` 的标签），最后打印 npm 确认的 dist-tag。超时、某个标签已指向更新的版本（本地检出落后于发布，不会把标签往回移）、设置失败或未得到确认时退出码为 1，并列出是哪些包。`--dry-run` 只轮询与报告，不改任何标签。预发布期间 `latest` 也指向最新的预发布版。
5. 正式的 1.0.0：`pnpm changeset pre exit`，再走一遍 1 至 4。

确认目标包版本已出现在 npm，`rc`（预发布期间）与 `latest` 指向本次版本（第 4 步最后打印的 dist-tag），版本提交与标签已推送后，才算发版完成。发布预检不代替实际发布；失败时报告已完成步骤、阻塞原因与未完成步骤。

## 仓库与账号

GitHub 仓库是 `Lincyaw/presmium`（远端 `origin`，与各包的 `repository` 一致）；Actions 运行 `.github/workflows/ci.yml`，`.github/workflows/pages.yml` 把示例发布到 GitHub Pages（<https://lincyaw.github.io/presmium/>）。

发布环境需要 npm 组织 `@lincyaw` 的发布权限，以及 Git 远端的推送权限。维护者负责准备账号与凭据：为发布者创建令牌或用 `pnpm login` 登录；在 CI 中发布时把令牌存为仓库的 secret。开发流程使用已配置的凭据完成上述发布步骤；缺少权限时报告阻塞原因。
