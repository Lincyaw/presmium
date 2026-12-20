# Presmium 控件与视觉规范

本文规定视觉取值放在哪里、公共控件有哪些、控件的状态与行为，以及素材入库和检查方式。工作台的功能与信息架构见 [工作台](studio.md)，界面用词见 [界面术语与文案规范](glossary.md)。线框只表达流程，不作为视觉验收。

## 1. 唯一来源与文件职责

代码中的视觉取值只来自 `@lincyaw/design`。Figma 用同名变量与组件表达同一套设计，两者不一致时修正公共层，不由页面各自解释。

| 文件 | 职责 |
|---|---|
| `packages/design/src/tokens.css` | 颜色、字体、字号、行高、间距、尺寸、圆角、阴影、时长、层级与外壳几何的令牌 |
| `packages/design/src/tokens.ts` | 颜色令牌名 `COLORS`、`colorToken`、`color`；新增颜色与 CSS 同步，不存第二份数值 |
| `packages/design/src/components.css` | `pm-ui-*` 控件的外观、密度与状态 |
| `packages/design/src/typography.css` | 标题与正文的换行规则（第 5.4 节） |
| `packages/design/src/fonts.css` | 随包字体的加载入口 |
| `packages/design/src/icons.ts` | Lucide 图标的语义名 |
| `packages/design/src/assets/` | 品牌标志 `brandMarkup()`，来源登记在 `manifest.json` |
| `packages/design/src/design.css` | 字体、令牌与控件样式的装配入口 |
| `packages/workbench/src/components.tsx` | 工作台的公共 React 控件 |
| `packages/host/src/design/components.ts`（菜单在 `menu.ts`、分段控件在 `segmented.ts`，页面不用时不加载） | 产物与插件使用的公共 React 控件 |
| 业务 CSS（`packages/workbench/src`、`packages/dsh/src/client` 等） | 只负责网格、分栏、对齐、滚动、响应式与区域间距 |

`@lincyaw/design` 与框架无关。React 封装分别留在 workbench 与 host：workbench 不引用 host，插件不引用 workbench。两边共用令牌、图标名、`pm-ui-*` 类和交互规则。

启动界面复用品牌、背景、文字与紧凑控件，只呈现“正在打开工作区”、失败或等待较久的状态。“重试”与“详细信息”使用公共按钮；不把内部插件与会话加载阶段作为默认界面。启动层使用浏览器原生模态对话框隔离焦点与背景，完成后仅释放自己的节点，不修改其他对话框的 `inert` 或 ARIA 状态。

## 2. 令牌规则

- 组件与界面的 CSS 不写原始颜色（十六进制、`rgb()` 等）、px、ms 与 s。px 只出现在 `@media` 断点中。没有合适的令牌时先在 `tokens.css` 加一个。
- 颜色混合、控件与图标尺寸、栏高与窗格宽、圆角、阴影、时长都引用令牌。React 组件中图标与标志的大小由 CSS 尺寸令牌决定，组件里不写数字。
- 亮色在 `:root`，暗色在 `:root.dark` 只覆盖颜色与阴影；几何、字体层级与热区不变。业务组件不提供自己的暗色取值。
- 配色：页面与正文是白色，侧栏、停靠区用浅冷灰 `chrome`，舞台与放映的底是 `canvas`；唯一的强调色是蓝色 `accent`，只表示主要操作、选中、链接与焦点；`ok`、`warn`、`danger` 各有自己的 `*-soft` 底色。Tooltip 用反色 `inverse`、`on-inverse`、`on-inverse-muted`（墨色与页面色互换）。
- 悬停、按下、禁用透明度取语义令牌（`--pm-color-hover`、`--pm-color-pressed`、`--pm-color-accent-hover`、`--pm-color-accent-pressed`、`--pm-color-danger-hover`、`--pm-color-danger-pressed`、`--pm-opacity-disabled`），页面不另写比例。实心控件悬停与按下向墨色靠一步、两步：亮色下变深，暗色下变浅。
- 嵌套形状间隙小于 2rem 时内层圆角等于外层减间隙，差值不大于 2px 时内层保留自己的圆角。成对取值写成令牌（`--pm-radius-control-inset`、`--pm-radius-menu-item`）或 `calc()`。
- 分类色 `--pm-color-category-1` 到 `--pm-color-category-8`（各有填充 `--pm-color-category-<n>-soft`）用于图示与动画，表示身份（角色、系列、类别），不表示状态；一份作品中一种颜色只代表一样东西，状态仍用 `ok`、`warn`、`danger`，强调仍用 `accent`。按编号顺序取用：相邻两色对色觉异常的读者也分得开，前四色两两分得开，超过四样时另加文字标签。分类色在 `bg`、`surface` 上作线与文字都不低于 4.5:1；在自己的填充上文字用 `ink`，分类色只画边框。

控件密度：

| 密度 | 用途 | 单行最小高度 | 文字 |
|---|---|---|---|
| compact | 桌面属性栏、工具栏、播放与时间参数、互斥选项 | `--pm-size-tool`（28 px） | `--pm-text-sm`（13 px） |
| regular | 创建、导出、确认等对话框 | `--pm-control-height`（32 px） | `--pm-text-md`（14 px） |
| touch | 粗指针设备上的以上两类 | 热区 `--pm-control-hit-area`（44 px） | 输入 `--pm-text-lg`（16 px） |

粗指针设备由公共媒体查询补足热区与输入字号。内容换行或字号放大时控件增高，不裁切文字。

按钮名称只保留动作与必要对象，中文通常 2–6 字，英文通常 1–3 词；操作说明放在邻近说明或 Tooltip，不塞进按钮。按钮与图标按钮默认使用 compact 密度，设置页沿用这一默认值，一组只有一个主要动作，复制、检查等辅助动作使用 ghost 与语义图标。需要更大密度时显式选择 regular 或 touch；粗指针仍由公共规则补足触屏热区。

控件形状：容器写 `data-shape="pill"` 时，其中按钮、图标按钮、输入与搜索框、分段控件的圆角取 `--pm-radius-pill`，密度不变。发布的网站在页头工具、首页与缺页页面使用胶囊形；工作台与文稿正文保持默认圆角。

网站外观：带 `data-pm-site-theme` 的网站页面在 `tokens.css` 中把中性色换成冷灰（`bg`、`surface`、`sunk`、`chrome`、`ink`、`muted`、`line` 等，亮暗两套），界面字体用 `--pm-font-site`（Hanken Grotesk 加中文系统黑体），页头用 `--pm-site-glass` 半透明并模糊背后的内容，页面顶部的光晕取 `--pm-color-site-ambient-1` 到 `-3`。工作台与它预览中的文稿没有这些属性，使用默认的白色界面。

常用取值：

| 用途 | 令牌 |
|---|---|
| 界面文字 | `--pm-font-sans`、`--pm-text-md`、`--pm-leading-ui` |
| 阅读正文与教学代码 | `--pm-font-serif`、`--pm-text-reading`、`--pm-leading-reading`；代码 `--pm-font-mono` |
| 图标 | `--pm-size-icon`、`--pm-size-icon-sm`、`--pm-size-icon-lg` |
| 短数值与时间字段 | `--pm-control-number-width`、`--pm-control-time-width` |
| 间距 | 组内 `--pm-space-1`／`--pm-space-2`，组间 `--pm-space-3`，标签与输入 `--pm-space-1` |
| 边框与圆角 | `--pm-size-hairline`、`--pm-radius-control`、`--pm-radius-small` |
| 输入表面 | `--pm-color-chrome` 表面、`--pm-color-line-strong` 边框；`--pm-color-line` 只用于非交互分隔 |
| 焦点 | `--pm-color-accent` 边框加 `--pm-color-accent-line` 光圈，宽度 `--pm-space-px` |
| 选中 | `--pm-color-selected` 或 `--pm-color-accent-soft`，配合形状标记 |
| 图示与动画中的角色、系列、类别 | `--pm-color-category-1` 到 `--pm-color-category-8`，填充 `--pm-color-category-<n>-soft`；场景中写 `color('category-1')` |
| 浮层 | `--pm-shadow-float`、`--pm-z-popover`、`--pm-z-dialog`、`--pm-z-dialog-popover`、`--pm-z-tooltip` |
| 时长 | `--pm-duration-fast`、`--pm-duration`、`--pm-duration-slow`、`--pm-ease`；循环 `--pm-duration-spin`、`--pm-duration-pulse` |

外壳按第 2.1 节的容器断点与最小尺寸预算布局。可用画布低于 `--pm-canvas-min-width` 时先收起辅助面板。

### 2.1 应用外壳与对齐

工作台的文稿、阅读、放映与视频制作共用同一个外壳。全局栏始终占满窗口；工作区工具栏始终占满中央编辑区；停靠标题栏占满所在窗格。工具栏不能跟着纸页的最大宽度内缩，进入视频制作也不改变全局栏的宽度或高度。

| 层级 | 公共入口 | 几何与内容 |
|---|---|---|
| 全局应用栏 | `pm-ui-appbar` | `--pm-appbar-height`，品牌与位置在左，操作反馈与全局操作在右；常规栏高 40 px，粗指针取触屏栏高 |
| 工作区工具栏 | `PmToolbar variant="workspace"`、`PmPanelHeader variant="workspace"` | 同一个 `--pm-toolbar-height`（40 px），border-box、横向 `--pm-space-3`、纵向零内边距；文稿和视频制作的左右边缘与控件中心线一致 |
| 停靠窗格标题栏 | `PmPanelHeader variant="dock"`（默认） | `--pm-pane-header-height`（36 px），同样的横向内边距；标题、说明、操作三个槽位，说明不足时省略并保留完整可访问名称 |
| 内嵌控制条 | `PmToolbar variant="inline"`（默认） | `--pm-size-tool`（28 px）起，不加工作区底色、分隔线或内边距；用于步骤、播放和时间线内部控件 |

文稿工具栏右侧先是切换视图的入口：阅读、放映（`slides`）、视频制作（`video`），都是 ghost 图标按钮，名称（有快捷键时连同快捷键）在 Tooltip 中；随后一条分隔线，再是打开停靠窗格的开关（讲授、批注、版本历史、导出，以及外壳追加的操作），开启时是 `aria-pressed`。窄编辑区把视频制作、讲授与历史收入“更多”菜单。视频制作的标题栏只有“导出”一个带文字的主要按钮，其余操作是图标按钮。

栏内标题与控件统一用界面字体、`--pm-text-sm`、`--pm-leading-ui`；标题用 `--pm-weight-semibold`，辅助说明用 `--pm-text-xs` 与 `muted`。品牌、正文与论文图表保持各自的语义字体层级。图标按公共尺寸令牌居中，不用页面自己的字号调整图标。长标题让出操作区并截断；窄编辑区把次要命令收入菜单，避免用横向滚动掩盖布局错误。

macOS 桌面端将原生标题栏与全局应用栏合并为一行，隐藏重复的窗口标题，保留系统窗口按钮。非全屏时左侧通过 `--pm-desktop-controls-inset` 为系统按钮留位；全屏时恢复普通内边距。栏内空白可拖动窗口，双击可缩放，按钮、输入与可编辑内容不触发拖动。仅发现新版时在现有全局操作旁显示更新图标，下载与待重启状态不增加额外横条或常驻文字；普通状态不占位置，悬停提示及可访问名称给出完整说明与进度。Windows 与 Linux 保留原生窗口控件。

分栏按**容器的实际宽度**选择：`--pm-layout-roomy-width` 以上可并排文稿导航与属性；低于它时辅助面板覆盖中央区且互斥；低于 `--pm-layout-narrow-width` 时使用紧凑命令。视频制作仅在实际宽度达到 `--pm-production-wide-width` 时并排页面、画面和属性，其余宽度用标签切换。公共 `useContainerLayout` 观察实际容器，断点来自设计令牌。外壳计算剩余空间和中央 Panel 的最小宽度都读取 `--pm-canvas-min-width`，不再分别写一套数值；窗口放不下画布、会话窗格及分隔线的最小宽度之和时提前采用单窗格，避免向分栏组件提交无解的尺寸约束。

操作反馈置于现有应用栏，显示呼吸点和短状态，跟随开关为单个图标，完整动作与位置经 Tooltip 和可访问名称给出。活动出现、完成或消失均不增加一行，也不移动画布。正在处理、已完成、失败、已取消都有文字状态；仅处理中的装饰层呼吸，正文与控件本身不闪烁。高亮层穿透指针，不锁定编辑器；作者输入、滚动或导航立即暂停自动跟随，保留未提交内容。系统要求减少动态效果时保留静态边框与文字。

视觉验收覆盖亮暗外观、宽窗与 768 px 以下窗口，并在同一宽窗内打开侧栏、拖窄中央编辑区。比较文稿与视频制作的外壳边界、工作区栏高、标题基线、控件尺寸、分隔线和面板内边距；操作反馈不得造成画面跳动。框架插件开关或连接失败只改变内容与状态，不另造外壳样式。

## 3. 公共控件目录

先用已有控件的公开属性；能力不足时先扩展公共层（并补 Figma 变体），再组合页面。业务层不另写按钮、输入框、菜单、分段控件、标签页、提示、遮罩或焦点循环，也不通过后代选择器、业务类、内联样式、`!important` 或重定义令牌改写控件外观。

| 控件 | 入口 | 要点 |
|---|---|---|
| Button | `PmButton`（workbench、host），`pm-ui-button` | 变体 `primary`（一个区域只有一个，实心强调色）、`default`（其余操作，白底细边框）、`ghost`（工具栏里带图标的操作，不用于只有文字的按钮）、`text`（没有图标的低频操作，强调色文字，悬停出现浅强调底）、`danger`（只用于确认不可撤消的删除，实心危险色）；`aria-pressed` 是开关的开启态；悬停与按下只改底色；`density`、`loading` 带 `aria-busy` 与重复提交拦截 |
| IconButton | `PmIconButton`（workbench、host） | 必有 `label`；`hint`、`shortcut` 经 Tooltip 显示；host 的 `variant="overlay"` 是盖在媒体上的大圆形控件（如浏览器拦下自动播放时的播放），尺寸 `--pm-size-overlay-control`、`--pm-size-overlay-icon` |
| Tooltip | `PmTooltip`（Radix） | 反色底；指针悬停 500 ms 后显示，键盘聚焦（浏览器判为 `:focus-visible`）立即显示，程序移动的焦点（如关闭对话框、打开文稿后）不显示；一个提示关闭后 300 ms 内移到相邻控件立即显示（全页共用计时）；名称加弱化的快捷键，图标按钮另有说明（`hint`）时说明在下一行，名称始终显示；不接收指针，不承载唯一信息 |
| Toolbar | `PmToolbar`、`PmToolbarButton`（workbench），`pm-ui-toolbar` | 整组一个 Tab 停留点，用键盘进入后方向键在组内移动；点击一项后方向键不在组内移动，焦点留在该项。项是 `PmButton`／`PmIconButton`（`asChild`），禁用项以 `aria-disabled` 留在方向键顺序中、可聚焦、显示 Tooltip（`hint` 写明原因），点击、Enter、Space 都不执行，点击禁用项不把焦点移到别的项 |
| Field、Input、Textarea、Select | workbench `PmField`、`PmInput`、`PmTextarea`、`PmSelect`；host 用 `PmField` 加 `pm-ui-input` 等类 | 标签、说明、错误、单位同属一个 Field；`PmInput` 有前图标、后缀、`width="number"`／`"time"`；`PmTextarea` 有 `autoGrow` |
| ChoiceSelect | `PmChoiceSelect`（workbench） | 带说明的单选下拉 |
| SearchList | `PmSearchList`（workbench，Radix Radio Group） | 搜索、结果计数、单选、空／加载／错误／禁用；过滤不改写所选值 |
| WorkspaceSwitcher | `PmWorkspaceSwitcher`（workbench） | 工作区搜索、切换与新建 |
| Segmented | `PmSegmented`（Radix Radio Group） | 横排互斥参数，不代替导航 |
| Tabs | `PmTabs`、`PmTabPanel`（Radix） | 方向键移焦，确认后激活 |
| Dialog | `PmDialog`（Radix） | 模态，见第 4.3 节 |
| Drawer | `PmDrawer`（host） | 侧抽屉 |
| Popover | `PmPopover`（workbench、host） | 非模态浮层，共用 `pm-ui-popover` |
| Menu | `PmMenu`（Radix Dropdown Menu） | 图标、危险项、禁用项、快捷键、分隔、勾选；workbench 的 `description` 与 `toolbarItem` |
| Badge、Card | `PmBadge`（`tone`）、`PmCard`（`default`、`interactive`、`dashed`） | |
| AI 输入栏 | `pm-ui-composer`、`pm-ui-context`、`pm-ui-float` | 输入栏在画布底部居中，短提示、进度和确认按内容收窄，与输入栏左边缘对齐。长回复在卡片内滚动。 |
| 操作反馈 | `PmAgentActivity`、`data-pm-agent-target` | 真实操作状态、紧凑提示、目标装饰边框；动态效果遵守第 4.6 节，不承载写入或导航权限 |
| Notice、Empty、Skeleton | `PmNotice`（workbench、host；`tone`：`neutral`、`accent`、`ok`、`warn`、`danger`；`action`）、`PmEmpty`、`PmSkeleton`（`document`、`list`、`preview`） | 见第 4.5 节 |
| Range | `PmRange`（workbench，原生 range） | 拖动先本地预览，释放时提交一次；`Esc`、失焦丢弃手势；旁边读出数值时放在 `.pm-ui-range-row` 中（数值用 `<output>`，后面可以再跟按钮，放不下时换行），如字幕大小与音频片段的音量 |
| Timeline | `PmTimeline`（workbench） | 画面、配音、字幕三轨与稳定步骤身份；未知或估算时长不开放任意定位；只有真实样本才画波形；缩放只改视图；`excluded` 表示本页不在时间线中（讲授中没有这一页），状态与提示由调用方给出，不列片段；`notice` 是关于所选步骤的提示，显示在轨道下方（如这一步不在讲授中） |
| Split panes | workbench `PmSplitGroup`、`PmSplitPanel`、`PmSplitHandle` | 通过 react-resizable-panels 公开接口实现双轴调整、键盘与双击恢复；隐藏与后台挂载由公共适配处理 |
| SortableList | `PmSortableList`（workbench，dnd kit） | 按稳定 ID 提交一次移动；禁用排序不禁止选择 |
| DocumentList | `pm-ui-document-list`（design 的类） | 文稿的平铺列表：图标、标题与路径、行尾操作；行的 `data-depth`（1 到 8）按文稿树缩进，用于深度优先列出的下级文稿 |
| DocTree | `PmDocTree`（workbench），`pm-ui-doc-tree` | WAI-ARIA 树：单一 Tab 停留点，方向键、`Home`、`End`、按首字母跳转、`*` 展开同级、`Enter` 打开、`F2` 行内重命名、`Delete` 移到回收站；状态 Default、Hover、Selected（`aria-selected`）、DropTarget（`data-drop` 为 `before`／`inside`／`after`，前后是强调色细线，中部是强调色描边与浅底）；悬停或聚焦显示“新建子文稿”与“更多”；行按原始属性记忆，可见行超过 200 时只绘制视口中的行；树自己滚动 |
| DocMention | `PmDocMention`，`pm-ui-doc-mention` | 行内引用：文稿图标与标题，强调色；悬停浅强调底；Missing 为弱化色与删除线，不可激活；`role="link"`，`Enter` 激活 |
| DocPreviewCard | `PmDocPreviewCard`，`pm-ui-doc-preview` | 引用的预览卡（Radix Popover 锚定）：停留 500 ms 打开，离开 300 ms 内可移入，键盘聚焦同样打开，不抢焦点，可 Tab 进入；指针到达时开始读取，已读到时打开即显示；路径、标题、四行摘要、元信息、操作；选了操作后关闭；触屏轻点触发器立即打开（不激活触发器），再点或点外部关闭 |
| MentionPicker | `PmMentionPicker`，`pm-ui-mention-picker` | `@`／`[[` 的文稿列表（listbox）：标题行、选项（标题与路径）、末项“新建子文稿并链接”、底部按键说明；键盘由编辑器处理，`listId`、`optionId` 与编辑器的 `aria-activedescendant` 对应 |
| SyncedBlockFrame | `PmSyncedBlockFrame`，`pm-ui-synced-block` | 同步块外框：标题栏写来源，悬停或聚焦时强调色描边与浅强调标题栏并显示操作；SourceMissing／Trashed 为虚线框与提醒色标题栏，操作常显；内容区保留 `--pm-synced-block-min-height` |
| DocPeek | `PmDocPeek`，`pm-ui-doc-peek` | 右栏中只读显示的另一份文稿：标题栏为上级路径（每级是按钮）、标题与操作、关闭，铬色底与细线分隔；下方可放一条提醒；内容区自己滚动，`[data-peek-target]` 为浅强调底的目标位置；打开时取得焦点 |
| BacklinkItem | `PmBacklinkItem`，`pm-ui-backlink` | 引用了本文的一份文稿：只有一处时整卡是按钮（标题、两行上下文）；多处时标题后写处数，每处一行按钮（两行上下文与区分它们的说明，如“引用 · 第 2 处”）；可选的次要操作（“在右侧打开”）是每处末尾常显的小图标按钮，带提示；占满所在列，长标题换行 |
| Toast | `PmToast`，`pm-ui-toast` | 底部居中、反色（`--pm-color-inverse`／`on-inverse`），一次一条；4 秒后自动关闭，指针或焦点停留时暂停，错误不自动关闭；可带一个文字操作（如“撤消”）与关闭；结果用 polite、错误用 assertive 的实时区域 |
| Drawer | `PmDrawer`（workbench，Radix Dialog），`pm-ui-drawer` | 从起始边滑出的模态面板；`size="sidebar"` 用 `--pm-sidebar-drawer-width` 与侧栏底色（窄屏的工作区侧栏） |
| NavItem、SearchTrigger | `pm-ui-nav-item`、`pm-ui-search-trigger` | 侧栏的位置项（图标与名称，`aria-current="page"` 为选中，末尾可带计数）；画成搜索框、带快捷键的搜索入口按钮 |
| Card 命令 | `pm-ui-card__cover`、`pm-ui-card__icon`、`pm-ui-card__hint` | 可点的卡片：卡片中唯一的按钮覆盖整张卡，卡片聚焦时描边 |
| Card 图片 | `pm-ui-card--media`、`pm-ui-card__media`、`pm-ui-card__body` | 以图片开头的卡片：图片 16:9 铺满卡片顶部、贴齐边缘（比例不同的图保留上部），内容在其下按卡片内边距排 |
| SchemaForm | `PmSchemaForm`（workbench，RJSF） | 用公共控件渲染组件参数；只显示声明的字段，未声明数据原样保留 |
| Caption | `PmCaption`、`PmCaptionProvider`（host），`caption.css` | 放映字幕浮层，超长在安全区内滚动，不改变画布布局；在幻灯片上时框底距幻灯片底边为幻灯片高度的 2.8%（`--pm-caption-slide-bottom`，与烧录字幕距画面底边相同），视频制作的小预览与全屏放映都在同一位置；幻灯片画得比屏幕小时（预览、手机），字号像烧录字幕一样随幻灯片缩小（`--pm-caption-slide-size`），不小于最小的界面字号，不大于字幕大小；字号与最大宽度乘以文稿的字幕大小（`--pm-caption-scale`，放映页面设定） |
| 烧录字幕 | `.pm-lecture-caption`（addon-lecture） | 导出视频画面上的字幕，与放映字幕浮层分开；字号、宽度、底边距、内边距与颜色取 `--pm-caption-burn-*` 令牌，按画面比例：默认字号取画面高度的 5.6% 与宽度的 3.15% 中较小的一个（1080p 画面上约 60 px，1080×1920 画面上约 34 px），乘以文稿的字幕大小（`--pm-caption-scale`），最宽为画面宽度的 89%，框底距底边约 30 px（1080p）。烧录字幕从不超过两行：讲授播放器按字幕框的字号与宽度算出两行能放下的长度，再在画面上把每一段排一遍（隐藏的同样式副本），有一段超过两行（没有空格的长串、较宽的大写字母）就把长度缩短一成重新切分，结果只取决于画面与文字，仍是时间的函数；没有空格的长串（标识符、网址）在框内任意处换行（`overflow-wrap: anywhere`），不越出画面；更长的字幕（没有词时码的整句、录音、译文）切成放得下的最少几段（这样会在词或数字中间切开而多一段就不会时，多切一段），各段长度相近（与平均长度相差不超过 30%），在这个范围内优先在句末、其次在分句处、再次在空格处切开，在这句的时间里按长度依次显示；全角标点在哪里都算句末或分句，半角的 `. ! ? ;`（句末）与 `, :`（分句）后面是空格或全文结尾时才算，所以 1,024、3.14、10:30 不会断开；两行时行长平衡。底色是半透明的浅灰，尽量少遮挡画面，近黑色半粗字带一圈很淡的浅色描边，在浅色与深色画面上都可读；颜色由墨色与页面色混合，暗色外观下是半透明深灰与浅色字 |
| 领域控件 | workbench 的 `NarrationEditor`、`MediaClipEditor`、`DocumentBlockPreview` | 组合以上控件；领域数据只决定内容，边界、焦点与热区遵循本规范 |
| 编辑器适配 | `pm-ui-block-editor` | 通过 BlockNote 的公开类（`.bn-side-menu`、`.bn-formatting-toolbar`、`.bn-suggestion-menu`、`.bn-thread`）适配热区与令牌 |

Checkbox、Radio、Switch 只有 `pm-ui-checkbox` 的基础着色；首次使用前先在公共层补齐状态与可访问关系。复杂选择（音色、素材）用 SearchList 放在 Dialog、Drawer 或 Popover 中，不用原生下拉列表。

## 4. 状态与行为合同

### 4.1 共有状态

| 状态 | 要求 |
|---|---|
| 悬停、按下 | 只在公共 CSS 定义；按下 `--pm-color-pressed` 比悬停 `--pm-color-hover` 深一级；触屏不依赖悬停找入口 |
| 键盘焦点 | `:focus-visible` 可辨认；错误加焦点时保留危险色边框，另叠强调色指示 |
| 选中、展开 | `aria-selected`、`aria-pressed` 或 `aria-expanded`，形状与颜色共同表达，与焦点分开 |
| 禁用 | 拦截事件，保留名称，必要时就近说明原因 |
| 只读 | 内容可选择复制，与禁用区分 |
| 错误 | `aria-invalid`，错误文字经 `aria-describedby` 关联；危险色加文字或图标 |
| 处理中 | `aria-busy`，宽度与动作名称不变，防重复提交；可取消任务另给取消操作 |

状态可以组合（选中加焦点、错误加焦点），后绘制的状态不抹去前一个的含义。

### 4.2 按钮、输入与表单

- 常用导航和工具用 IconButton；提交、删除确认和需要说明含义的选项用文字。主操作用 `primary`，一个区域只有一个；`danger` 只放在确认对话框里，按钮写明对象（“删除 3 页”）；页面上的删除入口用普通按钮或菜单的危险项。能撤消的操作直接执行，不先确认。
- 纯文字按钮的标签在按钮内居中，`loading=false` 不得因空图标槽使文字偏移。纯文字加载按钮使用对称槽保持标签中心、宽度与可见动作文字稳定；有实际图标时按图标与标签的整体居中。两端公开封装共用此规则。
- 输入字段必有可访问名称，placeholder 只作样例。错误不改写输入值，保存失败保留草稿。
- 单行 Enter 提交当前字段，多行 Enter 换行；输入法组词期间不提交。焦点不因错误、自动保存或后台更新跳走。
- 起止时间同一行；长讲稿独占多行区域。窄屏先保证数值、单位和选项名称完整，再整字段折行。

### 4.3 浮层

- Dialog 模态，有标题、说明与关闭操作；外部按下不关闭，`Esc` 关闭，关闭后焦点回到触发器。打开时聚焦显式 `autoFocus` 的字段，否则聚焦首个可用控件。
- `PmDialog` 与全窗口图形编辑器通过 `PmModalLayer` 共用 Radix 的模态焦点边界、关闭与焦点归还逻辑。全窗口编辑器用 `PmPanelHeader` 和工作台分栏组织内容。
- 工作台宿主可通过 `WorkbenchProvider.dialogActions` 为模态标题栏提供操作。Studio 在此提供原有批准入口，模态及嵌套确认框内可直接批准或拒绝请求。模态内的 `PmPopover` 与 `PmChoiceSelect` 菜单自动使用 `--pm-z-dialog-popover`，经 Portal 渲染时仍位于对话框之上。
- 非模态的属性编辑用面板、Drawer 或 Popover。
- 非模态批注表单在作者操作全局批准入口及批准浮层时保持打开；通过共享 `PmPopover` 的原生外部交互回调区分这类操作。批准不改变原生表单的目标或输入版本。
- Menu 打开后聚焦首个可用项，方向键、首尾、选择后关闭与焦点归还由 Radix 管理。
- 不用 `window.alert`、`window.confirm`、`prompt`；确认用 `PmDialog`。原生 `title` 不算 Tooltip。

### 4.4 换行

`typography.css` 用零特异度的 `:where()` 规则：标题与 `pm-ui-*__title` 用 `text-wrap: balance`；段落、列表、`pm-ui-notice__message`、`pm-ui-tooltip`、字幕行用 `text-wrap: pretty`；`pre`、`code`、表格单元格、输入与按钮保持默认。

### 4.5 加载、空与错误

- 已知内容形状的加载用 `PmSkeleton`，不用转圈；转圈 `loading` 只用于不知道结果形状的动作。
- 空面板用 `PmEmpty` 说明这里会出现什么、怎样产生第一项。
- 错误就地显示在字段或区域（`PmNotice`、字段错误），说明什么失败、输入是否保留、下一步做什么，并给出重试。
- `PmNotice` 一行依次是语气图标、消息、操作：`neutral` 与 `accent` 用 `info`，`ok` 用 `check`，`warn` 与 `danger` 用 `warning`，图标取语气色、对齐消息首行；消息占满剩余宽度；重试、复查等按钮放在 `action`，排在末端，消息窄于 `--pm-size-notice-message` 时操作换到下一行、仍靠末端。`danger` 是 `role="alert"`，其余是 `role="status"`。
- 工作台没有自动消失的 Toast：操作结果留在发生的区域（`PmNotice` 或保存状态），直到下一次操作替换它。
- 系统消息的写法见 [界面术语与文案规范](glossary.md)。

### 4.6 动效

只动画 `transform` 与 `opacity`；颜色过渡可以保留。不动画 `top`、`left`、`width`、`height`、`margin`、`padding`、边框宽度、字号或 `all`。时长令牌在 `prefers-reduced-motion: reduce` 下为 0，循环动画在同一查询中设为 `animation: none`。

## 5. 素材、字体与图标

- 产品素材（品牌、公共插画、示意图）进入 `packages/design/src/assets/`，用语义名，在 `manifest.json` 登记用途、来源、原始文件与代码消费位置；矢量标志保留原稿。作者上传或生成的素材留在各项目的资源目录，由工作区服务管理，不进入设计包。
- 字体只用 `fonts.css` 加载的 IBM Plex Sans、Source Serif 4、IBM Plex Mono；中文用令牌中的系统字体回退。不从页面 CSS 临时加载外部字体。
- 图标只用 `icons.ts` 登记的 Lucide 语义名，新图标先登记名称。不用 emoji、Unicode 箭头、截图或业务私有 SVG 代替交互图标。

## 6. Figma 与代码映射

Figma 文件 [Presmium 工作台](https://www.figma.com/design/CjQ5JFn3PuGXx0NgwYrCR8) 的 Foundations 与 Components 页是正式控件库，节点登记在 `docs/figma-nodes.json`。

| Figma | 代码 |
|---|---|
| 亮暗变量、字体、间距、圆角、尺寸、时长、阴影效果样式 | `tokens.css`、`tokens.ts`，同一语义名 |
| 控件组件集（按密度分集，主题用变量模式） | `components.css` 加 workbench／host 的 `Pm*` 封装 |
| 图标实例 | `icons.ts` |
| 品牌与插画 | `assets/` 与 `manifest.json` |
| 功能屏幕 | 业务布局，不定义控件样式 |

单位按物理含义换算：Figma 的 55% 透明度对应 `--pm-opacity-disabled: 0.55`；几何按默认根字号把 px 对照到 rem 令牌。新变体先在 Figma 组件区定义，再进入代码与功能屏幕。

## 7. 变更与检查

1. 列出需要的控件与状态，查已有公开能力。
2. 缺取值先改令牌（颜色同步 `tokens.ts`），缺交互先改公共封装，并补 Figma 变体。
3. 组合页面；同类页面复用公共控件，不复制别页的私有 CSS。
4. 在亮色与暗色、桌面与 768 px 以下的四种组合中实看，检查键盘、触屏、长文字与错误状态。
5. 运行相关结构检查。

`scripts/check-tokens.mjs` 检查受管样式（工作台、studio 外框、设计包等，范围写在脚本的 `SCOPE`）中的原始颜色、px、时长，以及过渡与 `@keyframes` 中的布局属性。它不检查视觉质量，通过不等于验收。遗留样式在被改动时迁入公共层，并加入检查范围。

## 停靠编辑器与语音设置

停靠区域组合 `PmPanelHeader`、`PmTabs variant="dock"`、`PmTabPanel keepMounted` 与 `PmToolbar scroll`；`PmInput`／`PmSelect` 的 `labelHidden` 保留可访问名称。`PmSearchList` 的两行选项自动高度，标题省略并保留完整 title。

`PmTimeline variant="editor"` 去掉卡片外框，位置、时长和缩放共用一行；轨道文字 12px，刻度与时长 11px，轨高 28px，间距 4px，均由令牌定义。已有步骤导航时传 `showSteps=false`。布局和缩放不写入文稿。

语音服务设置组合现有 Header、Card、Field、密码 Input、Badge、Notice、Button 与清除 Dialog。只有 API Key 输入；加载、未配置、已配置但未验证、保存中、失败与冲突均有状态。保存后清空输入，已保存值只由占位文字表示。

Figma：[PanelHeader](https://www.figma.com/design/CjQ5JFn3PuGXx0NgwYrCR8?node-id=313-7410)、[DockedTabs](https://www.figma.com/design/CjQ5JFn3PuGXx0NgwYrCR8?node-id=313-7432)、[SplitHandle](https://www.figma.com/design/CjQ5JFn3PuGXx0NgwYrCR8?node-id=308-7391)。Timeline 的 `Layout=Editor` 提供 Compact 下的 Ready／Focus／Estimated／Unknown／Loading／Disabled 六态。
