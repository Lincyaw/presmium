# 论文演示稿与系列视频

手动放映的英文论文报告从 [Visual Kit](materials/README.md) 和 [论文演示稿规范](CLAUDE.md#论文演示稿) 开始。参考 [SpecGuardBench](papers/specguard-bench/index.pmd)、[VisualTrust](papers/visualtrust/index.pmd) 和 [CodeLift](papers/codelift/index.pmd)。

“翰林院传达室”的三分钟配音视频另用[系列视频制作流程](CLAUDE.md#系列视频制作流水线)。

```sh
pnpm install          # 在仓库根目录
cd examples/papers
pnpm serve            # 预览整个网站
pnpm build            # 导出网站到 dist/web/
```

制作流程、标准与工具见 [CLAUDE.md](CLAUDE.md)。

每篇论文放在独立的 `papers/<论文名>/` 子目录，以 `index.pmd` 为入口；`kit/`、`site/` 与 `tools/` 由整个系列共用。

CI 检查并构建这个工作区。推送到 `main` 后，Pages 工作流将网站发布到示例站的 `/papers/` 路径；新增论文只需增加一份 `papers/<论文名>/index.pmd`，工作区会自动收录。

[Paper Visual Kit](materials/README.md) provides reusable English scenes, a component catalogue, and the `pnpm material` command.
