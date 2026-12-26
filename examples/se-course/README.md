# 软件工程课

由 PPT 转成的 Presmium 放映课：内容为英文，在浏览器里放映，动画和讲台操作代替静态版面。每份文稿对应一讲。

在线放映：<https://profile.aoyangfang.top/presmium/se-course/testing-basics/slides/>，由 `.github/workflows/pages.yml` 随 `main` 构建；阅读版去掉末尾的 `slides/`。

每讲是一份独立的 `index.pmd` 文稿，讲稿保存在各步骤的 narration 中：

| 讲义 | 页面 / 步骤 | 目录 |
|---|---|---|
| Testing Basics | 19 / 83 | [testing-basics](testing-basics/) |
| Requirements & Modeling | 26 / 91 | [requirements-modeling](requirements-modeling/) |
| Test Case Reduction | 17 / 65 | [reduction](reduction/) |
| Symbolic Execution | 25 / 100 | [symbolic-execution](symbolic-execution/) |
| Dataflow Analysis 1 | 18 / 64 | [dataflow-analysis-1](dataflow-analysis-1/) |
| Dataflow Analysis 2: Reaching Definitions | 21 / 76 | [dataflow-analysis-2](dataflow-analysis-2/) |
| Dataflow Analysis 3: Live Variables | 18 / 73 | [dataflow-analysis-3](dataflow-analysis-3/) |
| Dataflow Analysis 4: Available Expressions | 18 / 68 | [dataflow-analysis-4](dataflow-analysis-4/) |
| Dataflow Analysis 5 | 25 / 99 | [dataflow-analysis-5](dataflow-analysis-5/) |

新增课程先在 `progress/<课程>.json` 认领 PDF，再在自己的目录规划与制作；已完成和正在制作的状态均由各自记录维护。制作流程见 [SOP.md](SOP.md)。

```sh
pnpm install                 # 在仓库根目录，Node 24.22.3 或 26.13.1 以上
cd examples/se-course
pnpm serve                   # 预览
pnpm check                   # 文稿检查
pnpm build                   # 导出网站（含放映页）到 dist/web/
pnpm preview                 # 只导出这一讲的网页与放映页到 preview/
pnpm exec sirv preview --dev --port 4470   # 打开 http://localhost:4470/slides/
pnpm check:slides            # 五种屏幕尺寸：滚动条、溢出、裁切、重叠
pnpm check:transitions       # 翻页过程逐帧检查
```

上面的 `check`、`preview` 和两个检查脚本默认针对 Testing Basics。其他讲义使用 `pnpm exec presmium check reduction --json`、`pnpm exec presmium build reduction --to web,slides`，将 `reduction` 替换为对应目录。各课 README 给出自己的放映与导出说明。

转换其他 PPT 的流程、分工和检查见 [SOP.md](SOP.md)，制作规则见 [AGENT-BRIEF.md](AGENT-BRIEF.md)，这一讲的设计与取舍见 [storyboard.md](storyboard.md)。

`testing-basics/images/` 中的图片取自原 PPT，版权归各自的权利人，不在本仓库的许可证范围内。
