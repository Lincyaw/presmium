# 软件工程课

由 PPT 转成的 Presmium 放映课：内容为英文，在浏览器里放映，动画和讲台操作代替静态版面。每份文稿对应一讲。

在线放映：<https://profile.aoyangfang.top/presmium/se-course/testing-basics/slides/>，由 `.github/workflows/pages.yml` 随 `main` 构建；阅读版去掉末尾的 `slides/`。

- `testing-basics/`：Testing Basics，19 页、83 步，其中 8 页可以在讲台上操作。讲稿在每一步的 narration 中。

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

转换其他 PPT 的流程、分工和检查见 [SOP.md](SOP.md)，制作规则见 [AGENT-BRIEF.md](AGENT-BRIEF.md)，这一讲的设计与取舍见 [storyboard.md](storyboard.md)。

`testing-basics/images/` 中的图片取自原 PPT，版权归各自的权利人，不在本仓库的许可证范围内。
