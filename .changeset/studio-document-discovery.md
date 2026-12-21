---
"@lincyaw/compiler": patch
"@lincyaw/dsh": patch
"@lincyaw/workspace": patch
"@lincyaw/studio": patch
"@lincyaw/workbench": patch
"@lincyaw/skills": patch
"create-presmium": patch
---

Studio 打开所选目录时只复用该目录的服务。文稿列表和升级检查跳过软链接及包声明的生成目录，避免重复文稿和错误的升级提示。加载失败时显示对应原因，保留真实的保存失败提示。动画库可在示例工作区直接编辑，新项目通过技能安装接口复制动画库。
