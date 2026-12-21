# A4 动态论文模板

[文稿](index.pmd)用一次虚构的图书检索演示六轮改写。读者先用一个词搜索，再逐轮修改检索式。前二十条结果中，相关记录从 5 条增加到 17 条。分数均为示例数据。网页可拖动时间轴，放映和讲授使用同一张纸。

## 比较四种风格

阅读页顶部的选项卡可以切换版式。四种风格共用一份正文和同一组分数。网页切换只影响预览，放映和导出使用 `blocks.paper.parameters.paperStyle`。例如，把这个值设为 `"acm"`，就能导出通栏主图在前的版本。省略时采用 `"original"`。

| `paperStyle` | 排版 | 适合突出 |
|---|---|---|
| `original` | 标题关键词反白、跨栏摘要、黑白双栏、结论框 | 一句话结论 |
| `ieee` | 居中常规字重标题、左栏粗体摘要、罗马数字节标题与表号、深蓝色标记 | 算法与实验步骤 |
| `acm` | 粗体标题下先放通栏主图，双栏内分别列摘要、CCS 分类与关键词，墨绿色标记 | 系统和交互流程 |
| `iclr` | 宽页边距、左对齐小型大写标题、内缩摘要、单栏正文，紫色标记 | 方法推导与结果对照 |

版式参考 [IEEE Conference](https://www.overleaf.com/latex/templates/ieee-conference-template/grfzhhncsfqn/)、[ACM SIG Proceedings](https://www.overleaf.com/latex/templates/association-for-computing-machinery-acm-sigchi-proceedings-template/nhjwrrczcyys) 和 [ICLR 2026](https://github.com/ICLR/Master-Template/blob/master/iclr2026/iclr2026_conference.tex)。三种风格都为单页动画调整了字号、留白和图表位置，仅用于演示。投稿请使用对应会议指定的模板。

## 参考视频怎么动

参考片《The End of Harness Engineering》长约 26.15 秒，1080 × 1440，60 帧/秒。画面是 3∶4，略宽于 A4。全程一个固定镜头，配器乐，没有旁白。左、右页边距各约占画宽的 6.25%。文字提供上下文，黑色标记告诉读者此刻该看哪里。

| 位置 | 保持不动 | 随时间变化 |
|---|---|---|
| 顶部约 20% | 页眉细线、衬线标题、反白关键词、斜体副标题、摘要 | 关键词上扫过一道亮光，摘要逐段划线 |
| 中间约 20% | 左侧一次性操作，右侧循环流程，跨栏图注 | 节点逐个反白，候选条形图更新，圆环显示轮次 |
| 下方双栏 | 左栏方法、伪代码和曲线，右栏对照表、版本和结论 | 代码逐行高亮，曲线逐段描黑，表格移行，旧版本划掉 |
| 页底 | 脚注、加粗结论框、页码 | 始终可读 |

观察原片右下角的文件图标，约在 1.38、3.55、5.72、7.88、10.05、12.22 秒切换到下一版，12.75 秒左右回到初始版，第二遍同一动作相隔 13 秒。背景音乐继续播放。

## 动画节拍

四种版式共用 120 BPM 的四拍节奏，每拍 0.5 秒（60 fps 下为 30 帧）。每轮检索占四小节，共 8 秒。六轮用时 48 秒，重播从第 48 秒开始，全片 96 秒。

右侧流程图沿箭头一次只高亮一个框。改写检索式占四拍，其余操作各占两拍。

| 每轮时间 | 高亮框 | 画面 |
|---|---|---|
| 0–1 秒 | Misses | 检查上轮不相关的结果，开始划出本轮摘要，曲线水平延伸 |
| 1–3 秒 | Edit query | 圆点依次走过候选区两侧的箭头 |
| 3–4 秒 | Score | 八个候选的分数柱升起 |
| 4–5 秒 | Keep best | 加粗最优候选的边框，曲线上升 |
| 5–6 秒 | New query | 曲线到达新分数，结果表和版本同步更新 |
| 6–7 秒 | Run search | 用新检索式搜索 |
| 7–8 秒 | Read results | 查看结果，准备下一轮 |

首遍的版本切换落在第 5、13、21、29、37 和 45 秒。拍间连续运动，直接定位到任一时刻时，[场景](scenes/paper.ts)按时间重绘。

讲授和视频使用 Kevin MacLeod 的 [Chill](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100375)（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。[配乐](audio/chill.ogg)截取原曲第 0.015 至 96.015 秒，调整了音量并加了淡入淡出。重播时音乐接着上一遍播放。

## 换成另一篇

复制本文件夹的 `index.pmd`、`layout.ts`、`components/`、`scenes/` 和 `audio/` 到新目录。留在同一工作区时，给新文稿设置唯一的 `id` 和同级排序值 `placement.rank`。手动更换文稿 ID 时，把四个同步块的 `source.document` 一并改成新 ID，确保选项卡仍引用这份文稿的 `paper` 块。正文、数据和节奏都在 `index.pmd`。先改 `metadata` 中的标题、语言、描述和页面标题，再改 `blocks.paper.parameters`。

| 参数 | 如何填写 |
|---|---|
| `title`、`subtitle`、`byline` | 标题拆成左、中、右三段，原版中段反白。副标题写问题，署名行注明出处 |
| `abstract`、`keywords` | 摘要分六段，每轮划一段。保持简短，换稿时检查最窄的双栏摘要 |
| `concepts`、`conceptsLabel`、`keywordsLabel`、`figureName` | ACM 的分类内容及栏目名、ACM 与 ICLR 的图名前缀 |
| `labels`、`baseline`、`process` | 依次替换栏目名称、左图标签、右图七个节点和图名。每个节点用短语 |
| `headings`、`body`、`code` | 四个小节，每段最多四行。六行伪代码分别写输入、生成、评分、选择、更新、输出 |
| `table`、`columns` | 上表含表头共四行三列，下表四个列名对应轮次、操作、保留分数、增量 |
| `initial`、`scoreLimit`、`rounds` | 写初始分、量表上限和六轮记录。每轮含一个 `label` 和八个非负 `scores`，分数越大越好 |
| `chart`、`lanes`、`versions` | 坐标与图例、三条工作轨道、版本和固定条件的标签 |
| `figure`、各项 `…Caption`、`notes`、`takeaway` | 四幅图的图注、两条脚注和一句能独立读懂的结论 |
| `alt`、`definitions.sheet.data.fallback` | 更新无障碍说明和静态摘要，保证与新数据一致 |

场景自动计算每轮最高分，平分时取首项，只有超过原分才升级版本。条形图、曲线、下表数值和版本号共用这组计算。正文中的数字、标签与图注需随数据一起核对。若论文没有候选分数，请把图换成论文实际报告的证据，不要补造数据。轮数、候选数量或评分规则变化时，一并修改参数约束和场景布局。

## 画幅与导出

切换画幅时同步下表四项。A4 的额外高度分给各区间距，字形与图标保持比例。

| `index.pmd` 中的字段 | A4 默认 | 参考片 3∶4 |
|---|---|---|
| `metadata.renderers.slides.aspectRatio` | `"210/297"` | `"3/4"` |
| `metadata.renderers.slides.canvasWidth` | `1120` | `1080` |
| `blocks.paper.parameters.aspect` | `"210/297"` | `"3/4"` |
| `metadata.renderers.lecture.video.size` | `[1120, 1584]` | `[1080, 1440]` |

在文稿目录中运行以下命令。导出 MP4 需要 FFmpeg，可通过 `PRESMIUM_FFMPEG` 指定程序路径。

```sh
presmium check .
presmium build . --to web,slides,lecture
presmium-lecture timing .
presmium-lecture export . --out dist/paper.mp4
```

`definitions.sheet.data.durations` 中的两个值分别控制第一遍和重播的毫秒数，默认各 48000。每遍有 96 拍，调整时长会等比例改变拍速。更换配乐时，在工作台的“视频制作”中按步骤裁切音频，把第一拍对齐视频起点。只需一遍时，从 `sections.note.stepOrder` 和 `steps` 中移除 `replay` 步骤，同时从 `production.mediaClips` 移除 `music-replay`。
