# @lincyaw/design

## 1.0.0-rc.203

No changes in this release.

## 1.0.0-rc.202

### Patch Changes

- 4c6c3e4: Browse nested workspaces by folder in the Studio sidebar. Expand folders to see their documents, or switch back to the document tree to arrange parent and child documents.

## 1.0.0-rc.201

### Patch Changes

- 8bb46fa: Studio 的图形编辑器沿用工作台的分栏、工具栏与属性控件，支持步骤缩略图、对象搜索、四角缩放及触屏布局。确认文字或数值后，撤消和重做仍作用于当前步骤。

## 1.0.0-rc.200

No changes in this release.

## 1.0.0-rc.199

No changes in this release.

## 1.0.0-rc.198

### Patch Changes

- 5882e97: 折叠块标题可直接在文中编辑，回车进入正文。六点菜单支持设置读者默认状态和折叠同层选区。

## 1.0.0-rc.197

No changes in this release.

## 1.0.0-rc.196

No changes in this release.

## 1.0.0-rc.195

### Patch Changes

- b87234b: 去掉编辑器中行内公式四周多余的留白，保留独立公式的间距。

## 1.0.0-rc.194

### Patch Changes

- c87e702: 窄窗口下为正文块的添加按钮和拖动手柄保留完整的点击区域。

## 1.0.0-rc.193

### Patch Changes

- 6bce333: macOS 窗口按钮避开工作区侧栏和应用栏，缩小正文编辑器的前三级标题并收紧行距。

## 1.0.0-rc.192

No changes in this release.

## 1.0.0-rc.191

No changes in this release.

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

### Patch Changes

- fed556c: AI 助手可从当前页、批注、引用文稿和来源材料选择上下文，并用图标显示最近的实际操作。增加紧凑的账户选项、等宽分段控件和用量进度条。工作区服务支持仅向获授权的 AI 助手提供单篇文稿的只读内容。

## 1.0.0-rc.176

### Patch Changes

- 5035edf: 工作台以紧凑的浮动输入栏显示 AI 对话、任务与历史，合并文稿工具栏，增加文稿收藏并优化主页、提示、窄屏布局和亮暗主题。

## 1.0.0-rc.175

No changes in this release.

## 1.0.0-rc.174

No changes in this release.

## 1.0.0-rc.173

### Patch Changes

- 0dd2550: Render synced animations and other components directly in the editor, using the original block’s assets and settings.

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

No changes in this release.

## 1.0.0-rc.166

No changes in this release.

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

No changes in this release.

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

No changes in this release.

## 1.0.0-rc.148

No changes in this release.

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

No changes in this release.

## 1.0.0-rc.140

No changes in this release.

## 1.0.0-rc.139

No changes in this release.

## 1.0.0-rc.138

No changes in this release.

## 1.0.0-rc.137

No changes in this release.

## 1.0.0-rc.136

No changes in this release.

## 1.0.0-rc.135

### Patch Changes

- Stop desktop panes and menus at their scroll boundaries without elastic overscroll. Verify daily CI through structure checks and a real installed consumer build, remove tests for retired contracts, and repair migrated prediction child references.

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

### Minor Changes

- Deploy the cloud with one command (`deploy/cloud/install.sh`: own domain, public IP via sslip.io, or a local trial; upgrade, status and uninstall), with prebuilt images; the cloud Studio starts, idle Studios are stopped, the console lists and shares every document of the tree, and copies of a share take a new id when needed.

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

### Patch Changes

- Open a reference's card with a tap on touch screens; open citations and links on the side from the References tab; list child documents under their parents on the gallery's example library.

## 1.0.0-rc.122

### Minor Changes

- 5ce783a: Open a reference's target read-only on the side; write a new document from source material with the AI; list missing reference and synced-block targets under Needs Attention; say why a restored document goes to the top level; name the ancestor each inherited setting comes from; list child documents under their parents on the site home.

## 1.0.0-rc.121

### Patch Changes

- 73cead9: 工作台左侧换成工作区侧栏：搜索（Ctrl+K，按标题和正文）、主页、最近打开、可拖动调整上下级与顺序的文稿树和回收站；行上可以新建子文稿、重命名、创建副本、移动和移到回收站，移动与移到回收站之后底部提示可以撤消。应用栏显示上级文稿路径；页面目录移到右栏的“目录”，旁边新增“引用”（引用了本文、本文引用与同步块）。正文里输入 @ 或 [[ 插入指向其他文稿的引用，悬停可预览、单击打开；斜杠菜单可以插入同步块和子文稿，内容块菜单可以复制同步块链接，同步块可以编辑原文或转为副本。主页改为新建、需要处理与最近打开；还有旧格式文稿时说明有多少份等待升级，不再显示空列表。字幕大小与音色注明继承自哪份上级文稿，字幕大小可以改回继承值。窄屏上文稿树是抽屉，引用在文稿末尾。“导入文档”改称“导入文稿”。

## 1.0.0-rc.120

No changes in this release.

## 1.0.0-rc.119

No changes in this release.

## 1.0.0-rc.118

### Patch Changes

- a29d9d2: 工作台换用白底蓝色强调的新配色与 32/28 控件尺寸，按钮分为主要、默认、ghost、文字与危险五种，提示条带语气图标与末端操作，文稿工具栏的放映与视频制作入口改为带提示的图标按钮。

## 1.0.0-rc.117

No changes in this release.

## 1.0.0-rc.116

No changes in this release.

## 1.0.0-rc.115

### Patch Changes

- 955f6a6: Show desktop update discovery, download progress and restart actions in the app bar and launcher. Unify the macOS title bar with the existing app bar, preserving native window controls and background dragging. Keep workspace selection private to the launcher and constrain Studio's native bridge to window actions and signed application updates.

## 1.0.0-rc.114

No changes in this release.

## 1.0.0-rc.113

No changes in this release.

## 1.0.0-rc.112

No changes in this release.

## 1.0.0-rc.111

No changes in this release.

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

No changes in this release.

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

### Patch Changes

- b08d9f0: 动画与文字共用批注编辑卡片、发布和 Enter 操作；动画批注可就地查看、回复和解决，保留步骤定位和草稿恢复，侧栏打开时保持单一编辑入口。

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

No changes in this release.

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

No changes in this release.

## 1.0.0-rc.84

No changes in this release.

## 1.0.0-rc.83

No changes in this release.

## 1.0.0-rc.82

No changes in this release.

## 1.0.0-rc.81

No changes in this release.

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

No changes in this release.

## 1.0.0-rc.62

No changes in this release.

## 1.0.0-rc.61

No changes in this release.

## 1.0.0-rc.60

No changes in this release.

## 1.0.0-rc.59

No changes in this release.

## 1.0.0-rc.58

No changes in this release.

## 1.0.0-rc.57

No changes in this release.

## 1.0.0-rc.56

No changes in this release.

## 1.0.0-rc.55

### Patch Changes

- a0a0e0b: Inspect, read and explicitly discard native pending voice choices and individual media clip proposals through the existing editor action. Keep sibling inputs, synchronize open forms after confirmed local retirement and retain input when storage, source or composition guards refuse the operation. Make existing approvals reachable inside modal and nested dialogs without weakening their focus boundary.

## 1.0.0-rc.54

No changes in this release.

## 1.0.0-rc.53

No changes in this release.

## 1.0.0-rc.52

No changes in this release.

## 1.0.0-rc.51

No changes in this release.

## 1.0.0-rc.50

No changes in this release.

## 1.0.0-rc.49

No changes in this release.

## 1.0.0-rc.48

No changes in this release.

## 1.0.0-rc.47

No changes in this release.

## 1.0.0-rc.46

No changes in this release.

## 1.0.0-rc.45

No changes in this release.

## 1.0.0-rc.44

No changes in this release.

## 1.0.0-rc.43

No changes in this release.

## 1.0.0-rc.42

No changes in this release.

## 1.0.0-rc.41

No changes in this release.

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

No changes in this release.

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
- dcd90a0: Video Production loads while the author is on a page or step the lecture leaves out: the preview goes to the first step of the lecture after it (the last one before it at the end of the document), and the timeline of such a page says it is not in the lecture. A step that a `{cue}next` of an earlier narration moves into stays in the lecture, so the cues after it no longer land one step late. `presmium script` keeps an edited narration's line breaks and blank lines, and writes a `\`, `{`, `}`, `⟦` or `⟧` that is text (and a `|` inside a pronunciation) with a `\` before it, so that braces written in a narration are no longer read back as a pronunciation. `presmium check` reports, as a warning, when it could not check the lecture video's length against `maximumDurationMs`, and an animation on a step the lecture leaves out no longer makes the whole plan's timing unknown. Captions burned into an exported video scale with the frame, near its bottom edge, in near-black ink on a see-through light gray, and never take more than two lines, as laid out on the frame (an identifier or a URL wraps inside the box and no longer takes a third line): a longer caption is shown in as few pieces of about equal length as fit, one after another, cut after a sentence or a clause where there is one; an ASCII `.`, `,`, `:`, `;`, `!` or `?` ends one only before a space or at the end, so 1,024, 3.14 and 10:30 stay whole and an English sentence ends at its period. A word-timed caption group that would pass 42 characters ends at its last comma or other clause mark instead of between two characters (“…后者要预判模型规模达” | “到多大时…” becomes “…训练方案，” | “后者要预判…”), in the video, its WebVTT captions and the web player alike. `presmium-lecture export --contact-sheet` reads the video once for all its frames, labels them with libass (FFmpeg's `ass` filter) and works with FFmpeg before 5.1; when every step is shorter than 0.6 s it writes no image and says why, where it failed with “Maximum call stack size exceeded” after encoding the video. `presmium mcp` documents `./tools` and `./call` for a document directory with those names.

## 1.0.0-rc.29

No changes in this release.

## 1.0.0-rc.28

### Patch Changes

- 4edc156: 批注锚点支持稳定的位置 `{ blockId, stepId }`（省略 `stepId` 表示整块）。工作台的动画、图表预览工具栏可对整个内容块或某一步新建批注，批注栏按文档顺序标注步骤；位置批注与文本批注共用同一套草稿备份、回复、解决与权限。块或步骤变化时，步骤失效的锚点降为块级，块失效才变为无锚点线程。MCP 的作者动作、语言服务器的页面归属与 JSON Schema 同步支持两种锚点。独立的批注编辑器（草稿预览与位置批注）改用设计令牌，暗色下不再显示成亮色输入框。

## 1.0.0-rc.27

No changes in this release.

## 1.0.0-rc.26

No changes in this release.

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

No changes in this release.

## 1.0.0-rc.17

### Patch Changes

- e4a6636: The built-in website themes take the AegisLab look: a cool light grey page (near-black in dark mode) under a faint ambient wash, a translucent header that lines up with the page's columns and marks the current navigation item, Hanken Grotesk for the interface and sans text, and pill-shaped buttons, search fields and segmented choices (`data-shape="pill"`, a new shape beside the densities). `docs` and `course` now default to the `blue` accent (the AegisLab blue) and `sans` typography, and `presmium new --type site` writes these; a site that names `accent` or `typography` keeps its choice. The home and landing pages are centred as blog and documentation front pages are, with cards of equal widths centred as a group; a JSON homepage without `hero` has no hero and starts at its first section. The author skill gains a guide to writing the homepage and to keeping `site.nav` to site-wide destinations rather than one entry per document; `presmium new --type site` follows it, writing a homepage that lists the documents and no navigation entry. Beside the outline on wide screens, the left column no longer repeats the sections of a document without chapters, and a site of that one document drops the left column. Scrolling sections, a figure beside its steps, spread to the room between the columns (at most 75rem) while prose keeps its measure. A link or an address to a section lands with its title clear of the header (and of the bar under it on a phone), also when the page is drawn after it loads. The workbench keeps its warm reading surface.

## 1.0.0-rc.16

### Minor Changes

- 3d19daf: Diagrams and animations have categorical colours for the things they tell apart (roles, series, categories): `--pm-color-category-1` to `--pm-color-category-8`, each with a `-soft` fill, with light and dark values, in `COLORS` and in scenes as `color('category-1')`. They carry identity, not status. Taken in order, neighbours stay apart for colour-blind readers and so does any pair among the first four; each reads as a line or as text on the page and on a surface. The k-means scene in the animation gallery colours its clusters with them instead of the status colours.

## 1.0.0-rc.15

No changes in this release.

## 1.0.0-rc.14

### Patch Changes

- eb70da8: A site's template homepage can play its presentations well. A presentation in a frame tells the embedding page when its scene is drawn and what its lecture is doing (`presmium:state` messages), and `@lincyaw/presmium/site` gives templates `prefetchPresentation` and `whenPresentationReady`; the site data lists each document's presentation (`slides`), also under `presmium serve` before a document is compiled; the theme's stylesheets are linked in the template's head. Where a browser refuses to autoplay, the large Play button is the design system's `PmIconButton variant="overlay"`.
  
  Images are encoded as WebP where they are published (document media, and images scenes and templates import), cached by their content in `.presmium/images/`, before the offline service worker lists the files; nothing is renamed afterwards. A presentation preloads what Vite's build records its scenes and plugins load. A site's presentations name the site's viewer app directly (`appBase`). `presmium serve` answers a lecture's audio with 304 from the file's known hash without reading it, and streams it with byte ranges otherwise. The stale-deploy reload waits until the page is online and reloads at most once in 30 seconds.

## 1.0.0-rc.13

No changes in this release.

## 1.0.0-rc.12

No changes in this release.

## 1.0.0-rc.11

No changes in this release.

## 1.0.0-rc.10

No changes in this release.

## 1.0.0-rc.9

No changes in this release.

## 1.0.0-rc.8

No changes in this release.

## 1.0.0-rc.7

### Patch Changes

- a2a177c: When the browser refuses to autoplay a lecture's sound (the reader has not yet acted on the page, as in an embedded frame), the lecture waits at its start with a large Play button instead of reporting that it could not be loaded.

## 1.0.0-rc.6

No changes in this release.

## 1.0.0-rc.5

### Patch Changes

- 502e516: A presentation asked to play a lecture no longer shows the slides' untimed captions while the lecture loads, and a scene's "Loading the animation…" appears only when loading takes over a second (`--pm-delay-notice`), so a quick load goes from nothing to the picture.

## 1.0.0-rc.4

No changes in this release.

## 1.0.0-rc.3

No changes in this release.

## 1.0.0-rc.2

No changes in this release.

## 1.0.0-rc.1

### Minor Changes

- 2236323: 在视频制作中导入本地音频素材，并明确采用或编辑当前步骤的片段。支持入出点、步骤内延后、音量、静音、恢复完整与移除；保存后自动准备当前预览，保留未采用输入和失败重试。
- b81637f: 公开原有 Presmium 品牌标志、应用栏样式与账号操作语义图标，供云端外壳和身份页共用。云端使用公共图标菜单与工具栏，登录、注册和找回密码沿用同一字体、令牌、控件与明暗外观。
- b81637f: 提供公共受控选择菜单、可搜索空间切换和应用侧栏、页面标题、文稿列表样式。空间切换将方向键候选与显式激活分开，公共选择菜单保留表单校验、禁用、错误、键盘与焦点行为，云端可复用这些控件组织多用户导航。
  
  历史面板允许主机为同一份版本列表配置明确的版本操作，并通过文稿视图公开传入；整版恢复与原有选择性撤销保持各自语义，操作进行时统一禁用其他历史动作。
- d20d5ad: Presmium Studio 与工作区服务可以放在反向代理之后：`presmium serve --public-url <来源>` 信任该来源的主机，并用它给出预览与导出产物的地址；`presmium studio --public-url <网址> --preview-url <来源>` 把浏览器使用的根地址交给 DeepSeek Harness（`--public-url`、`--trusted-host`），把预览的来源交给工作区服务。Presmium 云端用它为每个用户运行完整的 Studio。设计系统新增 `share` 与 `stop` 图标。
- 6c00b87: 采纳五条设计规则：标题平衡换行、正文避免末行孤字（网页、幻灯片与编辑器）；嵌套圆角取外层减间隙（菜单项、Segmented 与搜索列表选项）；公共控件补齐按下态，新增骨架占位 `PmSkeleton` 用于打开文稿、页面栏与预览准备，批注侧栏为空时给出引导；成功与错误消息说明具体结果与下一步；动效只用 transform 与 opacity，令牌检查报告动画布局属性的过渡与关键帧。
- 21b2143: Keep document authoring independent from presentation and video controls, with every chapter visible in one continuous authoring canvas. Restore ordinary BlockNote paragraph, list and formatting edits; make toolbar undo use the editor's own history before saved source revisions, retain stable page identities during native title edits, and preserve confirmed source bindings when restoring deleted simple blocks. Keep newer input explicit across delayed save acknowledgements and return completed writes only to their original preview instance. Retain drafts while a preview is inactive and do not replay request replies after a new handshake.
  
  Keep author tools within desktop and touch viewports, avoid covering selections with formatting or comment tools, expose only formatting that survives Markdown persistence, preserve source text when showing comment pins, and allow only clipboard writing for explicitly requested draft copies. Refresh document context after author operations so newly created documents can be selected immediately. The separate compilation and video workspaces remain subsequent work.
- 51de911: Show canonical narration as step captions in presentations without requiring speech configuration or generating audio and estimated timing. Share a token-based caption surface, give loaded timed-caption players explicit display ownership, and preserve current step captions when no real cached audio is available.
- 8e0c72f: Render animations and components inside the native document editor using isolated read-only block hosts. Load visible blocks without additional event streams, match saved source and runtime snapshots, and refresh when project code changes. Preserve native text selection and editing, provide direct runtime interaction and step-linked native caption/script editing, and share compact/touch controls and preview states through the design system.
- 302367d: Presmium has a mascot: a black Bombay kitten in silhouette that acts out what the AI Assistant is doing.
  
  - `@lincyaw/design/mascot` plays it: 22 actions drawn as key poses with their timing (sitting, walking, running, grooming, stretching, sleeping, and the assistant's thinking, reading, writing, asking and done), a black cat on light backgrounds and a white one on dark. `mascotFrame` is a function of the time, so a film can seek it. The sheets are generated by `pnpm --filter @lincyaw/design mascot` from the poses in `tools/mascot`.
  - In the workbench it sits in the chat's header (thinking, reading, writing, waiting for approval, done, then sitting, lying down and asleep as time passes), in the notice while the AI changes the document, walks to the places the AI changed in the editor and the preview, and runs along an export's progress bar.
  - Settings → General → Kitten shows or hides it everywhere.
  - The preview reports where the changed blocks are while they blink (`flashed`).
- 29c35c2: Implement shared compact, regular and touch controls with token-based states. Add accessible workbench fields, tooltips, keyboard tabs and toolbars, segmented choices, stable loading indicators and modal focus handling; align host controls with the same public styles.
- b81637f: Expose the existing Presmium P as framework-independent brandMarkup() and share application bar, context label, and toolbar styles across product and authentication surfaces.
- 5248460: 增加课程、文档和展示三种网站主题，以及配色、字体、正文宽度和标志配置。工作区首页可用独立的网站页面 JSON 设计封面、介绍与入口，支持引用文件或内联配置；也可使用自由 HTML、CSS、JavaScript 模板，通过 Vite 打包素材并读取注入的公开文稿集合。原有字符串 `site.landing` 继续支持将一份教学文稿的全文作为首页。教学文稿仍以 `lecture.json` 为唯一内容入口，单篇文稿可选择文章、首页或宽版布局。
  
  `presmium new --type site --theme course|docs|showcase` 创建带独立 `site/home.json` 首页、示例教学文稿和 GitHub Pages 工作流的网站项目；工作流按 Pages 基础路径构建并部署静态网站。已有项目默认保持文档主题，`site.home` 继续使用重定向行为。
  
  首页布局将整份文稿合成一张网页，译本可独立选择布局；实时切换时同步更新正文、分页与当前地址。修复仅修改译本而原文未变时预览不更新的问题，保留原文的增量更新与无变化时的通知抑制。
  
  增加完整产品站点示例：独立双语首页、共享真实线性回归模型的教学文稿与放映版，以及由 Presmium 自身制作的 60 秒产品宣传片、原创音乐和源码下载。宣传片围绕老师备课、组织步骤、比较训练结果、回看与课后探索展开，使用真实工作台和教学输出画面。实时预览支持文稿下的 `slides/` 放映入口，并正确返回当前文稿的阅读地址。
- d0e13b5: The web form no longer uses VitePress. One prebuilt viewer (the web form's runtime with the plugins' browser parts, built once for a set of plugins and kept in the user's cache) shows every page: in the workbench, in `presmium dev` and `presmium serve`, and in a built site, whose pages it renders on the server first and then hydrates. A document is data beside it: its IR, its own code as a small bundle, its search index, its published files. Our own site shell replaces VitePress's: header and navigation, chapters, the page's sections, pager, footer, search (MiniSearch over the IR, Chinese tokenized), languages, light and dark, the phone layout, the workspace's home page and a 404 page; it is drawn with the design tokens only.
  
  - A build of one lecture's web form takes about 2 s instead of about 25 s, and a workspace site copies the viewer once below `_app/` for all its documents; the bytes are the same in any checkout.
  - `presmium dev` and `presmium serve` start no VitePress process; an edit reaches the page as the sections it changed, and the viewer renders only those again.
  - Plugins declare the files their browser code loads while it runs as `assets` (`RuntimeAssets`: served below the document's site path and copied into a built site); the browser code finds them with the host's `siteBase()`. A document's IR is served and built as `ir.json`, its revision in the `Presmium-Revision` header of a dev server.
  - Removed: the `@lincyaw/web/client` VitePress theme export and the per-document VitePress projects.

### Patch Changes

- ac6ced6: The slide layout `full` gives the whole slide to its content: no chapter, title or footer (the title stays in the navigation, the outline and for assistive technology), so a scene can fill a slide and a lecture video frame. Two colour tokens give animations light and shade that hold in both appearances: `sheen` stays light and `shadow` stays dark. The presmium-animate skill adds animation by length (1, 5, 10, 30 and 60 seconds): what each second shows, how short pieces compose into films, how to make short moves look polished (anticipation, calibrated overshoot, reactions, light) and how to export and cut them, with a gallery (`gallery/lengths`) of 42 scenes, among them 24 polished atoms, four per library, each shown once with its beat sheet, and four 30- and 60-second films built from them (`gallery/films`). `references/libraries.md` gains the rules every scene follows and the pitfalls met while building them.
- 2744156: Unify document authoring around body blocks, generated content with source/preview views, and step narration. Edit a generated block's own code or MyST configuration without replacing its animation. Keep drafts across view changes and code reloads, report syntax errors and version conflicts, and retain the selected step.
  
  New animation blocks create independent source files and document references in one versioned transaction. Failed transactions restore files and the Git index; one undo removes both related changes.
- 55f201e: Center text-only action labels while reserving balanced space for their loading indicator, keeping the label visible and the button width stable during loading.
- 337a5a0: Show an explicit add menu for animation blocks and let authors choose a scene before inserting it. Opening the menu no longer inserts the first scene in the document.
  
  Move scene replacement into an explicitly labelled menu and show document titles instead of internal scene names where available.
  
  Size shared menu icons consistently, including menus rendered in portals. Preserve editor selection when saves in another section only change source positions.
- fc1ae7b: - A comment's card opens under the line that was clicked, starting where that line starts, instead of centred under the whole commented range; on a long or wrapped comment it no longer sits far below the text.
  - The card has no blank row above the author: the native actions float at the end of the author line, which keeps room for them.
  - Comments by the local author show the localized “作者 / Author” instead of the internal name “local author”, in the card and in the comments pane; a member's own name is still shown.
  - A new comment on text after an inline formula or a line break in the same paragraph saves: native positions are converted to the document's text offsets (a formula counts as one character, a line break as one line break), where the formula's source used to shift them and the save was refused.
- d59fa88: 文档编辑器的选色菜单（格式工具条、块手柄菜单与表格单元格／行列菜单共用）改为“文字颜色”“背景颜色”两组色块行：每个色块以颜色名作为读屏名称与悬停提示，当前颜色带勾选标记，方向键按网格移动，Enter 选择，Esc 关闭。菜单从 12 行缩为两行色块，390 × 844 下选区居中时不再需要在菜单内滚动；触屏上色块为完整的触控尺寸。
- 672d5e5: Replace presentation and presenter text controls with compact semantic icons, keeping accessible labels and showing action names and shortcuts on hover or keyboard focus. Compact the position counter and bar spacing, add Shift+F to toggle full screen while preserving the stage plugin's F freeze key, and allow full screen in workbench previews. Reuse the same icon button for starting a lecture.
- b81e436: Reduce docked production timeline text, track height and spacing, and give the preview more room by default.
- ae6b2a0: Heavy outputs are compile jobs, as in Overleaf: the author or the AI starts them, sees their progress and log, and opens, plays or downloads their files.
  
  - `@lincyaw/kernel`: `PresmiumNodePlugin.exporters` (`Exporter`, `ExportContext`, `ExportOutput`); `RenderContext.log`; the jobs' types (`OutputTarget`, `CompileJob`, `JobFile`, `JobsAnswer`) and `OutputJobs`, the hosts' interface; `forEachLine` in `@lincyaw/kernel/node`.
  - `@lincyaw/compiler`: `BuildOptions.base` and `log`; `availableRenderers` and `documentExporters`; `serveDirectory` serves files through `send` (ranges, validators, conditional requests), with `?download` attachments and `origins` (CORS).
  - `@lincyaw/render-slides`: the slides as PDF or PowerPoint (`pdf`, `pptx`), for any document with the slides form; the Slidev build's output goes to the job's log.
  - `@lincyaw/addon-lecture`: the lecture as a video (`video`), with its captions and the frames' progress; `exportVideo` reports captions with their language.
  - `@lincyaw/addon-publish`: `presmium-export --format pptx`; its tools' output can go to a log, and a signal stops them.
  - `@lincyaw/workspace`: the jobs, one at a time, their files below `/__outputs/`, a revision made once; the `jobs`, `jobs/cancel` and `jobs/events` routes; the server host's `build` runs as jobs.
  - `@lincyaw/server`, `@lincyaw/mcp`: `ServerHost.jobs`; MCP `build` starts jobs (renderers and exports, `wait`), `get_builds` lists them.
  - `@lincyaw/workbench`: the Export pane; `@lincyaw/dsh` proxies the job routes and tells the AI about them; `@lincyaw/design`: the `export`, `download`, `video`, `website` and `notebook` icons.
- 3927612: Add controlled public schema parameter fields using existing Presmium controls and the shared document validator, preserving unknown data and unfinished input without saving on open.
- 18781ba: Text background colours are clearly visible in dark mode. The dark values of `accent-soft`, `ok-soft`, `warn-soft` and `danger-soft` are lifted off the page, and the grey background uses a new token `muted-soft` instead of `sunk`, so the page insets keep their look. Body text on every background stays above 8:1 and each semantic colour on its own background above 4.5:1; light mode is unchanged. Documents that saved the grey background as `sunk` show it as `muted-soft` in the editor and the published pages without being rewritten.
- 9049893: Make document widgets directly interactive and replace the interaction switch with an accessible refresh icon, retaining loading and disabled feedback. Resolve explicit preview steps through complete semantic state and parameters while preserving reader controls.
  
  Carry discrete boundaries from the existing local animation clock into source step navigation, including the first Play on a first-page animation. Preserve playback through scene state changes and keep initial reading defaults separate from actual user navigation. Ordinary reader playback does not acquire document widget navigation behavior.
- d24741b: 打开字幕侧栏或布局变化时保留当前动画步骤与字幕目标；真实正文滚动（包括动画 iframe 的滚动链）继续更新阅读位置。预览释放时保留已测量高度，长占位可滚动，切换到 iframe 保留键盘焦点。
- d6ac2f8: Keep title and complex-text drafts across preview reloads and document switches, and acknowledge each source edit by target and input version. Match editable source snapshots against the compiler's actual source fingerprints before using their line maps.
  
  Add page deletion with fresh source confirmation, incoming-reference checks and undoable history. Preserve remaining page identities and shared asset files, and retain an empty page after clearing the last one. Explain page movement limits in the shared menu and show document hierarchy in page navigation.
- 9957f42: Render canonical columns, tabs and stacks through shared runtime components. Preserve authored column proportions, step-dependent child visibility and tab state; stack columns on narrow screens and retain every titled child in notebook output.
- b554bb4: 通过原生工具条合并表格单元格，保留拆分、撤消与重做；合并后批注覆盖全部段落并可重载恢复，未定列宽不再导致保存失败。触屏表格菜单使用公共热区和字号。
- 28111cb: 文档编辑器的选色菜单（格式工具条、块手柄、表格单元格与行列）只提供文稿的语义颜色，保存设计令牌值，编辑器与查看器显示一致；旧文稿中的 BlockNote 颜色名按最近的语义令牌显示，原值不改写。斜杠菜单与工具条可以插入行内公式和公式块并直接打开公式弹层。文稿内锚点链接在工作台内跳到对应页面，外部链接在新标签页安全打开。
- 281ecbd: 文档编辑器按排版结果显示公式，点击公式在弹层中修改 LaTeX 并实时预览，保存仍是原来的 `math` 节点。文稿里的设计令牌颜色与背景（文字标记、段落、表格单元格）按原值显示；链接、任务勾选框和行内代码使用设计令牌。
- 7ea1f91: The studio reads like an editor, and its styles take every value from the design tokens.
  
  - `@lincyaw/design`: tokens for the editor's frame (`chrome`, `canvas`, `hover`, `accent-line` and `backdrop` colours, `--pm-shadow-page`), sizes (`--pm-size-*`), the bars and panes (`--pm-appbar-height`, `--pm-toolbar-height`, `--pm-navigation-width`, `--pm-aside-width`, `--pm-sheet-width`…), `--pm-space-px`, the `tool` and `sheet` radii and the `spin` and `pulse` durations; the `navigation` icon. The unused `--pm-activity-width` and `--pm-sidebar-width` are gone.
  - `@lincyaw/dsh`: an app bar across the top (the brand, the path to the open document or panel, the AI assistant, More, Settings and Help) in place of the activity bar; hairline column handles.
  - `@lincyaw/workbench`: the document view has a command bar of flat grouped commands, a navigation pane (the sections, or the numbered slides) that goes to a section, the document on a canvas (a slide at the deck's `aspectRatio`), and a status bar with the section or slide, the word count and what the mode allows; the documents are listed as rows. `DocumentView` takes `framed` when the layout shows the title; `Workbench.goToSection` and `WorkbenchState.position`.
  - `@lincyaw/web`: in a workbench's preview the document is one page on the canvas, without the site's navigation bar, search, sidebar, outline or heading permalinks.
  - `@lincyaw/kernel`: `isPreviewEmbedded()` tells a page that a workbench embeds it.
  - `@lincyaw/addon-core`: in a workbench's preview the player's letterbox takes the canvas colour and its navigation controls are hidden.
- 8c72d30: Keep tooltips from blocking neighboring controls, and make the Home document list align, wrap and scroll fully on narrow and desktop layouts.
- 32be204: 文档内预览失败后以紧凑的可读 fallback 和原刷新入口恢复，暂停并移除旧画面，拒绝晚到的旧状态。内联 HTTP 错误保留完整诊断并局部反馈，显式放映、网络和保存失败继续全局反馈，互不清除。
  
  文档内动画初次加载与重载显示当前步骤完成画面；播放从所选步骤起点重播，中途暂停可继续，拖动进度条保留明确定位。
- d88b421: 讲授播放器支持地址参数 `autoplay`：嵌入在其他页面中的放映页（`?view=present&track=<id>&autoplay`）在讲授准备好后开始播放一次，网站首页可以直接实时播放文稿，不必放压缩过的视频。浏览器不允许有声自动播放时，播放器停在原处，与没有这个参数相同。
  
  设计令牌新增影片插画用色（`film-night`、`film-dusk`、`film-lamp`、`film-board`、`film-chalk`、`film-wood`）与产品网站播放按钮尺寸 `--pm-product-play-size`。
- 5a51d3b: Animations on the steps and on the lecture's time. The new plugin `@lincyaw/addon-motion` adds `{scene}`: a timeline of the document's `scenes/` written with GSAP, Anime.js, Motion, Three.js or Remotion, cut into steps by `:durations:`. The host gains the time in a step (`useStepTime`, driven by the page or by a lecture through `STEP_CLOCK`) and components' named actions (`useActions`), which replay the `click` of a lecture. A component node can declare `durations`, and a synthesized lecture stays on a step until its animations have played. `presmium-lecture export` draws the animations frame by frame at 30 frames a second by default, adds a WebVTT subtitle track for each language of the captions and writes them next to the video, and `--burn <language>` draws the captions on the picture. The guidance cursor glides on the step's time, so videos show it moving. Inside a slide, the slides host's `useCursor` gives that slide and its clicks, so a preview of the next slide stays settled. The renderers give a component node's `durations` to its component as the prop `durations`.
- 7b54df0: Name the workbench's public API after what each name does, and start the workspace server the same way in the bundle and in studio. Old name to new name:
  
  - `@lincyaw/workbench`:
    - components: `DocumentView` to `DocumentEditor`, `WorkbenchCommands` to `QuickOpen`; `WorkbenchProvider`'s prop `protectChanges` to `isPrimary`.
    - hooks: `useWorkbench(select)` to `useWorkbenchState(select)`, `useWorkbenchStore()` to `useWorkbench()`.
    - `ServiceError` to `WorkspaceServerError`; `placeAt`, `placeOf` and `Place` to `findPlaceAtLine`, `findPlaceSource` and `PlaceWithSource`.
    - `WorkspaceClient`'s methods: `documents`, `operate`, `files`, `source`, `save`, `ir`, `events`, `diagnostics`, `diagnosticEvents`, `preview`, `workbench`, `review`, `accept`, `reject`, `restore`, `changes`, `commit`, `discard`, `revisions` and `revert` to `readDocuments`, `operateDocument`, `readFiles`, `readSource`, `saveSource`, `readIr`, `subscribeIr`, `readDiagnostics`, `subscribeDiagnostics`, `readPreview`, `readWorkbenchInfo` (read once), `subscribeReview`, `acceptReview`, `rejectReview`, `restoreReview`, `readChanges`, `commitChanges`, `discardChanges`, `readRevisions` and `revertRevision`; `focus(document, focus?)` is `readFocus(document)` and `writeFocus(document, focus)`.
    - `Workbench`'s methods: `operate`, `revert`, `edited`, `moved`, `selectSource`, `setView`, `previewReport` and `subscribeCommands` to `operateDocument`, `revertRevision`, `recordEdit`, `syncCursorLine`, `focusSourceSelection`, `setPreviewRenderer`, `handlePreviewReport` and `subscribePreviewShortcuts`; `openSource(document, path, at)` to `openWorkspaceFile(path, { document, ...at })`, where no `document` keeps the selected lecture.
    - `WorkbenchState`'s fields: `dark`, `failure`, `noRoutes`, `open`, `active`, `line`, `view`, `shown`, `diagnosticsUnavailable`, `diagnosticsRepairing`, `picking`, `focusPending`, `leaving`, `leaveSaving`, `leaveFailed`, `changed` and `history` to `isDark`, `documentsFailure`, `isBundleDisabled`, `openFiles`, `activeFile`, `cursorLine`, `previewRenderer`, `previewIrRevision`, `isDiagnosticsUnavailable`, `isRepairingDiagnostics`, `isPicking`, `isFocusPending`, `unsavedOnLeave`, `isSavingOnLeave`, `hasSaveOnLeaveFailed`, `uncommitted` and `revisions`; `OpenFile.dirty` to `isDirty`; `Reveal.mark` and `seq` to `highlight` and `sequence`; the constructor's option `dark` to `isDark`.
    - `EditorOptions`' `save`, `changed`, `moved` and `selected` to `onSave`, `onChange`, `onCursorLine` and `onSelect`; `SourceEditor.problems` to `setProblems`.
    - New: `WORKSPACE_SCOPE`, `isWorkspaceRootOpen`, `selectedDocument`, `DocumentPane`. `Locale` and `localeOf` are exported from the messages.
    - No longer exported: the workspace server's wire types (import them from `@lincyaw/kernel`), `PANELS`, `PanelDescriptor`, `PageIssue`, `PreviewRenderer` (in `@lincyaw/kernel`), and the unused React `PmSegmented`, `PmTabs`, `PmPopover`, `PmDrawer` and `Choice`.
  - `@lincyaw/dsh`:
    - `@lincyaw/dsh/launch` adds `launchNode`, `launchWorkspaceServer`, `isLauncherVariable`, `inheritedEnv`, `workspaceServerEnv`, `SERVE_READY` and `WORKSPACE_READY`; it no longer exports `dshVersion`, `WATCHDOG`, `PACKAGE_DIR`, `PACKAGE_NAME`, `backgroundPriority`, `NODE_RESOURCE_ARGS` and `resourceEnvironment`.
    - The `presmium serve` the `presmium-service` row starts itself no longer inherits `PRESMIUM_MODEL_*`, `PRESMIUM_SERVICE_*`, `PRESMIUM_WORKSPACE` and `PORT`, as the one studio starts.
    - The rows' entry files moved from `rows/` to `entries/`; the package's exports are unchanged.
  - `@lincyaw/studio`: `Studio.service` to `workspaceServerUrl`, `StudioOptions.host` to `listenAddress`; the package exports only `main` and `MainOptions`.
  - `@lincyaw/design`: `FONTS` and `Shape` are no longer exported.
- 48cd6be: 窄屏下文档编辑器的行内公式弹层靠近右边缘或底部时平移、翻转留在视口内，“确定”按钮不再被推出屏幕；菜单比按钮两侧空间都高时与视口边缘保持间距并在内部滚动；链接工具条在行尾时平移回视口。宽屏下空间足够的弹层位置不变。
- 77dcd60: Bound native BlockNote comment cards to the viewport and wrap unspaced URLs, identifiers and mixed CJK without changing content. Limit the native editor height with independent scrolling so the original Save action remains reachable in floating and sidebar comments.
- 32aaa4b: Keep existing comment cards out of native body pointer selection while preserving native thread focus, replies and canonical ranges.
- c296f5b: 触屏直接提供原生批注的解决、重新打开和更多操作；操作栏保留独立行，不遮挡作者、日期或正文，桌面悬停时卡片高度保持稳定。
- 4e94632: 原生图片面板使用公共输入、行动与加载样式，桌面和触屏保持一致的字号及热区，窄屏面板保留视口边距。
- 478ae25: Edit typed narration in native fields embedded beside document animations. Preserve cue and pronunciation semantics, isolate native field selection and history, and keep later narration and production changes when undoing body edits.
- 5e71240: Organize video production into a page and asset browser, central monitor, tabbed step inspector and full-width timeline. Reuse compact dock controls, keep editors mounted across tabs, move export into a dialog and let embedded production previews use the workbench's playback controls.
- 1bdd5e1: Give video production resizable visual/script and workspace/timeline panes, compact controls and bounded issue feedback. Keep voice selection visible and remove duplicate timeline step buttons while retaining mounted previews across narrow-screen tabs.
- e64e993: Add a controlled accessible production timeline with visual, voice and caption tracks, precise time input, native range gestures, stable step selection, viewport zoom and fit. Preserve unknown and estimated timing, render waveforms only from supplied real samples, and share compact, regular and touch styles with formal Figma variants.
- dc7e399: Keep document caption editing focused on captions and narration start, with duration, inheritance and pronunciation tools in Video production. Remove permanent implementation explanations and keep timeline keyboard instructions as an accessible description without consuming visible editing space.
  
  Existing pronunciation replacements render as written text in the document and retain their editable pronunciation settings in Video production.
- 672d5e5: Use React components and host stores for assistant, classroom and session interfaces. Discover React component sources and generate React plugin projects, with matching examples and authoring guidance. Preserve named actions, classroom subscriptions and reversible step rendering through React hooks.
- 01b7cee: Unify source files and document or slides previews in editor resource tabs. Open files directly, split previews only on request, and retain drafts and undo history when switching or closing preview tabs. Use the same tabs on narrow screens and show selected conversation context below the editor.
  
  Hide duplicate document-list and slide-resource links inside embedded web previews, keeping teaching tools and chapter navigation.
  
  Keep keyboard focus on the stable resource strip, support saving from focused source tabs, and collapse empty or initially unopened problem panels.
- 7e136ff: 将步骤字幕与播放字幕统一悬浮在幻灯片画布内的底部安全区，字幕显隐不再挤压画面或改变幻灯片缩放。
- 6caf496: Add a shared sortable list using dnd kit and use it for document page reordering. Keep page selection, menus, pending text and captions independent of reorder gestures, preserve stable entity bindings, and provide keyboard, pointer and touch controls through the shared design system.
- 01b7cee: Use a shared screen layer above classroom badges and player controls so blacking out the audience view covers the whole presentation in both web and slides forms.
- 672d5e5: Edit narration and captions for each presentation step in the workbench, with a choice of speaking during or after its animation. Save explicit step bindings in MyST, preserve drafts and source conflicts, and use the same timing for playback and video captions. Replace author role banners with compact icons and page/step references; add direct animation step buttons and a presentation step menu. Keep the current step while preparing or refreshing narration playback.
- c56b4cc: 将讲授播放、进度条与导航合并为同一横排，删除重复的页码步号，修复进度轨道缺少已播比例时不显示的问题；播放与字幕采用图标，倍速、字幕语言和只读列表移入更多菜单；移除回放控件中的音色来源徽标，保留导出来源标记。
- a2039e8: Keep one presentation entry beside the document view. Prepare configured lecture playback in the presentation and make video files through Export. Use shared overlay tokens so playback controls remain clickable, and reserve layout space for the player and captions so the whole slide fits above them.
- ae6b2a0: The workbench shows the web form in a prebuilt viewer, as a PDF viewer shows any PDF: no dev server per document.
  
  - `@lincyaw/web`: the viewer app (the web form's runtime with the workspace's plugins, built once into the user's cache and shared by every workspace) and each document's own code in a small bundle that imports Vue, Presmium's packages and the plugins' public subpaths through the app's import map. The workspace site serves them below `<base>__app/` (`SiteDevServer.app`); a document whose plugins bring Vite plugins of their own still goes to its dev server. A document's typography is our own stylesheet (`.pm-document`), the same on the site and in the viewer.
  - `@lincyaw/kernel`: `PresmiumNodePlugin.documentModules`, the virtual modules a plugin generates for each document, which the viewer takes from the document's bundle; `SiteDevServer.app`; `PREVIEW_APPEARANCE_PARAM` and `previewAppearance()`, so that a preview's first paint has the workbench's appearance.
  - `@lincyaw/addon-motion`: gives the document's scenes as a document module.
  - `@lincyaw/workspace`: `preview` answers the viewer's page once it is built (an opened document waits for it a while; a prefetch only starts it), else the dev server's.
  - `@lincyaw/workbench`: previews load with the workbench's appearance in their address.
  - `@lincyaw/viewer`: the page view's root has the `pm-document` class.
  - `@lincyaw/design`: `--pm-space-12`.
- 81e7767: Use Reka UI for shared Vue overlays, tabs and presentation focus management, Lucide for shared icons, and VueUse for theme observation. Parse reader question streams with eventsource-parser, including multiline SSE events. Keep lecture playback controls within the presentation focus scope.
- fe80e51: Add shared target tokens for regular controls, touch hit areas and larger context icons, and register the existing UI icon/font asset sources. Define desktop workbench properties and toolbars as compact controls using the existing 30px height, 13px text and 4/8/12px spacing tokens; regular dialogs use 36px controls, while touch inputs retain 44px hit areas and 16px text. Add an 80px compact narration-editor minimum height without changing the existing 192px editor token; regular textareas retain their 96px minimum.
  
  Specify thin, neutral input borders with sufficient default contrast, distinct focus and error states, and a separate compact Figma component set. Existing controls retain their appearance until their shared styles are migrated.
  
  Register named minimum widths for short numbers, time fields and the desktop canvas. Fix the interaction-state catalog and responsive layout rules in the design documentation without changing current component behavior.
  
  Add shared target colors for primary/accent hover and pressed states and a disabled-opacity token, keeping the current control stylesheet unchanged until migration.
  
  Register semantic editing, timing and loading icons from Lucide so prototypes and future controls use the shared map.
- 02bbab2: Keep the complete document visible, retain body and per-step script drafts across navigation and refresh, isolate save acknowledgements and jobs to their original target, and pause/rebuild playback on arbitrary step selection. Show actionable preview preparation and connection failures.
  
  Preserve readable prose in legacy documents as protected script blocks with the original step bindings; modern body-block projects keep explicit scripts in the step panel.
  
  Read existing voiceover without generating speech implicitly. Expose a truthful optional voice catalogue and exact-request cache lookup; unsupported or unavailable provider capabilities remain explicit.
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
