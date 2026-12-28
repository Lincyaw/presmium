---
"@lincyaw/workspace": patch
---

修复项目通过 Git 的 info/exclude 忽略文稿时，Studio 无法保存该文稿的问题。保存时保留本机撤销记录，工作区扫描仍跳过项目忽略的其他新文件。项目的分支、暂存区和排除规则保持不变。
