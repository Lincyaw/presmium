# Test Case Reduction

英文软件工程课：从保留打印崩溃的 HTML 输入出发，演示二分缩减、分块与补集、变化集合、1-minimal、delta debugging 算法与复杂度。封面之外 16 页、64 步，含一个可操作的缩减实验。

源课程：Pinjia He（CUHK Shenzhen），*Software Engineering: Test Case Reduction*，44 页。每页对应的原页号、课程事实、编排与制作记录见 [storyboard.md](storyboard.md)，画面与阅读文字不写来源。原 PDF 是事实来源，版式参考上一讲 Testing Basics。

`index.pmd` 是唯一内容入口，页面、步骤、讲稿与阅读正文都在其中。`scenes/` 是可逆步骤动画，`components/ReductionLab.tsx` 是课堂实验。实验的失败条件为同时保留 b 和 g。

在 `examples/se-course/` 运行：

```sh
pnpm exec presmium check reduction --json
pnpm exec presmium build reduction --to web,slides
pnpm exec sirv reduction/dist --host 0.0.0.0 --port 4493
```

阅读版：`http://localhost:4493/web/`；放映：`http://localhost:4493/slides/?view=present`。方向键逐步推进、后退；第 5 页先提问再揭示两半的结果。第 16 页点击变化标签选择保留项，Test 运行教学判定，Reset 恢复本步骤默认输入。

制作状态与已验证范围见 [进度记录](../progress/reduction.json)。同一课程只在本目录维护，其他 PDF 使用各自目录与认领记录。

本次 PowerPoint 交付文件位于 `dist/Test-Case-Reduction.pptx`，逐步画面为图像，每步的讲稿在备注中。浏览器放映版保留动画与课堂实验。线上放映：[Test Case Reduction](https://profile.aoyangfang.top/presmium/se-course/reduction/slides/)。
