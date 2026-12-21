# @lincyaw/workbench

## 0.2.0-rc.206

### Patch Changes

- @lincyaw/design@1.0.0-rc.203
  - @lincyaw/kernel@1.0.0-rc.203
  - @lincyaw/viewer@1.0.0-rc.203

## 0.2.0-rc.205

### Patch Changes

- 4c6c3e4: Browse nested workspaces by folder in the Studio sidebar. Expand folders to see their documents, or switch back to the document tree to arrange parent and child documents.
- Updated dependencies [4c6c3e4]
  - @lincyaw/design@1.0.0-rc.202
  - @lincyaw/viewer@1.0.0-rc.202
  - @lincyaw/kernel@1.0.0-rc.202

## 0.2.0-rc.204

### Patch Changes

- 8bb46fa: Studio 的图形编辑器沿用工作台的分栏、工具栏与属性控件，支持步骤缩略图、对象搜索、四角缩放及触屏布局。确认文字或数值后，撤消和重做仍作用于当前步骤。
- Updated dependencies [8bb46fa]
  - @lincyaw/design@1.0.0-rc.201
  - @lincyaw/viewer@1.0.0-rc.201
  - @lincyaw/kernel@1.0.0-rc.201

## 0.2.0-rc.203

### Patch Changes

- 1b1615b: 在 Studio 输入 `/图形` 可插入逐步编辑的图形。拖动、缩放对象，修改文字、样式和连线时，工作台与 AI 共用 `index.pmd` 中当前步骤的数据。MCP 组件修改支持校验读取时的版本。网页、幻灯片与 SVG 导出共用图形绘制规则，Notebook 内嵌最后一个可见步骤的 SVG。
- Updated dependencies [1b1615b]
  - @lincyaw/kernel@1.0.0-rc.200
  - @lincyaw/viewer@1.0.0-rc.200
  - @lincyaw/design@1.0.0-rc.200

## 0.2.0-rc.202

### Patch Changes

- a7d67a0: 工作台支持折叠章节、全部展开与折叠，搜索时显示命中内容。可批量拖动、复制和转换块，拖动时显示缩进与落点。折叠块标题也可搜索。
- Updated dependencies [a7d67a0]
  - @lincyaw/kernel@1.0.0-rc.199
  - @lincyaw/design@1.0.0-rc.199

## 0.2.0-rc.201

### Patch Changes

- 5882e97: 折叠块标题可直接在文中编辑，回车进入正文。六点菜单支持设置读者默认状态和折叠同层选区。
- Updated dependencies [5882e97]
  - @lincyaw/design@1.0.0-rc.198
  - @lincyaw/kernel@1.0.0-rc.198

## 0.2.0-rc.200

### Patch Changes

- bc7d0fc: 支持通过斜杠菜单插入折叠块，或将已有内容设为折叠块。作者可设置初始状态，读者点击标题自行展开。
- Updated dependencies [bc7d0fc]
  - @lincyaw/kernel@1.0.0-rc.197
  - @lincyaw/design@1.0.0-rc.197

## 0.2.0-rc.199

### Patch Changes

- @lincyaw/design@1.0.0-rc.196
  - @lincyaw/kernel@1.0.0-rc.196

## 0.2.0-rc.198

### Patch Changes

- Updated dependencies [b87234b]
  - @lincyaw/design@1.0.0-rc.195
  - @lincyaw/kernel@1.0.0-rc.195

## 0.2.0-rc.197

### Patch Changes

- 2e41891: 正文内预览保留各页选中的步骤，切换页面时图示和讲稿不再跳回第一步。
- c87e702: 窄窗口下为正文块的添加按钮和拖动手柄保留完整的点击区域。
- Updated dependencies [c87e702]
  - @lincyaw/design@1.0.0-rc.194
  - @lincyaw/kernel@1.0.0-rc.194

## 0.2.0-rc.196

### Patch Changes

- 6bce333: macOS 窗口按钮避开工作区侧栏和应用栏，缩小正文编辑器的前三级标题并收紧行距。
- Updated dependencies [6bce333]
  - @lincyaw/design@1.0.0-rc.193
  - @lincyaw/kernel@1.0.0-rc.193

## 0.2.0-rc.195

### Patch Changes

- d056fc5: 点击正文中指向图表节点的链接时，工作台自动滚动到图表并触发场景的节点高亮与说明。
- Updated dependencies [d056fc5]
  - @lincyaw/kernel@1.0.0-rc.192
  - @lincyaw/design@1.0.0-rc.192

## 0.2.0-rc.194

### Patch Changes

- Updated dependencies [ad54dd2]
  - @lincyaw/kernel@1.0.0-rc.191
  - @lincyaw/design@1.0.0-rc.191

## 0.2.0-rc.193

### Patch Changes

- @lincyaw/design@1.0.0-rc.190
  - @lincyaw/kernel@1.0.0-rc.190

## 0.2.0-rc.192

### Patch Changes

- 60e132b: 用相对工作区的路径标明目标文稿和来源材料，修复 AI 写作和手动附加材料时无法定位子目录文件的问题。
- @lincyaw/design@1.0.0-rc.189
  - @lincyaw/kernel@1.0.0-rc.189

## 0.2.0-rc.191

### Patch Changes

- f476058: 空白文稿右栏支持直接插入内容块，也可在当前文稿中添加来源材料并请 AI 写作。
- @lincyaw/design@1.0.0-rc.188
  - @lincyaw/kernel@1.0.0-rc.188

## 0.2.0-rc.190

### Patch Changes

- @lincyaw/design@1.0.0-rc.187
  - @lincyaw/kernel@1.0.0-rc.187

## 0.2.0-rc.189

### Patch Changes

- 65a229e: AI 助手以紧凑卡片显示讲稿核对和材料写作进度，支持补充读者水平，并在采用草稿后显示页面和步骤摘要。
- @lincyaw/design@1.0.0-rc.186
  - @lincyaw/kernel@1.0.0-rc.186

## 0.2.0-rc.188

### Patch Changes

- @lincyaw/design@1.0.0-rc.185
  - @lincyaw/kernel@1.0.0-rc.185

## 0.2.0-rc.187

### Patch Changes

- 736196d: Send an anchored comment to the assistant and review the suggested replacement in context. Link accepted script changes to the affected step and its voiceover status.

## 0.2.0-rc.186

### Patch Changes

- 5c2f0ba: Browse, import and reuse local images, audio and videos from the document editor's asset library.
- @lincyaw/design@1.0.0-rc.184
  - @lincyaw/kernel@1.0.0-rc.184

## 0.2.0-rc.185

### Patch Changes

- f80c27d: Compare original and proposed passages in the assistant bar, inspect file diffs, and replay short number swaps described in a script. Rename the current chat from history and reopen background progress from the composer.
- @lincyaw/design@1.0.0-rc.183
  - @lincyaw/kernel@1.0.0-rc.183

## 0.2.0-rc.184

### Patch Changes

- 9e8ee38: Choose a document or one of its pages from the insert menu. Replace a broken link or reconnect a synced block in place, and restore a trashed source from the editor.
- @lincyaw/design@1.0.0-rc.182
  - @lincyaw/kernel@1.0.0-rc.182

## 0.2.0-rc.183

### Patch Changes

- 0e8180a: Keep the editor open when saving or switching layouts interrupts a reference update. Ignore stale results and let readers retry failed reference loads on narrow screens.
- @lincyaw/design@1.0.0-rc.181
  - @lincyaw/kernel@1.0.0-rc.181

## 0.2.0-rc.182

### Patch Changes

- 635e48c: Check the default model connection from the assistant bar. Keep replies with their document, show readable progress on small screens, and retry a stopped request without replacing a new draft. Distinguish submission errors from model connection failures.
- @lincyaw/design@1.0.0-rc.180
  - @lincyaw/kernel@1.0.0-rc.180

## 0.2.0-rc.181

### Patch Changes

- @lincyaw/design@1.0.0-rc.179
  - @lincyaw/kernel@1.0.0-rc.179

## 0.2.0-rc.180

### Patch Changes

- 69fe8d3: 工作台可检查并导入 Presmium 文稿文件夹，保留文稿间的引用。创建副本时可指定标题和保存位置，移动文稿时可搜索位置。编辑和视频制作共用导出面板，视频导出前可检查配音，支持停止确认和重试。支持追加与移除写作材料，在升级前列出旧版文稿，恢复本地草稿前可预览文字差异。修复窗口变窄时画面预览误报加载失败。
- Updated dependencies [69fe8d3]
  - @lincyaw/design@1.0.0-rc.178
  - @lincyaw/kernel@1.0.0-rc.178

## 0.2.0-rc.179

### Patch Changes

- Updated dependencies [fed556c]
  - @lincyaw/design@1.0.0-rc.177
  - @lincyaw/kernel@1.0.0-rc.177

## 0.2.0-rc.178

### Patch Changes

- 5035edf: 工作台以紧凑的浮动输入栏显示 AI 对话、任务与历史，合并文稿工具栏，增加文稿收藏并优化主页、提示、窄屏布局和亮暗主题。
- Updated dependencies [5035edf]
  - @lincyaw/design@1.0.0-rc.176
  - @lincyaw/kernel@1.0.0-rc.176

## 0.2.0-rc.177

### Patch Changes

- cd400bb: Open links to other workspace documents when clicked in the editor, including relative links already saved in notes.
- @lincyaw/design@1.0.0-rc.175
  - @lincyaw/kernel@1.0.0-rc.175

## 0.2.0-rc.176

### Patch Changes

- ea3985d: Edit shared text and component parameters directly in a synced block and save the change back to the original document.
- @lincyaw/design@1.0.0-rc.174
  - @lincyaw/kernel@1.0.0-rc.174

## 0.2.0-rc.175

### Patch Changes

- 0dd2550: Render synced animations and other components directly in the editor, using the original block’s assets and settings.
- Updated dependencies [0dd2550]
  - @lincyaw/design@1.0.0-rc.173
  - @lincyaw/kernel@1.0.0-rc.173

## 0.2.0-rc.174

### Patch Changes

- @lincyaw/design@1.0.0-rc.172
  - @lincyaw/kernel@1.0.0-rc.172

## 0.2.0-rc.173

### Patch Changes

- 0cfdc4f: Open documents and comments that combine inline code with other text formatting, keeping all of the saved styles.
- @lincyaw/design@1.0.0-rc.171
  - @lincyaw/kernel@1.0.0-rc.171

## 0.2.0-rc.172

### Patch Changes

- Updated dependencies [1174013]
  - @lincyaw/kernel@1.0.0-rc.170
  - @lincyaw/design@1.0.0-rc.170

## 0.2.0-rc.171

### Patch Changes

- 7e2b295: 修复外部 AI 助手连续编辑文稿时，工作台因反复重绘目标高亮而卡死的问题。
- @lincyaw/design@1.0.0-rc.169
  - @lincyaw/kernel@1.0.0-rc.169

## 0.2.0-rc.170

### Patch Changes

- @lincyaw/design@1.0.0-rc.168
  - @lincyaw/kernel@1.0.0-rc.168

## 0.2.0-rc.169

### Patch Changes

- Updated dependencies [e729fd5]
  - @lincyaw/kernel@1.0.0-rc.167
  - @lincyaw/design@1.0.0-rc.167

## 0.2.0-rc.168

### Patch Changes

- Updated dependencies [97df936]
  - @lincyaw/kernel@1.0.0-rc.166
  - @lincyaw/design@1.0.0-rc.166

## 0.2.0-rc.167

### Patch Changes

- @lincyaw/design@1.0.0-rc.165
  - @lincyaw/kernel@1.0.0-rc.165

## 0.2.0-rc.166

### Patch Changes

- Updated dependencies [b0500a4]
  - @lincyaw/kernel@1.0.0-rc.164
  - @lincyaw/design@1.0.0-rc.164

## 0.2.0-rc.165

### Patch Changes

- @lincyaw/design@1.0.0-rc.163
  - @lincyaw/kernel@1.0.0-rc.163

## 0.2.0-rc.164

### Patch Changes

- @lincyaw/design@1.0.0-rc.162
  - @lincyaw/kernel@1.0.0-rc.162

## 0.2.0-rc.163

### Patch Changes

- 523024a: Avoid rescanning table identities while typing in documents without tables, retaining full checks when tables or unfamiliar editor operations are present.
- @lincyaw/design@1.0.0-rc.161
  - @lincyaw/kernel@1.0.0-rc.161

## 0.2.0-rc.162

### Patch Changes

- @lincyaw/design@1.0.0-rc.160
  - @lincyaw/kernel@1.0.0-rc.160

## 0.2.0-rc.161

### Patch Changes

- Updated dependencies [d620822]
  - @lincyaw/kernel@1.0.0-rc.159
  - @lincyaw/design@1.0.0-rc.159

## 0.2.0-rc.160

### Patch Changes

- @lincyaw/design@1.0.0-rc.158
  - @lincyaw/kernel@1.0.0-rc.158

## 0.2.0-rc.159

### Patch Changes

- @lincyaw/design@1.0.0-rc.157
  - @lincyaw/kernel@1.0.0-rc.157

## 0.2.0-rc.158

### Patch Changes

- @lincyaw/design@1.0.0-rc.156
  - @lincyaw/kernel@1.0.0-rc.156

## 0.2.0-rc.157

### Patch Changes

- @lincyaw/design@1.0.0-rc.155
  - @lincyaw/kernel@1.0.0-rc.155

## 0.2.0-rc.156

### Patch Changes

- @lincyaw/design@1.0.0-rc.154
  - @lincyaw/kernel@1.0.0-rc.154

## 0.2.0-rc.155

### Patch Changes

- @lincyaw/design@1.0.0-rc.153
  - @lincyaw/kernel@1.0.0-rc.153

## 0.2.0-rc.154

### Patch Changes

- fa72a95: Open large documents faster on desktop while retaining native toolbar and touch-keyboard behavior. Avoid background comment-positioning errors after a document closes.
- @lincyaw/design@1.0.0-rc.152
  - @lincyaw/kernel@1.0.0-rc.152

## 0.2.0-rc.153

### Patch Changes

- @lincyaw/design@1.0.0-rc.151
  - @lincyaw/kernel@1.0.0-rc.151

## 0.2.0-rc.152

### Patch Changes

- 66ceec8: 提升长文稿在工作台中打开的速度，保持页标题的排版、编辑、复制与历史行为。
- @lincyaw/design@1.0.0-rc.150
  - @lincyaw/kernel@1.0.0-rc.150

## 0.2.0-rc.151

### Patch Changes

- 9576924: Batch synced blocks from the same source document into bounded reads, preserving fresh source snapshots, asset URLs and compatibility with individual reads.
- Updated dependencies [9576924]
  - @lincyaw/kernel@1.0.0-rc.149
  - @lincyaw/design@1.0.0-rc.149

## 0.2.0-rc.150

### Patch Changes

- e662747: Index block ownership once per document read to speed up search and reference updates in long documents, preserving page ownership, reference resolution and diagnostics. Refresh cached reference previews and synced blocks when a verified source or project observation changes.
- Updated dependencies [e662747]
  - @lincyaw/kernel@1.0.0-rc.148
  - @lincyaw/design@1.0.0-rc.148

## 0.2.0-rc.149

### Patch Changes

- @lincyaw/design@1.0.0-rc.147
  - @lincyaw/kernel@1.0.0-rc.147

## 0.2.0-rc.148

### Patch Changes

- 8fbc917: Keep document node view callbacks stable across save-status updates and reuse effective settings for each source snapshot to reduce unnecessary editor rendering.
- @lincyaw/design@1.0.0-rc.146
  - @lincyaw/kernel@1.0.0-rc.146

## 0.2.0-rc.147

### Patch Changes

- @lincyaw/design@1.0.0-rc.145
  - @lincyaw/kernel@1.0.0-rc.145

## 0.2.0-rc.146

### Patch Changes

- @lincyaw/design@1.0.0-rc.144
  - @lincyaw/kernel@1.0.0-rc.144

## 0.2.0-rc.145

### Patch Changes

- @lincyaw/design@1.0.0-rc.143
  - @lincyaw/kernel@1.0.0-rc.143

## 0.2.0-rc.144

### Patch Changes

- @lincyaw/design@1.0.0-rc.142
  - @lincyaw/kernel@1.0.0-rc.142

## 0.2.0-rc.143

### Patch Changes

- Updated dependencies [017dcb0]
  - @lincyaw/kernel@1.0.0-rc.141
  - @lincyaw/design@1.0.0-rc.141

## 0.2.0-rc.142

### Patch Changes

- 0657690: Reuse prebuilt official viewers and document code across checks, previews and builds, retain paused previews when switching views, load CLI commands on demand, and reduce document validation and unchanged-history work while preserving diagnostics and editing behavior.
- Updated dependencies [0657690]
  - @lincyaw/kernel@1.0.0-rc.140
  - @lincyaw/design@1.0.0-rc.140

## 0.2.0-rc.141

### Patch Changes

- @lincyaw/design@1.0.0-rc.139
  - @lincyaw/kernel@1.0.0-rc.139

## 0.2.0-rc.140

### Patch Changes

- @lincyaw/design@1.0.0-rc.138
  - @lincyaw/kernel@1.0.0-rc.138

## 0.2.0-rc.139

### Patch Changes

- Updated dependencies
  - @lincyaw/kernel@1.0.0-rc.137
  - @lincyaw/design@1.0.0-rc.137

## 0.2.0-rc.138

### Patch Changes

- @lincyaw/design@1.0.0-rc.136
  - @lincyaw/kernel@1.0.0-rc.136

## 0.2.0-rc.137

### Patch Changes

- Updated dependencies
  - @lincyaw/design@1.0.0-rc.135
  - @lincyaw/kernel@1.0.0-rc.135

## 0.2.0-rc.136

### Patch Changes

- Upgrade Studio to DeepSeek Harness 0.2.3-alpha.2 and Node.js 24.22.3 (or 26.13.1 and later), including desktop, cloud, CI and project templates. Preserve candidate tools across agent steps, await service cleanup, and adapt client styles and session navigation to the new framework contracts. Official task progress and service connectors remain available through Plugins.
- @lincyaw/design@1.0.0-rc.134
  - @lincyaw/kernel@1.0.0-rc.134

## 0.2.0-rc.135

### Patch Changes

- Problems are explained in the author's language with the original text under Details; signing out of the cloud takes one step; copies of shared documents are named as copies; Settings has a heading; only a first start says it takes longer; the start screen retries a check that hangs instead of waiting on it; notebook export and code-environment messages no longer use Jupyter jargon.
- @lincyaw/design@1.0.0-rc.133
  - @lincyaw/kernel@1.0.0-rc.133

## 0.2.0-rc.134

### Patch Changes

- @lincyaw/design@1.0.0-rc.132
  - @lincyaw/kernel@1.0.0-rc.132

## 0.2.0-rc.133

### Patch Changes

- @lincyaw/design@1.0.0-rc.131
  - @lincyaw/kernel@1.0.0-rc.131

## 0.2.0-rc.132

### Patch Changes

- @lincyaw/design@1.0.0-rc.130
  - @lincyaw/kernel@1.0.0-rc.130

## 0.2.0-rc.131

### Patch Changes

- Updated dependencies
  - @lincyaw/design@1.0.0-rc.129
  - @lincyaw/kernel@1.0.0-rc.129

## 0.2.0-rc.130

### Minor Changes

- Last round of fixes for first-time authors: the package has a README with install paths that work under pnpm 11, `presmium --version`, and `presmium new` prints the command that runs your installation (`--lang` sets the starter document's language); document folders keep the title's script; 放映 fits crowded pages and shows a scroll cue when it can't; captions keep their own room at the slide bottom; the problem count sits in the status bar and stays steady while typing; each workspace has its own AI chats; reference cards open reliably and the tree menu has 在右侧打开; /图片 opens the file picker; step properties name their page and step; clearer wording; focus stays in the editor after creating a document; Edge voices have friendly names on every engine.

### Patch Changes

- Updated dependencies
  - @lincyaw/kernel@1.0.0-rc.128
  - @lincyaw/design@1.0.0-rc.128

## 0.2.0-rc.129

### Minor Changes

- Third round of fixes for first-time authors: imported PowerPoint and Word documents export as PDF and PowerPoint; import notices stay as comments on the page; a simpler export list; no viewer footer in PowerPoint; the presenter view plays, pauses and toggles captions in the audience window and follows the theme; crowded pages keep their heading in the presenter view and video; captions sit in the bottom safe area; voiceover refreshes video production; friendly voice names everywhere; the AI status tells the truth and the connection test shows progress; the local-draft warning no longer sticks; formulas and links in table cells; tooltips close after programmatic focus; workspaces with nested repositories start.

### Patch Changes

- Updated dependencies
  - @lincyaw/kernel@1.0.0-rc.127
  - @lincyaw/design@1.0.0-rc.127

## 0.2.0-rc.128

### Minor Changes

- Second round of fixes for first-time authors: PowerPoint export is editable with speaker notes; crowded slides scroll in 放映 and warn while editing; the presenter view shows each step's script; 放映 saves pending input first and disabled toolbar buttons keep focus; reopened chats work after a restart; Settings lists 模型 and 语音服务 and fits a phone; imported decks with notes start with video production on; export failures are explained from stable codes; typing in page titles stays smooth in long documents.

### Patch Changes

- Updated dependencies
  - @lincyaw/kernel@1.0.0-rc.126
  - @lincyaw/design@1.0.0-rc.126

## 0.2.0-rc.127

### Minor Changes

- Make Presmium usable for a first-time author: exports work in a new workspace and download when done (website as a ZIP); import PowerPoint files; a new document takes its name from its title; new pages take the caret; visual formula editing; wide tables and formulas scroll on narrow screens; search opens with Enter and the document tree has a context menu; set up an AI model in plain words with a connection test, resend failed requests; free built-in Edge voices with a one-step voice choice and timings in seconds; `presmium studio` prints one address.

### Patch Changes

- Updated dependencies
  - @lincyaw/kernel@1.0.0-rc.125
  - @lincyaw/design@1.0.0-rc.125

## 0.2.0-rc.126

### Patch Changes

- @lincyaw/design@1.0.0-rc.124
  - @lincyaw/kernel@1.0.0-rc.124

## 0.2.0-rc.125

### Patch Changes

- Keep typing in very long documents smooth: a document's local backup is no longer parsed and validated again after every keystroke.

## 0.2.0-rc.124

### Patch Changes

- Open a reference's card with a tap on touch screens; open citations and links on the side from the References tab; list child documents under their parents on the gallery's example library.
- Updated dependencies
  - @lincyaw/design@1.0.0-rc.123
  - @lincyaw/kernel@1.0.0-rc.123

## 0.2.0-rc.123

### Minor Changes

- 5ce783a: Open a reference's target read-only on the side; write a new document from source material with the AI; list missing reference and synced-block targets under Needs Attention; say why a restored document goes to the top level; name the ancestor each inherited setting comes from; list child documents under their parents on the site home.

### Patch Changes

- Updated dependencies [5ce783a]
  - @lincyaw/kernel@1.0.0-rc.122
  - @lincyaw/design@1.0.0-rc.122

## 0.2.0-rc.122

### Patch Changes

- 99f06f0: 在文稿正文中按 Ctrl+Z（或 ⌘Z）只撤消编辑器里的修改，编辑器没有可撤消的修改时不再撤消已保存的版本；沿引用打开另一份文稿时，光标落在它的正文中。格式升级与文稿的创建成为版本历史的边界：不再出现在可撤消的步骤中，撤消或还原到它之前会被拒绝并说明原因，不会再留下旧格式的文稿或让文稿从文稿树中消失。
- 73cead9: 工作台左侧换成工作区侧栏：搜索（Ctrl+K，按标题和正文）、主页、最近打开、可拖动调整上下级与顺序的文稿树和回收站；行上可以新建子文稿、重命名、创建副本、移动和移到回收站，移动与移到回收站之后底部提示可以撤消。应用栏显示上级文稿路径；页面目录移到右栏的“目录”，旁边新增“引用”（引用了本文、本文引用与同步块）。正文里输入 @ 或 [[ 插入指向其他文稿的引用，悬停可预览、单击打开；斜杠菜单可以插入同步块和子文稿，内容块菜单可以复制同步块链接，同步块可以编辑原文或转为副本。主页改为新建、需要处理与最近打开；还有旧格式文稿时说明有多少份等待升级，不再显示空列表。字幕大小与音色注明继承自哪份上级文稿，字幕大小可以改回继承值。窄屏上文稿树是抽屉，引用在文稿末尾。“导入文档”改称“导入文稿”。
- Updated dependencies [73cead9]
  - @lincyaw/design@1.0.0-rc.121
  - @lincyaw/kernel@1.0.0-rc.121

## 0.2.0-rc.121

### Patch Changes

- Updated dependencies [6ac85f4]
  - @lincyaw/kernel@1.0.0-rc.120
  - @lincyaw/design@1.0.0-rc.120

## 0.2.0-rc.120

### Patch Changes

- f3f5f89: 文稿格式升级到版本 2，旧格式不再能直接打开：每份文稿的文件由 `lecture.json` 改名为 `index.pmd`（内容仍是 JSON，翻译在 `locales/<语言>/index.pmd`）；文稿记下自己在文稿树中的位置（`placement`），可以放在另一份文稿之下，没有设置的语言、插件、渲染端与讲授默认值从上级文稿和 `presmium.workspace.yaml` 新增的 `defaults:` 继承；`presmium.workspace.yaml` 不再列出 `documents:`，工作区中的每个 `index.pmd` 都是一份文稿，列表按文稿树排列。正文可以按 ID 引用其他文稿、页面或内容块，新增的同步块目前显示为占位。请在每个工作区或文稿目录运行 `presmium migrate`（先加 `--check` 查看要改什么），或在 Presmium Studio 首页点“升级”：它会重命名文件、补上位置、改写指向 `lecture.json` 的路径并删除 `documents:`，文稿自己的设置原样保留。新建单份文稿的项目类型改为 `presmium new --type document`（不再接受 `lecture`）。
- Updated dependencies [f3f5f89]
  - @lincyaw/kernel@1.0.0-rc.119
  - @lincyaw/design@1.0.0-rc.119

## 0.2.0-rc.119

### Patch Changes

- a29d9d2: 工作台换用白底蓝色强调的新配色与 32/28 控件尺寸，按钮分为主要、默认、ghost、文字与危险五种，提示条带语气图标与末端操作，文稿工具栏的放映与视频制作入口改为带提示的图标按钮。
- Updated dependencies [a29d9d2]
  - @lincyaw/design@1.0.0-rc.118
  - @lincyaw/kernel@1.0.0-rc.118

## 0.2.0-rc.118

### Patch Changes

- Updated dependencies [f316386]
  - @lincyaw/kernel@1.0.0-rc.117
  - @lincyaw/design@1.0.0-rc.117

## 0.2.0-rc.117

### Patch Changes

- @lincyaw/design@1.0.0-rc.116
  - @lincyaw/kernel@1.0.0-rc.116

## 0.2.0-rc.116

### Patch Changes

- Updated dependencies [955f6a6]
  - @lincyaw/kernel@1.0.0-rc.115
  - @lincyaw/design@1.0.0-rc.115

## 0.2.0-rc.115

### Patch Changes

- @lincyaw/design@1.0.0-rc.114
  - @lincyaw/kernel@1.0.0-rc.114

## 0.2.0-rc.114

### Patch Changes

- @lincyaw/design@1.0.0-rc.113
  - @lincyaw/kernel@1.0.0-rc.113

## 0.2.0-rc.113

### Patch Changes

- @lincyaw/design@1.0.0-rc.112
  - @lincyaw/kernel@1.0.0-rc.112

## 0.2.0-rc.112

### Minor Changes

- 7ac9d71: Import Markdown and Word files or folders into editable documents from the workspace home page or CLI. Preserve one document per file, folder hierarchy, local images, cross-file links and exact original files; convert Word basic formatting and embedded images. Publish each workspace import as one reversible history change.

### Patch Changes

- Updated dependencies [7ac9d71]
  - @lincyaw/kernel@1.0.0-rc.111
  - @lincyaw/design@1.0.0-rc.111

## 0.2.0-rc.111

### Patch Changes

- @lincyaw/design@1.0.0-rc.110
  - @lincyaw/kernel@1.0.0-rc.110

## 0.2.0-rc.110

### Patch Changes

- @lincyaw/design@1.0.0-rc.109
  - @lincyaw/kernel@1.0.0-rc.109

## 0.2.0-rc.109

### Patch Changes

- @lincyaw/design@1.0.0-rc.108
  - @lincyaw/kernel@1.0.0-rc.108

## 0.2.0-rc.108

### Patch Changes

- @lincyaw/design@1.0.0-rc.107
  - @lincyaw/kernel@1.0.0-rc.107

## 0.2.0-rc.107

### Patch Changes

- @lincyaw/design@1.0.0-rc.106
  - @lincyaw/kernel@1.0.0-rc.106

## 0.2.0-rc.106

### Patch Changes

- e4efe25: Explain how to reconnect an older AI-owned workspace service when MCP connection settings are unavailable after a desktop upgrade.

## 0.2.0-rc.105

### Patch Changes

- @lincyaw/design@1.0.0-rc.105
  - @lincyaw/kernel@1.0.0-rc.105

## 0.2.0-rc.104

### Patch Changes

- @lincyaw/design@1.0.0-rc.104
  - @lincyaw/kernel@1.0.0-rc.104

## 0.2.0-rc.103

### Patch Changes

- 87af823: 动画等非文字内容块的悬浮工具栏不再显示无法提交的文字批注入口；通过内容块右上角的本步批注记录意见，正文选区保留原生文字批注。
  
  阅读与运行默认使用连续滚动的双栏视图，左侧动画、右侧对应步骤字幕，充分利用页面宽度；客户端状态准确报告 scrolly 视图。
- Updated dependencies [87af823]
  - @lincyaw/kernel@1.0.0-rc.103
  - @lincyaw/design@1.0.0-rc.103

## 0.2.0-rc.102

### Patch Changes

- 3b84588: Use compact desktop buttons and concise action labels, unify global settings, add configurable stdio/HTTP MCP connections with copyable AI setup instructions, and provide signed desktop update discovery, download and confirmed installation. Open Studio through a lightweight entry, retain configuration and local addresses, reuse a live workspace, and hand off a consistent startup screen only when the document list is ready. Keep generated desktop resources replaceable on repeated builds.
- Updated dependencies [3b84588]
  - @lincyaw/kernel@1.0.0-rc.102
  - @lincyaw/design@1.0.0-rc.102

## 0.2.0-rc.101

### Patch Changes

- 打开新工作区时自动准备本地版本历史，显示“新建文稿”并支持创建第一份文稿，不需要先手动配置版本库。
- @lincyaw/design@1.0.0-rc.101
  - @lincyaw/kernel@1.0.0-rc.101

## 0.2.0-rc.100

### Patch Changes

- 4699554: 动画预览首帧直接恢复当前步骤，避免切页时进度条先显示末尾再回跳；动画进度条复用公共范围控件，保持播放和跳步时的尺寸与绘制稳定。
- @lincyaw/design@1.0.0-rc.100
  - @lincyaw/kernel@1.0.0-rc.100

## 0.2.0-rc.99

### Patch Changes

- @lincyaw/design@1.0.0-rc.99
  - @lincyaw/kernel@1.0.0-rc.99

## 0.2.0-rc.98

### Patch Changes

- 3ab31ee: 移除动画预览工具栏中用途不直观的属性按钮，保留其他组件的参数编辑入口。阅读与运行切换后工具按钮保持在右侧，动画与文字左右布局默认铺满可用画布；页首从标题开始显示，窄屏恢复步骤时正文避开固定动画。
- @lincyaw/design@1.0.0-rc.98
  - @lincyaw/kernel@1.0.0-rc.98

## 0.2.0-rc.97

### Patch Changes

- @lincyaw/design@1.0.0-rc.97
  - @lincyaw/kernel@1.0.0-rc.97

## 0.2.0-rc.96

### Patch Changes

- b08d9f0: 动画与文字共用批注编辑卡片、发布和 Enter 操作；动画批注可就地查看、回复和解决，保留步骤定位和草稿恢复，侧栏打开时保持单一编辑入口。
- Updated dependencies [b08d9f0]
  - @lincyaw/design@1.0.0-rc.96
  - @lincyaw/kernel@1.0.0-rc.96

## 0.2.0-rc.95

### Patch Changes

- @lincyaw/design@1.0.0-rc.95
  - @lincyaw/kernel@1.0.0-rc.95

## 0.2.0-rc.94

### Patch Changes

- 58b020f: 统一应用顶栏、文稿与视频制作工具栏和面板标题的尺寸、对齐及容器响应式布局。MCP 操作在既有顶栏显示紧凑状态，并定位、高亮实际操作的页面与元素；手动操作可暂停跟随。

  修复 macOS 桌面版内置 Node 的 JIT 与原生扩展签名权限，补充启动诊断和签名后的运行检查；应用通过输入管道管理 Studio 生命周期，macOS 强制退出时清理后台服务。
- Updated dependencies [58b020f]
  - @lincyaw/design@1.0.0-rc.94
  - @lincyaw/kernel@1.0.0-rc.94

## 0.2.0-rc.93

### Patch Changes

- @lincyaw/design@1.0.0-rc.93
  - @lincyaw/kernel@1.0.0-rc.93

## 0.2.0-rc.92

### Patch Changes

- @lincyaw/design@1.0.0-rc.92
  - @lincyaw/kernel@1.0.0-rc.92

## 0.2.0-rc.91

### Patch Changes

- Updated dependencies
  - @lincyaw/kernel@1.0.0-rc.91
  - @lincyaw/design@1.0.0-rc.91

## 0.2.0-rc.90

### Patch Changes

- @lincyaw/design@1.0.0-rc.90
  - @lincyaw/kernel@1.0.0-rc.90

## 0.2.0-rc.89

### Patch Changes

- @lincyaw/design@1.0.0-rc.89
  - @lincyaw/kernel@1.0.0-rc.89

## 0.2.0-rc.88

### Patch Changes

- @lincyaw/design@1.0.0-rc.88
  - @lincyaw/kernel@1.0.0-rc.88

## 0.2.0-rc.87

### Patch Changes

- @lincyaw/design@1.0.0-rc.87
  - @lincyaw/kernel@1.0.0-rc.87

## 0.2.0-rc.86

### Patch Changes

- @lincyaw/design@1.0.0-rc.86
  - @lincyaw/kernel@1.0.0-rc.86

## 0.2.0-rc.85

### Patch Changes

- Updated dependencies
  - @lincyaw/kernel@1.0.0-rc.85
  - @lincyaw/design@1.0.0-rc.85

## 0.2.0-rc.84

### Patch Changes

- @lincyaw/design@1.0.0-rc.84
  - @lincyaw/kernel@1.0.0-rc.84

## 0.2.0-rc.83

### Patch Changes

- @lincyaw/design@1.0.0-rc.83
  - @lincyaw/kernel@1.0.0-rc.83

## 0.2.0-rc.82

### Patch Changes

- @lincyaw/design@1.0.0-rc.82
  - @lincyaw/kernel@1.0.0-rc.82

## 0.2.0-rc.81

### Patch Changes

- Updated dependencies
- Updated dependencies
  - @lincyaw/kernel@1.0.0-rc.81
  - @lincyaw/design@1.0.0-rc.81

## 0.2.0-rc.80

### Patch Changes

- @lincyaw/design@1.0.0-rc.80
  - @lincyaw/kernel@1.0.0-rc.80

## 0.2.0-rc.79

### Patch Changes

- @lincyaw/design@1.0.0-rc.79
  - @lincyaw/kernel@1.0.0-rc.79

## 0.2.0-rc.78

### Patch Changes

- @lincyaw/design@1.0.0-rc.78
  - @lincyaw/kernel@1.0.0-rc.78

## 0.2.0-rc.77

### Patch Changes

- @lincyaw/design@1.0.0-rc.77
  - @lincyaw/kernel@1.0.0-rc.77

## 0.2.0-rc.76

### Patch Changes

- @lincyaw/design@1.0.0-rc.76
  - @lincyaw/kernel@1.0.0-rc.76

## 0.2.0-rc.75

### Patch Changes

- @lincyaw/design@1.0.0-rc.75
  - @lincyaw/kernel@1.0.0-rc.75

## 0.2.0-rc.74

### Patch Changes

- @lincyaw/design@1.0.0-rc.74
  - @lincyaw/kernel@1.0.0-rc.74

## 0.2.0-rc.73

### Patch Changes

- @lincyaw/design@1.0.0-rc.73
  - @lincyaw/kernel@1.0.0-rc.73

## 0.2.0-rc.72

### Patch Changes

- @lincyaw/design@1.0.0-rc.72
  - @lincyaw/kernel@1.0.0-rc.72

## 0.2.0-rc.71

### Patch Changes

- @lincyaw/design@1.0.0-rc.71
  - @lincyaw/kernel@1.0.0-rc.71

## 0.2.0-rc.70

### Patch Changes

- @lincyaw/design@1.0.0-rc.70
  - @lincyaw/kernel@1.0.0-rc.70

## 0.2.0-rc.69

### Patch Changes

- @lincyaw/design@1.0.0-rc.69
  - @lincyaw/kernel@1.0.0-rc.69

## 0.2.0-rc.68

### Patch Changes

- @lincyaw/design@1.0.0-rc.68
  - @lincyaw/kernel@1.0.0-rc.68

## 0.2.0-rc.67

### Patch Changes

- dfebc06: Move local draft recovery into Version History, with a quiet draft count on the existing history entry. Recover or discard a draft directly from its row, or discard all listed drafts together while preserving newer input from other windows.
- @lincyaw/design@1.0.0-rc.67
  - @lincyaw/kernel@1.0.0-rc.67

## 0.2.0-rc.66

### Patch Changes

- @lincyaw/design@1.0.0-rc.66
  - @lincyaw/kernel@1.0.0-rc.66

## 0.2.0-rc.65

### Patch Changes

- @lincyaw/design@1.0.0-rc.65
  - @lincyaw/kernel@1.0.0-rc.65

## 0.2.0-rc.64

### Patch Changes

- @lincyaw/design@1.0.0-rc.64
  - @lincyaw/kernel@1.0.0-rc.64

## 0.2.0-rc.63

### Patch Changes

- Updated dependencies [06e3914]
  - @lincyaw/kernel@1.0.0-rc.63
  - @lincyaw/design@1.0.0-rc.63

## 0.2.0-rc.62

### Patch Changes

- Updated dependencies [1cfad6a]
  - @lincyaw/kernel@1.0.0-rc.62
  - @lincyaw/design@1.0.0-rc.62

## 0.2.0-rc.61

### Patch Changes

- @lincyaw/design@1.0.0-rc.61
  - @lincyaw/kernel@1.0.0-rc.61

## 0.2.0-rc.60

### Patch Changes

- Updated dependencies [9b9746b]
  - @lincyaw/kernel@1.0.0-rc.60
  - @lincyaw/design@1.0.0-rc.60

## 0.2.0-rc.59

### Patch Changes

- @lincyaw/design@1.0.0-rc.59
  - @lincyaw/kernel@1.0.0-rc.59

## 0.2.0-rc.58

### Patch Changes

- 1e724c7: 通过现有 MCP 制作草稿操作读取与丢弃手工转写校对，沿用原生草稿存储和转写采用流程；保护组词、存储失败、跨窗口新输入与延迟保存结果。
- Updated dependencies [1e724c7]
  - @lincyaw/kernel@1.0.0-rc.58
  - @lincyaw/design@1.0.0-rc.58

## 0.2.0-rc.57

### Patch Changes

- @lincyaw/design@1.0.0-rc.57
  - @lincyaw/kernel@1.0.0-rc.57

## 0.2.0-rc.56

### Patch Changes

- Updated dependencies [b29fd08]
  - @lincyaw/kernel@1.0.0-rc.56
  - @lincyaw/design@1.0.0-rc.56

## 0.2.0-rc.55

### Patch Changes

- a0a0e0b: Inspect, read and explicitly discard native pending voice choices and individual media clip proposals through the existing editor action. Keep sibling inputs, synchronize open forms after confirmed local retirement and retain input when storage, source or composition guards refuse the operation. Make existing approvals reachable inside modal and nested dialogs without weakening their focus boundary.
- Updated dependencies [a0a0e0b]
  - @lincyaw/kernel@1.0.0-rc.55
  - @lincyaw/design@1.0.0-rc.55

## 0.2.0-rc.54

### Patch Changes

- 0b1348a: Restore new text and place-comment drafts and discard active comment inputs through the existing editor action. Ordinary restore selects the native target internally, returns compact feedback and preserves prior branches. Prefer direct common tools in operation search. Hide transport-owned source and connection fields from ordinary editor discovery. Keep asynchronous browser status receipts as compact as immediate completion, with full details available explicitly. Keep comment forms and selected reply threads open while answering approvals, retain newer input across cancellation and storage failures, and allow explicit local draft reads when saved JSON is invalid.
- Updated dependencies [0b1348a]
  - @lincyaw/kernel@1.0.0-rc.54
  - @lincyaw/design@1.0.0-rc.54

## 0.2.0-rc.53

### Patch Changes

- f992607: Inspect, read and explicitly discard native step timing, caption timing and recording range drafts through the existing compact editor action. Discovery omits input values; discard synchronizes open fields without saving the document, and retains proposals when storage, source or input guards fail.
- Updated dependencies [f992607]
  - @lincyaw/kernel@1.0.0-rc.53
  - @lincyaw/design@1.0.0-rc.53

## 0.2.0-rc.52

### Patch Changes

- @lincyaw/design@1.0.0-rc.52
  - @lincyaw/kernel@1.0.0-rc.52

## 0.2.0-rc.51

### Patch Changes

- 0f6dfc8: Control Studio home and document navigation through the existing editor action, with compact request handles and window observations. Preserve native body saves and recording range drafts across navigation; reject interrupted, stale or unauthorized requests without replay.
- Updated dependencies [0f6dfc8]
  - @lincyaw/kernel@1.0.0-rc.51
  - @lincyaw/design@1.0.0-rc.51

## 0.2.0-rc.50

### Patch Changes

- @lincyaw/design@1.0.0-rc.50
  - @lincyaw/kernel@1.0.0-rc.50

## 0.2.0-rc.49

### Patch Changes

- 69077db: Recover native body drafts through the existing compact editor action: bounded metadata and explicit fragment reads, preserved recovery branches, confirmed discard, and source-pinned retry with cancellation and conflict guards.
- Updated dependencies [69077db]
  - @lincyaw/kernel@1.0.0-rc.49
  - @lincyaw/design@1.0.0-rc.49

## 0.2.0-rc.48

### Patch Changes

- @lincyaw/design@1.0.0-rc.48
  - @lincyaw/kernel@1.0.0-rc.48

## 0.2.0-rc.47

### Patch Changes

- Updated dependencies [93de973]
  - @lincyaw/kernel@1.0.0-rc.47
  - @lincyaw/design@1.0.0-rc.47

## 0.2.0-rc.46

### Patch Changes

- Updated dependencies [910362b]
  - @lincyaw/kernel@1.0.0-rc.46
  - @lincyaw/design@1.0.0-rc.46

## 0.2.0-rc.45

### Patch Changes

- Updated dependencies [54141d9]
  - @lincyaw/kernel@1.0.0-rc.45
  - @lincyaw/design@1.0.0-rc.45

## 0.2.0-rc.44

### Patch Changes

- f0a5f16: Reuse native Studio view, editor history and recording controls through the compact MCP action interface, with exact pending-request cancellation and required-review enforcement. Share production enablement and owner-authorized voice training with canonical document and speech services.
- Updated dependencies [f0a5f16]
  - @lincyaw/kernel@1.0.0-rc.44
  - @lincyaw/design@1.0.0-rc.44

## 0.2.0-rc.43

### Patch Changes

- Updated dependencies [e8932fb]
  - @lincyaw/kernel@1.0.0-rc.43
  - @lincyaw/design@1.0.0-rc.43

## 0.2.0-rc.42

### Patch Changes

- @lincyaw/design@1.0.0-rc.42
  - @lincyaw/kernel@1.0.0-rc.42

## 0.2.0-rc.41

### Patch Changes

- Updated dependencies [5940bf2]
  - @lincyaw/kernel@1.0.0-rc.41
  - @lincyaw/design@1.0.0-rc.41

## 0.2.0-rc.40

### Patch Changes

- @lincyaw/design@1.0.0-rc.40
  - @lincyaw/kernel@1.0.0-rc.40

## 0.2.0-rc.39

### Patch Changes

- @lincyaw/design@1.0.0-rc.39
  - @lincyaw/kernel@1.0.0-rc.39

## 0.2.0-rc.38

### Patch Changes

- @lincyaw/design@1.0.0-rc.38
  - @lincyaw/kernel@1.0.0-rc.38

## 0.2.0-rc.37

### Patch Changes

- @lincyaw/design@1.0.0-rc.37
  - @lincyaw/kernel@1.0.0-rc.37

## 0.2.0-rc.36

### Patch Changes

- @lincyaw/design@1.0.0-rc.36
  - @lincyaw/kernel@1.0.0-rc.36

## 0.2.0-rc.35

### Patch Changes

- @lincyaw/design@1.0.0-rc.35
  - @lincyaw/kernel@1.0.0-rc.35

## 0.2.0-rc.34

### Minor Changes

- 02a24d7: 统一编译器与查看器的条件导出解析，修复分步执行超时后的重试；移除旧 Markdown 指令与角色适配接口，将动画定义规则归入动画插件，并将工作台的编辑器生命周期与制作动作分离为独立控制器。

### Patch Changes

- Updated dependencies [02a24d7]
  - @lincyaw/kernel@1.0.0-rc.34
  - @lincyaw/design@1.0.0-rc.34

## 0.2.0-rc.33

### Patch Changes

- 12912a6: Replace the previous step's caption editor when switching steps, keeping one editor instead of accumulating old captions in the sidebar.
- @lincyaw/design@1.0.0-rc.33
  - @lincyaw/kernel@1.0.0-rc.33

## 0.2.0-rc.32

### Patch Changes

- @lincyaw/design@1.0.0-rc.32
  - @lincyaw/kernel@1.0.0-rc.32

## 0.2.0-rc.31

### Patch Changes

- d2f07d1: Edit each step's script as native content blocks with insertion, deletion, merging and shared undo history.
  Keep saved script references, shared cues and production settings consistent with these edits.
- Updated dependencies [d2f07d1]
  - @lincyaw/kernel@1.0.0-rc.31
  - @lincyaw/design@1.0.0-rc.31

## 0.2.0-rc.30

### Patch Changes

- fecb9ab: Captions have a size for the whole document: `production.captions.scale` (0.7 to 1.6, default 1) multiplies the presentation's caption overlay and the captions burned into an exported lecture video, and Video Production's Captions tab sets it with **Caption size** / “字幕大小” (70% to 160% in steps of 10%). Burned captions are now about 60 px on a 1080p frame at the default size.
- dcd90a0: Video Production loads while the author is on a page or step the lecture leaves out: the preview goes to the first step of the lecture after it (the last one before it at the end of the document), and the timeline of such a page says it is not in the lecture. A step that a `{cue}next` of an earlier narration moves into stays in the lecture, so the cues after it no longer land one step late. `presmium script` keeps an edited narration's line breaks and blank lines, and writes a `\`, `{`, `}`, `⟦` or `⟧` that is text (and a `|` inside a pronunciation) with a `\` before it, so that braces written in a narration are no longer read back as a pronunciation. `presmium check` reports, as a warning, when it could not check the lecture video's length against `maximumDurationMs`, and an animation on a step the lecture leaves out no longer makes the whole plan's timing unknown. Captions burned into an exported video scale with the frame, near its bottom edge, in near-black ink on a see-through light gray, and never take more than two lines, as laid out on the frame (an identifier or a URL wraps inside the box and no longer takes a third line): a longer caption is shown in as few pieces of about equal length as fit, one after another, cut after a sentence or a clause where there is one; an ASCII `.`, `,`, `:`, `;`, `!` or `?` ends one only before a space or at the end, so 1,024, 3.14 and 10:30 stay whole and an English sentence ends at its period. A word-timed caption group that would pass 42 characters ends at its last comma or other clause mark instead of between two characters (“…后者要预判模型规模达” | “到多大时…” becomes “…训练方案，” | “后者要预判…”), in the video, its WebVTT captions and the web player alike. `presmium-lecture export --contact-sheet` reads the video once for all its frames, labels them with libass (FFmpeg's `ass` filter) and works with FFmpeg before 5.1; when every step is shorter than 0.6 s it writes no image and says why, where it failed with “Maximum call stack size exceeded” after encoding the video. `presmium mcp` documents `./tools` and `./call` for a document directory with those names.
- Updated dependencies [fecb9ab]
- Updated dependencies [0447441]
- Updated dependencies [dcd90a0]
  - @lincyaw/kernel@1.0.0-rc.30
  - @lincyaw/design@1.0.0-rc.30

## 0.2.0-rc.29

### Patch Changes

- 45e6837: Remove a duplicate hash dependency declaration from the Studio package metadata.

## 0.2.0-rc.28

### Patch Changes

- fb84105: Keep editing and saving while AI works, publish AI changes with source version checks, and preserve local drafts on network HTTP addresses.
- @lincyaw/design@1.0.0-rc.29
  - @lincyaw/kernel@1.0.0-rc.29

## 0.2.0-rc.27

### Patch Changes

- 4edc156: 批注锚点支持稳定的位置 `{ blockId, stepId }`（省略 `stepId` 表示整块）。工作台的动画、图表预览工具栏可对整个内容块或某一步新建批注，批注栏按文档顺序标注步骤；位置批注与文本批注共用同一套草稿备份、回复、解决与权限。块或步骤变化时，步骤失效的锚点降为块级，块失效才变为无锚点线程。MCP 的作者动作、语言服务器的页面归属与 JSON Schema 同步支持两种锚点。独立的批注编辑器（草稿预览与位置批注）改用设计令牌，暗色下不再显示成亮色输入框。
- Updated dependencies [4edc156]
  - @lincyaw/kernel@1.0.0-rc.28
  - @lincyaw/design@1.0.0-rc.28

## 0.2.0-rc.26

### Patch Changes

- b12d9f7: Support editing over LAN HTTP without Web Crypto: restore document, comment and component parameter drafts, read drafts through the AI assistant, and fingerprint imported audio with the same SHA-256 values as HTTPS.
- @lincyaw/design@1.0.0-rc.27
  - @lincyaw/kernel@1.0.0-rc.27

## 0.2.0-rc.25

### Patch Changes

- 2658af1: Allow `presmium studio --host 0.0.0.0` to listen on all local IPv4 network interfaces, with HTTP and WebSocket forwarding, reachable preview addresses, and browser-safe UUID generation on LAN HTTP pages.
- Updated dependencies [2658af1]
  - @lincyaw/kernel@1.0.0-rc.26
  - @lincyaw/design@1.0.0-rc.26

## 0.2.0-rc.24

### Patch Changes

- 6933f96: Remove the black-cat mascot and its animations from Studio, and stop showing the transient "AI is changing the document" notice. Export progress and changed-block highlighting continue without a mascot sprite, walking trail, conversation slot, or settings entry.
- Updated dependencies [6933f96]
  - @lincyaw/design@1.0.0-rc.25
  - @lincyaw/kernel@1.0.0-rc.25

## 0.2.0-rc.23

### Patch Changes

- @lincyaw/design@1.0.0-rc.24
  - @lincyaw/kernel@1.0.0-rc.24

## 0.2.0-rc.22

### Patch Changes

- @lincyaw/design@1.0.0-rc.23
  - @lincyaw/kernel@1.0.0-rc.23

## 0.2.0-rc.21

### Patch Changes

- @lincyaw/design@1.0.0-rc.22
  - @lincyaw/kernel@1.0.0-rc.22

## 0.2.0-rc.20

### Patch Changes

- @lincyaw/design@1.0.0-rc.21
  - @lincyaw/kernel@1.0.0-rc.21

## 0.2.0-rc.19

### Patch Changes

- @lincyaw/design@1.0.0-rc.20
  - @lincyaw/kernel@1.0.0-rc.20

## 0.2.0-rc.18

### Patch Changes

- @lincyaw/design@1.0.0-rc.19
  - @lincyaw/kernel@1.0.0-rc.19

## 0.2.0-rc.17

### Patch Changes

- Updated dependencies [54f0896]
  - @lincyaw/kernel@1.0.0-rc.18
  - @lincyaw/design@1.0.0-rc.18

## 0.2.0-rc.16

### Patch Changes

- Updated dependencies [e4a6636]
  - @lincyaw/design@1.0.0-rc.17
  - @lincyaw/kernel@1.0.0-rc.17

## 0.2.0-rc.15

### Patch Changes

- 3d19daf: The document editor fills its page: a press below the last block puts the caret at the end of the document, in its empty last paragraph or in a new one. A page's empty last paragraph shows the typing hint even without the caret. New Page selects the new page's default title, so the author's first words name it, and Enter at the end of a title goes into the page's empty body paragraph instead of adding another.
- 3d19daf: The document editor's slash menu has Insert Animation with AI…, beside Picture. It inserts nothing: it points the AI's focus at the block the menu was opened in, opens the AI Assistant and puts a request naming the place (the page, and after which paragraph or at its end) in its input box, with the caret at the end, for the author to say what the animation should show and send. Without a model the draft waits beneath the Set Up a Model notice. The workbench offers this through `onAgentDraft`, which the Studio client implements on the current chat's input box; text the author had already written there is kept above the draft.
- Updated dependencies [a76bea9]
- Updated dependencies [3d19daf]
- Updated dependencies [3d19daf]
- Updated dependencies [3d19daf]
  - @lincyaw/kernel@1.0.0-rc.16
  - @lincyaw/design@1.0.0-rc.16

## 0.2.0-rc.14

### Patch Changes

- 50fa16a: Sentences without a usable voiceover are reported once per reason, with how many there are and the titles of their pages, instead of one problem per sentence; exports name the reason in words rather than its code. The workbench shows a document's problems as one line above the page, with Details opening the list in a dialog and Fix with AI beside it.
- @lincyaw/design@1.0.0-rc.15
  - @lincyaw/kernel@1.0.0-rc.15

## 0.2.0-rc.13

### Patch Changes

- Updated dependencies [eb70da8]
- Updated dependencies [5c57e92]
  - @lincyaw/kernel@1.0.0-rc.14
  - @lincyaw/design@1.0.0-rc.14

## 0.2.0-rc.12

### Patch Changes

- @lincyaw/design@1.0.0-rc.13
  - @lincyaw/kernel@1.0.0-rc.13

## 0.2.0-rc.11

### Patch Changes

- @lincyaw/design@1.0.0-rc.12
  - @lincyaw/kernel@1.0.0-rc.12

## 0.2.0-rc.10

### Patch Changes

- @lincyaw/design@1.0.0-rc.11
  - @lincyaw/kernel@1.0.0-rc.11

## 0.2.0-rc.9

### Patch Changes

- @lincyaw/design@1.0.0-rc.10
  - @lincyaw/kernel@1.0.0-rc.10

## 0.2.0-rc.8

### Patch Changes

- Updated dependencies [fcaaa81]
  - @lincyaw/kernel@1.0.0-rc.9
  - @lincyaw/design@1.0.0-rc.9

## 0.2.0-rc.7

### Patch Changes

- @lincyaw/design@1.0.0-rc.8
  - @lincyaw/kernel@1.0.0-rc.8

## 0.2.0-rc.6

### Patch Changes

- Updated dependencies [a2a177c]
  - @lincyaw/design@1.0.0-rc.7
  - @lincyaw/kernel@1.0.0-rc.7

## 0.2.0-rc.5

### Patch Changes

- @lincyaw/design@1.0.0-rc.6
  - @lincyaw/kernel@1.0.0-rc.6

## 0.2.0-rc.4

### Patch Changes

- Updated dependencies [502e516]
- Updated dependencies [e1fcfaf]
  - @lincyaw/design@1.0.0-rc.5
  - @lincyaw/kernel@1.0.0-rc.5

## 0.2.0-rc.3

### Patch Changes

- @lincyaw/design@1.0.0-rc.4
  - @lincyaw/kernel@1.0.0-rc.4

## 0.2.0-rc.2

### Patch Changes

- @lincyaw/design@1.0.0-rc.3
  - @lincyaw/kernel@1.0.0-rc.3

## 0.2.0-rc.1

### Patch Changes

- @lincyaw/design@1.0.0-rc.2
  - @lincyaw/kernel@1.0.0-rc.2

## 0.2.0-rc.0

### Minor Changes

- 2236323: 在视频制作中导入本地音频素材，并明确采用或编辑当前步骤的片段。支持入出点、步骤内延后、音量、静音、恢复完整与移除；保存后自动准备当前预览，保留未采用输入和失败重试。
- b81637f: 为可选云端宿主公开文稿变更校验和 workbench 组件入口。工作区客户端支持注入认证传输与明确的宿主能力，读者使用只读编辑器，未接入的诊断和生产服务隐藏对应入口；本地省略能力时保持完整功能。历史显示真实作者，窄屏切换时正确收起导航。
- b81637f: 提供公共受控选择菜单、可搜索空间切换和应用侧栏、页面标题、文稿列表样式。空间切换将方向键候选与显式激活分开，公共选择菜单保留表单校验、禁用、错误、键盘与焦点行为，云端可复用这些控件组织多用户导航。
  
  历史面板允许主机为同一份版本列表配置明确的版本操作，并通过文稿视图公开传入；整版恢复与原有选择性撤销保持各自语义，操作进行时统一禁用其他历史动作。
- b81637f: DocumentView 通过返回、附加操作和历史版本动作配置复用于托管空间。编辑、放映和导出继续使用同一工作台及保存版本校验；宿主可配置编译等待时限，普通预览无需报价确认。历史列表可提供明确的整版恢复动作，并保留原有逐变更撤销的独立语义。
- ae6b2a0: Heavy outputs are compile jobs, as in Overleaf: the author or the AI starts them, sees their progress and log, and opens, plays or downloads their files.
  
  - `@lincyaw/kernel`: `PresmiumNodePlugin.exporters` (`Exporter`, `ExportContext`, `ExportOutput`); `RenderContext.log`; the jobs' types (`OutputTarget`, `CompileJob`, `JobFile`, `JobsAnswer`) and `OutputJobs`, the hosts' interface; `forEachLine` in `@lincyaw/kernel/node`.
  - `@lincyaw/compiler`: `BuildOptions.base` and `log`; `availableRenderers` and `documentExporters`; `serveDirectory` serves files through `send` (ranges, validators, conditional requests), with `?download` attachments and `origins` (CORS).
  - `@lincyaw/render-slides`: the slides as PDF or PowerPoint (`pdf`, `pptx`), for any document with the slides form; the Slidev build's output goes to the job's log.
  - `@lincyaw/addon-lecture`: the lecture as a video (`video`), with its captions and the frames' progress; `exportVideo` reports captions with their language.
  - `@lincyaw/addon-publish`: `presmium-export --format pptx`; its tools' output can go to a log, and a signal stops them.
  - `@lincyaw/workspace`: the jobs, one at a time, their files below `/__outputs/`, a revision made once; the `jobs`, `jobs/cancel` and `jobs/events` routes; the server host's `build` runs as jobs.
  - `@lincyaw/server`, `@lincyaw/mcp`: `ServerHost.jobs`; MCP `build` starts jobs (renderers and exports, `wait`), `get_builds` lists them.
  - `@lincyaw/workbench`: the Export pane; `@lincyaw/dsh` proxies the job routes and tells the AI about them; `@lincyaw/design`: the `export`, `download`, `video`, `website` and `notebook` icons.
- 6c00b87: 采纳五条设计规则：标题平衡换行、正文避免末行孤字（网页、幻灯片与编辑器）；嵌套圆角取外层减间隙（菜单项、Segmented 与搜索列表选项）；公共控件补齐按下态，新增骨架占位 `PmSkeleton` 用于打开文稿、页面栏与预览准备，批注侧栏为空时给出引导；成功与错误消息说明具体结果与下一步；动效只用 transform 与 opacity，令牌检查报告动画布局属性的过渡与关键帧。
- 70ffb60: Use shared accessible icon buttons for code execution controls. Add a document reading and execution view in Studio so authors can run code in the document layout without entering the slide presentation.
- 8e0c72f: Render animations and components inside the native document editor using isolated read-only block hosts. Load visible blocks without additional event streams, match saved source and runtime snapshots, and refresh when project code changes. Preserve native text selection and editing, provide direct runtime interaction and step-linked native caption/script editing, and share compact/touch controls and preview states through the design system.
- 637030d: Add versioned teaching-document JSON submissions with shared schema and reference validation, atomic document and project-file history, and source events independent of runtime compilation. Keep native editor drafts through delayed save receipts, offline reloads and document switches.
- f459728: Persist explicit step-relative caption times against the original typed narration and actual audio/timing basis. Share validated manual caption groups and gaps between the production plan, Web playback, VTT and video burn-in. Provide a Video-only line-break timing form and compact caption.timing.set/reset actions through the existing source-bound authoring transaction. Retain stale proposals without applying them to changed scripts or media, preserve later form input, and require explicit review before rebinding old times. Keep Doc controls, audio bytes, narration, cue times and word-alignment provenance unchanged.
- 302367d: Presmium has a mascot: a black Bombay kitten in silhouette that acts out what the AI Assistant is doing.
  
  - `@lincyaw/design/mascot` plays it: 22 actions drawn as key poses with their timing (sitting, walking, running, grooming, stretching, sleeping, and the assistant's thinking, reading, writing, asking and done), a black cat on light backgrounds and a white one on dark. `mascotFrame` is a function of the time, so a film can seek it. The sheets are generated by `pnpm --filter @lincyaw/design mascot` from the poses in `tools/mascot`.
  - In the workbench it sits in the chat's header (thinking, reading, writing, waiting for approval, done, then sitting, lying down and asleep as time passes), in the notice while the AI changes the document, walks to the places the AI changed in the editor and the preview, and runs along an export's progress bar.
  - Settings → General → Kitten shows or hides it everywhere.
  - The preview reports where the changed blocks are while they blink (`flashed`).
- 478ae25: Edit typed narration in native fields embedded beside document animations. Preserve cue and pronunciation semantics, isolate native field selection and history, and keep later narration and production changes when undoing body edits.
- b4e1194: Expose source and runtime-bound production plans with stable page, step and narration identities, real cache media, confirmed or estimated ranges, and immutable plan identifiers that include word timings. Reuse the existing lecture timeline for playback and export, support explicit silent and zero-narration plans without a speech provider, preserve the final pause, and report unsupported or incomplete plans without generating speech.
- 672d5e5: Unify the viewer, web shell, host and plugin components on React with external stores and shared React modules. Replace the Vue runtime and component sources, including generated plugin projects and examples.
  
  Add a lazy BlockNote body editor with source-preserving MyST saves and explicit narration blocks. Text pages, animation blocks and step narration share the preview protocol; narration timing and animation step navigation remain available during presentation.
- 29c35c2: Implement shared compact, regular and touch controls with token-based states. Add accessible workbench fields, tooltips, keyboard tabs and toolbars, segmented choices, stable loading indicators and modal focus handling; align host controls with the same public styles.
- 00e8fbf: Keep canonical document editing independent of runtime compilation. Subscribe to IR only during presentation, follow export jobs only while requested, and keep those optional streams mutually exclusive so HTTP/1 document saves retain a connection.
  
  Remove preview-to-Markdown writers, native text lenses, old script/voice panels and the custom selection comment layer. The parent BlockNote editor and versioned document session own editing, comments and history. Reject obsolete preview write requests explicitly. Remove automatic preview compilation on document-list hover or startup, and wait for the requested view acknowledgement before accepting initial iframe positions.
- 672d5e5: Edit narration and captions for each presentation step in the workbench, with a choice of speaking during or after its animation. Save explicit step bindings in MyST, preserve drafts and source conflicts, and use the same timing for playback and video captions. Replace author role banners with compact icons and page/step references; add direct animation step buttons and a presentation step menu. Keep the current step while preparing or refreshing narration playback.
- 0854838: 在视频制作中通过浏览器麦克风录制原音，停止后试听候选并明确保存为音频素材。录音与播放互斥，后台预览更新不会打断新录音；取消、切步、切文稿和失败回执保留已有候选并释放设备。同一原音在文稿撤消回原版本后也可再次保存，不采用失效回执。
- 0854838: Add Video-only transcription discovery, source-bound recognition requests and native correction drafts. Review and explicitly adopt text through the shared document transaction, retaining typed pronunciations/cues and shared narration decisions. Recover task references through real server reads and preserve newer input across late replies; adoption never starts voice generation automatically.
- a953cb8: The workbench previews the lecture video.
  
  - `@lincyaw/workbench`: a Video view beside Document, Present and Slides when the document can be made into a video: the presentation played on the lecture's timeline, with its narration, captions, cues and player, in a preview page of its own (kept while switching); above it, the video file's bar (made from the current content or before, its progress; make, play, download, cancel).
  - `@lincyaw/addon-lecture`: `defaultTrack`, the lecture a video is made of (the narrated script, else the only recording); in a workbench's preview the lecture view opens it at once.
  - `@lincyaw/web`: the viewer app takes the place and the view in its address (`?view=…&section=…&step=…`) and keeps an overlay view's place there, as the site does.
- d54ddce: Volcengine speech synthesis 2.0 (`seed-tts-2.0`) with all of its voices, and cloned voices trained from the workbench.
  
  - The Volcengine engine bundles the full 2.0 voice list. With the account's IAM access key pair (`PRESMIUM_SPEECH_VOLCENGINE_ACCESS_KEY_ID`, `PRESMIUM_SPEECH_VOLCENGINE_SECRET_ACCESS_KEY`, optional `PRESMIUM_SPEECH_VOLCENGINE_PROJECT`) the list and the account's cloned voices come from the account through Volcengine's official SDK; the keys are passed to it explicitly and reach no other address.
  - Cloned voices synthesize on 2.0 (`seed-icl-2.0`), and a busy account answers 429 rather than a failure.
  - `SpeechService.cloneVoice` and `cloneStatus`, the owner routes `clone` and `clone/status`, and `presmium-speech clone`: the speaker's consent, with the recording of the statement, is registered in the operator directory before the sample is sent. Cloned voices still need `settings.presmium.speech.cloned: true`.
  - The workbench's voice dialog has **Clone a voice…**: record or choose the consent statement and a sample (converted to WAV in the browser), confirm the cost, follow the training, and use the voice.
- 447d24d: The workbench owns its keyboard. While presenting, Space plays or pauses the lecture (and still moves to the next step when there is nothing to play); in Video Production, Space plays or pauses and the left and right arrows select the previous or next step, also while the preview has the focus (preview frames with `presmium-keys=playback` send them as the `shortcut` commands `play-pause`, `previous` and `next`). Ctrl+S (⌘S) saves at once anywhere, fields included, instead of opening the browser's Save dialog (the `save` shortcut command from the preview). A click no longer makes Space press the clicked button again: `@lincyaw/kernel` exports `keyBelongsToTarget` and `watchFocusSource`, under which text fields, editors, open menus and dialogs keep every key, a control reached with the keyboard keeps the keys it uses, and a clicked control gives Space and the arrows to the page. A viewer plugin's action now runs before the built-in action on the same key. The keys are listed as fixed rows in Settings → Keyboard Shortcuts.
- 01b7cee: Create text files from the workbench Explorer, including missing parent directories, and open them in the shared editor while keeping the lecture preview and drafts. Existing paths, symbolic link parents, out-of-scope paths and locked documents cannot be overwritten by file creation.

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
- d5c55ce: Connect source-bound audio import and clip editing through Studio's binary-safe proxy, and keep retry intents and late replies bound to their original document.
- dfcd0c9: Read real audio waveform peaks with bounded offline browser decoding, cache reuse and owner cancellation. Reject mismatched or unreadable media without starting playback or fabricating a waveform.
- 05448a8: Add bounded, source-bound browser client actions over Studio's shared connection. MCP reads actual client state, requests explicit source flush, stable step selection or existing playback controls, and reads browser acknowledgements without treating request admission as completion. Unsupported recording and draft actions stay unavailable.
- 219bf74: 原生文稿尚未编译时也能报告工作台异常和请求失败，供 Web 与 MCP 读取。作者窗口反馈保留观察时的保存基线，并按窗口与成员独立恢复。
- 2744156: Unify document authoring around body blocks, generated content with source/preview views, and step narration. Edit a generated block's own code or MyST configuration without replacing its animation. Keep drafts across view changes and code reloads, report syntax errors and version conflicts, and retain the selected step.
  
  New animation blocks create independent source files and document references in one versioned transaction. Failed transactions restore files and the Git index; one undo removes both related changes.
- f8606cc: Reuse up to two loaded web preview windows when switching lectures. Inactive previews unmount document components, stop their runtime and control stream, and expire after two minutes. Resume refreshes the published IR without reloading JavaScript. Unsupported previews, changed runtime configurations, and plugins without an explicit restartable lifecycle fall back to reloading.
  
  Add optional preview activity commands and acknowledgements. Browser module packages must opt in with `presmium.preview.restartable` and kernel plugins with `PluginDefinition.restartable`, promising complete disposal followed by setup in the same window. Core and content opt in; other sources default to reloading.
  
  Validate unchanged IR snapshots with ETags and reuse a bounded cache of parsed workbench IR, avoiding repeated transfers and parsing while still checking the current revision on each request.
  
  Coalesce concurrent IR reads, revalidate saves that arrive during an earlier read, and memoize pure Markdown HAST within a bounded cache. Mounted components and background resources are never retained by this data cache.
- 2645ab9: Use step-bound Narration in lecture.json as the only lecture script source. Remove the external Markdown script reader and its rendering and voice exceptions. Reject the retired script configuration in document metadata, host headmatter and workspace settings with an explicit diagnostic; existing matching speech caches remain usable.
- bf8efbd: Share canonical page creation, rename, move and deletion rules between native Web editing and compact MCP preflight/apply actions. Preserve stable IDs, native creation Undo, versioned impact confirmation, retained narration references, scoped history and verified transaction receipts without compiling or adding a writer.
- 5f77787: Edit step-bound canonical narration through the versioned document actor. Keep stable narration identities and production settings, remove orphaned cue timings, and isolate composition state across body and narration fields and document switches.
- a29be80: Add canonical document voice helpers with stable page and step scopes, inheritance resolution, precise affected-step and override-slot previews, and immutable source-only updates. Preserve independent TTS, silent and recording overrides by default, require explicit replacement for batch overrides, and retain unrelated production and narration data when restoring inheritance.
  
  Keep unaccepted voice form drafts by workspace/document identity and stable step ID, preserve raw rate input across reloads, report unavailable or corrupt recovery storage, and prevent late acknowledgements from clearing newer input.
- 55f201e: Center text-only action labels while reserving balanced space for their loading indicator, keeping the label visible and the button width stable during loading.
- a65555b: 仅由真实 clean 作者源确认原生批注备份，避免较早保存的 ACK 清理仍未保存的后续回复。保存、冲突、恢复和 composition 状态变化即使源版本不变也会更新确认门禁；未知确认状态保留备份。
- 51f7ddb: Start the existing native comment draft reader when the source becomes available after the editor first mounts.
- 6cbe7eb: 解决或重新打开批注后，正文撤消直接作用于正文输入，纯批注标记不再占用正文撤消记录；格式与文字编辑继续保留原生撤消能力。
- fc1ae7b: - A comment's card opens under the line that was clicked, starting where that line starts, instead of centred under the whole commented range; on a long or wrapped comment it no longer sits far below the text.
  - The card has no blank row above the author: the native actions float at the end of the author line, which keeps room for them.
  - Comments by the local author show the localized “作者 / Author” instead of the internal name “local author”, in the card and in the comments pane; a member's own name is still shown.
  - A new comment on text after an inline formula or a line break in the same paragraph saves: native positions are converted to the document's text offsets (a formula counts as one character, a line break as one line break), where the formula's source used to shift them and the save was refused.
- be01ac3: A comment's card in the document no longer opens while the pointer is still pressed and then vanishes when the press turns into a text selection: the guard that keeps it off a selection in progress reads the editor's current view, so a card opens after the click, never during a drag, and a card already on screen stays put when its text is clicked again. The card and the new-comment form keep a margin from the screen edge on narrow screens, as the other popovers do.
- d8816bc: Retire a pending comment-recovery feedback owner when its handle or editable session changes. A cancelled recovery cannot place an old warning into a newly reopened edit, while later input in the original session still receives the recovery-cancelled notice.
- 14820aa: 修复重新打开含已解决批注的文稿后，打开批注栏导致工作台无法显示的问题；保留历史作者与解决者身份。
- 0a56099: Use localized tooltip text as the accessible name of native comment toolbar buttons when no explicit label is supplied.
- d59fa88: 文档编辑器的选色菜单（格式工具条、块手柄菜单与表格单元格／行列菜单共用）改为“文字颜色”“背景颜色”两组色块行：每个色块以颜色名作为读屏名称与悬停提示，当前颜色带勾选标记，方向键按网格移动，Enter 选择，Esc 关闭。菜单从 12 行缩为两行色块，390 × 844 下选区居中时不再需要在菜单内滚动；触屏上色块为完整的触控尺寸。
- ce7b9b3: Share canonical comment and voice authoring rules through source-bound compact MCP plans and the existing authoring transaction. Expose the trusted workspace member, preserve native editors for non-body changes, and synchronize canonical discussions before native snapshots.
- 12a1172: Draw preview selection outlines inside their blocks so slide clipping does not remove the left edge. Reduce the floating selection toolbar to one comment icon while retaining the comment form and keyboard dismissal. Text editing remains on the document and AI requests use the chat or comments.
- 672d5e5: Replace presentation and presenter text controls with compact semantic icons, keeping accessible labels and showing action names and shortcuts on hover or keyboard focus. Compact the position counter and bar spacing, add Shift+F to toggle full screen while preserving the stage plugin's F freeze key, and allow full screen in workbench previews. Reuse the same icon button for starting a lecture.
- b81e436: Reduce docked production timeline text, track height and spacing, and give the preview more room by default.
- bc6c78b: Restore or discard exact component-property drafts through the existing browser request/receipt owner. Protect the author's current strict backup, fork before recovery, preserve unselected origins, and refuse pending/session-only/IME targets. Separate comment and component backup notifications while keeping legacy and foreign-owner changes observable; draft actions do not apply canonical parameters.
- 8b0a084: Explicitly inspect and read source-bound component-property drafts through the existing browser request and receipt channel. Keep passive state free of draft values, preserve latest session input after backup failure, and bound metadata and exact Unicode JSON fragments without exposing baselines or enabling draft mutation.
- 05fa463: Make public parameter fields honor combined and independent-schema read-only constraints while preserving editable incomplete union drafts and their original data.
- 3927612: Add controlled public schema parameter fields using existing Presmium controls and the shared document validator, preserving unknown data and unfinished input without saving on open.
- da86b9a: Add New page to the page list and native block menu. Save pending body edits before inserting an independent, labeled page after the current one, then focus its editor after compilation. Retain source and narration, support undo and redo, and reject ambiguous source boundaries.
  
  Preserve an authored UTF-8 BOM when reading and saving source files.
- 01b7cee: Publish current compilation, preview, runtime and server diagnostics through one snapshot with SSE and MCP resource subscriptions. Show concrete problems in the workbench and remove resolved or obsolete contributions without rerunning full checks when a subscriber reads the snapshot.
- 9049893: Make document widgets directly interactive and replace the interaction switch with an accessible refresh icon, retaining loading and disabled feedback. Resolve explicit preview steps through complete semantic state and parameters while preserving reader controls.
  
  Carry discrete boundaries from the existing local animation clock into source step navigation, including the first Play on a first-page animation. Preserve playback through scene state changes and keep initial reading defaults separate from actual user navigation. Ordinary reader playback does not acquire document widget navigation behavior.
- 21b2143: Keep document authoring independent from presentation and video controls, with every chapter visible in one continuous authoring canvas. Restore ordinary BlockNote paragraph, list and formatting edits; make toolbar undo use the editor's own history before saved source revisions, retain stable page identities during native title edits, and preserve confirmed source bindings when restoring deleted simple blocks. Keep newer input explicit across delayed save acknowledgements and return completed writes only to their original preview instance. Retain drafts while a preview is inactive and do not replay request replies after a new handshake.
  
  Keep author tools within desktop and touch viewports, avoid covering selections with formatting or comment tools, expose only formatting that survives Markdown persistence, preserve source text when showing comment pins, and allow only clipboard writing for explicitly requested draft copies. Refresh document context after author operations so newly created documents can be selected immediately. The separate compilation and video workspaces remain subsequent work.
- a49291c: 文档字幕中的提示原子仅显示简短本地化标签，保留原子数据与选择、撤消能力；视频制作继续显示既有动作信息。
- 8cf1377: 聚焦行内字幕时保留当前步骤，避免迟到的滚动回调切换编辑目标；字幕编辑后，动画中的新操作可继续同步当前位置。
- efaa3f4: Keep the document captions sidebar focused on captions and narration start. Voice selection and advanced production controls remain in Video and edit the same canonical document.
- c0070d7: 首次打开文稿失败后，点击“重试”会重新读取正文，无需退出再打开。
- 3a5a381: Edit public component parameters and current-step overrides from the document, with separate durable drafts, source-bound Apply, workspace Undo, and existing material references.
- 40f80ce: Hand new documents from the creation dialog to their native body editor without a second click. After a successful page insertion, close narrow-screen navigation so it does not cover the caret; retain the desktop sidebar and existing recovery guards.
- 5dbd768: Keep newer body and caption input when an earlier draft-discard read or digest finishes late. Reject a different document identity without replacing the current draft, and ignore stale discard errors.
- 620889f: Back up unsaved body and caption input in strict IndexedDB transactions. Reopening offers explicit, isolated draft candidates; switching preserves the current snapshot, and old save or backup callbacks cannot clear newer input. Preserve legacy recovery material until migration commits and report backup read/write failures separately.
- d7ca009: Let the canonical document actor reconcile externally submitted transactions with later native input, real source reads after lost acknowledgements, cancellation, and the original document target after switching documents.
- 00e8829: 允许先插入尚未选图的原生图片块并正常保存、恢复；未选图编译时提供定位警告和可读回退。替换单个图片实例时改变素材绑定，保留共享原图及其他实例。
- de1ea5a: 有未保存文稿输入时，关闭标签页触发浏览器原生确认，取消后保留输入；确认保存或丢弃后解除，后台文稿也受保护。
- 56ed3b3: Preserve the first item's text when native typing converts a paragraph to a list, and save the current starting number of a newly typed numbered list. Keep list identities and native undo/redo intact across save and reopen.
- 1ebe255: Keep list IDs unique when a native paragraph or page boundary splits a list. Preserve the right-hand items as one list and retain stable item identities through save, undo, redo and reopen.
- a0c63cc: Keep native document editing history when an accepted update only adds audio assets or changes media clips. Body undo and redo preserve the latest media settings; other external content or asset changes retain the explicit editor reset boundary.
- c4bcd98: 正文的原生光标与选区活动端同步页面和字幕目标；可见光标优先，滚离光标后仍可按正文阅读位置切页。保留动画、字幕侧栏和原生编辑器各自的焦点归属。
- 14da28f: 接入 BlockNote 原生图片上传，保存原图后绑定规范素材，异步确认保留后来输入与原生历史。失败后可重新打开选图；重开文稿期间仍按该文稿的素材代理地址显示图片。
- acfbab7: 新增页面后，通过原生编辑器滚动机制让已聚焦的首段光标进入视口，保留文稿身份、选择代次和未保存输入的确认边界。
- 6ff1bb5: Duplicate a document page through the existing canonical source transaction. Allocate independent content, step, narration, cue and media identities, remap explicit internal bindings and preserve shared definitions, assets, opaque plugin data and original discussions. Select the copy after source acknowledgement while preserving later author input and navigation.
- b41592c: 恢复草稿或保存失败时禁用页面修改操作，避免新建按钮可点却无操作；页面选择和明确重试保存继续可用。
- 99d9d92: Keep native document tools below covering side panes and remove the repeated autosave explanation from the document footer.
- 1f329f6: Bind inline preview position and playback messages to the workbench's current navigation generation. Delayed messages cannot pull another card back to an earlier step, including repeat visits to the same step. Acknowledge accepted local navigation without seeking its running clock, and re-report local input made while that acknowledgement was in transit.
- 5c3e0e5: Remove routine explanations from page menus, page renaming and export panels. Keep operation labels, actual capability limits, deletion impact and save recovery feedback.
- d24741b: 打开字幕侧栏或布局变化时保留当前动画步骤与字幕目标；真实正文滚动（包括动画 iframe 的滚动链）继续更新阅读位置。预览释放时保留已测量高度，长占位可滚动，切换到 iframe 保留键盘焦点。
- d6ac2f8: Keep title and complex-text drafts across preview reloads and document switches, and acknowledge each source edit by target and input version. Match editable source snapshots against the compiler's actual source fingerprints before using their line maps.
  
  Add page deletion with fresh source confirmation, incoming-reference checks and undoable history. Preserve remaining page identities and shared asset files, and retain an empty page after clearing the last one. Explain page movement limits in the shared menu and show document hierarchy in page navigation.
- a32d290: Show one conflict message for a recovered document draft, retaining the existing retry and discard actions.
- 010d4c6: Keep newer document input dirty when an older matching snapshot finishes comparison, and ignore superseded source reads instead of rolling the editor back.
- e884a7e: Keep the newly inserted page after reload and distinguish the viewport owner's restored scroll from author reading gestures.
- 40f80ce: Restore document page, stable step and viewport after reopening without taking text focus. Keep recovery and save retry actions reachable while scrolling, and report removed positions without binding them to a different step. Explicitly created documents can focus their first editable body after their source and native editor are ready; newer input, focus or navigation takes precedence.
- d6f9433: 文稿在输入停顿或组词结束后等待 600 ms 再自动保存，旧保存回执不会提前提交后续输入；显式保存来源操作仍可立即完成。
- 336a341: Open the current step's captions, narration and production timing from the document toolbar, including text-only and empty pages. Reuse the inline fields and canonical narration identities across both views. Route toolbar undo and redo to the focused native field, and return to body history when it closes, without remounting the body editor or compiling a text-only document.
- 15cec09: Edit step playback intent beside its canonical document script, with source-aware inheritance and compact start, minimum hold and trailing pause controls. Explicit step start timing overrides migrated narration defaults without changing shared narration settings; restoring inheritance preserves voice, cue and media settings.
  
  Keep unaccepted numeric input when a field becomes read-only. Buffer composition text until its final value is valid so an invalid final composition cannot save an intermediate number.
- 241af93: Keep the current page, step and native narration field after a delayed page reorder. Update the visible page from intentional scrolling rather than layout changes caused by a source reset.
- b554bb4: 通过原生工具条合并表格单元格，保留拆分、撤消与重做；合并后批注覆盖全部段落并可重载恢复，未定列宽不再导致保存失败。触屏表格菜单使用公共热区和字号。
- 950d3db: Reuse unchanged canonical document branches when native text edits keep their topology and stable paragraph or heading identity. Preserve the existing full projection for structural and complex changes, native Undo metadata, immediate drafts and source CAS, while reducing the synchronous cost of typing in large documents.
- 7e136ff: 在文档字幕侧栏恢复明确的“选择音色”入口，显示当前音色和继承来源，与视频制作复用同一选择器；选择音色不会自动生成配音。
- bd7acbb: Cache document word counts by stable identity and counted text leaves without scanning excluded code or opaque data. Keep native sortable handle refs stable during ordinary document updates, avoiding repeated registry work while preserving the current drag, focus and source-save boundaries.
- 28111cb: 文档编辑器的选色菜单（格式工具条、块手柄、表格单元格与行列）只提供文稿的语义颜色，保存设计令牌值，编辑器与查看器显示一致；旧文稿中的 BlockNote 颜色名按最近的语义令牌显示，原值不改写。斜杠菜单与工具条可以插入行内公式和公式块并直接打开公式弹层。文稿内锚点链接在工作台内跳到对应页面，外部链接在新标签页安全打开。
- 281ecbd: 文档编辑器按排版结果显示公式，点击公式在弹层中修改 LaTeX 并实时预览，保存仍是原来的 `math` 节点。文稿里的设计令牌颜色与背景（文字标记、段落、表格单元格）按原值显示；链接、任务勾选框和行内代码使用设计令牌。
- 7ea1f91: The studio reads like an editor, and its styles take every value from the design tokens.
  
  - `@lincyaw/design`: tokens for the editor's frame (`chrome`, `canvas`, `hover`, `accent-line` and `backdrop` colours, `--pm-shadow-page`), sizes (`--pm-size-*`), the bars and panes (`--pm-appbar-height`, `--pm-toolbar-height`, `--pm-navigation-width`, `--pm-aside-width`, `--pm-sheet-width`…), `--pm-space-px`, the `tool` and `sheet` radii and the `spin` and `pulse` durations; the `navigation` icon. The unused `--pm-activity-width` and `--pm-sidebar-width` are gone.
  - `@lincyaw/dsh`: an app bar across the top (the brand, the path to the open document or panel, the AI assistant, More, Settings and Help) in place of the activity bar; hairline column handles.
  - `@lincyaw/workbench`: the document view has a command bar of flat grouped commands, a navigation pane (the sections, or the numbered slides) that goes to a section, the document on a canvas (a slide at the deck's `aspectRatio`), and a status bar with the section or slide, the word count and what the mode allows; the documents are listed as rows. `DocumentView` takes `framed` when the layout shows the title; `Workbench.goToSection` and `WorkbenchState.position`.
  - `@lincyaw/web`: in a workbench's preview the document is one page on the canvas, without the site's navigation bar, search, sidebar, outline or heading permalinks.
  - `@lincyaw/kernel`: `isPreviewEmbedded()` tells a page that a workbench embeds it.
  - `@lincyaw/addon-core`: in a workbench's preview the player's letterbox takes the canvas colour and its navigation controls are hidden.
- ba18c96: Wait for the active document's acknowledged save before exporting, and bind each request and output to its exact saved source version. Preserve newer input across cancellation, document switches and late output responses. Validate source expectations on the server and include translated documents and tracked project files in output reuse and change checks.
- a4030c7: Finish the saving status after a clean external source transaction is acknowledged, while preserving unsaved later input and save errors.
- 8c72d30: Keep tooltips from blocking neighboring controls, and make the Home document list align, wrap and scroll fully on narrow and desktop layouts.
- e9022ab: Trim an already adopted step recording with a verified source range shared by Video, MCP, playback and export. Preserve original audio, narration and other steps, and keep whole-step captions explicitly unaligned.
- f85bc88: 界面文本按术语规范收尾：失败原因（保存、预览、发送给 AI、复刻音色、Jupyter、讲授工具与配音、代码引用参数、提示命令）按代码显示为 zh-CN 与 en 的目录文本，不再显示服务端或浏览器的英文原文；文稿修改的待确认说明改为按页面的简短摘要，不再显示 JSON 与标识；启动报告按插件声明的双语名称显示（`PluginManifest.name`）；视频制作的提示显示本地化的动作名；撤消与恢复的快捷键每个平台只写一种（Apple 设备 ⌘Z、⌘⇧Z，其他 Ctrl+Z、Ctrl+Y）；Jupyter 与 MCP 的凭据叫“访问令牌 / access token”；命令行的系统语言判断移入 `@lincyaw/kernel/node` 的 `systemLocale`。`AgentTool.errors` 让插件工具为它抛出的错误码提供按文稿语言的说明。
- eb7a85a: The workbench's interface text in zh-CN and en follows the glossary (`docs/glossary.md`).
  
  - `@lincyaw/workbench`: Every catalog is reworded: 撤消, 放弃, 恢复草稿, 还原, 导出 and 导出记录 (no 生成 or Make for exports), 讲稿 and 配音 (no 讲解 or Narration), 结束放映, 需要更新 and 更新 instead of compiling, 待确认 / Pending Approvals (2), “” quotes, one “…”, and no internal names (git, the package, source files, IDs, MCP, the workbench) in author messages. Commands, panes and dialog titles in en are Title Case, messages and fields sentence case, in US English; failures read “无法…” / “Couldn’t …”. The toolbar's Present button is named Present, the document's side panes are labeled by name, and Web is the name of the web view.
  - `@lincyaw/workbench`: BlockNote's own menus and tooltips are overridden through its public `dictionary` option in both languages (`document-editor/blocknote-messages.ts`): 批注 / New Comment, 插入内容块 / Insert Block, Word's names for alignment, indent and strikethrough, Title Case table and file commands. Slash-menu search words come from the catalogs and match in either language.
  - `@lincyaw/workbench`: `localeOf` is the kernel's; the sortable list takes the workbench's language from its caller instead of reading the page or the browser.
  - `@lincyaw/dsh`: The client's catalog follows the same rules (隐藏, 重新加载, 详细信息, New Chat, Get Started). The authoring preset's name is the brand and its one-language description is gone, since the preset picker is off. The error a writing tool returns when the workspace has no version history names Version History instead of git.
- f46b5e8: Carry explicit inline animation step selections into the document's shared position, so formal presentation opens on the same page and stable step. Validate frame identity, runtime revision and source step ownership without writing content, scrolling the editor or adding event streams. Ignore initial widget positions.
- 32be204: 文档内预览失败后以紧凑的可读 fallback 和原刷新入口恢复，暂停并移除旧画面，拒绝晚到的旧状态。内联 HTTP 错误保留完整诊断并局部反馈，显式放映、网络和保存失败继续全局反馈，互不清除。
  
  文档内动画初次加载与重载显示当前步骤完成画面；播放从所选步骤起点重播，中途暂停可继续，拖动进度条保留明确定位。
- f8606cc: Open the document preview without waiting for Slidev. Start slides when their view is selected, keep the document view reachable during startup or failure, and ignore preview answers from older document or view requests.
  
  Resolve the preview output directory to its real path before generating renderer paths, so macOS temporary-directory aliases do not break slides addon resolution.
- 3544a7d: The lecture plays on its timeline even when some sentences cannot be said yet.
  
  - `@lincyaw/addon-lecture`: a synthesized lecture whose engine cannot say a sentence is still served for playing: the sentence is silent for the time it would take (`spokenDuration`), marked `Utterance.unsaid` with the reason, and its caption is shown; the player says how many sentences have no voice. Builds, exported videos and the agent's tools still need every sentence said; an export's error starts with its first reason. The player shows the server's reason instead of an HTTP status, and its caption sits above the player however tall the player is.
  - `@lincyaw/render-slides`: a slides export that fails while Vite optimizes a deck's dependencies on its first run is run once more.
  - `@lincyaw/workbench`: the video file's bar shows a progress bar while the file is made (indeterminate until the frames are counted), a failure in the danger colour with its first reason, and the log.
- ab1d5af: Distinguish a pending caption plan from confirmed unavailability. Initialize an already open timing form when its current plan arrives, preserving existing target drafts and fencing step changes and closes. Do not show an audio-unavailable warning beside a confirmed saved result while its next plan is pending.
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
- 7c5bc0d: Restore a narration cue's authored pause when native Undo returns the same cue identity. Bound this in-memory history to the active document and editor reset; preserve explicit current timings and leave pasted cue identities independent.
- 48cd6be: 窄屏下文档编辑器的行内公式弹层靠近右边缘或底部时平移、翻转留在视口内，“确定”按钮不再被推出屏幕；菜单比按钮两侧空间都高时与视口边缘保持间距并在内部滚动；链接工具条在行尾时平移回视口。宽屏下空间足够的弹层位置不变。
- d9ff2c3: 修复首次点击正文批注标记后光标回到旧位置的问题，保留原生批注回复和链接点击行为。
- 6803178: Restore exact comment backups through an already mounted native reply/edit composer and acknowledge actual editor adoption after a strict fork. Explicitly discard only inactive exact backups; protect active, composing and unknown-owner targets, preserve later input, and report human recovery cancellation. New-comment composer restoration remains unavailable and no draft action submits canonical comments.
- 4a00bd3: 保留原生批注回复和已有评论编辑的未提交稿，按工作区、成员及稳定目标使用 strict IndexedDB 备份与显式恢复；旧保存回执不清理新输入，目标变化或删除后仍可取稿。尚无线程 ID 的新建批注表单不在本片。
- c82e576: Preserve omitted comment metadata, guard native comment edits against a changed target body without replacing their draft, and keep reaction activation singular across pointer and keyboard controls through public BlockNote interfaces.
- 32aaa4b: Keep existing comment cards out of native body pointer selection while preserving native thread focus, replies and canonical ranges.
- c296f5b: 触屏直接提供原生批注的解决、重新打开和更多操作；操作栏保留独立行，不遮挡作者、日期或正文，桌面悬停时卡片高度保持稳定。
- 4e7cb7a: Display document-relative images in the native editor through BlockNote's public file URL resolver and an authenticated registered-asset route. Keep source locations unchanged through image edits and Undo, and isolate executable asset responses from the Studio origin.
- 7f79ea7: 正文支持按原顺序拖入多张图片和粘贴纯图片文件；单张失败保留重试并继续后续导入。隔离 AI 附件拖放提示，防止图片晚回调覆盖删除、替换或另一篇文稿。
- beb22a7: Preserve native new-comment composer drafts through closing, document changes and reload. Explicit recovery verifies the original range and source, protects newer input and IME, and retains failed or oversized drafts without publishing them.
- 869a5c1: Create document pages through BlockNote transactions without rebuilding the editor or waiting for an earlier save. Preserve native undo/redo identities, generated teaching defaults, later narration and the author's subsequent selection while the existing draft and CAS save queue confirms changes.
- 972b15b: Use the browser's current native range for copying and cutting ordinary paragraphs and bullet lists, while retaining BlockNote's serializer for protected content. Preserve literal Markdown text alongside actual HTML formatting during rich-text paste without disabling typed formatting or explicit plain-Markdown paste.
- 7811b9c: 正文输入复用页面导航快照，减少大文稿中页面菜单与拖动控件的重复渲染。页名、顺序、选中页及操作状态继续及时同步，保留完整正文、原生编辑与即时草稿。
- 0b7e029: A new document puts the caret in its body again: the opening waits until the editor, mounted read-only while drafts are read, becomes editable. Below 1280 px another document opens with the navigation pane closed.
- a7feebf: Telemetry for the operator's own analysis, off unless `PRESMIUM_TELEMETRY_URL` names an OTLP/HTTP logs endpoint (with `PRESMIUM_TELEMETRY_HEADERS` and an optional `PRESMIUM_TELEMETRY_USER`).
  
  - `@lincyaw/dsh`: the `presmium-telemetry` row exports every event of every session, whole, as `session-log` records through DeepSeek Harness's `otel` service, with the turn, the document and the workspace; `/api/presmium/telemetry` takes the workbench's operations and exports them as `presmium.workbench.<operation>` events. Resources carry `service.name=presmium-studio`, an installation id and the optional `user.id`.
  - `@lincyaw/workbench`: `OperationLog` records the author's operations in order (documents, views and modes, pointing, in-place edits with their text, comments, requests to the AI, undo and review, the position in the document, the AI's changes shown, and clicks on the page's controls), sends them in batches and with `sendBeacon` when the page goes away. A request handed to the AI records the session's and the request's ids (`AgentAnswer`, which `onAgentRequest`'s handlers now return), joining it to the turn it started.
- 2f6efe1: Add page renaming and peer-page movement with a pending-edit barrier, stable page identities and source-version confirmation. Expose the compiler's actual Unicode page-target capability independently of authored metadata. Preserve interrupted script composition as a recoverable draft requiring review. Keep workbench runtime and request failures readable and contribute them to the existing document diagnostics without credentials.
- 6affaf5: Keep the two step duration fields together on narrow screens and cap their shared group width so short values remain adjacent on desktop.
- 55f201e: Generate missing voiceover on explicit Studio playback, cache it through the existing revision-bound jobs, and continue in the mounted player. Preserve cancellation, stable step selection and confirmed-only time seeking/export. Show actionable speech authentication, permission, quota and network failures.
  
  Allow locally saved Volcengine access tokens with an optional matching App ID alongside API keys, without exposing credential values to clients or documents.
- 4e6b75c: Keep production steps selectable during the initial player load. Prepare the latest stable target through the existing loader, preserve it against earlier cursor reports, and reuse a pending selection when its field receives focus. Keep source binding, cancellation and explicit compilation boundaries unchanged.
- 1cbf347: Confirm a successful compilation of the saved document before opening presentation. Keep the document editable while preparing, cancel an outdated transition when the author continues typing or switches documents, and identify the adopted source version with an explicit recompile action.
- b0a9770: Keep a successful presentation exit owned until React commits the closed view, preventing a repeated pause from showing a failure after the document has already returned. Preserve real pause failures and allow retry.
- 7e136ff: 放映时移除工作台预览下方重复的“页面步骤”栏，保留查看器内的导航控件和键盘翻页。
- 9e1fcba: Confirm the latest presentation position before returning to the document editor, and keep a retryable error when the player cannot acknowledge the pause.
- aca1f46: Keep the existing presentation recompile and exit controls usable while unconfirmed canvas revisions remain hidden and inert. Confirm only the prepared revision, reject stale confirmations and hidden-frame position updates, and report preview readiness and queued diagnostics without fabricating a position.
- 6f1b54f: 编译期间继续编辑时沿用文稿待更新状态和显式重新编译入口，不再把已被新版本替代的请求重复显示为红色编译错误。真实编译和网络失败继续保留诊断与重试反馈。
- e3a1abf: 移除放映顶部的版本、编译与退出工具栏；底部统一控制栏提供重新编译，并将退出按钮和 Esc 交回工作台的暂停、位置同步与文档恢复流程。
- 01b7cee: Forward Quick Open and Command Palette shortcuts from lecture previews through the validated preview bridge, so teachers can navigate without first clicking outside the preview.
- 01b7cee: Bind preview reports to their document and renderer, and follow lecture navigation through the workbench's unsaved-change protection so selections reach the matching conversation context.
- 01b7cee: Keep the web preview reachable when slides are unavailable, report slides startup errors, and allow retrying after repair. Refresh available preview formats when the document's renderer configuration changes.
- f9b43b6: Video 预览重载后等待当前连接代次的活动确认，再恢复播放计划，避免已保存版本的播放按钮持续禁用，并保留正在录制的麦克风。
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
- 4cb9a17: Support canonical local audio MediaClips with real inspected asset identity, non-destructive trim ranges, gain and independent mute. Place clips only inside confirmed steps, mix them with exact cached speech through the shared playback/export plan, and expose source-bound AssetID inspection and plan-bound media reads. Reject unsupported video, recording, shared and remote inputs explicitly; this does not add binary import or media editing UI.
- 0eef775: Suppress the normal cancellation warning when focusing a script field supersedes an initial production load. Keep current Play refusals, unknown failures and playback timeouts visible.
- 5e71240: Organize video production into a page and asset browser, central monitor, tabbed step inspector and full-width timeline. Reuse compact dock controls, keep editors mounted across tabs, move export into a dialog and let embedded production previews use the workbench's playback controls.
- 5d35c30: 视频制作再次编译相同版本时，等待准备结束后重新连接当前播放计划，避免取消旧加载后播放控件一直不可用。
- 41ae297: Return the production preview's native Exit and Escape actions through the document owner's existing pause and return flow, preserving the body editor and pending narration saves without exiting during initial preview preparation.
- 1bdd5e1: Give video production resizable visual/script and workspace/timeline panes, compact controls and bounded issue feedback. Keep voice selection visible and remove duplicate timeline step buttons while retaining mounted previews across narrow-screen tabs.
- e4f26da: Use the shared production plan and existing lecture player for the production workspace's three tracks, real audio waveforms, timed seeking and playback. Preserve canonical script edits and version ownership across compilation, preview reload and narrow-screen tabs. New documents and pages declare production capability and their authored static timing.
- 73d77fb: Add an explicit video production workspace with shared canonical step scripts, timing and voice settings. Preserve the native document editor on return, review stable voice scopes before source-bound saves, and retain drafts when confirmations become stale. Reuse public controls and responsive theme tokens.
- e64e993: Add a controlled accessible production timeline with visual, voice and caption tracks, precise time input, native range gestures, stable step selection, viewport zoom and fit. Preserve unknown and estimated timing, render waveforms only from supplied real samples, and share compact, regular and touch styles with formal Figma variants.
- 01b7cee: Add Python syntax highlighting and block indentation to the workbench editor, support Tab and Shift+Tab indentation with keyboard focus escape, and keep the accessible editor name in sync with the active file.
- dc7e399: Keep document caption editing focused on captions and narration start, with duration, inheritance and pronunciation tools in Video production. Remove permanent implementation explanations and keep timeline keyboard instructions as an accessible description without consuming visible editing space.
  
  Existing pronunciation replacements render as written text in the document and retain their editable pronunciation settings in Video production.
- 5ca5241: Add explicit, version-bound MCP inspection and paged reading of the connected author's comment drafts. Keep passive client state free of draft content, reject stale reads before durable deletion finishes, and fit complete Unicode results within the existing WebSocket and MCP budgets.
- 44cec97: 在 Video 原音频卡中明确选择已保存音频并采用为当前步骤配音。复用来源绑定的共享事务与真实音频检查，保留后来输入、录音候选及取消／丢回执后的保存真相；正常录音摘要只显示素材短名，新的步骤选择不再重放旧待发导航。
- 3cef1d4: Explicitly adopt one local audio asset as a stable step's whole-file narration through the shared source-bound HTTP/MCP authoring service. Preserve narration, cues and pronunciation, pin actual audio SHA in the same history transaction, and derive one real recording use per step for the existing playback clock and cache-only lecture publisher. Empty narration plays without invented captions; unsupported cue timing is refused. Collect effective recording assets through compiler watching and audience filtering. No new Studio adoption button, trimming, cross-step allocation, recognition or synthesis is introduced.
- 50da8b8: Remove the unregistered YAML voice-settings writer and its unused client methods and contracts. Canonical Production voice changes continue through the validated lecture.json document transaction; active voice resolution and runtime overrides remain available.
- 01b7cee: Unify source files and document or slides previews in editor resource tabs. Open files directly, split previews only on request, and retain drafts and undo history when switching or closing preview tabs. Use the same tabs on narrow screens and show selected conversation context below the editor.
  
  Hide duplicate document-list and slide-resource links inside embedded web previews, keeping teaching tools and chapter navigation.
  
  Keep keyboard focus on the stable resource strip, support saving from focused source tabs, and collapse empty or initially unopened problem panels.
- b45547b: Restore the tab's document after a browser reload using its actual workspace and stable document identity. Reuse the existing page, step and reading offset; reject a replacement document before adopting its content and preserve later explicit navigation.
- d0349e1: Clear an obsolete removed-location notice after the exact clean canonical source restores its original target. Bind the notice to the document and selection owners without restoring focus, scroll or selection, and preserve later input and newer failures.
- 34e51cb: 减少编译器启动时加载的无用解析模块，解除编辑模型对显示组件的循环依赖，并加快审阅接受、恢复与批量提交。devcontainer 指纹和导出归档共用定义文件范围，文稿编辑不再使仅使用镜像的环境失效。
  
  修复 WASI 编译时读取请求头文件、Jupyter 终端启动失败后的资源释放、原生 Node 中加载 Chromium，以及浏览器导出启动失败后的清理。讲授构建保留完整文稿的语音锁定记录，学生版构建后仍可离线构建完整版。
- 34e51cb: 修复讲授重播时的画面复位、WebGPU 执行器卸载时的任务取消、符号 Git 引用变化后的自动编译、文件监听失败时的诊断，以及保存等待的取消与超时。
- 0de27e6: Clear optional parameter enums through the Choose option instead of selecting their first value, preserving typed enum values and required-field validation.
- d91f914: Use public RJSF 6.11 controls and array templates, deduplicate union fields, preserve undeclared data, and keep unstable union branches read-only from first open.
- 7003f56: Allow hosted Studio images to seed a fingerprint-checked viewer cache, avoiding runtime bundling of official plugins on first preview.
  
  Only time out an inline preview's display handshake while its content viewport is visible; offscreen preloading no longer reports a paint timeout.
- 50ebab0: 选中长内容块内的控件时，按对象的实际可见范围保留当前页与步骤；对象完全滚出视口后仍可跟随正文阅读。
- 44c1a37: Share scoped, bounded document history and historical file reads between Web and MCP. Require saved-source, HEAD and explicit target checks for undo, redo and per-change reverts, preserve staged and dirty files, and recover original history pagination without truncating undo-chain state. Native editor history stays independent.
- 470fd59: 将作者音色的范围、继承解析和影响预检统一到共享内核；文档、页面与步骤的修改保留原有覆盖和其它制作参数。
- a2039e8: Reuse one compiled web viewer for document and presentation views, release lecture playback when leaving the presentation, and defer early navigation until async view plugins are available.
- 43f2efd: Share canonical page duplication between Web and MCP. Add a source-bound semantic preflight with a compact target/count/planId/digest summary and a by-plan apply that uses the existing exact candidate, transaction and receipt owner. Read complete candidates and copied-ID mappings through optional scoped resources instead of echoing document JSON through model arguments. Preserve shared assets/definitions, opaque plugin data, original comments, authoring CAS, bounded plans/receipts, review gates and Undo history; no compilation or model request is needed.
- 5f3f4b0: Share source-bound project preflight and application between Web and MCP. Fix new document identities before creation or copying, confirm deletions against a bounded impact plan, preserve classified references, and reject stale trees, unsupported scope and permission/review bypasses. Reuse the existing directory transaction and failure recovery; unsafe workspace-root directory operations remain unavailable.
  
  Preserve local pinned code-reference tuples on copy and refuse directory relocation that would break their historical paths. Clarify that opaque plugin data and scene imports remain unchanged rather than being detected or rejected.
- 029bdf3: Follow shared voiceover tasks started from either the Web or MCP while the Video workspace is visible. Refresh the current playback plan only after real cached audio changes, and defer that refresh while recording or editing is in progress. Closing the generation dialog continues to cancel only jobs it started.
- 81e7767: Route Harness conversation file references, line references and file-tree opens to the shared source editor. Reuse existing tabs and keep unsaved changes across navigation and narrow-screen conversation switches. Preserve Harness previews for images, documents and spreadsheets.
  
  Allow the workspace owner to edit root text files through the same versioned source routes. Document pages retain their document scope.
- afda9e9: The slides no longer use Slidev. They are the viewer's own slides page: each section a slide on a canvas of a fixed size (980 wide and 16:9 unless `renderers.slides` says otherwise), drawn in the Book layout and scaled as a whole, from the same prebuilt viewer app as the web form. A section's `{hints} slides:` takes `layout` (`default`, `cover`, `center`, `full`), `class` and `zoom`.
  
  - `presmium build --to slides` takes about 2 s for a lecture; `presmium dev --to slides` and the workbench's slides preview are the viewer's page with `?form=slides` (a switch from the document to the slides in the workbench takes about 0.15 s), and an edit reaches the slide as the sections it changed.
  - The exports print that page in Chromium (`playwright-chromium`, an optional peer of `@lincyaw/render-slides`): `pdf`, `png` (a picture of each slide, or of each step) and `pptx` (a picture of each slide, its narration as the speaker notes, with `pptxgenjs`). `presmium-export` and `presmium-diff` use them; `presmium-export` no longer takes `--wait`, since the page tells when it is ready.
  - The exporters' context builds a renderer's output (`ExportContext.build`, in place of `prepare`) and carries the asker's `options`; the compiler's `exportDocument` runs an exporter, for the workspace's jobs and for the command line.
  - Removed: `@lincyaw/addon-core` (the slides' host adapter; a headmatter that still lists it compiles, with a note), every plugin's `setup/` and Slidev layers, the plugins' `vitePlugins` (a plugin's `vite.config.ts` gives the viewer app's build its Vite plugins and Vue's `isCustomElement`), `Renderer.prepare`, `RenderContext.vitePlugins`, the host's `PmStepScope`, the kernel's `servedAssets`, `prebundleDependencies`, `warmDevPage` and `linkBrowserDependencies`, the publish addon's PWA build of the slides, and the slides' themes.
  - The presenter draws on the slides (`d`, or the pen in the presentation's bar: four inks, the eraser, undo, clear) with drauu: each slide's drawing is shared between the presenter's and the audience's windows and the classroom, and kept in the document's `.presmium/drawings/` while a server serves the page (`@lincyaw/addon-stage`). Viewer plugins can put layers on each slide (`scope: 'slide'`) and controls in the presentation's bar (`scope: 'bar'`).
  - A runnable code block can be edited in place before it runs (CodeMirror 6, loaded the first time a block is edited; Mod-Enter runs), and restored, in the pages and the slides alike.
- c54e2b0: 修复页面排序中途被禁用或进入加载状态后，重新启用时首个键盘操作无法开始的问题；保留正文焦点和正常放下时的控件身份。
- 7146920: 点击页面排序手柄时先将焦点交给手柄，使接下来的原生键盘排序按键不会写入正文。
- b83fdf4: 页面列表在空闲新增或删除项目时保留拖放管理器，减少新增页等待；手势、作用域重置和等待移动回执时的成员变化继续取消旧操作，保留键盘与晚回执焦点保护。
- 6caf496: Add a shared sortable list using dnd kit and use it for document page reordering. Keep page selection, menus, pending text and captions independent of reorder gestures, preserve stable entity bindings, and provide keyboard, pointer and touch controls through the shared design system.
- 27cdf8c: Keep zero-duration steps individually selectable by sending their stable identity to the existing production player. Restore the selected event boundary on load and navigation while preserving absolute time seeking, binding checks, cancellation and the real clock. While paused on a zero-duration step, select its own captions (or none); preserve real timed captions during playback and positive-duration cue transitions.
  
  Prevent a delayed page operation from mutating or clearing operation state in a document scope opened after its save barrier began.
- 2cb3c87: Keep Studio source reads and saves responsive with several open tabs by sharing workspace event subscriptions over an authenticated WebSocket. Preserve scoped cancellation and task-list reconciliation after reconnect. Normal Studio now loads the shell statically; client rebuilds and shell plugin changes require a page reload.
- 0b5c119: Preserve the pending document address across repeated reloads and keep later author navigation when an earlier recovery or history response finishes.
- b08b23e: 文档编辑器中表格第一行与第一列的手柄菜单重新提供“行标题”“列标题”开关。关闭表头时文稿写入 `headerRows: 0`，查看器不再把第一行当作表头；没有写 `headerRows` 的表格在编辑器中与查看器一样显示一行表头，未改动时保存不补写该字段。
- 01b7cee: Give teaching agents observed browser feedback through get_runtime and bounded context summaries, including plugin/component failures and live execution status. Keep browser observations separate from compiled recordings. Add workspace Quick Open and a small command palette that preserve drafts, source locations and focus.
- d9958f3: Derive readable caption groups from validated genuine word boundaries, sharing their text and times between Web playback, the production plan and VTT. Activate a confirmed caption segment in Video to pause and seek its real start. Keep whole captions for unaligned, interpolated, translated or unreliable word mappings; preserve punctuation, pronunciation display text and continuous ASCII identifiers. Keep document editing and audio bytes unchanged. Provide an optional 44px caption action picker for narrow and coarse-pointer layouts; retain keyboard and fine-pointer track activation without overlapping short touch targets.
- 9d71104: Keep the author's selected transcription audio when the document changes. Consume each saved-recording suggestion once, and preserve a later manual choice when an earlier microphone save finishes.
- e544bdb: Merge history and conversation into one activity entry. Selecting a workspace history row directly reveals chat, including reselecting a hidden current session, while preserving conversation and document drafts. Keep background workspace binding and source-file navigation from revealing chat.
- a2039e8: Keep one presentation entry beside the document view. Prepare configured lecture playback in the presentation and make video files through Export. Use shared overlay tokens so playback controls remain clickable, and reserve layout space for the player and captions so the whole slide fits above them.
- ae6b2a0: The workbench shows the web form in a prebuilt viewer, as a PDF viewer shows any PDF: no dev server per document.
  
  - `@lincyaw/web`: the viewer app (the web form's runtime with the workspace's plugins, built once into the user's cache and shared by every workspace) and each document's own code in a small bundle that imports Vue, Presmium's packages and the plugins' public subpaths through the app's import map. The workspace site serves them below `<base>__app/` (`SiteDevServer.app`); a document whose plugins bring Vite plugins of their own still goes to its dev server. A document's typography is our own stylesheet (`.pm-document`), the same on the site and in the viewer.
  - `@lincyaw/kernel`: `PresmiumNodePlugin.documentModules`, the virtual modules a plugin generates for each document, which the viewer takes from the document's bundle; `SiteDevServer.app`; `PREVIEW_APPEARANCE_PARAM` and `previewAppearance()`, so that a preview's first paint has the workbench's appearance.
  - `@lincyaw/addon-motion`: gives the document's scenes as a document module.
  - `@lincyaw/workspace`: `preview` answers the viewer's page once it is built (an opened document waits for it a while; a prefetch only starts it), else the dev server's.
  - `@lincyaw/workbench`: previews load with the workbench's appearance in their address.
  - `@lincyaw/viewer`: the page view's root has the `pm-document` class.
  - `@lincyaw/design`: `--pm-space-12`.
- e5473e5: Reuse Studio's authenticated event connection for embedded live-viewer updates and classroom control. Preserve standalone SSE and the original five workspace event frame shapes; release subscriptions by preview generation and reject late parked-frame events.
- 01b7cee: Show concrete compilation and page errors in preview mode, with access to the existing problem list and source navigation.
- 73d77fb: Add source-bound voice audition and generation dialogs using the public controls. Require explicit confirmation, preserve readable exact caches without a configured provider, stop cancelled or stale auditions, and keep generation status polling scoped to visible active jobs.
- bc8c616: Allocate voice generation intents before sending requests, so cancellation can precede admission or arrive before the job response is delivered. Keep cancellation idempotent, reject reuse with different source or scope, and isolate adjacent intents. The workspace client cancels undelivered requests without needing a job ID, while completed exact cache entries remain intact.
- 6c777cc: Add Settings → Voice Service with a write-only Volcengine API key, owner-authorized local persistence and live application to speech operations. Keep provider authentication separate from local configuration checks and retain explicit confirmation for preview and generation.
- 257280a: Keep voiceover generation dialogs focused on the selected scope, voice, script and real task feedback. Remove repeated implementation explanations, deduplicate capability warnings and show a short ready state only when no active or completed matching task already represents it. Label closing as “Cancel and close” only for pending or active work owned by this dialog.
- 81e7767: Use Reka UI for shared Vue overlays, tabs and presentation focus management, Lucide for shared icons, and VueUse for theme observation. Parse reader question streams with eventsource-parser, including multiline SSE events. Keep lecture playback controls within the presentation focus scope.
- 8e78a5a: Enter saves a comment again (a new comment, a reply or an edit), as BlockNote intends; Shift+Enter starts a new line and Mod+Enter still saves.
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
- a0fd858: New Comment keeps the document where it was and puts the caret in the comment box. In a document with a block notice, the comment box used to mark the blocks as hidden, the editor redrew every block, the canvas scrolled away and the box lost focus. A recovered comment draft now scrolls its text into view and takes the focus too.
- 81e7767: Open documents in preview with source and side by side modes, and allow the conversation panel to be hidden without losing drafts. Report selected source text, preview text and picked blocks as conversation focus so the agent receives their source locations and excerpts.
  
  Protect unsaved changes when closing files, leaving a document or refreshing the page. Keep the editor open when saving fails.
- 81e7767: Reuse Radix UI controls, cmdk command search, React Arborist file trees and react-resizable-panels for the workbench's generic interactions. Reuse Harness's onboarding modal while preserving Presmium's document, source editing and preview behavior.
  
  Create workspace preview directories before resolving the dev server's filesystem allow list, and pass canonical roots to VitePress, so previews also work beneath symlinked cache paths such as macOS /var.
- e544bdb: Browse and edit text files relative to the opened workspace, including code outside the current lecture directory. Opening a shared code file or root note keeps the lecture preview and existing drafts, and saves through the workspace's versioned source routes.
  
  Do not treat directories matching a lecture glob as actual lectures when they have no entry file. Include their code in the workspace file tree and save it as workspace files.
- 01b7cee: Include selected workspace code in the teacher's conversation context, with its workspace-relative path, line range, saved excerpt and selected draft text. Explicit workspace scope reuses the source editor's file checks and requires the owner role; document-relative focus and document-bound MCP tokens keep their existing behavior.
  
  Reject backslash paths consistently in source reads, saves, creation and workspace focus so Windows path normalization cannot escape the workspace.
- Updated dependencies [0e2d705]
- Updated dependencies [ac6ced6]
- Updated dependencies [6a2db7b]
- Updated dependencies [2236323]
- Updated dependencies [05448a8]
- Updated dependencies [219bf74]
- Updated dependencies [2744156]
- Updated dependencies [f8606cc]
- Updated dependencies [01b7cee]
- Updated dependencies [01b7cee]
- Updated dependencies [588f751]
- Updated dependencies [2645ab9]
- Updated dependencies [bf8efbd]
- Updated dependencies [39506bf]
- Updated dependencies [9a92214]
- Updated dependencies [55f201e]
- Updated dependencies [337a5a0]
- Updated dependencies [b81637f]
- Updated dependencies [b81637f]
- Updated dependencies [b81637f]
- Updated dependencies [d20d5ad]
- Updated dependencies [fc1ae7b]
- Updated dependencies [d59fa88]
- Updated dependencies [ce7b9b3]
- Updated dependencies [12a1172]
- Updated dependencies [672d5e5]
- Updated dependencies [b81e436]
- Updated dependencies [ae6b2a0]
- Updated dependencies [bc6c78b]
- Updated dependencies [8b0a084]
- Updated dependencies [05fa463]
- Updated dependencies [3223233]
- Updated dependencies [034204d]
- Updated dependencies [3927612]
- Updated dependencies [01b7cee]
- Updated dependencies [da86b9a]
- Updated dependencies [01b7cee]
- Updated dependencies [18781ba]
- Updated dependencies [6c00b87]
- Updated dependencies [9049893]
- Updated dependencies [4634709]
- Updated dependencies [21b2143]
- Updated dependencies [672d5e5]
- Updated dependencies [e33a62f]
- Updated dependencies [00e8829]
- Updated dependencies [1f329f6]
- Updated dependencies [e924bb7]
- Updated dependencies [d24741b]
- Updated dependencies [d6ac2f8]
- Updated dependencies [9957f42]
- Updated dependencies [0a245df]
- Updated dependencies [15cec09]
- Updated dependencies [b554bb4]
- Updated dependencies [28111cb]
- Updated dependencies [281ecbd]
- Updated dependencies [7ea1f91]
- Updated dependencies [1f0e84e]
- Updated dependencies [ba18c96]
- Updated dependencies [51de911]
- Updated dependencies [8c72d30]
- Updated dependencies [e9022ab]
- Updated dependencies [f85bc88]
- Updated dependencies [8788569]
- Updated dependencies [8e0c72f]
- Updated dependencies [32be204]
- Updated dependencies [637030d]
- Updated dependencies [70ffb60]
- Updated dependencies [d88b421]
- Updated dependencies [3b284ac]
- Updated dependencies [f459728]
- Updated dependencies [302367d]
- Updated dependencies [3bd1372]
- Updated dependencies [41ba097]
- Updated dependencies [0cb1421]
- Updated dependencies [5a51d3b]
- Updated dependencies [7ac550a]
- Updated dependencies [425055f]
- Updated dependencies [77c1cf0]
- Updated dependencies [831ad4b]
- Updated dependencies [788ef0d]
- Updated dependencies [7b54df0]
- Updated dependencies [48cd6be]
- Updated dependencies [6803178]
- Updated dependencies [c82e576]
- Updated dependencies [77dcd60]
- Updated dependencies [32aaa4b]
- Updated dependencies [c296f5b]
- Updated dependencies [4e94632]
- Updated dependencies [98f5d6c]
- Updated dependencies [478ae25]
- Updated dependencies [2f6efe1]
- Updated dependencies [55f201e]
- Updated dependencies [01b7cee]
- Updated dependencies [9e1fcba]
- Updated dependencies [aca1f46]
- Updated dependencies [e3a1abf]
- Updated dependencies [01b7cee]
- Updated dependencies [db3b832]
- Updated dependencies [4798c02]
- Updated dependencies [4cb9a17]
- Updated dependencies [5e71240]
- Updated dependencies [b4e1194]
- Updated dependencies [8008b64]
- Updated dependencies [1bdd5e1]
- Updated dependencies [e4f26da]
- Updated dependencies [4de2e16]
- Updated dependencies [e64e993]
- Updated dependencies [6d9ae73]
- Updated dependencies [dc7e399]
- Updated dependencies [5ca5241]
- Updated dependencies [672d5e5]
- Updated dependencies [672d5e5]
- Updated dependencies [5f4e718]
- Updated dependencies [ef0a065]
- Updated dependencies [3cef1d4]
- Updated dependencies [50da8b8]
- Updated dependencies [0ea1271]
- Updated dependencies [01b7cee]
- Updated dependencies [34e51cb]
- Updated dependencies [34e51cb]
- Updated dependencies [cd822fa]
- Updated dependencies [2e439f7]
- Updated dependencies [87113ae]
- Updated dependencies [29c35c2]
- Updated dependencies [b81637f]
- Updated dependencies [44c1a37]
- Updated dependencies [470fd59]
- Updated dependencies [6e3efc5]
- Updated dependencies [43f2efd]
- Updated dependencies [5f3f4b0]
- Updated dependencies [445390b]
- Updated dependencies [5248460]
- Updated dependencies [7e136ff]
- Updated dependencies [afda9e9]
- Updated dependencies [6caf496]
- Updated dependencies [2d81267]
- Updated dependencies [27cdf8c]
- Updated dependencies [01b7cee]
- Updated dependencies [672d5e5]
- Updated dependencies [32a4ef8]
- Updated dependencies [f4adb60]
- Updated dependencies [0cb1421]
- Updated dependencies [3bd1372]
- Updated dependencies [c56b4cc]
- Updated dependencies [a2039e8]
- Updated dependencies [3b2d1aa]
- Updated dependencies [0854838]
- Updated dependencies [ae6b2a0]
- Updated dependencies [e5473e5]
- Updated dependencies [6e3efc5]
- Updated dependencies [bc8c616]
- Updated dependencies [6c777cc]
- Updated dependencies [cc2e25e]
- Updated dependencies [d54ddce]
- Updated dependencies [81e7767]
- Updated dependencies [d0e13b5]
- Updated dependencies [fe80e51]
- Updated dependencies [02bbab2]
- Updated dependencies [c006f57]
- Updated dependencies [447d24d]
- Updated dependencies [01b7cee]
  - @lincyaw/kernel@1.0.0-rc.1
  - @lincyaw/design@1.0.0-rc.1
