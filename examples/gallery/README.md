# Presmium 示例库

每份文稿是一个文件夹里的 `index.pmd`，按用途分三类，各放一个目录：

| 目录 | 类别（`metadata.tags` 第一项） | 内容 |
|---|---|---|
| `tutorials/` | 教程 | 按顺序动手学，每页一句提示加一个可操作的演示 |
| `cases/` | 范例 | 完整作品：课程、宣传片、论文视频 |
| `animation-library/` | 动画参考 | 按场景收录的动画，与 presmium-animate 技能共用同一份源文件 |

## 教程

| # | 文稿 | 学什么 |
|---|---|---|
| 1 | [编辑一份讲义](tutorials/editing/index.pmd) | 复制页面、改正文与讲稿、播放时机、批注与历史、放映与导出 |
| 2 | [正文内容](tutorials/content/index.pmd) | 文字与公式、列表与表格、分栏与选项卡、提示与折叠、逐步编辑图形、图表、媒体 |
| 3 | [步骤与动画](tutorials/steps/index.pmd) | 逐项揭示、继承上一步、动画状态、D3、交互与光标提示 |
| 4 | [代码与运行](tutorials/code/index.pmd) | 按步高亮、代码变体、引用项目文件；浏览器、Docker、WASI、WebGPU、Jupyter |
| 5 | [讲稿与配音](tutorials/narration/index.pmd) | 讲稿标记、播放时机、时间线、静音讲授、AI 配音、录音、导出视频 |
| 6 | [放映与课堂](tutorials/classroom/index.pmd) | 放映与演讲者视图、测验、预测、代码练习、课堂提问、学生版 |
| 7 | [阅读与发布](tutorials/publishing/index.pmd) | 搜索与脚注、读者工具、按媒介输出、网页组件、导出（含英文版） |

## 范例

| 文稿 | 内容 |
|---|---|
| [傅里叶级数小课](cases/fourier/index.pmd) | 转动的圆怎样画出音符与五角星，含英文版 |
| [冒泡排序](cases/bubble-sort/index.pmd) | 代码、动画、讲稿点击的计数器与光标，合成带字幕的讲授 |
| [代码写成的动画](cases/animation-libraries/index.pmd) | GSAP、Anime.js、Motion、Three.js、Remotion 各一段 |
| [产品宣传片](cases/promo/index.pmd) | 60 秒产品短片，制作说明见 [PRODUCT-SITE.md](PRODUCT-SITE.md) |
| [论文视频](cases/riddle-paper/index.pmd) | 两分钟英文论文视频，带配音与字幕 |
| [A4 动态论文模板](cases/a4-paper/README.md) | 在原版、IEEE、ACM、ICLR 四种风格之间切换，同一组数据驱动六轮动画，支持 3∶4 竖屏 |

## 加一份例子

1. 在对应目录下新建文件夹，放入 `index.pmd`（可以用 `presmium new` 生成后移入）；场景、组件与素材放在同一文件夹。
2. `metadata.tags` 第一项写类别：`教程`、`范例` 或 `动画参考`，其余是主题标签；`placement.rank` 决定在同类中的位置。
3. 每页一句话说明要看或要做什么，演示能看出来的不再用文字复述。
4. 演示了某项功能时，在 [features.json](features.json) 里登记文稿与页面。
5. `presmium check <文件夹>` 通过后提交。

新增类别时，在 `site/home.ts` 的 `CATEGORIES` 与文案中加一项。

## 命令

先在仓库根目录运行 `pnpm install`。

| 命令 | 结果 |
|---|---|
| `pnpm studio` | 首次把示例复制到 `.presmium/gallery-workspace` 并启动工作台，之后复用这份副本 |
| `presmium serve examples/gallery` | 从源码预览整个示例库 |
| `presmium dev tutorials/steps` | 在 `examples/gallery` 中预览单份文稿，加 `--to slides` 看幻灯片 |
| `pnpm demo:check`、`pnpm demo:build` | 检查两份带讲授的范例；构建整站并补充范例的幻灯片、notebook 与讲授 |

工作台副本不会自动同步这里的改动；要最新副本，运行 `node examples/gallery/try.mjs <新目录>` 再 `pnpm studio <新目录>`。范例的配音缓存在各自的 `.presmium/speech/`，随文稿提交，没有语音服务也能播放；改过的讲稿需要配置语音服务后重新生成。
