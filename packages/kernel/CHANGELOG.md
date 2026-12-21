# @lincyaw/kernel

## 1.0.0-rc.203

No changes in this release.

## 1.0.0-rc.202

No changes in this release.

## 1.0.0-rc.201

No changes in this release.

## 1.0.0-rc.200

### Minor Changes

- 1b1615b: 在 Studio 输入 `/图形` 可插入逐步编辑的图形。拖动、缩放对象，修改文字、样式和连线时，工作台与 AI 共用 `index.pmd` 中当前步骤的数据。MCP 组件修改支持校验读取时的版本。网页、幻灯片与 SVG 导出共用图形绘制规则，Notebook 内嵌最后一个可见步骤的 SVG。

## 1.0.0-rc.199

### Patch Changes

- a7d67a0: 工作台支持折叠章节、全部展开与折叠，搜索时显示命中内容。可批量拖动、复制和转换块，拖动时显示缩进与落点。折叠块标题也可搜索。

## 1.0.0-rc.198

No changes in this release.

## 1.0.0-rc.197

### Patch Changes

- bc7d0fc: 支持通过斜杠菜单插入折叠块，或将已有内容设为折叠块。作者可设置初始状态，读者点击标题自行展开。

## 1.0.0-rc.196

No changes in this release.

## 1.0.0-rc.195

No changes in this release.

## 1.0.0-rc.194

No changes in this release.

## 1.0.0-rc.193

No changes in this release.

## 1.0.0-rc.192

### Patch Changes

- d056fc5: 点击正文中指向图表节点的链接时，工作台自动滚动到图表并触发场景的节点高亮与说明。

## 1.0.0-rc.191

### Patch Changes

- ad54dd2: Preview and split pages into a new document with checks for both documents. Show agents scoped actions, compact operation schemas, nearby documents and accessible skill references. Reject out-of-scope requests before prompting.

## 1.0.0-rc.190

No changes in this release.

## 1.0.0-rc.189

No changes in this release.

## 1.0.0-rc.188

No changes in this release.

## 1.0.0-rc.187

No changes in this release.

## 1.0.0-rc.186

No changes in this release.

## 1.0.0-rc.185

No changes in this release.

## 1.0.0-rc.184

No changes in this release.

## 1.0.0-rc.183

No changes in this release.

## 1.0.0-rc.182

No changes in this release.

## 1.0.0-rc.181

No changes in this release.

## 1.0.0-rc.180

No changes in this release.

## 1.0.0-rc.179

No changes in this release.

## 1.0.0-rc.178

### Patch Changes

- 69fe8d3: 工作台可检查并导入 Presmium 文稿文件夹，保留文稿间的引用。创建副本时可指定标题和保存位置，移动文稿时可搜索位置。编辑和视频制作共用导出面板，视频导出前可检查配音，支持停止确认和重试。支持追加与移除写作材料，在升级前列出旧版文稿，恢复本地草稿前可预览文字差异。修复窗口变窄时画面预览误报加载失败。

## 1.0.0-rc.177

No changes in this release.

## 1.0.0-rc.176

No changes in this release.

## 1.0.0-rc.175

No changes in this release.

## 1.0.0-rc.174

No changes in this release.

## 1.0.0-rc.173

No changes in this release.

## 1.0.0-rc.172

No changes in this release.

## 1.0.0-rc.171

No changes in this release.

## 1.0.0-rc.170

### Patch Changes

- 1174013: Another site can publish and show Presmium documents. `@lincyaw/presmium/vite` is a Vite plugin that builds a workspace into the site at `<base>presmium/` (one viewer app for all its documents), serves it while Vite serves the site and builds again when a source changes, and lists the documents in `virtual:presmium/documents` (types: `@lincyaw/presmium/vite-client`). `buildWorkspace` takes a `base` that replaces `site.base`. A document's page or slides opened with `?presmium-embed` in a frame show only the document, tell the embedding page where the reader is, and follow its `presmium:command` messages (go to a section and step, change the appearance); `@lincyaw/presmium/site` gives the embedding page `embedAddress`, `commandEmbedded` and `watchEmbedded`, and ships its own type declarations. An embedded page gives its outline the left column's room (`--pm-site-embed-outline-width`) and scrolls without a scrollbar of its own.

## 1.0.0-rc.169

No changes in this release.

## 1.0.0-rc.168

No changes in this release.

## 1.0.0-rc.167

### Patch Changes

- e729fd5: Replace the public MCP tool catalog with find, read, edit and run. Use returned object references across calls, discover actions per object and read build jobs by reference. Update Studio, CLI and plugin discovery to the same breaking contract.

## 1.0.0-rc.166

### Patch Changes

- 97df936: Edit document, page and step titles with the same setTitle operation. Combine title and content changes in a single version-checked save through edit_document.

## 1.0.0-rc.165

No changes in this release.

## 1.0.0-rc.164

### Patch Changes

- b0500a4: Documents can name a cover image (`metadata.cover`, an image asset) that site homepages show on their cards. Site homepages are redesigned: picture cards for showcases, a numbered syllabus for courses, quieter cards that list only what tells documents apart, and search and tag filters only for longer lists.

## 1.0.0-rc.163

No changes in this release.

## 1.0.0-rc.162

No changes in this release.

## 1.0.0-rc.161

No changes in this release.

## 1.0.0-rc.160

No changes in this release.

## 1.0.0-rc.159

### Patch Changes

- d620822: Speed up document saves by using the existing compiled document schema for plain JSON replacement requests, preserving validation diagnostics and history behavior.

## 1.0.0-rc.158

No changes in this release.

## 1.0.0-rc.157

No changes in this release.

## 1.0.0-rc.156

No changes in this release.

## 1.0.0-rc.155

No changes in this release.

## 1.0.0-rc.154

No changes in this release.

## 1.0.0-rc.153

No changes in this release.

## 1.0.0-rc.152

No changes in this release.

## 1.0.0-rc.151

No changes in this release.

## 1.0.0-rc.150

No changes in this release.

## 1.0.0-rc.149

### Patch Changes

- 9576924: Batch synced blocks from the same source document into bounded reads, preserving fresh source snapshots, asset URLs and compatibility with individual reads.

## 1.0.0-rc.148

### Patch Changes

- e662747: Index block ownership once per document read to speed up search and reference updates in long documents, preserving page ownership, reference resolution and diagnostics. Refresh cached reference previews and synced blocks when a verified source or project observation changes.

## 1.0.0-rc.147

No changes in this release.

## 1.0.0-rc.146

No changes in this release.

## 1.0.0-rc.145

No changes in this release.

## 1.0.0-rc.144

No changes in this release.

## 1.0.0-rc.143

No changes in this release.

## 1.0.0-rc.142

No changes in this release.

## 1.0.0-rc.141

### Patch Changes

- 017dcb0: Accelerate document validation with a standalone schema validator, preserving diagnostic fallback, graph checks, and environments that prohibit dynamic code generation.

## 1.0.0-rc.140

### Patch Changes

- 0657690: Reuse prebuilt official viewers and document code across checks, previews and builds, retain paused previews when switching views, load CLI commands on demand, and reduce document validation and unchanged-history work while preserving diagnostics and editing behavior.

## 1.0.0-rc.139

No changes in this release.

## 1.0.0-rc.138

No changes in this release.

## 1.0.0-rc.137

### Patch Changes

- Keep the macOS assistant in one stable candidate directory across tool calls and reviews, avoiding repeated working-directory notices. Preserve native rollback, candidate-only file permissions, source conflict checks and guarded publication; serialize candidate access across native execution and host review, and include network_bash in the publication transaction.

## 1.0.0-rc.136

No changes in this release.

## 1.0.0-rc.135

No changes in this release.

## 1.0.0-rc.134

No changes in this release.

## 1.0.0-rc.133

No changes in this release.

## 1.0.0-rc.132

No changes in this release.

## 1.0.0-rc.131

No changes in this release.

## 1.0.0-rc.130

No changes in this release.

## 1.0.0-rc.129

No changes in this release.

## 1.0.0-rc.128

### Minor Changes

- Last round of fixes for first-time authors: the package has a README with install paths that work under pnpm 11, `presmium --version`, and `presmium new` prints the command that runs your installation (`--lang` sets the starter document's language); document folders keep the title's script; 放映 fits crowded pages and shows a scroll cue when it can't; captions keep their own room at the slide bottom; the problem count sits in the status bar and stays steady while typing; each workspace has its own AI chats; reference cards open reliably and the tree menu has 在右侧打开; /图片 opens the file picker; step properties name their page and step; clearer wording; focus stays in the editor after creating a document; Edge voices have friendly names on every engine.

## 1.0.0-rc.127

### Minor Changes

- Third round of fixes for first-time authors: imported PowerPoint and Word documents export as PDF and PowerPoint; import notices stay as comments on the page; a simpler export list; no viewer footer in PowerPoint; the presenter view plays, pauses and toggles captions in the audience window and follows the theme; crowded pages keep their heading in the presenter view and video; captions sit in the bottom safe area; voiceover refreshes video production; friendly voice names everywhere; the AI status tells the truth and the connection test shows progress; the local-draft warning no longer sticks; formulas and links in table cells; tooltips close after programmatic focus; workspaces with nested repositories start.

## 1.0.0-rc.126

### Minor Changes

- Second round of fixes for first-time authors: PowerPoint export is editable with speaker notes; crowded slides scroll in 放映 and warn while editing; the presenter view shows each step's script; 放映 saves pending input first and disabled toolbar buttons keep focus; reopened chats work after a restart; Settings lists 模型 and 语音服务 and fits a phone; imported decks with notes start with video production on; export failures are explained from stable codes; typing in page titles stays smooth in long documents.

## 1.0.0-rc.125

### Minor Changes

- Make Presmium usable for a first-time author: exports work in a new workspace and download when done (website as a ZIP); import PowerPoint files; a new document takes its name from its title; new pages take the caret; visual formula editing; wide tables and formulas scroll on narrow screens; search opens with Enter and the document tree has a context menu; set up an AI model in plain words with a connection test, resend failed requests; free built-in Edge voices with a one-step voice choice and timings in seconds; `presmium studio` prints one address.

## 1.0.0-rc.124

No changes in this release.

## 1.0.0-rc.123

No changes in this release.

## 1.0.0-rc.122

### Minor Changes

- 5ce783a: Open a reference's target read-only on the side; write a new document from source material with the AI; list missing reference and synced-block targets under Needs Attention; say why a restored document goes to the top level; name the ancestor each inherited setting comes from; list child documents under their parents on the site home.

## 1.0.0-rc.121

No changes in this release.

## 1.0.0-rc.120

### Patch Changes

- 6ac85f4: 文稿树、引用与同步块可以真正使用了：工作区服务提供文稿树与回收站，可以新建、移动、改名、复制文稿，放入回收站、还原与彻底删除（下级文稿随之一起），每次操作在涉及的每份文稿的历史中各记一条、可以撤消；还能查看谁引用了一份文稿、按标题和正文搜索文稿、预览引用目标。正文中的引用在网站上链接到目标页面，在幻灯片、notebook、讲授视频与单文稿导出中显示为文字，目标改名后引用处记下的标题自动更新；同步块按源文稿当前的内容显示，步骤与状态由所在文稿决定，源被放入回收站时仍然显示，彻底删除前自动转为副本，也可以随时转为副本。发布的网站按文稿树嵌套显示侧栏。AI 通过新增的 MCP 工具（`get_tree`、`search_documents`、`get_backlinks`、`create_document`、`move_document`、`trash_document` 等）完成同样的操作。

## 1.0.0-rc.119

### Patch Changes

- f3f5f89: 文稿格式升级到版本 2，旧格式不再能直接打开：每份文稿的文件由 `lecture.json` 改名为 `index.pmd`（内容仍是 JSON，翻译在 `locales/<语言>/index.pmd`）；文稿记下自己在文稿树中的位置（`placement`），可以放在另一份文稿之下，没有设置的语言、插件、渲染端与讲授默认值从上级文稿和 `presmium.workspace.yaml` 新增的 `defaults:` 继承；`presmium.workspace.yaml` 不再列出 `documents:`，工作区中的每个 `index.pmd` 都是一份文稿，列表按文稿树排列。正文可以按 ID 引用其他文稿、页面或内容块，新增的同步块目前显示为占位。请在每个工作区或文稿目录运行 `presmium migrate`（先加 `--check` 查看要改什么），或在 Presmium Studio 首页点“升级”：它会重命名文件、补上位置、改写指向 `lecture.json` 的路径并删除 `documents:`，文稿自己的设置原样保留。新建单份文稿的项目类型改为 `presmium new --type document`（不再接受 `lecture`）。

## 1.0.0-rc.118

No changes in this release.

## 1.0.0-rc.117

### Patch Changes

- f316386: Automatically replace older workspace services after an upgrade, waiting for active work and lease cleanup; reconnect MCP relays to the current runtime without replaying edits.

## 1.0.0-rc.116

No changes in this release.

## 1.0.0-rc.115

### Minor Changes

- 955f6a6: Show desktop update discovery, download progress and restart actions in the app bar and launcher. Unify the macOS title bar with the existing app bar, preserving native window controls and background dragging. Keep workspace selection private to the launcher and constrain Studio's native bridge to window actions and signed application updates.

## 1.0.0-rc.114

No changes in this release.

## 1.0.0-rc.113

No changes in this release.

## 1.0.0-rc.112

No changes in this release.

## 1.0.0-rc.111

### Minor Changes

- 7ac9d71: Import Markdown and Word files or folders into editable documents from the workspace home page or CLI. Preserve one document per file, folder hierarchy, local images, cross-file links and exact original files; convert Word basic formatting and embedded images. Publish each workspace import as one reversible history change.

## 1.0.0-rc.110

No changes in this release.

## 1.0.0-rc.109

No changes in this release.

## 1.0.0-rc.108

No changes in this release.

## 1.0.0-rc.107

No changes in this release.

## 1.0.0-rc.106

No changes in this release.

## 1.0.0-rc.105

No changes in this release.

## 1.0.0-rc.104

No changes in this release.

## 1.0.0-rc.103

### Patch Changes

- 87af823: 动画等非文字内容块的悬浮工具栏不再显示无法提交的文字批注入口；通过内容块右上角的本步批注记录意见，正文选区保留原生文字批注。
  
  阅读与运行默认使用连续滚动的双栏视图，左侧动画、右侧对应步骤字幕，充分利用页面宽度；客户端状态准确报告 scrolly 视图。

## 1.0.0-rc.102

### Patch Changes

- 3b84588: Use compact desktop buttons and concise action labels, unify global settings, add configurable stdio/HTTP MCP connections with copyable AI setup instructions, and provide signed desktop update discovery, download and confirmed installation. Open Studio through a lightweight entry, retain configuration and local addresses, reuse a live workspace, and hand off a consistent startup screen only when the document list is ready. Keep generated desktop resources replaceable on repeated builds.

## 1.0.0-rc.101

No changes in this release.

## 1.0.0-rc.100

No changes in this release.

## 1.0.0-rc.99

No changes in this release.

## 1.0.0-rc.98

No changes in this release.

## 1.0.0-rc.97

No changes in this release.

## 1.0.0-rc.96

No changes in this release.

## 1.0.0-rc.95

No changes in this release.

## 1.0.0-rc.94

### Patch Changes

- 58b020f: 统一应用顶栏、文稿与视频制作工具栏和面板标题的尺寸、对齐及容器响应式布局。MCP 操作在既有顶栏显示紧凑状态，并定位、高亮实际操作的页面与元素；手动操作可暂停跟随。

  修复 macOS 桌面版内置 Node 的 JIT 与原生扩展签名权限，补充启动诊断和签名后的运行检查；应用通过输入管道管理 Studio 生命周期，macOS 强制退出时清理后台服务。

## 1.0.0-rc.93

No changes in this release.

## 1.0.0-rc.92

No changes in this release.

## 1.0.0-rc.91

### Patch Changes

- Retain native capture evidence with browser source, document code bundle and a per-request manifest. Reject incompatible backward and timed captures with usable recovery calls, and complete preview review before freezing and exporting a narrated animation.

## 1.0.0-rc.90

No changes in this release.

## 1.0.0-rc.89

No changes in this release.

## 1.0.0-rc.88

No changes in this release.

## 1.0.0-rc.87

No changes in this release.

## 1.0.0-rc.86

No changes in this release.

## 1.0.0-rc.85

### Patch Changes

- Allow captions to be hidden for a document, page or step while preserving narration, cached voiceover and timing. Apply the same visibility to presentation previews, playback, burned video, translated subtitle files and production caption tracks.

  Start Re-Search on the complete still cover, with opening-page captions hidden and body captions retained.

## 1.0.0-rc.84

No changes in this release.

## 1.0.0-rc.83

No changes in this release.

## 1.0.0-rc.82

No changes in this release.

## 1.0.0-rc.81

### Patch Changes

- 修复 MCP 命令行默认列出的操作查询和权限分派工具无法调用或读取参数的问题，自动为精简入口与原始动作选择匹配的服务目录。

  在文件修改和媒体导入的参数说明中明确路径相对工作区根目录，包含文稿目录前缀，并区分文稿内的场景实现路径，避免因路径基准不清而触发范围拒绝。
- Start or reuse a ready authoring workspace before MCP initialization, share its host across local clients, and release owned resources on disconnect. Studio can reuse the local host, including authenticated preview origins. Make compiler-only mode explicit and document the native MCP workflow in author guidance and generated projects.

## 1.0.0-rc.80

No changes in this release.

## 1.0.0-rc.79

No changes in this release.

## 1.0.0-rc.78

No changes in this release.

## 1.0.0-rc.77

No changes in this release.

## 1.0.0-rc.76

No changes in this release.

## 1.0.0-rc.75

No changes in this release.

## 1.0.0-rc.74

No changes in this release.

## 1.0.0-rc.73

No changes in this release.

## 1.0.0-rc.72

No changes in this release.

## 1.0.0-rc.71

No changes in this release.

## 1.0.0-rc.70

No changes in this release.

## 1.0.0-rc.69

No changes in this release.

## 1.0.0-rc.68

No changes in this release.

## 1.0.0-rc.67

No changes in this release.

## 1.0.0-rc.66

No changes in this release.

## 1.0.0-rc.65

No changes in this release.

## 1.0.0-rc.64

No changes in this release.

## 1.0.0-rc.63

### Patch Changes

- 06e3914: Pin voice-clone audio before Studio spending approval, reject changed or expired preparation without retraining, and release prepared inputs after rejection or cancellation without adding model tools or arguments.

## 1.0.0-rc.62

### Patch Changes

- 1cfad6a: Accept temporary audio uploads directly as voice-clone samples and recorded consent, without importing canonical assets. Reuse the existing clone owner, 10 MiB limit, frozen input bytes, source checks and spending approval; preserve workspace file paths and canonical import review.

## 1.0.0-rc.61

No changes in this release.

## 1.0.0-rc.60

### Patch Changes

- 9b9746b: Allow MCP clients to upload local images and audio outside model context, then import them through the existing approved media transaction. Support file selection, SDK uploads and authenticated proxy prefixes with bounded, expiring, write-once references.

## 1.0.0-rc.59

No changes in this release.

## 1.0.0-rc.58

### Patch Changes

- 1e724c7: 通过现有 MCP 制作草稿操作读取与丢弃手工转写校对，沿用原生草稿存储和转写采用流程；保护组词、存储失败、跨窗口新输入与延迟保存结果。

## 1.0.0-rc.57

No changes in this release.

## 1.0.0-rc.56

### Patch Changes

- b29fd08: 支持通过现有 MCP 讲稿编辑工具准确删除整块讲稿，并在原子事务中调整步骤的完整讲稿顺序。上下文提供限量且对齐的稳定讲稿 ID，保留共享内容与并发编辑保护，同时继续缩减默认工具说明。

## 1.0.0-rc.55

### Patch Changes

- a0a0e0b: Inspect, read and explicitly discard native pending voice choices and individual media clip proposals through the existing editor action. Keep sibling inputs, synchronize open forms after confirmed local retirement and retain input when storage, source or composition guards refuse the operation. Make existing approvals reachable inside modal and nested dialogs without weakening their focus boundary.

## 1.0.0-rc.54

### Patch Changes

- 0b1348a: Restore new text and place-comment drafts and discard active comment inputs through the existing editor action. Ordinary restore selects the native target internally, returns compact feedback and preserves prior branches. Prefer direct common tools in operation search. Hide transport-owned source and connection fields from ordinary editor discovery. Keep asynchronous browser status receipts as compact as immediate completion, with full details available explicitly. Keep comment forms open while answering approvals, retain newer input across cancellation and storage failures, and allow explicit local draft reads when saved JSON is invalid.

## 1.0.0-rc.53

### Patch Changes

- f992607: Inspect, read and explicitly discard native step timing, caption timing and recording range drafts through the existing compact editor action. Discovery omits input values; discard synchronizes open fields without saving the document, and retains proposals when storage, source or input guards fail.

## 1.0.0-rc.52

No changes in this release.

## 1.0.0-rc.51

### Patch Changes

- 0f6dfc8: Control Studio home and document navigation through the existing editor action, with compact request handles and window observations. Preserve native body saves and recording range drafts across navigation; reject interrupted, stale or unauthorized requests without replay.

## 1.0.0-rc.50

No changes in this release.

## 1.0.0-rc.49

### Patch Changes

- 69077db: Recover native body drafts through the existing compact editor action: bounded metadata and explicit fragment reads, preserved recovery branches, confirmed discard, and source-pinned retry with cancellation and conflict guards.

## 1.0.0-rc.48

No changes in this release.

## 1.0.0-rc.47

### Patch Changes

- 93de973: Expose the workspace Changes panel through bounded MCP operations with minimal commit/discard arguments. Share the Web transaction, freeze approved commit content before confirmation, preserve unrelated staging and restore both selected files and index on discard. Reject stale state, unsafe file substitutions and invalid documents.

## 1.0.0-rc.46

### Patch Changes

- 910362b: Expose bounded current-file discovery and raw text reads through MCP, with owner-authorized text transactions and invalid-document repair. Keep file versions, approval checks and source readback on the server, preserve native scope/review rules, bound error responses, and expose usable document templates through existing project capabilities.

## 1.0.0-rc.45

### Patch Changes

- 54141d9: Expose bounded workspace review summaries, file diffs and accept/reject/checkpoint actions to external owner MCP clients. Bind approval to the exact candidate tree, publish immutable reviewed bytes and recheck after waiting for editor flush and workspace locks. Keep document assistants from approving their own changes.

## 1.0.0-rc.44

### Patch Changes

- f0a5f16: Reuse native Studio view, editor history and recording controls through the compact MCP action interface, with exact pending-request cancellation and required-review enforcement. Share production enablement and owner-authorized voice training with canonical document and speech services.

## 1.0.0-rc.43

### Patch Changes

- e8932fb: Expose speech configuration status and credential changes through MCP using the same settings instance and canonical parameter schema as Web. Restrict operator settings to workspace owner credentials, retain write approval and revision checks, and keep secret values write-only.

## 1.0.0-rc.42

No changes in this release.

## 1.0.0-rc.41

### Patch Changes

- 5940bf2: Reduce the default external MCP catalog to common editing tools and permission-specific operation dispatchers. Generate argument discovery from canonical schemas, omit unreachable definitions, and return concise save receipts with opt-in details. Add current editor context, exact narration editing, single-call semantic actions and browser action acknowledgements while preserving authorization and DeepSeek Harness candidate review routing.

## 1.0.0-rc.40

No changes in this release.

## 1.0.0-rc.39

No changes in this release.

## 1.0.0-rc.38

No changes in this release.

## 1.0.0-rc.37

No changes in this release.

## 1.0.0-rc.36

No changes in this release.

## 1.0.0-rc.35

No changes in this release.

## 1.0.0-rc.34

### Minor Changes

- 02a24d7: 统一编译器与查看器的条件导出解析，修复分步执行超时后的重试；移除旧 Markdown 指令与角色适配接口，将动画定义规则归入动画插件，并将工作台的编辑器生命周期与制作动作分离为独立控制器。

## 1.0.0-rc.33

No changes in this release.

## 1.0.0-rc.32

No changes in this release.

## 1.0.0-rc.31

### Patch Changes

- d2f07d1: Edit each step's script as native content blocks with insertion, deletion, merging and shared undo history.
  Keep saved script references, shared cues and production settings consistent with these edits.

## 1.0.0-rc.30

### Patch Changes

- fecb9ab: Captions have a size for the whole document: `production.captions.scale` (0.7 to 1.6, default 1) multiplies the presentation's caption overlay and the captions burned into an exported lecture video, and Video Production's Captions tab sets it with **Caption size** / “字幕大小” (70% to 160% in steps of 10%). Burned captions are now about 60 px on a 1080p frame at the default size.
- 0447441: Add `presmium voiceover` (report what generating a document's voiceover would do, generate the missing sentences in-process with `--yes`, set the default voice with `--voice`, delete unused speech cache with `--prune`), `presmium speech key set|clear|status` (the Volcengine speech key in the workspace's operator settings) and `presmium script export|import` (the narration as one Markdown file to polish and back).

## 1.0.0-rc.29

No changes in this release.

## 1.0.0-rc.28

### Patch Changes

- 4edc156: 批注锚点支持稳定的位置 `{ blockId, stepId }`（省略 `stepId` 表示整块）。工作台的动画、图表预览工具栏可对整个内容块或某一步新建批注，批注栏按文档顺序标注步骤；位置批注与文本批注共用同一套草稿备份、回复、解决与权限。块或步骤变化时，步骤失效的锚点降为块级，块失效才变为无锚点线程。MCP 的作者动作、语言服务器的页面归属与 JSON Schema 同步支持两种锚点。独立的批注编辑器（草稿预览与位置批注）改用设计令牌，暗色下不再显示成亮色输入框。

## 1.0.0-rc.27

No changes in this release.

## 1.0.0-rc.26

### Patch Changes

- 2658af1: Allow `presmium studio --host 0.0.0.0` to listen on all local IPv4 network interfaces, with HTTP and WebSocket forwarding, reachable preview addresses, and browser-safe UUID generation on LAN HTTP pages.

## 1.0.0-rc.25

### Patch Changes

- 6933f96: Remove the black-cat mascot and its animations from Studio, and stop showing the transient "AI is changing the document" notice. Export progress and changed-block highlighting continue without a mascot sprite, walking trail, conversation slot, or settings entry.

## 1.0.0-rc.24

No changes in this release.

## 1.0.0-rc.23

No changes in this release.

## 1.0.0-rc.22

No changes in this release.

## 1.0.0-rc.21

No changes in this release.

## 1.0.0-rc.20

No changes in this release.

## 1.0.0-rc.19

No changes in this release.

## 1.0.0-rc.18

### Patch Changes

- 54f0896: `presmium serve` and site builds find the fonts' licenses when Presmium is installed globally with pnpm (`pnpm add -g @lincyaw/presmium`): the viewer app no longer fails with "Cannot find module '@fontsource/ibm-plex-mono/LICENSE'".

## 1.0.0-rc.17

No changes in this release.

## 1.0.0-rc.16

### Minor Changes

- 3d19daf: AI tools connect to Presmium with one command. `presmium mcp` serves MCP on stdio and relays to the Presmium Studio or `presmium serve` running for the project, reading their port and access token from the state file again whenever they start anew; with neither running it compiles the document itself. A new project has a `.mcp.json` for Claude Code and starts with a first commit, and its README and AGENTS.md say how to connect. On connecting, the server's instructions give the order of work with the tools that host offers.
  
  `capture_slides` takes pictures of a page's steps as the presentation shows them, as PNG images: each step's rest frame, moments into its animation (`at`), and the boxes of elements a CSS selector `measure`s. With `arrive: 'backward'` each step is reached from the step after it, as a presenter going back does. `capture_reading` takes a page of the reading version at a window width, and `capture_overview` every page at once, as a directory of frames in reading order and sheets of labelled thumbnails. The workspace service draws them in a headless browser through the viewer's capture hook, which drives the step clock exclusively (`StepClockDriver.exclusive`), so a picture is the same however often it is taken.
  
  A write that needs the author's approval fails at once with `approval-unavailable` when no Presmium window is open to ask, instead of waiting and reporting a refusal; `presmium serve --allow` allows kinds without asking, as `presmium dev --allow` does. `plan_document_change` and `apply_document_change` no longer return the whole document. A document whose code can't be bundled reports why as a `presmium.preview.code` diagnostic. Servers remove their state file when they stop. A preview in the workbench posts its messages only to the workbench's own origin, without a console warning for each other allowed origin. `presmium skills install --update` replaces skills an earlier Presmium installed.

### Patch Changes

- a76bea9: `capture_slides` and `capture_overview` take `captions: false` to picture the whole slide without the captions drawn over it, and give each frame's narration as text; an overview also writes `narration.md` beside its pictures. A presentation opened with `?captions=off` starts with its captions off.
- 3d19daf: A scene or component file that does not compile fails alone: the document's code is still bundled, the part that loads the file shows its failure (the file, the line and the bundler's reason) as a component failing at run time does, and every other page previews and presents. Each such file is a `presmium.preview.code` diagnostic, and `presmium check` (and MCP `check_document`) now bundles the document's code and reports each file that does not bundle as an error with its file and line, also in a project whose own package.json depends only on `@lincyaw/presmium`. `presmium build` reports them too. Renderers can check a document (`Renderer.check`), run with the document's checks.

## 1.0.0-rc.15

No changes in this release.

## 1.0.0-rc.14

### Patch Changes

- eb70da8: A site's template homepage can play its presentations well. A presentation in a frame tells the embedding page when its scene is drawn and what its lecture is doing (`presmium:state` messages), and `@lincyaw/presmium/site` gives templates `prefetchPresentation` and `whenPresentationReady`; the site data lists each document's presentation (`slides`), also under `presmium serve` before a document is compiled; the theme's stylesheets are linked in the template's head. Where a browser refuses to autoplay, the large Play button is the design system's `PmIconButton variant="overlay"`.
  
  Images are encoded as WebP where they are published (document media, and images scenes and templates import), cached by their content in `.presmium/images/`, before the offline service worker lists the files; nothing is renamed afterwards. A presentation preloads what Vite's build records its scenes and plugins load. A site's presentations name the site's viewer app directly (`appBase`). `presmium serve` answers a lecture's audio with 304 from the file's known hash without reading it, and streams it with byte ranges otherwise. The stale-deploy reload waits until the page is online and reloads at most once in 30 seconds.
- 5c57e92: A page or presentation downloads about half the JavaScript before it shows anything (the promo film's presentation: 526 KB to 295 KB gzipped, 67 to 47 requests before its first scene). The kernel and host declare their modules free of side effects, so a page no longer carries JSON Schema validation, JSON patches, the HTML parser or Radix's menus and radio groups it does not use; the workbench's preview protocol loads only in an embedded page; the HTML parser for HTML written in Markdown, the parsers of code outputs, the HTML writer of highlighted code and the animation between code variants load when a document uses them (before the first render, so the server's render and the browser's agree); a lecture's video encoders load with the first recording; and what every page runs first is one file instead of dozens.

## 1.0.0-rc.13

No changes in this release.

## 1.0.0-rc.12

No changes in this release.

## 1.0.0-rc.11

No changes in this release.

## 1.0.0-rc.10

No changes in this release.

## 1.0.0-rc.9

### Patch Changes

- fcaaa81: A page cached from before a new deployment, whose app version the deployment removed, loads again once from the network instead of staying on "Loading the animation…" with its scripts and scenes failing to load.

## 1.0.0-rc.8

No changes in this release.

## 1.0.0-rc.7

No changes in this release.

## 1.0.0-rc.6

No changes in this release.

## 1.0.0-rc.5

### Patch Changes

- e1fcfaf: Pages of `presmium serve` may be framed by the site itself, so a home page that plays a document's presentation in a frame works in the preview as it does in the built site.

## 1.0.0-rc.4

No changes in this release.

## 1.0.0-rc.3

No changes in this release.

## 1.0.0-rc.2

No changes in this release.

## 1.0.0-rc.1

### Major Changes

- afda9e9: The slides no longer use Slidev. They are the viewer's own slides page: each section a slide on a canvas of a fixed size (980 wide and 16:9 unless `renderers.slides` says otherwise), drawn in the Book layout and scaled as a whole, from the same prebuilt viewer app as the web form. A section's `{hints} slides:` takes `layout` (`default`, `cover`, `center`, `full`), `class` and `zoom`.
  
  - `presmium build --to slides` takes about 2 s for a lecture; `presmium dev --to slides` and the workbench's slides preview are the viewer's page with `?form=slides` (a switch from the document to the slides in the workbench takes about 0.15 s), and an edit reaches the slide as the sections it changed.
  - The exports print that page in Chromium (`playwright-chromium`, an optional peer of `@lincyaw/render-slides`): `pdf`, `png` (a picture of each slide, or of each step) and `pptx` (a picture of each slide, its narration as the speaker notes, with `pptxgenjs`). `presmium-export` and `presmium-diff` use them; `presmium-export` no longer takes `--wait`, since the page tells when it is ready.
  - The exporters' context builds a renderer's output (`ExportContext.build`, in place of `prepare`) and carries the asker's `options`; the compiler's `exportDocument` runs an exporter, for the workspace's jobs and for the command line.
  - Removed: `@lincyaw/addon-core` (the slides' host adapter; a headmatter that still lists it compiles, with a note), every plugin's `setup/` and Slidev layers, the plugins' `vitePlugins` (a plugin's `vite.config.ts` gives the viewer app's build its Vite plugins and Vue's `isCustomElement`), `Renderer.prepare`, `RenderContext.vitePlugins`, the host's `PmStepScope`, the kernel's `servedAssets`, `prebundleDependencies`, `warmDevPage` and `linkBrowserDependencies`, the publish addon's PWA build of the slides, and the slides' themes.
  - The presenter draws on the slides (`d`, or the pen in the presentation's bar: four inks, the eraser, undo, clear) with drauu: each slide's drawing is shared between the presenter's and the audience's windows and the classroom, and kept in the document's `.presmium/drawings/` while a server serves the page (`@lincyaw/addon-stage`). Viewer plugins can put layers on each slide (`scope: 'slide'`) and controls in the presentation's bar (`scope: 'bar'`).
  - A runnable code block can be edited in place before it runs (CodeMirror 6, loaded the first time a block is edited; Mod-Enter runs), and restored, in the pages and the slides alike.

### Minor Changes

- 6a2db7b: Add source-versioned local audio imports that commit original binary files and canonical asset declarations atomically, with rollback and undo/redo. Retain a bounded canonical asset title for selection and production labels while assigning file paths independently. Inspect unused declared assets directly, then explicitly save non-destructive clip ranges, offsets, gain and mute against a confirmed production plan. Keep narration and captions unchanged, and reject unsupported media and paths.
- f8606cc: Reuse up to two loaded web preview windows when switching lectures. Inactive previews unmount document components, stop their runtime and control stream, and expire after two minutes. Resume refreshes the published IR without reloading JavaScript. Unsupported previews, changed runtime configurations, and plugins without an explicit restartable lifecycle fall back to reloading.
  
  Add optional preview activity commands and acknowledgements. Browser module packages must opt in with `presmium.preview.restartable` and kernel plugins with `PluginDefinition.restartable`, promising complete disposal followed by setup in the same window. Core and content opt in; other sources default to reloading.
  
  Validate unchanged IR snapshots with ETags and reuse a bounded cache of parsed workbench IR, avoiding repeated transfers and parsing while still checking the current revision on each request.
  
  Coalesce concurrent IR reads, revalidate saves that arrive during an earlier read, and memoize pure Markdown HAST within a bounded cache. Mounted components and background resources are never retained by this data cache.
- 39506bf: Read canonical authoring entities and fields through version-bound outlines and complete JSON fragments that fit the agent tool-result budget. HTTP and MCP share the same reader, source checks and permissions; the full SDK document response remains unchanged.
- ae6b2a0: Heavy outputs are compile jobs, as in Overleaf: the author or the AI starts them, sees their progress and log, and opens, plays or downloads their files.
  
  - `@lincyaw/kernel`: `PresmiumNodePlugin.exporters` (`Exporter`, `ExportContext`, `ExportOutput`); `RenderContext.log`; the jobs' types (`OutputTarget`, `CompileJob`, `JobFile`, `JobsAnswer`) and `OutputJobs`, the hosts' interface; `forEachLine` in `@lincyaw/kernel/node`.
  - `@lincyaw/compiler`: `BuildOptions.base` and `log`; `availableRenderers` and `documentExporters`; `serveDirectory` serves files through `send` (ranges, validators, conditional requests), with `?download` attachments and `origins` (CORS).
  - `@lincyaw/render-slides`: the slides as PDF or PowerPoint (`pdf`, `pptx`), for any document with the slides form; the Slidev build's output goes to the job's log.
  - `@lincyaw/addon-lecture`: the lecture as a video (`video`), with its captions and the frames' progress; `exportVideo` reports captions with their language.
  - `@lincyaw/addon-publish`: `presmium-export --format pptx`; its tools' output can go to a log, and a signal stops them.
  - `@lincyaw/workspace`: the jobs, one at a time, their files below `/__outputs/`, a revision made once; the `jobs`, `jobs/cancel` and `jobs/events` routes; the server host's `build` runs as jobs.
  - `@lincyaw/server`, `@lincyaw/mcp`: `ServerHost.jobs`; MCP `build` starts jobs (renderers and exports, `wait`), `get_builds` lists them.
  - `@lincyaw/workbench`: the Export pane; `@lincyaw/dsh` proxies the job routes and tells the AI about them; `@lincyaw/design`: the `export`, `download`, `video`, `website` and `notebook` icons.
- 034204d: Add source-bound component base/step parameter changes, step override reset and existing Definition selection through shared pure rules and the existing authoring plans, transactions and receipts. Preserve unknown values, validate complete inherited parameters, and read large impact lists in bounded pages. HTTP authoring actions use trusted editor origin; MCP retains agent review and permissions. Independent implementation copies remain unavailable.
- 4634709: Share canonical and workspace audio inspection and imports between Web and agent hosts. Import permitted same-document workspace files through the existing atomic binary transaction with exact source, file digest and length checks, a read-only inspection receipt that supplies those file fields without inventing an asset identity, trusted history origin, required-review enforcement and saved-file verification. Retain one bounded receipt owner and close pending reads and media probes with the workspace service.
- 21b2143: Keep document authoring independent from presentation and video controls, with every chapter visible in one continuous authoring canvas. Restore ordinary BlockNote paragraph, list and formatting edits; make toolbar undo use the editor's own history before saved source revisions, retain stable page identities during native title edits, and preserve confirmed source bindings when restoring deleted simple blocks. Keep newer input explicit across delayed save acknowledgements and return completed writes only to their original preview instance. Retain drafts while a preview is inactive and do not replay request replies after a new handshake.
  
  Keep author tools within desktop and touch viewports, avoid covering selections with formatting or comment tools, expose only formatting that survives Markdown persistence, preserve source text when showing comment pins, and allow only clipboard writing for explicitly requested draft copies. Refresh document context after author operations so newly created documents can be selected immediately. The separate compilation and video workspaces remain subsequent work.
- e924bb7: Resolve document, section and step production voice settings by stable step identity, including explicit no-voice overrides. Derive minimum holds and explicit step trailing pauses from Production while retaining existing valid speech cache entries.
  
  Refuse lecture generation when declared media mixing or step pauses inside an advancing narration clip cannot be represented faithfully. Remove the old playback-track transcript editing and resynthesis routes and controls, which bypassed canonical document transactions. Captions remain available for reading and seeking; video authoring must use the versioned document model.
- 51de911: Show canonical narration as step captions in presentations without requiring speech configuration or generating audio and estimated timing. Share a token-based caption surface, give loaded timed-caption players explicit display ownership, and preserve current step captions when no real cached audio is available.
- 8e0c72f: Render animations and components inside the native document editor using isolated read-only block hosts. Load visible blocks without additional event streams, match saved source and runtime snapshots, and refresh when project code changes. Preserve native text selection and editing, provide direct runtime interaction and step-linked native caption/script editing, and share compact/touch controls and preview states through the design system.
- 637030d: Add versioned teaching-document JSON submissions with shared schema and reference validation, atomic document and project-file history, and source events independent of runtime compilation. Keep native editor drafts through delayed save receipts, offline reloads and document switches.
- 70ffb60: Support operator-defined JupyterHub environment profiles in document IR. Explicit browser execution starts or reuses the current user's named server through the existing authenticated Jupyter proxy, keeping credentials on the server.
- f459728: Persist explicit step-relative caption times against the original typed narration and actual audio/timing basis. Share validated manual caption groups and gaps between the production plan, Web playback, VTT and video burn-in. Provide a Video-only line-break timing form and compact caption.timing.set/reset actions through the existing source-bound authoring transaction. Retain stale proposals without applying them to changed scripts or media, preserve later form input, and require explicit review before rebinding old times. Keep Doc controls, audio bytes, narration, cue times and word-alignment provenance unchanged.
- 3bd1372: Expose canonical document read, preflight and apply over MCP through the same versioned transaction as Web. Preserve atomic text-file changes, identity, locks, rollback and history, and return saved-source verification and structured failures. Keep authoring independent of compilation and advertise unsupported stdio, required-review and retry scopes accurately.
- 0cb1421: Share workspace transcription tasks, bounded durable task discovery and typed adoption with MCP and the Studio proxy. Resolve real Node speech/audio capabilities without compiling scenes, preserve exact source bindings, inject spending confirmation and agent origin through trusted host paths, and retain the same task instance across plugin remounts. Normalize text-only transcription results into stable segments without inventing timestamps.
- 5a51d3b: Animations on the steps and on the lecture's time. The new plugin `@lincyaw/addon-motion` adds `{scene}`: a timeline of the document's `scenes/` written with GSAP, Anime.js, Motion, Three.js or Remotion, cut into steps by `:durations:`. The host gains the time in a step (`useStepTime`, driven by the page or by a lecture through `STEP_CLOCK`) and components' named actions (`useActions`), which replay the `click` of a lecture. A component node can declare `durations`, and a synthesized lecture stays on a step until its animations have played. `presmium-lecture export` draws the animations frame by frame at 30 frames a second by default, adds a WebVTT subtitle track for each language of the captions and writes them next to the video, and `--burn <language>` draws the captions on the picture. The guidance cursor glides on the step's time, so videos show it moving. Inside a slide, the slides host's `useCursor` gives that slide and its clicks, so a preview of the next slide stays settled. The renderers give a component node's `durations` to its component as the prop `durations`.
- 2f6efe1: Add page renaming and peer-page movement with a pending-edit barrier, stable page identities and source-version confirmation. Expose the compiler's actual Unicode page-target capability independently of authored metadata. Preserve interrupted script composition as a recoverable draft requiring review. Keep workbench runtime and request failures readable and contribute them to the existing document diagnostics without credentials.
- 4cb9a17: Support canonical local audio MediaClips with real inspected asset identity, non-destructive trim ranges, gain and independent mute. Place clips only inside confirmed steps, mix them with exact cached speech through the shared playback/export plan, and expose source-bound AssetID inspection and plan-bound media reads. Reject unsupported video, recording, shared and remote inputs explicitly; this does not add binary import or media editing UI.
- b4e1194: Expose source and runtime-bound production plans with stable page, step and narration identities, real cache media, confirmed or estimated ranges, and immutable plan identifiers that include word timings. Reuse the existing lecture timeline for playback and export, support explicit silent and zero-narration plans without a speech provider, preserve the final pause, and report unsupported or incomplete plans without generating speech.
- 8008b64: Expose source and plan-bound controls and observable positions from the existing lecture player through the public host service and preview bridge. Pause before seeking, wait for real picture preparation before acknowledging, preserve the clock on repeated loads of the same plan, and reject superseded requests without starting playback. Confirmed silent plans use the existing clock; estimated plans remain unavailable for playback.
- 6d9ae73: Derive, watch, validate and publish per-step media resources from the canonical parameters. Keep video, audio, poster, caption and animation step overrides aligned with their published URLs when navigating in any order.
- 672d5e5: Unify the viewer, web shell, host and plugin components on React with external stores and shared React modules. Replace the Vue runtime and component sources, including generated plugin projects and examples.
  
  Add a lazy BlockNote body editor with source-preserving MyST saves and explicit narration blocks. Text pages, animation blocks and step narration share the preview protocol; narration timing and animation step navigation remain available during presentation.
- 5f4e718: Authorize embedded document animation playback from the first render through a request-bound parent handshake. Preserve the existing animation clock while rejecting cancelled, expired and prior-load grants, and guard animation starts and frames against late work after pause.
- 50da8b8: Remove the unregistered YAML voice-settings writer and its unused client methods and contracts. Canonical Production voice changes continue through the validated lecture.json document transaction; active voice resolution and runtime overrides remain available.
- 6e3efc5: Share media-clip preflight, canonical changes and saved-source verification between Web and MCP. Read the real cache-only production plan without compiling or synthesizing, validate actual audio ranges against confirmed step duration, and apply clip additions, updates or removals through the existing source CAS, locks, history and bounded receipts. Agent changes retain trusted origin and required-review checks; removal remains available to repair references when production services or a current plan are unavailable.
- 43f2efd: Share canonical page duplication between Web and MCP. Add a source-bound semantic preflight with a compact target/count/planId/digest summary and a by-plan apply that uses the existing exact candidate, transaction and receipt owner. Read complete candidates and copied-ID mappings through optional scoped resources instead of echoing document JSON through model arguments. Preserve shared assets/definitions, opaque plugin data, original comments, authoring CAS, bounded plans/receipts, review gates and Undo history; no compilation or model request is needed.
- 445390b: Share one voiceover intent and task owner between Workspace HTTP and MCP. Add source/IR-bound status, process-local job discovery, idempotent starts, monotonic task sequence and cancellation that remains readable without compiling or loading providers. Compiled remounts borrow the Workspace owner; standalone Web servers use the same coordinator and close their own work.
  
  Expose real voice audition through an expiring quote and bounded binary audio resources instead of putting data URIs in MCP text. Track auditions during shutdown. Stop advertising the synchronous lecture_synthesize plugin tool; use the shared Workspace start_voiceover task API. The existing presmium-lecture export CLI remains unchanged.
- 27cdf8c: Keep zero-duration steps individually selectable by sending their stable identity to the existing production player. Restore the selected event boundary on load and navigation while preserving absolute time seeking, binding checks, cancellation and the real clock. While paused on a zero-duration step, select its own captions (or none); preserve real timed captions during playback and positive-duration cue transitions.
  
  Prevent a delayed page operation from mutating or clearing operation state in a document scope opened after its save barrier began.
- 672d5e5: Edit narration and captions for each presentation step in the workbench, with a choice of speaking during or after its animation. Save explicit step bindings in MyST, preserve drafts and source conflicts, and use the same timing for playback and video captions. Replace author role banners with compact icons and page/step references; add direct animation step buttons and a presentation step menu. Keep the current step while preparing or refreshing narration playback.
- 32a4ef8: Preserve structured code-reference repository overrides, original Git snapshot references and region highlights keyed by stable teaching step IDs. Re-resolve region positions against the actual source on compilation, and reject conflicting line-number and region owners.
  
  Allow native comment anchors on authored code text while keeping referenced code opaque. The same validation accepts these anchors in UI and agent document transactions.
- f4adb60: Use `lecture.json` as the sole authoring entry, with a versioned Presmium teaching-document schema shared by UI and agent changes. Validate stable identities, ownership, references, component parameters, production settings and native comment anchors before accepting changes.
  
  Lower typed rich text directly into derived runtime snapshots. Preserve complete reversible step states, explicit step identities, structured narration and plugin data. Old MyST entries require the one-time offline migration; they are no longer compiler inputs. Resolve structured code references through the existing anchor and Git services.
- 0cb1421: Add typed transcription adoption previews and atomic narration adoption through the existing document transaction. Bind candidates, stable steps, source versions and draft revisions; require explicit pronunciation/cue and shared-narration decisions, retain adoption provenance, and preserve unrelated production settings. Reuse authoring plan IDs, CAS, rollback and history while keeping agent review enforcement separate from the trusted editor route. Adoption does not recognize audio or generate voiceover.
- 3bd1372: Add shared, source-bound audio transcription task contracts and workspace HTTP adapters. Validate canonical audio bytes before an explicitly confirmed recognition request, retain immutable candidate revisions separately from narration, and persist cancellation intents so delayed requests cannot restart them. Keep known task queries and cancellation accessible when the editable JSON is invalid. Do not adopt scripts, synthesize voiceover, or expose recording controls implicitly.
- 3b2d1aa: Add source-versioned document, page and step voice settings with explicit inheritance, stable step bindings and real service capabilities. Expose provider-owned voice catalogues and exact-text preview quotes; synthesis requires explicit confirmation of the matching quote. Keep reads cache-only, retain valid cached fragments during partial failures, and bind generation and cancellation status to the requested source revision. These services prepare the separate video workflow; they do not add voice or caption controls to document editing.
- 0854838: 在视频制作中通过浏览器麦克风录制原音，停止后试听候选并明确保存为音频素材。录音与播放互斥，后台预览更新不会打断新录音；取消、切步、切文稿和失败回执保留已有候选并释放设备。同一原音在文稿撤消回原版本后也可再次保存，不采用失效回执。
- ae6b2a0: The workbench shows the web form in a prebuilt viewer, as a PDF viewer shows any PDF: no dev server per document.
  
  - `@lincyaw/web`: the viewer app (the web form's runtime with the workspace's plugins, built once into the user's cache and shared by every workspace) and each document's own code in a small bundle that imports Vue, Presmium's packages and the plugins' public subpaths through the app's import map. The workspace site serves them below `<base>__app/` (`SiteDevServer.app`); a document whose plugins bring Vite plugins of their own still goes to its dev server. A document's typography is our own stylesheet (`.pm-document`), the same on the site and in the viewer.
  - `@lincyaw/kernel`: `PresmiumNodePlugin.documentModules`, the virtual modules a plugin generates for each document, which the viewer takes from the document's bundle; `SiteDevServer.app`; `PREVIEW_APPEARANCE_PARAM` and `previewAppearance()`, so that a preview's first paint has the workbench's appearance.
  - `@lincyaw/addon-motion`: gives the document's scenes as a document module.
  - `@lincyaw/workspace`: `preview` answers the viewer's page once it is built (an opened document waits for it a while; a prefetch only starts it), else the dev server's.
  - `@lincyaw/workbench`: previews load with the workbench's appearance in their address.
  - `@lincyaw/viewer`: the page view's root has the `pm-document` class.
  - `@lincyaw/design`: `--pm-space-12`.
- 6e3efc5: Share source-bound voice capabilities and real catalogue discovery between Web and MCP without waiting for scene compilation. Preserve actual engine declarations, unsupported catalogues and provider errors; reject source changes during discovery and close outstanding reads with the workspace owner. Shared speech catalogue requests retain independent borrowers and abort their provider request only when the last borrower leaves. Proxy the shared clip preflight and voice capability routes through Studio.
- bc8c616: Allocate voice generation intents before sending requests, so cancellation can precede admission or arrive before the job response is delivered. Keep cancellation idempotent, reject reuse with different source or scope, and isolate adjacent intents. The workspace client cancels undelivered requests without needing a job ID, while completed exact cache entries remain intact.
- cc2e25e: Bind voice quotes, confirmed auditions and generation jobs to compiler-owned canonical document identity and saved source fingerprints. Reject stale source/runtime combinations before scheduling and adopting clips, and share per-document generation admission across overlapping scopes, auditions and explicit tools. Cancellation preserves completed exact-request cache entries; read-only renderers remain IR/cache-only.
- d54ddce: Volcengine speech synthesis 2.0 (`seed-tts-2.0`) with all of its voices, and cloned voices trained from the workbench.
  
  - The Volcengine engine bundles the full 2.0 voice list. With the account's IAM access key pair (`PRESMIUM_SPEECH_VOLCENGINE_ACCESS_KEY_ID`, `PRESMIUM_SPEECH_VOLCENGINE_SECRET_ACCESS_KEY`, optional `PRESMIUM_SPEECH_VOLCENGINE_PROJECT`) the list and the account's cloned voices come from the account through Volcengine's official SDK; the keys are passed to it explicitly and reach no other address.
  - Cloned voices synthesize on 2.0 (`seed-icl-2.0`), and a busy account answers 429 rather than a failure.
  - `SpeechService.cloneVoice` and `cloneStatus`, the owner routes `clone` and `clone/status`, and `presmium-speech clone`: the speaker's consent, with the recording of the statement, is registered in the operator directory before the sample is sent. Cloned voices still need `settings.presmium.speech.cloned: true`.
  - The workbench's voice dialog has **Clone a voice…**: record or choose the consent statement and a sample (converted to WAV in the browser), confirm the cost, follow the training, and use the voice.
- d0e13b5: The web form no longer uses VitePress. One prebuilt viewer (the web form's runtime with the plugins' browser parts, built once for a set of plugins and kept in the user's cache) shows every page: in the workbench, in `presmium dev` and `presmium serve`, and in a built site, whose pages it renders on the server first and then hydrates. A document is data beside it: its IR, its own code as a small bundle, its search index, its published files. Our own site shell replaces VitePress's: header and navigation, chapters, the page's sections, pager, footer, search (MiniSearch over the IR, Chinese tokenized), languages, light and dark, the phone layout, the workspace's home page and a 404 page; it is drawn with the design tokens only.
  
  - A build of one lecture's web form takes about 2 s instead of about 25 s, and a workspace site copies the viewer once below `_app/` for all its documents; the bytes are the same in any checkout.
  - `presmium dev` and `presmium serve` start no VitePress process; an edit reaches the page as the sections it changed, and the viewer renders only those again.
  - Plugins declare the files their browser code loads while it runs as `assets` (`RuntimeAssets`: served below the document's site path and copied into a built site); the browser code finds them with the host's `siteBase()`. A document's IR is served and built as `ir.json`, its revision in the `Presmium-Revision` header of a dev server.
  - Removed: the `@lincyaw/web/client` VitePress theme export and the per-document VitePress projects.
- 02bbab2: Keep the complete document visible, retain body and per-step script drafts across navigation and refresh, isolate save acknowledgements and jobs to their original target, and pause/rebuild playback on arbitrary step selection. Show actionable preview preparation and connection failures.
  
  Preserve readable prose in legacy documents as protected script blocks with the original step bindings; modern body-block projects keep explicit scripts in the step panel.
  
  Read existing voiceover without generating speech implicitly. Expose a truthful optional voice catalogue and exact-request cache lookup; unsupported or unavailable provider capabilities remain explicit.
- 447d24d: The workbench owns its keyboard. While presenting, Space plays or pauses the lecture (and still moves to the next step when there is nothing to play); in Video Production, Space plays or pauses and the left and right arrows select the previous or next step, also while the preview has the focus (preview frames with `presmium-keys=playback` send them as the `shortcut` commands `play-pause`, `previous` and `next`). Ctrl+S (⌘S) saves at once anywhere, fields included, instead of opening the browser's Save dialog (the `save` shortcut command from the preview). A click no longer makes Space press the clicked button again: `@lincyaw/kernel` exports `keyBelongsToTarget` and `watchFocusSource`, under which text fields, editors, open menus and dialogs keep every key, a control reached with the keyboard keeps the keys it uses, and a clicked control gives Space and the arrows to the page. A viewer plugin's action now runs before the built-in action on the same key. The keys are listed as fixed rows in Settings → Keyboard Shortcuts.

### Patch Changes

- 0e2d705: The workbench's assistant is told what the system is instead of what to do, and the author's comments reach it as the author's own words.
  
  - `@lincyaw/kernel`: The preview protocol's `flash` command makes blocks (or sections) blink three times, the first brought into view; a reader who asks for less motion sees a steady tint instead. Pages list it among their capabilities.
  - `@lincyaw/workbench`: When a turn of the AI's changes stands (waiting for the author's review, or accepted), the blocks it changed blink on the document, found from the review's diffs and the IR's source positions, once the preview shows that revision (`changedPlaces`).
  - `@lincyaw/workbench`: Sent comments are quoted one by one with their place, the section's title and the passage as readers see them ("I left a comment on the document: …"), instead of an order to revise the document; a question in a comment is answered, not turned into an edit. Messages to the AI name no source file or line: the source ranges are in the agent's document context (comment N is the focus `comment-N`).
  - `@lincyaw/dsh`:
    - The guide describes what is where (documents, entries, other files, paths relative to the workspace root, the workspace's own AGENTS.md), what the agent answers for (what the author asks and no more; the author reviews the changes) and what each tool tells (the preview recompiles on save, the diagnostics are the latest save's, the sandbox writes only inside the workspace).
    - The document context adds the entry's path, the forms, the plugins, the files of the document's directory and the workspace's other documents, and gives the focus with source paths relative to the workspace root. The author's position is taken once a turn, and browser feedback lists windows only when they report a failure or a live run, so the author's scrolling no longer sends the whole context again at every step.
    - The `创作` preset says who the author is (a teacher who may know no code and sees only the document) and how to speak to them: in the terms of what readers see, without files, paths, syntax, commands, tools, the sandbox or git. The presentation principles moved to the `presmium-author` skill, loaded when content is written; the preset no longer offers schedules, goals, subagents or file cards (`present`).
    - The conversation no longer shows the changed-files and delivery cards (`ui-deliverables` is off), nor tells the model to link every file its reply names: the author sees no files, and the changed blocks blink on the document instead.
- 05448a8: Add bounded, source-bound browser client actions over Studio's shared connection. MCP reads actual client state, requests explicit source flush, stable step selection or existing playback controls, and reads browser acknowledgements without treating request admission as completion. Unsupported recording and draft actions stay unavailable.
- 219bf74: 原生文稿尚未编译时也能报告工作台异常和请求失败，供 Web 与 MCP 读取。作者窗口反馈保留观察时的保存基线，并按窗口与成员独立恢复。
- 2744156: Unify document authoring around body blocks, generated content with source/preview views, and step narration. Edit a generated block's own code or MyST configuration without replacing its animation. Keep drafts across view changes and code reloads, report syntax errors and version conflicts, and retain the selected step.
  
  New animation blocks create independent source files and document references in one versioned transaction. Failed transactions restore files and the Git index; one undo removes both related changes.
- 01b7cee: Resolve installed dependencies with browser import conditions, prebundle CommonJS entries, and keep native ES modules in their package scope. This prevents Slidev's dependency exclusions from leaving unresolved package-private imports in generated chunks.
  
  Reuse each installed package's resolved optimization graph across live saves while linking every output root independently.
- 01b7cee: Expose bounded browser execution feedback through the existing status registry: recent results, errors, final values and session resets, with section and block IDs when available. Request source and binary payloads are omitted.
- 588f751: Compile translated documents from canonical locale directories using the same TeachingDocument validator and their own project paths. Remove YAML/frontmatter translation reads and inherited source metadata. Expose a stable content digest that excludes translation bookkeeping and JSON formatting, and retain document descriptions used by published sites.
- 2645ab9: Use step-bound Narration in lecture.json as the only lecture script source. Remove the external Markdown script reader and its rendering and voice exceptions. Reject the retired script configuration in document metadata, host headmatter and workspace settings with an explicit diagnostic; existing matching speech caches remain usable.
- bf8efbd: Share canonical page creation, rename, move and deletion rules between native Web editing and compact MCP preflight/apply actions. Preserve stable IDs, native creation Undo, versioned impact confirmation, retained narration references, scoped history and verified transaction receipts without compiling or adding a writer.
- 9a92214: Validate table column widths against the logical grid, including cells that span from earlier rows. Accept valid row and column merges while rejecting overlaps and spans outside the authored table bounds.
- b81637f: 为可选云端宿主公开文稿变更校验和 workbench 组件入口。工作区客户端支持注入认证传输与明确的宿主能力，读者使用只读编辑器，未接入的诊断和生产服务隐藏对应入口；本地省略能力时保持完整功能。历史显示真实作者，窄屏切换时正确收起导航。
- ce7b9b3: Share canonical comment and voice authoring rules through source-bound compact MCP plans and the existing authoring transaction. Expose the trusted workspace member, preserve native editors for non-body changes, and synchronize canonical discussions before native snapshots.
- 12a1172: Draw preview selection outlines inside their blocks so slide clipping does not remove the left edge. Reduce the floating selection toolbar to one comment icon while retaining the comment form and keyboard dismissal. Text editing remains on the document and AI requests use the chat or comments.
- bc6c78b: Restore or discard exact component-property drafts through the existing browser request/receipt owner. Protect the author's current strict backup, fork before recovery, preserve unselected origins, and refuse pending/session-only/IME targets. Separate comment and component backup notifications while keeping legacy and foreign-owner changes observable; draft actions do not apply canonical parameters.
- 8b0a084: Explicitly inspect and read source-bound component-property drafts through the existing browser request and receipt channel. Keep passive state free of draft values, preserve latest session input after backup failure, and bound metadata and exact Unicode JSON fragments without exposing baselines or enabling draft mutation.
- 05fa463: Make public parameter fields honor combined and independent-schema read-only constraints while preserving editable incomplete union drafts and their original data.
- 3223233: Expose local schema-declared parameter access and inherited read-only annotations for shared authoring actions, using a public schema accessor without changing canonical validation or authored JSON.
- 3927612: Add controlled public schema parameter fields using existing Presmium controls and the shared document validator, preserving unknown data and unfinished input without saving on open.
- 01b7cee: Refresh Node services with each compilation's configuration and language, pass resolved Vite plugin entries to document and workspace renderers while keeping live saves consistent when contributors are removed, invalidate recordings with missing blobs, and consistently select and diagnose duplicate plugin components. Resolve dev output directories to their physical paths so renderer dependencies also load through symlinked output locations.
- da86b9a: Add New page to the page list and native block menu. Save pending body edits before inserting an independent, labeled page after the current one, then focus its editor after compilation. Retain source and narration, support undo and redo, and reject ambiguous source boundaries.
  
  Preserve an authored UTF-8 BOM when reading and saving source files.
- 01b7cee: Publish current compilation, preview, runtime and server diagnostics through one snapshot with SSE and MCP resource subscriptions. Show concrete problems in the workbench and remove resolved or obsolete contributions without rerunning full checks when a subscriber reads the snapshot.
- 18781ba: Text background colours are clearly visible in dark mode. The dark values of `accent-soft`, `ok-soft`, `warn-soft` and `danger-soft` are lifted off the page, and the grey background uses a new token `muted-soft` instead of `sunk`, so the page insets keep their look. Body text on every background stays above 8:1 and each semantic colour on its own background above 4.5:1; light mode is unchanged. Documents that saved the grey background as `sunk` show it as `muted-soft` in the editor and the published pages without being rewritten.
- 672d5e5: Distinguish on-screen content, narration/captions and reading-only text with compact icons in the workbench's document editing view. Accessible labels follow the document language, disappear in reading and presentation views, and stay outside text saved to the source.
- e33a62f: 提供规范文稿图片导入接口：原图与素材声明原子保存并共享历史，以真实字节识别格式、尺寸和去重，拒绝过期版本及无效文件。Studio 转发同一上传接口。
- 00e8829: 允许先插入尚未选图的原生图片块并正常保存、恢复；未选图编译时提供定位警告和可读回退。替换单个图片实例时改变素材绑定，保留共享原图及其他实例。
- 1f329f6: Bind inline preview position and playback messages to the workbench's current navigation generation. Delayed messages cannot pull another card back to an earlier step, including repeat visits to the same step. Acknowledge accepted local navigation without seeking its running clock, and re-report local input made while that acknowledgement was in transit.
- d6ac2f8: Keep title and complex-text drafts across preview reloads and document switches, and acknowledge each source edit by target and input version. Match editable source snapshots against the compiler's actual source fingerprints before using their line maps.
  
  Add page deletion with fresh source confirmation, incoming-reference checks and undoable history. Preserve remaining page identities and shared asset files, and retain an empty page after clearing the last one. Explain page movement limits in the shared menu and show document hierarchy in page navigation.
- 0a245df: Preserve document tags and semantic extension identifiers, including footnote bindings, independently of stable authoring node identities. Derive motion scene names from their canonical implementation file so new structured scene definitions render without duplicate scene parameters.
- 15cec09: Edit step playback intent beside its canonical document script, with source-aware inheritance and compact start, minimum hold and trailing pause controls. Explicit step start timing overrides migrated narration defaults without changing shared narration settings; restoring inheritance preserves voice, cue and media settings.
  
  Keep unaccepted numeric input when a field becomes read-only. Buffer composition text until its final value is valid so an invalid final composition cannot save an intermediate number.
- 28111cb: 文档编辑器的选色菜单（格式工具条、块手柄、表格单元格与行列）只提供文稿的语义颜色，保存设计令牌值，编辑器与查看器显示一致；旧文稿中的 BlockNote 颜色名按最近的语义令牌显示，原值不改写。斜杠菜单与工具条可以插入行内公式和公式块并直接打开公式弹层。文稿内锚点链接在工作台内跳到对应页面，外部链接在新标签页安全打开。
- 7ea1f91: The studio reads like an editor, and its styles take every value from the design tokens.
  
  - `@lincyaw/design`: tokens for the editor's frame (`chrome`, `canvas`, `hover`, `accent-line` and `backdrop` colours, `--pm-shadow-page`), sizes (`--pm-size-*`), the bars and panes (`--pm-appbar-height`, `--pm-toolbar-height`, `--pm-navigation-width`, `--pm-aside-width`, `--pm-sheet-width`…), `--pm-space-px`, the `tool` and `sheet` radii and the `spin` and `pulse` durations; the `navigation` icon. The unused `--pm-activity-width` and `--pm-sidebar-width` are gone.
  - `@lincyaw/dsh`: an app bar across the top (the brand, the path to the open document or panel, the AI assistant, More, Settings and Help) in place of the activity bar; hairline column handles.
  - `@lincyaw/workbench`: the document view has a command bar of flat grouped commands, a navigation pane (the sections, or the numbered slides) that goes to a section, the document on a canvas (a slide at the deck's `aspectRatio`), and a status bar with the section or slide, the word count and what the mode allows; the documents are listed as rows. `DocumentView` takes `framed` when the layout shows the title; `Workbench.goToSection` and `WorkbenchState.position`.
  - `@lincyaw/web`: in a workbench's preview the document is one page on the canvas, without the site's navigation bar, search, sidebar, outline or heading permalinks.
  - `@lincyaw/kernel`: `isPreviewEmbedded()` tells a page that a workbench embeds it.
  - `@lincyaw/addon-core`: in a workbench's preview the player's letterbox takes the canvas colour and its navigation controls are hidden.
- 1f0e84e: Enforce schema-declared editable component parameters through the shared parameter accessor, including read-only ancestors, descendants and effective step states. Keep unknown values, allow complete public array item deletion and exact item reordering, and reject ambiguous mixed replacements. Reuse the public component-to-section lookup for editor navigation.
- ba18c96: Wait for the active document's acknowledged save before exporting, and bind each request and output to its exact saved source version. Preserve newer input across cancellation, document switches and late output responses. Validate source expectations on the server and include translated documents and tracked project files in output reuse and change checks.
- e9022ab: Trim an already adopted step recording with a verified source range shared by Video, MCP, playback and export. Preserve original audio, narration and other steps, and keep whole-step captions explicitly unaligned.
- f85bc88: 界面文本按术语规范收尾：失败原因（保存、预览、发送给 AI、复刻音色、Jupyter、讲授工具与配音、代码引用参数、提示命令）按代码显示为 zh-CN 与 en 的目录文本，不再显示服务端或浏览器的英文原文；文稿修改的待确认说明改为按页面的简短摘要，不再显示 JSON 与标识；启动报告按插件声明的双语名称显示（`PluginManifest.name`）；视频制作的提示显示本地化的动作名；撤消与恢复的快捷键每个平台只写一种（Apple 设备 ⌘Z、⌘⇧Z，其他 Ctrl+Z、Ctrl+Y）；Jupyter 与 MCP 的凭据叫“访问令牌 / access token”；命令行的系统语言判断移入 `@lincyaw/kernel/node` 的 `systemLocale`。`AgentTool.errors` 让插件工具为它抛出的错误码提供按文稿语言的说明。
- 8788569: Reuse unchanged Markdown fragments and built-in sections during editing, merge rapid saves and cancel obsolete compilations. Preserve complete IR validation and numbering while reducing repeated traversal. Serialize host compilations and bound common native thread pools in preview, build and execution child processes so background work leaves resources for other applications.
- 3b284ac: Lecture videos are sharper. With FFmpeg installed (`ffmpeg` on the path, or `PRESMIUM_FFMPEG`), the export writes MP4 (H.264, AAC, captions as a subtitle track) from lossless frames; without it the browser encodes WebM at a bitrate scaled to the frame size, and the export says how to install FFmpeg. The default size is 1920×1080. `presmium serve` names the install command when FFmpeg is missing, and the Studio image includes it.
- 302367d: Presmium has a mascot: a black Bombay kitten in silhouette that acts out what the AI Assistant is doing.
  
  - `@lincyaw/design/mascot` plays it: 22 actions drawn as key poses with their timing (sitting, walking, running, grooming, stretching, sleeping, and the assistant's thinking, reading, writing, asking and done), a black cat on light backgrounds and a white one on dark. `mascotFrame` is a function of the time, so a film can seek it. The sheets are generated by `pnpm --filter @lincyaw/design mascot` from the poses in `tools/mascot`.
  - In the workbench it sits in the chat's header (thinking, reading, writing, waiting for approval, done, then sitting, lying down and asleep as time passes), in the notice while the AI changes the document, walks to the places the AI changed in the editor and the preview, and runs along an export's progress bar.
  - Settings → General → Kitten shows or hides it everywhere.
  - The preview reports where the changed blocks are while they blink (`flashed`).
- 41ba097: Let agents explicitly prepare the saved document preview through the active Studio client, with source-bound results, cancellation and request deadlines while preserving the current editing mode.
- 7ac550a: Name the kernel's, the compiler's and the host's public API after what each name does. Old name to new name:
  
  - `@lincyaw/kernel`: `json`, `problem` and `eventStream` to `jsonResponse`, `problemResponse` and `sseResponse`; `prefixed` to `prefixedLogger`; `Role` to `ParticipantRole`; `RendererExtension` (the extension bound to a render context) to `BoundRendererExtension`; `startPreviewAgent` and `PreviewAgent` to `connectPreviewFrame` and `PreviewFrame`; `previewActive` to `isPreviewActive`; `readPreviewCommand` and `readPreviewReport` to `toPreviewCommand` and `toPreviewReport`. New: `isRenderable`, `environmentExecutor`, `propText`, `ABSOLUTE_URL`, `NON_FILE_URL`, `urlSlug`, `OFFLINE_REQUESTS`, `PreviewProblem`, and, moved from `@lincyaw/viewer`, `FollowAnchor`, `backSection` and `followedPlace`. The workspace service's wire types (`DocumentsAnswer`, `FilesAnswer`, `IrAnswer`, `ReviewSnapshot` and the others, experimental) and `DocumentSummary` are now kernel contracts. `@lincyaw/kernel/contracts` exports only types, service tokens and the preview protocol's parsers; `localeOf`, `deckLocale` and `stepStateAt` are in `@lincyaw/kernel`. No longer exported: `GIT_SAFE_CONFIG`, `HOST_OWNER`, `normalizeWhitespace`.
  - `@lincyaw/kernel/node`: `optimizeDeps` to `linkBrowserDependencies`; `preBundle` is removed. New: `isInside`, `lanAddresses`, `bracketIPv6`.
  - `@lincyaw/compiler`: `buildView` to `buildToDist` (it takes `{ to }`; build into another directory with `build`); `lineOf` to `lineContaining`; `readFrontmatter` to `parseFrontmatter`; `inside` to `isInside` in `@lincyaw/kernel/node`; `Compilation.files`, `dependencies` (`{ files, revisions }`), `runs`, `frontmatter`, `forAudience` and `audienceOf` to `sourceFiles`, `inputs` (`{ files, gitReads }`), `runStats`, `headmatter`, `audienceDocument` and `audienceCompilation`. New types: `DevOptions`, `DevServers`, `GitRead`. No longer exported: `audienceView`, `operatorPlugins`.
  - `@lincyaw/host`: `stopPresmium` to `stopHost`; `useTheme` and `Theme` to `useAppearance` and `Appearance`; `ToolbarPlace`, `useToolbarPlace` and `provideToolbarPlace` to `ToolbarPlacement`, `useToolbarPlacement` and `provideToolbarPlacement`, and `PmToolbar`'s prop `place` to `placement`. No longer exported: `startPresmium`, `stopPresmiumOnPageHide`, `StartOptions`, `createOperations`, `createStatusRegistry`, `createPresenterPanels`, `createToolbar`, `deckChannel`, `positionSlide`.
  - `@lincyaw/server`: `networkAddresses` to the kernel's `lanAddresses`; `HostDocument` to the kernel's `DocumentSummary`; `json` and `problem` are no longer re-exported.
  - `@lincyaw/mcp`: `McpDocument` to the kernel's `DocumentSummary`.
  - `@lincyaw/viewer`: `FollowAnchor`, `backSection`, `followedPlace`, `stepKeys`, `stepTrail`, `trailStep` and `StepKeys` are imported from `@lincyaw/kernel`.
  - `@lincyaw/workbench`: `PreviewView`, `WorkspaceDocument`, `RevertAnswer`, `ReviewView` and `ReviewFollowed` to `PreviewRenderer`, `DocumentSummary`, `RevertResult`, `ReviewSnapshot` and `ReviewUpdate`.
  - `@lincyaw/addon-publish`: `OFFLINE_MESSAGES` to the kernel's `OFFLINE_REQUESTS`.
- 425055f: Name the execution plugins' public API after what each name does, and share what they repeated through the kernel and the host. Executor IDs, service IDs, directives and configuration keys are unchanged. Old name to new name:
  
  - `@lincyaw/kernel`: new `componentCode` and `jupyterKernelLanguage`.
  - `@lincyaw/kernel/node`: new `RUN_REQUEST_FILE`, `RUN_RESULT_PREFIX`, `runResultFile`, `minimalRunEnv`, `directSandbox` (the process sandbox when none is configured), and the Vite plugins `servedAssets` and `prebundleDependencies` with the types `ServedAssets` and `ServedAssetsPlugin`.
  - `@lincyaw/host`: new `createResidentWorker` with the types `ResidentWorker`, `ResidentWorkerOptions`, `ResidentWorkerOutcome` and `ResidentWorkerFailure`.
  - `@lincyaw/addon-exec` (`./client`): `runPlace` and `RunPlace` to `runsInOf` and `RunsIn`; `useSlideRoom` to `useSlideSpaceBelow`; `SCRIPT_EXECUTOR_ID` to `BROWSER_SCRIPT_EXECUTOR_ID`; new `PYODIDE_EXECUTOR_ID`. No longer exported: `useMessages` (use the host's `useMessages(MESSAGES)`).
  - `@lincyaw/addon-exec` (`./domain`): `declarations` to `paramsPrelude`; `inBrowserPython` to `importableInBrowser`; new `mimeText`.
  - `@lincyaw/addon-exec-jupyter` (`./domain`): `jupyterEnvironments` to `jupyterSpecs`; `JupyterEnvironments` and `JUPYTER_ENVIRONMENTS` to `JupyterTerminals` and `JUPYTER_TERMINALS` (the service ID `presmium.execJupyter.environments` is unchanged); `kernelOf` and `DEFAULT_KERNEL` to `jupyterKernelName` and `DEFAULT_JUPYTER_KERNEL`; `argumentsCode` to `argsPrelude`; `TerminalSession` and `TerminalEvents` are exported.
  - `@lincyaw/addon-exec-jupyter` (`./client`): `createRemoteEnvironments` and `RemoteEnvironments` (its `service` is `terminals`) to `createJupyterClient` and `JupyterClient`; `jupyterPlugin` to `execJupyterPlugin`.
  - `@lincyaw/addon-exec-local` (`./domain`): `Runners`, `DEFAULT_RUNNERS` and `runnersFrom` to `LanguageCommands`, `DEFAULT_LANGUAGE_COMMANDS` and `languageCommandsFrom` (the definition's key `customizations.presmium.runners` is unchanged); `failedContainerRun(message, durationMs)` to `failedContainerRun(message, executorId)`; new `DEVCONTAINER_KIND`.
  - `@lincyaw/addon-exec-local` (`./client`): `createLocalEnv` and `LocalEnv` to `createLocalEnvClient` and `LocalEnvClient`; `localEnvPlugin` to `execLocalPlugin`. No longer exported: `useMessages`.
  - `@lincyaw/addon-exec-wasi` (`./client`): `createWasiRunner`, `WasiRunner` and `WasiRunnerOptions` to `createWasiExecutors`, `WasiExecutors` and `WasiExecutorsOptions`; `wasiPlugin` to `execWasiPlugin`.
  - `@lincyaw/addon-exec-webgpu` (`./domain`): `failure`, `summary`, `fingerprint`, `unavailable`, `runResult` and `declarations` to `failureText`, `summaryText`, `adapterFingerprint`, `isUnavailable`, `runResultOf` and `shaderBuffers`; new `WEBGPU_KIND`.
  
  Fixes: the Jupyter plugin's server drops the proxy of an environment taken out of the headmatter at the next compile, and the local environment plugin runs each document's blocks in its own workspace when several documents are compiled in one process (`presmium serve`).
- 77c1cf0: Name the lecture, speech, assistant and guide plugins' public API after what each name does, and keep the synthesis cache's layout behind the speech service. Old name to new name:
  
  - `@lincyaw/kernel`: `Synthesis` has `provider`; `SpeechService` may give `alignWords(key, { lang, transcribe? })` (the words of a cached clip, timed by transcribing it once) and `pruneLock(keep)` (keeps only these keys in `speech.lock.json`); the Node speech service gives both. New: `speechEngineId` (the rule that compares engine ids), `AigcLabel`, `aigcLabel`, `aigcString` and `isCjk`.
  - `@lincyaw/host`: new `codeLinesBox`.
  - `@lincyaw/addon-speech/domain`: `speak` and `SpokenText` to `applyLexiconWithSpans` and `LexiconText`; `SpeechBody`, `TimedSpeech`, `TranscriptionAnswer`, `EngineListing` and `VoiceListing` to `SynthesisRequestBody`, `SynthesisResponseBody`, `TranscriptionResponseBody`, `EnginesResponseBody` and `VoicesResponseBody`; `speechBody` to `synthesisRequestBody`; `synthesisRequestOf` to `toSynthesisRequest`; `engineId`, `aigcLabel`, `aigcString` and `AigcLabel` to the kernel's `speechEngineId`, `aigcLabel`, `aigcString` and `AigcLabel`. No longer exported: `fakeWords`.
  - `@lincyaw/addon-lecture/domain`: `deckTrack` and `recordedSections` to `trimToDeck` and `dropChangedSections`; `chapters` and `Chapter` to `trackChapters` and `TrackChapter`; `readCue` to `parseCue`; `narrationPlace` and `NarrationPlace` to `narrationSource` and `NarrationSource`; `ScriptSections` to `ScriptFileSections`; `PlanProblem.compiled` to `reportedAtCompile`; `PlannedSection.from` `'script'` to `'scriptFile'` (also in the `lecture_preview` tool's answer); `isCjk` to the kernel's `isCjk`. `captionsVtt`, `isStale` and `translationItems` no longer take a digest function (`Digest` is gone; `translationDigest` is the one digest). New: `isWide`, `audioSegments`, `AudioSegment`, `utteranceLine`, `LECTURE_RENDERER`, `PLAYER_RENDERER`.
  - `@lincyaw/addon-assistant/domain`: `askSettingsOf` to `toAskSettings`; `askUrlValid` to `isAskUrlValid`; `chunkText` to `streamDelta`, which takes the event's data and returns `{ done: true }` or `{ text? }` (`StreamDelta`). New: `promptLanguage`. No longer exported: `citationsOf`.
  - `@lincyaw/addon-guide`: `CUE_MESSAGES` and `CueMessages` to `GUIDE_MESSAGES` and `GuideMessages`; `LIVE_PROBE`, `LiveProbe` and `useIsLive` to `STAGE_PROBE`, `StageProbe` and `useIsOnStage`; the `CueLook` value `'live'` to `'stage'`, and so the `data-look`, `data-pm-spotlight` and `data-pm-hint` attributes of a cue drawn on the stage.
  
  Fixed: the lecture plugin compares engine ids by the speech plugin's rule, so a deck that names its engine in another spelling (for example `My.Fake` for `my_fake`) finds it; before, `presmium check` then synthesized the lecture's paragraphs through the engine. The player's "not yet synthesized" message is gone, as no route answers it.
- 831ad4b: Name the renderers' and the IR runtime's public API after what each name does. Old name to new name:
  
  - `@lincyaw/viewer`: `followOperations` to `syncViewerWithOperations`; `installViewerPlugin` to `tryInstallViewerPlugin`; `ViewHost` and `OverlayHost` to `PageViewOutlet` and `OverlayViewOutlet`; `getView` to `findView`. The entry is now `src/client/index.ts`, and it no longer re-exports the domain (import those names from `@lincyaw/viewer/domain`), nor `CodeView`, `MarkdownView`, `DocumentView`, `ScrollyView`, `PresentView`, `PresenterView`, `BUILTIN_ACTIONS`, `PmMath`, `PmMermaid`, `PmRoleMark`, `messages`, `VIEWER`, `SECTION_CONTEXT`, `STEP_LINE`, `sectionFrontmatter`, `getComponent`, `getNodeRenderer`, `listActions`, `listLayers`, `registerAction`, `registerLayer`, `registerNodeRenderer` and `registerView`; a viewer plugin gets the registration functions from its context as before.
  - `@lincyaw/viewer/domain`: `originParts` to `originBar`; the texts of `outputNotes` move from `ORIGIN_MESSAGES` to the new `OUTPUT_MESSAGES` (`OutputMessages`).
  - `@lincyaw/web/domain`: `formOptions` and `FormOptions` to `crossFormLinks` and `CrossFormLinks`; `webUrl`, `slideUrl`, `viewSearch` and `requested` (`Requested`) to `webPositionUrl`, `slidesPositionUrl`, `withPositionQuery` and `parsePositionQuery` (`PositionQuery`); `toPages` to `webPages`. New: `UPDATE_EVENT`, `DevUpdateEvent`, `HomeDocument`.
  - `@lincyaw/web/client`: `createViewerHost` and `ViewerHostOptions` to `createWebHostAdapter` and `WebHostAdapterOptions`; `ThemeInput.revision` to `irRevision`, and `ThemeInput.preview` is the preview's `{ active, connect }`.
  - `@lincyaw/language-server/protocol`: `SectionAt` to `SectionLocation`. `@lincyaw/language-server/domain`: `sectionAt` and `blockAt` to `findSectionAtLine` and `findBlockAtLine`; `DirectiveInfo`, `OptionInfo` and `directiveInfos` to `DirectiveHelp`, `OptionHelp` and `directiveHelps`.
  - `@lincyaw/kernel`: new `isButton`, `hasRendererExtension`, `withPublishedAssets`, `WEB_RENDERER_PACKAGE`, `isProseRun`, `htmlAsText` and `safeDecodeURIComponent`; `@lincyaw/kernel/node`: new `findInstalledPackage`.
  - `@lincyaw/render-slides` and `@lincyaw/render-notebook`: internal names only; the slides' base style is now `src/node/deck-base.css`.
- 788ef0d: Name the server's, MCP's, the workspace's and the CLI's public API after what each name does. Old name to new name:
  
  - `@lincyaw/kernel`: new `hasRole`, `isPresentingRole`, `LOCAL_AUTHOR`, `APPROVAL_KINDS` and `pushStream` (with `PushStream`, `PushStreamOptions`), which the server, MCP, the workspace and the CLI shared as copies.
  - `@lincyaw/server`: `serverConfiguration` to `serverConfigKey`; `anyAddress` to `isAnyAddress`; `bearer` to `hasBearerToken` (whether a request carries the given bearer token); `ServerOptions.host` to `listenAddress`; `PresmiumServer.token` to `mcpToken`; the `control` of `PresmiumServer` is a `ControlChannel` whose `positions`, `go` and `setClassroom` (was `session`) take `{ document, member }`; `DiagnosticStore.revision` and `observed` to `irRevision` and `isObserved`, and the `revision` option of `DiagnosticStore.replace` to `irRevision`. No longer exported: `APPROVAL_TIMEOUT_MS`, `Control`, `WindowPosition`, `WindowReport`, `workspaceFindings`, `DiagnosticSource`, `limitBody`, `SERVER_PATH`, `LOCAL_AUTHOR` (now in `@lincyaw/kernel`).
  - `@lincyaw/mcp`: `McpHost.classroom` and `McpHost.session` to `classroomStatus` and `setClassroom`; `focusReport` to `toFocusReport`. No longer exported: `presmiumServer`, `MCP_VERSION`, `POSITION_URI`, `FOCUS_URI`, `TOOL_KIND_META`, `TOOL_APPROVAL_META`, `EXCERPT_LINES`, `excerptOf`, `McpToolInfo`; removed: `READ_TOOLS`, `OPERATE_TOOLS`, `listTools`, `TOOL_TABLE`.
  - `@lincyaw/workspace`: the `./domain` export is removed; `listDocuments`, `readWorkspace`, `FoundDocument` and `WorkspaceConfig` are no longer exported; `ServeOptions.host` to `listenAddress`. Review records written by earlier versions (with `deck`) are still read.
  - `@lincyaw/cli`: `runCheck` and its types are no longer exported from the package root; `recordingProxy` is removed from `@lincyaw/cli/testing`, and the scripted Messages model `fakeModel` moved from it to `@lincyaw/dsh/testing`.
  - `create-presmium`: internal names only (`isValidPackageName`, `packageNameFor`, `pluginIdFor`).
  
  The server's own routes (tokens, focus, diagnostics) answer 401, no longer 500, to a bearer token of the right length that differs from PRESMIUM_SERVICE_TOKEN in a non-ASCII letter.
- 6803178: Restore exact comment backups through an already mounted native reply/edit composer and acknowledge actual editor adoption after a strict fork. Explicitly discard only inactive exact backups; protect active, composing and unknown-owner targets, preserve later input, and report human recovery cancellation. New-comment composer restoration remains unavailable and no draft action submits canonical comments.
- c82e576: Preserve omitted comment metadata, guard native comment edits against a changed target body without replacing their draft, and keep reaction activation singular across pointer and keyboard controls through public BlockNote interfaces.
- 98f5d6c: Load fast-json-patch through its public default entry so native Node ESM preview/build consumers can import the shared component authoring rules. Keep the same patch and diff implementation for Node and browser bundles.
- 55f201e: Generate missing voiceover on explicit Studio playback, cache it through the existing revision-bound jobs, and continue in the mounted player. Preserve cancellation, stable step selection and confirmed-only time seeking/export. Show actionable speech authentication, permission, quota and network failures.
  
  Allow locally saved Volcengine access tokens with an optional matching App ID alongside API keys, without exposing credential values to clients or documents.
- 01b7cee: Preserve live code controls and recorded output inside prediction reveals, so teachers and students can predict an answer and then run the code to verify it in web and slides. Components can declare that their child code runs independently while execution panels keep their own controls.
- 9e1fcba: Confirm the latest presentation position before returning to the document editor, and keep a retryable error when the player cannot acknowledge the pause.
- aca1f46: Keep the existing presentation recompile and exit controls usable while unconfirmed canvas revisions remain hidden and inert. Confirm only the prepared revision, reject stale confirmations and hidden-frame position updates, and report preview readiness and queued diagnostics without fabricating a position.
- e3a1abf: 移除放映顶部的版本、编译与退出工具栏；底部统一控制栏提供重新编译，并将退出按钮和 Esc 交回工作台的暂停、位置同步与文档恢复流程。
- 01b7cee: Forward Quick Open and Command Palette shortcuts from lecture previews through the validated preview bridge, so teachers can navigate without first clicking outside the preview.
- db3b832: Switching in the workbench is instant or nearly.
  
  - `@lincyaw/addon-guide`, `@lincyaw/addon-lecture`, `@lincyaw/addon-speech`, `@lincyaw/addon-motion`: their previews are restartable (`presmium.preview.restartable`, and `restartable: true` on the kernel plugins), so a page switched away from is paused and resumed instead of loaded again. The lecture recorder is hidden in a workbench's preview.
  - `@lincyaw/web`: a document's own modules count as restartable by the document's `package.json`, else the workspace's. In a workbench the presentation view is drawn as a slide on the canvas without presenting's controls; `<html>` has the `pm-in-workbench` class there. `SiteDevServer.target` gives the dev server of a path, and `warm` also warms the page.
  - `@lincyaw/kernel`: `warmDevPage` asks a dev server for a page and its entry modules; `SiteDevServer.target`; `PreviewAnswer.prepared`.
  - `@lincyaw/server`, `@lincyaw/workspace`: the site's paths go straight to their document's dev server; a slides prefetch answers once Slidev runs and its page is warmed, with `prepared`.
  - `@lincyaw/workbench`: Present (the web form's own presentation, in the same page, switched at once) beside Document and Slides; prepared slides are loaded once out of sight before a switch; the document opened last is prepared when the workbench starts.
- 4798c02: Previews open several times faster.
  
  - `@lincyaw/kernel`: two classes of children. `interactive` ones (what the author waits for) take their threads from the machine's state now (`threadBudget`, `machineState`, `spawnInteractiveNode`, `nodeResourceArgs`) at normal priority; `background` ones keep the old budget. Also `importSpecifier` and `literalGlob`, and `SiteDevServer.warm`. The preview frame's style no longer stays in static builds.
  - `@lincyaw/web`, `@lincyaw/render-slides`: the dev servers of the previews run as interactive children. A document site pre-bundles its dependencies at once: the generated theme is the scan entry, its imports are relative, and the server warms it up. `warm` starts a document's dev server ahead of its first request, while fewer than three run.
  - `@lincyaw/addon-motion`: the deck's scene files are dependency-scan entries, so GSAP, Three.js, React and the others are pre-bundled before the page loads instead of reloading it.
  - `@lincyaw/server`, `@lincyaw/web`: the proxies to the dev servers keep their connections alive.
  - `@lincyaw/workspace`: `preview?prefetch=1` prepares a document (its web dev server, or its slides) only when the machine has room (`roomToPrefetch`).
  - `@lincyaw/workbench`: when the mouse rests on a document, or the focus reaches it, the workbench has it prepared. When the author stays on a web form, its slides start in the background.
  - `@lincyaw/dsh`: the workspace service and DeepSeek Harness start as interactive processes.
- 1bdd5e1: Give video production resizable visual/script and workspace/timeline panes, compact controls and bounded issue feedback. Keep voice selection visible and remove duplicate timeline step buttons while retaining mounted previews across narrow-screen tabs.
- e4f26da: Use the shared production plan and existing lecture player for the production workspace's three tracks, real audio waveforms, timed seeking and playback. Preserve canonical script edits and version ownership across compilation, preview reload and narrow-screen tabs. New documents and pages declare production capability and their authored static timing.
- 4de2e16: Keep project title edits available for single-document and no-Git workspaces by delegating retitle plans to the existing canonical DocumentEditor CAS. Report capabilities per action, preserve exact document-token scope and review/origin checks, and omit Git snapshot fields when no real commit exists. Directory management retains its existing workspace/Git gates and transaction owner.
- 5ca5241: Add explicit, version-bound MCP inspection and paged reading of the connected author's comment drafts. Keep passive client state free of draft content, reject stale reads before durable deletion finishes, and fit complete Unicode results within the existing WebSocket and MCP budgets.
- ef0a065: Add a typed, version-bound seek/pause protocol for read-only document widgets. Validate the parent window and origin, document, block ownership and stable step before navigating. Initial and reload seeks can choose a step's start; ordinary explicit seeks retain completed-step behavior.
  
  Register local scene playback with the existing playback coordinator, so pausing a widget cancels pending starts and stops its current animation frame without losing time. Navigation boundaries remain transient runtime intent and never duplicate authoring or production timing.
- 3cef1d4: Explicitly adopt one local audio asset as a stable step's whole-file narration through the shared source-bound HTTP/MCP authoring service. Preserve narration, cues and pronunciation, pin actual audio SHA in the same history transaction, and derive one real recording use per step for the existing playback clock and cache-only lecture publisher. Empty narration plays without invented captions; unsupported cue timing is refused. Collect effective recording assets through compiler watching and audience filtering. No new Studio adoption button, trimming, cross-step allocation, recognition or synthesis is introduced.
- 0ea1271: Reject authored IDs that collide with an existing section title's `page:<Section ID>` anchor before saving or projecting the document. Keep title-anchor references and unrelated prefixed IDs valid.
- 34e51cb: 减少编译器启动时加载的无用解析模块，解除编辑模型对显示组件的循环依赖，并加快审阅接受、恢复与批量提交。devcontainer 指纹和导出归档共用定义文件范围，文稿编辑不再使仅使用镜像的环境失效。
  
  修复 WASI 编译时读取请求头文件、Jupyter 终端启动失败后的资源释放、原生 Node 中加载 Chromium，以及浏览器导出启动失败后的清理。讲授构建保留完整文稿的语音锁定记录，学生版构建后仍可离线构建完整版。
- 34e51cb: 修复保留修改时间的文件替换和编译期间编辑导致的缓存过期问题，共用完整本机文件版本标识。各文稿的离线缓存独立更新，打开另一份文稿后仍可离线访问原文稿。语言服务使用文稿安装的 Presmium 入口及随附插件。
  
  修复连续调整尺寸时旧动画构建覆盖新画面、GSAP 构建失败后残留动画，以及切换或关闭课堂连接后的文档与订阅资源释放。
- cd822fa: 插件初始化失败时清理已经取得的资源并保留原始失败原因。停止内核等待进行中的初始化，再按依赖的逆序清理；并发停止共享同一次完成结果，避免服务在停止后重新出现。
- 2e439f7: Keep lecture playback stable while Space is held, preserve repeated navigation without a lecture, and release preview keyboard listeners when their bridge stops.
- 87113ae: 取消正在等待事件的异步流时，立即释放订阅并唤醒读取任务。订阅建立过程中发生取消也能正常收尾，清理失败不会让读取任务永久等待。
- 44c1a37: Share scoped, bounded document history and historical file reads between Web and MCP. Require saved-source, HEAD and explicit target checks for undo, redo and per-change reverts, preserve staged and dirty files, and recover original history pagination without truncating undo-chain state. Native editor history stays independent.
- 470fd59: 将作者音色的范围、继承解析和影响预检统一到共享内核；文档、页面与步骤的修改保留原有覆盖和其它制作参数。
- 5f3f4b0: Share source-bound project preflight and application between Web and MCP. Fix new document identities before creation or copying, confirm deletions against a bounded impact plan, preserve classified references, and reject stale trees, unsupported scope and permission/review bypasses. Reuse the existing directory transaction and failure recovery; unsafe workspace-root directory operations remain unavailable.
  
  Preserve local pinned code-reference tuples on copy and refuse directory relocation that would break their historical paths. Clarify that opaque plugin data and scene imports remain unchanged rather than being detected or rejected.
- 5248460: 增加课程、文档和展示三种网站主题，以及配色、字体、正文宽度和标志配置。工作区首页可用独立的网站页面 JSON 设计封面、介绍与入口，支持引用文件或内联配置；也可使用自由 HTML、CSS、JavaScript 模板，通过 Vite 打包素材并读取注入的公开文稿集合。原有字符串 `site.landing` 继续支持将一份教学文稿的全文作为首页。教学文稿仍以 `lecture.json` 为唯一内容入口，单篇文稿可选择文章、首页或宽版布局。
  
  `presmium new --type site --theme course|docs|showcase` 创建带独立 `site/home.json` 首页、示例教学文稿和 GitHub Pages 工作流的网站项目；工作流按 Pages 基础路径构建并部署静态网站。已有项目默认保持文档主题，`site.home` 继续使用重定向行为。
  
  首页布局将整份文稿合成一张网页，译本可独立选择布局；实时切换时同步更新正文、分页与当前地址。修复仅修改译本而原文未变时预览不更新的问题，保留原文的增量更新与无变化时的通知抑制。
  
  增加完整产品站点示例：独立双语首页、共享真实线性回归模型的教学文稿与放映版，以及由 Presmium 自身制作的 60 秒产品宣传片、原创音乐和源码下载。宣传片围绕老师备课、组织步骤、比较训练结果、回看与课后探索展开，使用真实工作台和教学输出画面。实时预览支持文稿下的 `slides/` 放映入口，并正确返回当前文稿的阅读地址。
- 2d81267: Bind newly generated speech cache keys to the engine's non-credential configuration profile, including normalized URL, provider, adapter kind and model. Verify actual audio SHA and profile across lookup, direct cached playback and alignment; bind saved alignment to its audio and transcription profile. Preserve committed legacy audio offline through its speech lock, allow one explicitly locked new profile per request offline, and report ambiguous or mismatched results as cache misses without generating audio. Reject engine URLs containing credentials, a query or a fragment.
- e5473e5: Reuse Studio's authenticated event connection for embedded live-viewer updates and classroom control. Preserve standalone SSE and the original five workspace event frame shapes; release subscriptions by preview generation and reject late parked-frame events.
- 6c777cc: Add Settings → Voice Service with a write-only Volcengine API key, owner-authorized local persistence and live application to speech operations. Keep provider authentication separate from local configuration checks and retain explicit confirmation for preview and generation.
- c006f57: The workbench is for teachers who know no code: they write the document in one continuous editor, and every save is a version they can undo.
  
  - `@lincyaw/workbench`:
    - Documents are listed on the home page by title, and are made from a template, renamed, copied and deleted by title. A new document opens on one blank page, ready for typing.
    - The Pages pane lists the document's pages by number and title; pages are added, copied, renamed, moved (by pointer, touch or keyboard) and deleted there.
    - The document is one editor: the author types in place and the change is saved after a short pause. Selecting text opens the formatting toolbar: styles, links, inline formulas, text and background colours from a semantic palette (the same colours in the editor and the published pages, light and dark) and Add comment. The slash menu inserts blocks such as headings, lists, tables, images and formula blocks. Formulas show typeset and are edited in a popup with a live preview.
    - Generated content (animations, components and diagrams) shows its picture, not its source; the author changes it through its properties or the AI assistant.
    - The toolbar holds the Pages pane, Undo and Redo, whether the document is saved, Video production, Captions, Comments, Version History, Presentation preview and Export. Below 768 px, Video production, Captions and Version History move into a More menu so the toolbar stays on one row.
    - Undo and Redo (Ctrl+Z, Ctrl+Y or Ctrl+Shift+Z) walk the versions, and Version History undoes any one of them. Unsaved typing survives a reload or a lost connection and is restored to the same document.
    - Comments are saved with the text they point at, across paragraphs and pages. The Comments panel lists them; each can be replied to, reacted to, resolved and reopened.
    - Presentation preview shows the slides of the saved version, with the arrow keys and `Esc` working at once; `Esc` first closes an open menu or dialog, then leaves the presentation.
    - Video production puts the page's picture, voiceover and captions on one timeline: the author edits each step's script, picks voices for the document, a page or a step, records their own voice, trims imported audio and decides whether the voice plays with the animation or after it.
    - The names follow Microsoft Word's, in Chinese and English, and every control works in light and dark, on the desktop and on a phone.
  - `@lincyaw/dsh`:
    - The app bar holds the document's path and title, Approvals (only when an outside AI tool asks to do something, which the author allows or denies), the AI assistant, More and Settings.
    - Settings offer the language, appearance, text size, keyboard shortcuts and the model; the code working view, with the AI's working details and permissions, stays off unless the author turns it on. Help names only buttons that exist.
    - The AI assistant works on the open document; without a model it says so and leads the author to set one up.
  - `@lincyaw/kernel`: the preview protocol carries the position, edits and shortcuts the editor and the preview share, and the semantic palette of document colours (`DOCUMENT_COLOR_NAMES`, `documentColorToken`, `documentColorValue`).
  - `@lincyaw/workspace`: every save in a git workspace is a version. `history/undo` and `history/redo` walk a document's versions. An AI's turn is a version too, committed when it ends, or held for the author to accept or reject when `review: required` is set.
  - `@lincyaw/design`: the icons, colour tokens and shared controls the workbench is built from, in light and dark.
- 01b7cee: Include selected workspace code in the teacher's conversation context, with its workspace-relative path, line range, saved excerpt and selected draft text. Explicit workspace scope reuses the source editor's file checks and requires the owner role; document-relative focus and document-bound MCP tokens keep their existing behavior.
  
  Reject backslash paths consistently in source reads, saves, creation and workspace focus so Windows path normalization cannot escape the workspace.
