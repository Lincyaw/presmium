# 对话中的逐页生成

## 从对话到文稿

在文稿里选择「用 AI 创作」，输入「画一张订单系统架构图，展示下单、入库和异步通知」。第一批画面到达时，正文里直接出现新增的页面。可以继续说「把通知服务改成短信服务」。页面、图形和文字都保留在原来的编辑器里，生成多页演示也使用同一流程。

首次生成会直接使用新建文稿中原封未动的空白页。已有内容、批注或自定义设置的页面保留，新页追加到文稿末尾。每批指令都更新当前文稿的编辑会话。最后一批到达时自动保存，收到确认后进入文稿历史。按 ⌘Z 或点击「撤销」退回本轮修改前，重做可以恢复。生成中断时保留已经收到的有效内容，断开连接长达两分钟时触发自动保存。发生版本冲突时停止写入，保留本地编辑供恢复。每轮都在当前文稿上修改，已经撤销的页面不会从副本恢复。

## 文稿内的助手

创作预设按当前窗口和文稿绑定工具。在工作区首页可以管理工作区。进入文稿后只提供下列能力，切到另一份文稿后重新绑定。翻页时通过实时位置识别当前页，工具集保持不变。计划模式只读，退出计划模式才恢复写入。

- `presmium__find({})` 列出论文组件，`presmium__find({variant:"method"})` 给出示例和可用状态。查询指令字段用 `presmium__find({variant:"text.update",schema:true})`。
- `presmium__read({})` 返回实时目录、位置、修订号和未保存标记。`{section:3}` 读取第三页，`{blockId:"chart"}` 读取图表，`{stepId:"delta"}` 读取指定步骤及其讲稿。分页时带上相同条件、原 `revision` 和 `offset:nextOffset`。修订号变化时重新定位。
- `presmium__run` 接收 `operations` 和 `done`。文稿、窗口、流标识和偏移由客户端管理。按页依次发送，最后一批设 `done:true`。如果返回结果不确定，先读当前内容，避免重复写入。
- `skill` 提供可按需加载的创作指南。在文稿内无法调用终端、文件、其他文稿或发布工具。

例如作者要求同时改第三页的标题和图表标题。已知页面 ID 和组件 ID 后，助手只需提交一次 `presmium__run`。

```json
{
  "operations": [
    {"op":"page.update","pageId":"results","title":"遮挡字幕后，冲突报告反而降低准确率"},
    {"op":"component.update","blockId":"chart","parameters":{"title":"遮挡字幕后，冲突报告反而降低准确率"}}
  ],
  "done":true
}
```

按 ID 更新时保留其他页面、组件字段和步骤。文稿标题用 `document.update`，正文和讲稿用 `text.update` 和 `script.update`，步骤标题与显隐用 `step.update`。向已有页面添加块或步骤时，把 `page.select` 和追加操作放在同一批，内容追加在所选页面的最后一步。首页与文稿同名时，更改首页标题会同步文稿名。需要独立命名时，在同一批末尾加 `document.update`。

## 批次

内置助手和外部 MCP 客户端使用同一工作台动作 `pages.stream`。工作台用页面和步骤 ID 跟随生成进度。切换到其他页后，本轮后续内容仍在原处更新。内置助手使用会话绑定的文稿和窗口，独立生成无需检查界面或另行审批。外部客户端每批遵守工作区写入策略。只读成员和强制审阅的工作区不能直接流式写入。

外部客户端先用 `find({ref:{type:"window",document:""}})` 选取编辑中的目标窗口。这里的空字符串表示工作区根文稿。多个窗口同时打开时传入所选的 `input.clientId`。

以下两次 MCP 调用展示一页的两个停帧。第二批的 offset 取第一批确认回执里的 nextOffset。

```json
{
  "ref": {"type": "document", "document": ""},
  "action": "stream",
  "input": {
    "streamId": "relay",
    "offset": 0,
    "operations": [
      {"op": "page", "id": "handoff", "title": "两名队员交换位置"},
      {"op": "figure", "id": "runners", "title": "接力", "nodes": {
        "left": {"type": "actor", "x": 290, "y": 216, "width": 140, "height": 152, "label": "1", "color": "ok"},
        "right": {"type": "actor", "x": 670, "y": 216, "width": 140, "height": 152, "label": "2", "color": "warn"}
      }}
    ],
    "done": false
  }
}
```

```json
{
  "ref": {"type": "document", "document": ""},
  "action": "stream",
  "input": {
    "streamId": "relay",
    "offset": 2,
    "operations": [
      {"op": "step", "id": "exchange", "title": "交换完成", "changes": {"runners": {"left": {"x": 670}, "right": {"x": 290}}}}
    ],
    "done": true
  }
}
```

每批必须是完整 JSON，一次发送 1 到 24 条指令，并满足编辑器请求的长度限制。每批一起生效，验证失败时保留上一次画面。offset 按工作台已接受的指令数计算。收到待处理回执时按回执查询原请求，禁止重发。最后一批传 done:true。以 saved:true 确认保存，追问时仍可使用原 streamId 和回执中的 nextOffset。

## 组合和复用

| 指令 | 文稿中的含义 |
| --- | --- |
| page | 新页面和首步。可用 firstStepId 命名首步，columns 创建原生分栏容器 |
| text、math、code、image | 从当前步开始显示的段落、公式、代码和已有图片 |
| script | 当前步的讲稿 |
| component | 引用已有定义、内置 presmium.figure 或 presmium.paper.*。可从已保存实例复用参数和命名状态 |
| figure | 创建内置图形组件的简写，节点和连线是组件参数 |
| step | 从前一步生成独立停帧，成组改变可见性、组件状态、参数和节点 |
| component.update | 给出 stepId 时仅改指定步骤。省略时对该组件实例的所有已有步骤生效 |
| node.update | 按节点 ID 更新图形的简写，展开为 component.update 的参数路径 |

### 复用组件与修改画面

对话中由助手选择组件、组织动作并修改参数。作者直接描述希望改变的画面，可以指定只改某一刻。组件的实现和样式由项目文件或插件维护，页面只保留引用、参数和步骤。保存后可在文稿编辑器继续编辑。

以下指令可用于示例库的《步骤与动画》。同一页同时放一个动画场景和一个保留只读交互标识的计数器。最后一条只修正第二步，第一步的数值仍为 20。

```json
[
  {"op":"page","id":"comparison","title":"增长了多少？","firstStepId":"baseline"},
  {"op":"component","id":"bar","definitionId":"semantic-definition","parameters":{"value":20},"state":"ready"},
  {"op":"component","id":"count","definitionId":"counter-definition","fromBlockId":"guide-counter","parameters":{"label":"比较次数"}},
  {"op":"step","id":"measure","title":"比较","states":{"bar":"compare"},"parameters":{"bar":{"value":55}}},
  {"op":"component.update","blockId":"bar","stepId":"measure","parameters":{"value":66}}
]
```

复用时用 `fromBlockId` 指定同一定义的原稿实例，若给出 `fromStepId` 则采用该步继承后的参数和状态。只提交公开字段，保留模板中的只读值。`parameters` 替换列出的顶层字段，嵌套修改使用 `changes` 路径，两种写法任选一种。`state: null` 清除命名状态。按路径跨步编辑时，缺少目标对象的画面保持原样，所有步骤都找不到该对象则拒绝整批。

### 论文与研究演示

在空白文稿中也能使用 `presmium.paper.*`。内置助手按页发送，文稿只保存用到的定义和实例数据。工作台按需加载安装包中的动画，无需作者复制模板文件。放映默认使用整页布局。标题、条件、数据、单位和作者信息以要讲的论文为准，目录中的样例值只用于说明格式。

使用 `find({describe:true,ref:{type:"document"},verb:"run",action:"stream",variant:"component"})` 查询可用 ID。把 `variant` 换成 `presmium.paper.evidence` 等具体 ID 即可读取完整样例和状态顺序。加上 `schema:true` 可取参数约束。

```json
[
  {"op":"page","id":"results","title":"CodeLift 的首次修复成功率"},
  {"op":"component","id":"scores","definitionId":"presmium.paper.evidence","state":"baseline","parameters":{
    "title":"CodeLift 提高了首次修复成功率","metric":"Pass@1","condition":"SWE-bench Verified · 500 个问题",
    "unit":"%","rows":[{"label":"二元奖励","value":34.63},{"label":"CodeLift","value":38.3}]
  }},
  {"op":"step","id":"result","title":"对比两种奖励","states":{"scores":"comparison"}}
]
```

新实例省略 `state` 时，文稿保存完整画面。手动放映会从动画的第一步开始。点画面、按空格、右方向键或 Page Down 前进一步，走完动画才翻页。反向操作先回到前一步。多个动画同时出现时一起推进，较短的停在最后一步。

点击「播放」、在视频制作中预览或导出视频时，动画按相同顺序自动展开。每一步的可用时间优先留给动画，多出的时间均分给各个停帧。拖动进度条会显示对应时刻的画面。Mac 客户端在当前窗口全屏放映，按 Esc 先退出全屏，再按一次结束放映。

需要给某一步配讲稿、设置时长或单独编辑时，首帧指定初始状态，再用 `step.states` 推进。已有步骤不会重复播放。按 `blockId` 发送 `component.update` 可在原处改图。步骤、跨字段尺寸、取值范围和表格行列数随每批提交一起校验。

详见[论文组件目录和选择示例](../examples/papers/materials/README.md#choose-a-scene)。

### 渲染与播放

定义中的 `implementation` 绑定插件或项目文件。`kind` 区分项目中的 React 组件与场景。状态用 ID 引用，在定义中的声明顺序决定帧序。编译器、文稿播放和属性编辑器使用相同的步骤解析规则。场景文件名由编译器绑定，不能用步骤参数改变。

工作台的预览服务为已声明的定义准备组件，即使原文稿尚未放置该组件。文稿的隔离窗口校验来源、版本、块和定义，使用查看器渲染组件。参数变化只替换窗口中的实例，拖动或播放只更新时钟。静态图形在正文中复用查看器的绘图组件。动画沿用正文的步骤和播放控件。发布的文稿不包含工作台模板目录。

指令只接受结构化数据，不载入对话提供的脚本。可通过 `find({describe:true,ref:{type:"document"},verb:"run",action:"stream",variant:"component.update",schema:true})` 查询单个操作的契约。

每个图形的坐标系是 960 × 432，节点位置取中心点。节点 ID 决定跨步身份。同一节点的位置、尺寸和字号依进度插值，成对交换位置时走相反的弧线。连线端点从这一帧的图形边界计算。形状注册表统一规定轮廓、连线边界和文字区域，配色来自设计令牌。编辑预览和放映共用图形绘制函数。回退、减少动态效果和静态导出直接使用目标停帧。

原生步骤可以通过 inherits 引用其他步骤。校验、编译、同步块和正文会话读取同一份继承规则。更改页面顺序不会改变这些引用，视觉参数按键覆盖。每次接收都校验更新后的文稿，非法批次不会改变编辑会话。
