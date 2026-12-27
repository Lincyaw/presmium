# 对话中的逐页生成

## 从对话到文稿

打开文稿，选择「用 AI 创作」，输入「画两颗果冻，让它们交换位置」。助手直接把第一幅画送到预览，再补上动作。可以播放、暂停、拖动进度，或继续说「最后让蓝色那颗变绿」。多页演示可以在同一条对话中逐页完成。修改前面的画面时，预览会回到对应位置。只改一帧时停在该帧，改整页时从该页开始播放。

内置助手根据会话绑定的窗口发送预览。独立创作无需先检查界面或读取文件，生成和修改本地预览不弹审批。需要复用文稿里的内容时，助手按需读取相应对象。外部 MCP 客户端仍使用工作区审批策略。

「返回文稿」收起画面，工具栏里的「页面草稿」可重新打开它。「放弃草稿」清除本地预览。「保存到文稿」把页面追加到文稿末尾，补齐默认讲授时长，校验完整文稿并按开始生成时的文稿版本提交。原稿有未保存内容、正在输入、版本改变或缺少编辑权限时停止写入。生成中断后可以选择只保存已收到的内容。关闭窗口前请保存需要保留的页面。

## 批次

内置助手和外部 MCP 客户端共用工作台动作 `pages.append`。每个窗口内的一份文稿同时只保留一份草稿。草稿使用原生页面、内容块、步骤、组件定义与讲稿。传输批次和播放位置只属于当前窗口。

内置助手使用当前会话打开的文稿和窗口。外部客户端先用 `find({ref:{type:"window",document:""}})` 选取编辑中的目标窗口。这里的空字符串表示工作区根文稿。多个窗口同时打开时传入所选的 `input.clientId`。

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

每批必须是完整 JSON，一次发送 1 到 24 条指令，并满足编辑器请求的长度限制。每批一起生效，验证失败时保留上一次画面。offset 按工作台已接受的指令数计算。收到待处理回执时按回执查询原请求，禁止重发。done 结束本轮对话的生成。只要草稿尚未保存或放弃，就能用同一 streamId 和已确认的偏移继续修改。

## 组合和复用

| 指令 | 文稿中的含义 |
| --- | --- |
| page | 新页面和首步。可用 firstStepId 命名首步，columns 创建原生分栏容器 |
| text、math、code、image | 从当前步开始显示的段落、公式、代码和已有图片 |
| script | 当前步的讲稿 |
| component | 引用已有定义或内置 presmium.figure。可从已保存实例复用参数和命名状态 |
| figure | 创建内置图形组件的简写，节点和连线是组件参数 |
| step | 从前一步生成独立停帧，成组改变可见性、组件状态、参数和节点 |
| component.update | 给出 stepId 时仅改指定步骤。省略时对该草稿实例的所有已有步骤生效 |
| node.update | 按节点 ID 更新图形的简写，展开为 component.update 的参数路径 |

### 复用组件与修改画面

预览中由助手选择组件、组织动作并修改参数。作者直接描述希望改变的画面，可以指定只改某一刻。组件的实现和样式由项目文件或插件维护，页面只保留引用、参数和步骤。保存后可在文稿编辑器继续编辑。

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

### 渲染与播放

定义中的 `implementation` 绑定插件或项目文件。`kind` 区分项目中的 React 组件与场景。状态用 ID 引用，在定义中的声明顺序决定帧序。编译器、草稿和属性编辑器使用相同的步骤解析规则。场景文件名由编译器绑定，不能用步骤参数改变。

工作台的预览服务为已声明的定义准备组件，即使原文稿尚未放置该组件。文稿的隔离窗口校验来源、版本、块和定义，使用查看器渲染组件。参数变化只替换窗口中的实例，拖动或播放只更新时钟。图形直接在画布中使用查看器的绘图组件。草稿等待组件加载后再推进时间。发布的文稿不包含草稿模板目录。

指令只接受结构化数据，不载入对话提供的脚本。可通过 `find({describe:true,ref:{type:"document"},verb:"run",action:"stream",variant:"component.update",schema:true})` 查询单个操作的契约。

每个图形的坐标系是 960 × 432，节点位置取中心点。节点 ID 决定跨步身份。同一节点的位置、尺寸和字号依进度插值，成对交换位置时走相反的弧线。连线端点从这一帧的图形边界计算。形状注册表统一规定轮廓、连线边界和文字区域，配色来自设计令牌。编辑预览和放映共用图形绘制函数。回退、减少动态效果和静态导出直接使用目标停帧。

原生步骤可以通过 inherits 引用其他步骤。校验、编译、同步块和正文会话读取同一份继承规则。更改页面顺序不会改变这些引用，视觉参数按键覆盖。接收时只校验受影响页面及其依赖，插入时检查整个文稿。
