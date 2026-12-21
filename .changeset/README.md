# 版本与发布

Presmium 用 [Changesets](https://changesets.dev) 管理独立包版本。日常提交只积累变更记录，用户明确要求发布时才执行发版流程。预发布配置见 `pre.json`，当前标签为 `rc`。

发布时 `workspace:*` 转为精确版本。需要一起交付的依赖保持精确版本，版本不再匹配的下游包由 Changesets 自动纳入。兼容的技能依赖和插件对等依赖用 `workspace:^`，发布时转为兼容范围。单改技能只记录 `@lincyaw/skills`，新项目也从这个包读取技能。脚手架按各依赖自己的版本生成项目，服务连接按内核版本判断兼容性。

## 哪些包发布

下表列出工作区的每个包，`scripts/check-packages.mjs`（`pnpm test` 的一部分）按它检查：公开的包有 Apache-2.0 许可证（`license` 字段与包内的 `LICENSE`）、作为 npm 页面的 `README.md`、独立的包版本、与根目录一致的 `engines.node`、完整的元数据（`description`、`repository`、`homepage`、`bugs`、`keywords`、`publishConfig`），`files` 只含发布所需并包含 `exports` 与 `bin` 指向的文件；插件（有 `./presmium` 入口的包）对 `@lincyaw/kernel`、`host`、`viewer`、`compiler` 的依赖是对等依赖，与应用共用一份。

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
| `@lincyaw/dsh` | npm | DeepSeek Harness 的 bundle：工作台的宿主部分（工具、确认策略、文稿上下文、技能、路由）与客户端部分（根布局、面板、主题与品牌）；0.x、实验性，独立升版（`docs/studio.md` 12 节）；技能由 `@lincyaw/skills` 从 `.agents/skills` 统一打包，客户端部分在打包时预编译（`build/client.mjs`，`docs/studio.md` 7.8 节） |
| `@lincyaw/studio` | npm | `presmium studio`：组装 Presmium 的 profile，启动并监管 DeepSeek Harness（精确版本的依赖）与工作区服务，只打印一个网址；命令 `presmium-studio`（`pnpm add -g @lincyaw/studio`），随 `@lincyaw/presmium` 默认安装，不依赖它（`presmium studio` 传入自己的命令，单独的 `presmium-studio` 用 PATH 上的 `presmium`）；`presmium studio` 使用当前主包自带的版本；0.x、实验性，独立升版 |
| `@lincyaw/workbench` | npm | 工作台的 React 面板与工作区服务的客户端（首页、文件树、源码编辑器、问题、预览）；0.x、实验性，独立升版，由 `@lincyaw/dsh` 的客户端部分打包使用 |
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

在干净的工作树中从最新主分支准备一次发版。保留已有无关改动，不把其他任务的内容带入本批。涉及桌面安装包时先确定版本提交，再按桌面发布流程处理。

1. 用 `pnpm release:plan` 查看待升版的包、旧版、新版与原因。核对直接改动和依赖联动。若清单为空，到此结束。范围异常时检查变更记录与依赖声明，不手工删减必要的依赖升级。
2. 运行 `pnpm changeset version` 和 `pnpm install`，核对变化，执行 `node scripts/check-packages.mjs`。将版本、变更日志、已消费的变更记录与必要的锁文件改动单独提交。推送到主分支前先核对远端。如果有并行更新，基于最新主分支重做版本提交，不复用已占用的版本。
3. 在该版本提交运行 `pnpm release:check`，检查实际打包清单与计划一致，再推送版本提交。预检、上传与标签脚本只读取该提交相对父提交实际升版的公开包。合并提交、无版本变化和工作树有改动时均拒绝发布。
4. 用 `pnpm changeset publish` 上传清单中的包，按命令给出的精确标签列表推送 Git 标签。使用仓库的脚本入口。不要直接调用全仓发布命令。失败后在同一版本提交重试，已上传的版本会跳过。
5. 用 `node scripts/release-latest.mjs` 等待本批全部版本在 npm 安装索引中可见，再设置并核对本批的 `latest` 和预发布标签。默认等待 30 分钟，`--timeout <分钟>` 可调整，`--dry-run` 只核对。脚本拒绝回退标签。核对版本提交、Git 标签和 npm 标签后才算完成。

正式发布前先运行 `pnpm changeset pre exit`，再核对退出预发布模式所影响的版本。范围以当次计划和版本提交为准。

## 仓库与账号

GitHub 仓库是 `Lincyaw/presmium`（远端 `origin`，与各包的 `repository` 一致）；Actions 运行 `.github/workflows/ci.yml`，`.github/workflows/pages.yml` 把示例发布到 GitHub Pages（<https://lincyaw.github.io/presmium/>）。

发布环境需要 npm 组织 `@lincyaw` 的发布权限，以及 Git 远端的推送权限。维护者负责准备账号与凭据：为发布者创建令牌或用 `pnpm login` 登录；在 CI 中发布时把令牌存为仓库的 secret。开发流程使用已配置的凭据完成上述发布步骤；缺少权限时报告阻塞原因。
