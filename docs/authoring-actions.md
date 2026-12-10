# 作者动作

Web 工作台、内置助手与外部 MCP agent 用同一套作者动作修改文稿、导入素材、转写、配音和控制作者窗口。文稿结构见 [IR](ir.md)，工作台见 [Studio](studio.md)。

## 1. 原则

- 唯一内容入口是 `index.pmd`。运行快照、`ProductionPlan`、字幕和时间线是派生结果，动作不写回它们。
- 动作语义只有一份：纯规则在 kernel，事务与外部服务在 workspace 的共享服务。HTTP 与 MCP 是适配器，React、BlockNote 与 dsh 不另持一份。
- 动作接收稳定实体 ID 与公开参数，返回实际影响、保存版本与验证依据。agent 不模拟鼠标；有效文稿经文稿动作修改，无效 IR 可经受保护的文件入口修复。工程代码文件可原生编辑。
- 完成依据按类别区分：保存决定看保存回执与读后核验；生成、转写、构建看任务终态与来源绑定；播放、定位、草稿看指定客户端的真实应答。
- 缺服务、设备或权限时返回明确状态，不虚构成功。读取、探测与预检不调用 ASR、TTS 或模型，也不隐式编译。录音、转写、采用讲稿、生成配音是四个独立决定，不自动串联收费服务。

## 2. 共享服务与适配器

workspace 为每项能力创建一个实例，HTTP 与 MCP 共用实例与回执表。MCP 只经 `McpHost`（`packages/mcp/src/host.ts`）的可选服务字段调用，不导入 workspace 或插件。

| 服务（`packages/workspace/src/node/`） | HTTP 路由 | MCP 适配（`packages/mcp/src/`） |
| --- | --- | --- |
| `createDocumentEditor`（`document-authoring.ts`） | `document`、`document/{change,outline,part,capabilities}`、`document/page/*`、`document/action/*` | `editing.ts`、`authoring.ts`、`authoring-actions.ts` |
| `SourceEditor`、`createWorkspaceSource`（`source-editor.ts`、`workspace-source.ts`） | `files`、`source`、`source/create`、`source/transaction` | `workspace-source.ts` |
| `createProjectAuthoring`（`projects.ts`） | `project/*` | `projects.ts` |
| `DocumentIndex`、`TreeOperations`（`document-index.ts`、`tree-operations.ts`） | `tree`、`tree/*`、`document/links`、`documents/search`、`document/preview`、`embed/source`（第 15 节） | `document-tree.ts` |
| `createDocumentHistory`（`document-history.ts`） | `history/*` | `history.ts` |
| `Revisions`、`createWorkspaceChanges`（`revisions.ts`、`workspace-changes.ts`） | `changes`、`changes/commit`、`changes/discard` | `workspace-changes.ts` |
| `createDocumentAudioAuthoring`（`document-audio.ts`） | `document/audio`、`document/media-clip*`、`document/recording/adopt` | `audio-authoring.ts` |
| `createDocumentImageAuthoring`（`document-images.ts`） | `document/image`、`document/asset` | `image-authoring.ts` |
| `createDocumentTranscriptions`、`createTranscriptionAdoption` | `document/transcription*` | `transcription.ts` |
| `createDocumentVoiceAuthoring`（`document-voice.ts`） | `voice-*` | `voice-authoring.ts` |
| `AgentSessionReviews`、`createWorkspaceReview`（`review/`） | `review`、`review/accept`、`review/reject`、`review/restore` | `workspace-review.ts` |
| `OperatorSpeechSettings`（kernel 的 `node/operator-speech.ts`） | `speech-settings` | `speech-settings.ts` |
| `createAuthoringClients`（`authoring-clients.ts`） | 共享 WebSocket 的 `authoring-client` 通道 | `authoring-clients.ts` |
| `OutputJobs`（`jobs.ts`） | `jobs*` | `mcp.ts` 的 `build/get_builds/cancel_build` |
| `createDocumentCapture`（`capture.ts`） | 无 | `capture.ts` 的 `capture_slides` |

契约在 `packages/kernel/src/contracts/` 的同名文件，工具表在 `packages/mcp/src/mcp.ts`，每个工具的 `kind` 为 `read`、`operate`、`spend`、`write` 或 `agent`。Web 经 `packages/workbench/src/workspace-client.ts` 调用同一组路由。

Web 与服务端共用的纯规则在 `packages/kernel/src/document-*.ts`（页面、音色继承、批注、组件参数、字幕时间、字幕大小），语义动作分派在 `document-authoring-actions.ts`。默认 `presmium mcp` 在初始化前启动或复用工作区宿主；显式 `--compiler-only` 的独立编译宿主（`compilerMcpHost`）没有这些服务，能力响应报告 unavailable。

## 3. 能力与版本

工具是否可用以 MCP 的工具表为准；已列出的简单编辑工具可直接调用。需要了解高级动作限制时，`get_authoring_capabilities` 与各服务的 `get_*_capabilities` 报告能否预检与提交、预算、`idempotency` 与 `review`，不编译文稿。状态区分 available、unavailable 与 unknown；`verification: configuration-only` 只看了配置，不证明鉴权或合成可用。能力响应不含凭据。工具的参数来自同一份 `inputSchema`，没有单独维护的参数清单。精简连接的 `get_authoring_clients` 默认返回选窗、位置、编辑状态、可用动作与待处理请求；`details: true` 或完整兼容目录才包含源版本、epoch 与连接修订等完整文稿客户端报告。精简连接中，`editor_action` 立即完成与后续 `get_authoring_client_request` 查询使用同一种简短回执；查询时加 `details: true` 才返回完整传输回执，完整兼容目录保留原回执。外部 MCP 默认只列出当前上下文、页标题、讲稿编辑、文稿目录、操作查询及按权限种类分开的调用入口。`operations` 按关键字分页查找动作，同一搜索结果优先列出常驻快捷工具，指定 `name` 时返回自动生成的参数摘要，`schema: true` 才返回完整 Schema。`read_operation`、`edit_operation`、`spend_operation`、`write_operation` 与 `agent_operation` 只调用同种权限的已授权动作，保留目标 Schema 校验、确认策略与错误和图片结果；没有相应动作的入口不提供。Schema 只携带实际引用到的定义。

一个工具含多种动作时，参数摘要从原 Schema 生成 `variants`，包括判别字段和可选值。`operations` 同时指定 `name` 与 `variant`，只读取所选动作的参数，例如 `{name: "editor_action", variant: "body-drafts.read"}`；加 `schema: true` 读取该动作的完整约束。嵌套对象参数沿原路径保留，公共字段与必填约束不删除。未知或不能唯一定位的动作拒绝筛选；使用分支位置、锚点或独立资源引用的 Schema 也拒绝筛选，仍可省略 `variant` 读取原完整定义。筛选仅用于发现参数，执行始终校验工具的原完整 Schema，不改变可调用动作、权限或确认策略。 对由 `required/not` 表达的简单互斥输入方式，摘要自动返回 `inputChoices`，列出每组 required 与 forbidden；它不代替完整 Schema。

新增功能优先扩展既有语义动作与共享服务，不为同一保存结果增加平行入口。简单编辑与高级预检/应用共用事务；只在调用方需要先审阅固定影响时使用后者。默认保留少量高频快捷动作，其余按需发现。未提交文件、候选审阅与已提交历史分别处理工作文件、待接受的助手结果与版本撤销，不能互相代替。

`presmium mcp <工作区或文稿的绝对路径>` 的原生 stdio 连接使用精简目录，首次初始化等待工作区宿主就绪；启动、共享与关闭规则见 [Studio 第 9 节](studio.md#9-mcp-与-dsh-的工具一致)。自动启动不批准收费、源文件写入或浏览器控制，`--allow` 只配置本次启动的服务，已有宿主保留其策略。后续服务重启由同一连接发现并通知目录变化；业务请求绑定发送时的服务，不自动重放，未知结果先查状态或历史。传输层只重建只读订阅。已连接原生 MCP 的 agent 直接调用工具；CLI `presmium mcp tools <工具>`、`mcp call` 供没有 MCP 客户端的脚本与流水线使用。前者返回参数摘要，`--schema` 返回完整格式，`tools --all` 列出完整目录，`--json` 输出 JSON；后者也支持原命名工具调用。需要原命名工具的 SDK 可显式连接 `/mcp?tools=all`。可信 dsh 宿主保留完整元数据，但给模型同一精简目录；解析真实目标及其原始 Schema 后，按 `presmium/workspace` 路由作者与候选工作区，并按目标的权限与审批元数据执行确认和审阅钩子。目标定义或绑定变化时拒绝旧调用，下一步请求前或空闲后重装模型目录。两种目录共享调用方权限，查询参数不会提升授权。

`editor_action` 封装已接入的浏览器动作：只有一个已连接客户端时省略 `clientId`，服务端提供 source、连接版本与播放绑定，并短暂等待真实应答。多客户端要求明确选择；丢失应答不会自动重发。回执为 pending 时带请求引用（窗口请求只有 `handle`），使用 `get_authoring_client_request` 查询，不把请求已接收当作执行完成。草稿的确切引用与恢复前提仍由调用方明确选择。 请求执行期间不再报告其他可执行动作；`cancel_authoring_client_request` 只取消同一调用方的确切请求，等待浏览器应答或超时，不宣称已保存的事务回滚。

| 标识 | 来源 | 用途 |
| --- | --- | --- |
| `documentId` | `PresmiumDocument.id` | 区分改名、复制与同名目录 |
| `version` + `fingerprint` | 保存字节 | CAS，与编译源匹配 |
| `irRevision` | `IrAnswer.revision` | 运行快照 |
| `planId` | `ProductionPlan.binding` | 不可变播放计划 |

作者流程使用 `CanonicalSource { documentId, version, fingerprint }`；构建使用由它生成的 `JobSource { version, fingerprint }`。`schemaVersion` 与 `apiVersion` 不是源版本。

CLI 的 `mcp call` 与按名称查询 `mcp tools <工具>` 同时接受精简目录入口和原始动作名，自动选择对应目录；默认列出的 `operations` 与各权限分派入口可直接调用，`tools --all` 仍列出原始动作。

## 4. 读取与预算

语音服务的运营者配置由 `get_speech_settings/change_speech_settings` 读取与修改，只向未绑定文稿的工作区所有者提供。Web 路由、MCP 与服务的密钥读取共用一个 `OperatorSpeechSettings` 实例。修改参数由 `SPEECH_SETTINGS_CHANGE_SCHEMA` 定义；HTTP 保留显式 revision，MCP 省略 revision 时在服务端读取，提交仍核对同一版本。修改属于 `write`、作用域为 workspace，保留写入确认；普通文稿编辑授权不会允许它。凭据只写不读，返回的 configured 为 configuration-only，不证明鉴权或合成可用。

- `list_skills` 默认只返回技能摘要与入口；指定 `name` 可筛选一个技能，`details: true` 才展开完整文件列表与版本。技能正文与引用文件仍经 `read_skill` 分片读取。
- `get_document_outline` 按集合（默认 `sections`，另有 `blocks/steps/narrations/assets/definitions/comments`）列出稳定 ID、类型与计数。
- `read_document_part({ source, target, offset? })` 读一个实体或根字段，`path` 逐层选字段或数组索引，不是文件路径。
- 全量 `get_document` 留给 SDK，可能超出 agent 预算。`get_section/get_step/deck_info` 读运行快照，不是可编辑内容。

分片协议在读取、诊断、历史文件与客户端草稿中相同：

- 小值返回 `encoding: 'value'`；大值返回 `encoding: 'json-text-fragment'` 与 `text/offset/nextOffset/complete`。按 `nextOffset` 拼接解码后的 text，完整后只 `JSON.parse` 一次。
- 偏移以 UTF-16 计，不拆代理对。续读必须带首读的 source（或 version 与 digest，FNV-1a 64）；源变化返回 409，调用方从头读。坏源返回 422，不回退到运行快照。

请求上限为 2048 或 4096 个 `JSON.stringify` UTF-16 字符，回复上限 7168 个缩进 JSON 字符，低于 dsh 的剪裁阈值 8192。放不下时分片前进或返回 413，不静默截断。

文件动作、文稿修改的 `fileChanges.path` 与工作区媒体导入的 `path` 都相对工作区根目录，并包含文稿目录。例如 `document: "papers/re-search"` 的场景文件写作 `papers/re-search/scenes/story.ts`，图片导入写作 `papers/re-search/figures/result.png`；路径仍须属于这份文稿，文稿外的 `.cache` 不在其导入范围。文稿中 Definition 的实现路径则相对文稿目录，仍写 `scenes/story.ts`。

### 当前文件与修复

`list_files` 复用文件编辑器的目录范围，默认每页最多 20 项，可按文稿或文件名片段筛选。文稿绑定（包括空目录绑定）不会转换成工作区首页；访问范围沿用 `SourceEditor` 的原策略。原目录扫描超过 2000 项时明确返回 `truncated`，不伪装成完整列表。继续读取时固定 snapshot，文件名或目录范围变化即拒绝旧分页。

`read_source` 读取当前 UTF-8 文本，包括无效 `index.pmd`。按 UTF-16 偏移分片，继续页固定版本，不编译；拼接完整文本后再解析。文件上限为编辑器的 2 MiB；打开文件时拒绝符号链接、非普通文件、超限和读取期间的变化。MCP 响应最多 7168 字符，冲突只返回短版本信息，不回传完整冲突文件；校验问题同样限量。

`edit_source` 接受完整 content，或唯一匹配的 find/replace；`create: true` 排他地创建普通文本文件。也可用 `edits` 批量修改最多 16 个文件，全部在同一文稿内，或全部属于工作区所有者的根目录文件。服务端固定原版本、预检、请求 `write/workspace` 确认，再经原事务提交与读回；普通调用不需要模型传版本，显式 version 可固定此前读取的意图。

文件写入只向外部、未绑定文稿的所有者开放，要求审阅时拒绝 agent 原文写入。有效文稿使用文稿动作；修复入口只允许已有、已登记的无效 canonical entry，不能用它新建文稿，能解析旧 ID 时保留 ID。取得锁和 Git 队列后，事务基于最终 preimage 再检查访问范围、归属、修复条件和取消；根目录创建、写入与回滚使用相同 outside 模式，不混入文稿文件。批次任一失败回滚全部文件。

成功回执只有 saved、changed、路径或文件数及实际提交 ID；`saved: true, current: false` 表示事务成功后读回已变化或失败，不能因此自动重试。丢失应答时先读取当前文件与历史。

## 5. 文稿修改

同一文稿内，`edit_document.operations` 中的 `setTitle` 修改目标对象的标题。文稿本身用 `{"kind":"document"}`，页面和步骤用 `{"kind":"page","id":"…"}` 和 `{"kind":"step","id":"…"}`，其中 ID 来自已保存文稿。外层 `document` 选定文稿，`source` 可固定读取时的版本。一个批次可同时修改多个标题，也可组合标题与内容修改；任一目标缺失时整批失败。按页码调用 `rename_page` 时，宿主在同一读取版本上将页码解析为页面 ID，再执行 `setTitle`。

普通编辑通过一次 MCP 调用完成。`get_context` 返回当前编辑器页、步骤、标题、讲稿与实际报告的选中文字；讲稿文本与稳定 `narrationIds` 逐项对齐，最多返回 12 块、合计 2000 个 UTF-16 字符，超限标明 `truncated`，其余经文稿分片读取。读取保存内容，不读取未提交草稿。多文稿时从当前成员的已连接编辑器定位，多个文稿或不同位置不能确定时要求明确目标。`edit_narration` 默认使用当前页与步骤：`find/replace` 按唯一原文替换或删除一句，保留读音和 cue；`remove` 按稳定讲稿 ID 或从 1 开始的块序号删除整块，支持重复文字、纯读音和纯 cue 块。两种输入方式互斥；先读取时优先使用 ID。目标缺失、原文重复、编辑器尚未保存或版本已过期时拒绝修改。`rename_page` 接收页码（从 1 开始）或稳定 ID 与标题；`edit_document` 接收最多 32 个标准内容操作。适配器在服务端串联现有 `read/plan/checkApply/apply`，沿用 CAS、验证、锁、修改历史与保存后读取，不持有第二套事务或计划表。请求最多 32768 个 JSON 字符；标准操作的参数格式直接复用内核 `DocumentChange` 的定义。可选 `source` 将意图绑定到先前读取的版本；省略时以本次调用读取的版本为基础，期间发生并发写入仍返回 409，不自动重试。请求回执丢失时先读取当前状态，不盲目重新写入。

普通回执只给出 `saved`、`changed`、实际修改值和编辑器状态；`details: true` 才给出保存版本、修改摘要、修改历史 ID 与校验详情。编辑器反馈最多等待 750 毫秒，使用 `AuthoringClients` 的真实报告，分别列出保存版本是否已被编辑器采用、预览是否准备为同一版本。`current/pending/unavailable` 描述编辑器报告，不代表视觉检查；反馈失败也保留成功的保存状态。普通编辑按回执报告结果，不默认编译整份文稿、截图或生成配音。

服务自身的作者访问令牌授权普通规范内容编辑，无需再次在 Studio 确认。通用接口携带 `fileChanges` 或 `replacement` 时保留原确认；代码执行、收费服务和浏览器控制也保持各自策略。经接口签发的其他令牌维持原有授权方式。

需要单独审阅影响的写入保留两步接口。预检只读，返回 `planId`、`digest`、`expiresAt`、source、影响与问题；提交从同一计划表取回确切候选，在事务内全部重查。完整候选、ID 映射和详情是按需读取的资源，模型不回抄。

| 计划族 | 预检 → 提交 | 范围 |
| --- | --- | --- |
| 通用修改 | `plan_document_change` → `apply_document_change` | `DocumentChange`：`DOCUMENT_OPERATION_TYPES` 中的标准操作、整份 replacement、同文稿文本 `fileChanges` |
| 页面 | `plan_page_change` → `apply_page_change` | `create`、`rename`、`move`、`delete` |
| 页面复制 | `plan_page_duplication` → `apply_page_duplication` | 复制一页 |
| 语义动作 | `plan_authoring_action` → `apply_authoring_action` | `DOCUMENT_AUTHORING_ACTION_TYPES`：`comment.*` 七种、`voice.set`、`component.*` 四种、`caption.timing.set/reset`、`caption.scale.set` |
| 项目 | `plan_project_change` → `apply_project_change` | 新建、复制、目录改名、删除、标题 retitle |
| 转写采用 | `plan_transcription_adoption` → `apply_transcription_adoption` | 第 8.3 节 |

普通批注、音色、字幕与组件动作另有一步调用入口，名称由动作类型中的点与连字符换成下划线生成，例如 `comment_create`、`voice_set`、`caption_scale_set`。参数从同一个规范动作 Schema 投影，服务端内部读取版本并预检、提交；批注纯文本参数为 `text`，富文本沿用高级语义动作接口。删除另需 `confirm: true`。默认只返回动作结果，`details: true` 返回完整回执；响应丢失后读取当前内容，不盲目重发。

类型清单在 `packages/kernel/src/contracts/authoring.ts` 与 `authoring-actions.ts`。计划按族隔离，一个族的候选不能交给另一个族的 apply。预检只做 Schema 校验、纯领域变换、元数据与精确缓存查询，不执行工程代码、转写或合成；需要实际运行才知道的结果标为未知。影响列出增删改的实体、共享定义与讲稿的使用者、失锚批注与失效的配音、字幕和计划。

- **身份**：新实体 ID、批注作者与日期由服务在预检时固定，重试不生成第二组。复制时共享素材与定义保留引用。
- **删除**：页面与批注删除的 apply 另需 `confirmDeletion: true`。保留讲稿中的 cue 指向被删内容时返回 `page-referenced`。删页清除独占的块、步骤、讲稿与片段，保留共享讲稿、素材、定义与批注线程；最后一页留一个空步骤。
- **批注**：内容是 `RichTextNode[]`，不暴露 BlockNote JSON。锚点是文本范围（`from`/`to` 两个 `{ blockId, offset }`，按 UTF-16 计），或位置 `{ blockId, stepId }`（块在该步的呈现；省略 `stepId` 表示整块）。位置的步骤必须属于块所在的 section；步骤失效时锚点降为块级，块失效时线程保留内容并报告 `anchorDetached`。非法返回 422。owner 可管理他人批注，editor 只改自己的。
- **讲稿结构**：`removeNarration` 只移除指定步骤对讲稿块的引用；`setStepNarrations` 接收该步骤完整、有序的已有讲稿 ID 列表，未列出的引用会移除。新增块可在同一批次中先 `setNarration`，再设置列表。两者复用 Web 的 `replaceStepNarrations`，保留其他步骤仍使用的讲稿与覆盖，清理无人引用的讲稿、覆盖和 cue 时间。空列表表示该步没有讲稿。
- **音色**：`voice.set` 的 scope 为 document、page、step 或 steps，source 为 TTS、none 或 null（移除该槽位）。默认保留下层覆盖，`replaceOverrides` 明确替换。录音来源只经 `adopt_recording` 设置。
- **组件参数**：`changes` 对路径 `set` 或 `remove`，只允许 Schema 声明的可编辑字段，未修改的字段保留。步骤参数是顶层浅覆盖，改子字段会物化整个顶层值，后继继承影响由 `read_authoring_action_impact` 分页读取。`component.definition.use` 只选择已有 Definition。
- **字幕时间**：`caption.timing.set` 需要当前 IR 与确认时长，以 `read_production_plan` 的 `ProductionStep.captionTiming` 为基准提交步内起止时间，只改字幕映射。`reset` 不需编译。
- **字幕显示**：规范内容动作 `setTiming` 可将 `captionVisible` 设于文稿、页或步，默认显示，窄范围覆盖宽范围。保存不生成配音；讲稿、音频和字幕映射保留，实际播放、导出与无时码幻灯片按同一设置显示。
- **项目**：目录动作绑定 HEAD、目录树与已识别的跨文稿引用，在 `DocumentOperations` 事务内提交；会断开已识别引用的删除被拒绝。opaque 参数与场景源码按原字节保留。retitle 委托 `DocumentEditor`，无 Git 时可用。文稿绑定令牌只能 retitle 自己。

提交成功后重读权威文稿与参与文件。回执带真实 source、commit（id 与 origin）、effect 与 `verification`：`saved` 已核验，`compiled/runtime: not-requested`。

## 6. 原子性与幂等

项目能力读取同时提供可选模板名，默认最多 20 项，按 `nextTemplatesOffset` 继续；不返回安装路径或模板内容。目录只列出 `findTemplate` 能实际选择的普通模板目录，排除隐藏项与符号链接。选择模板仍使用原 `plan_project_change/apply_project_change` 创建动作。

- 同一文稿的 `index.pmd`、实现文件、原始媒体与引用文件在一个 `SourceEditor.transaction` 内提交：文稿锁、CAS、一个本地历史版本；失败恢复原 JSON 并删除新建文件。
- 单文件保存与批量文本事务共用文本校验：拒绝二进制扩展名与空字节，拒绝发生在写入之前，原文件和修改历史保持原样。
- 通用修改最多 16 个文件、文本合计 2 MiB，每个已有文件带 base，新文件 `base: null`。二进制只走导入接口。
- 写入带客户端首次发送前生成的稳定意图 `id`。同意图同 payload 返回原回执；同 ID 不同 payload 被拒绝。
- 计划有效五分钟；计划与回执各保留 64 条，都在进程内。幂等范围是 `process-current-source`：结果仍是当前源才复用回执，不承诺跨重启。
- 丢失应答时用同一引用重试。409（旧源、计划变化或过期、Undo 后的 ABA）不是自动重新预检的许可。
- 事务已提交而读回发现外部变化时，错误带 `committed: true` 与已保存版本，不能当作未写入重发。

## 7. 素材与片段

导入素材与把素材用到步骤是两个决定，各自一次事务。

**音频导入**

- Web 用 multipart `POST document/audio`。MCP 普通调用为 `import_workspace_audio({path})`，服务端在确认前读取当前 source、检查文件并固定 SHA-256 与字节数；原生事务在提交时重读核对，不需要模型先读取 source 或转交检查结果。`path` 限当前文稿范围内的普通文件，拒绝绝对路径、URL 与符号链接。
- 媒体按真实字节识别，不信文件名与 MIME：Ogg、WAV、MP3、M4A、音频 WebM，单音轨，不超过 16 MiB 与十分钟。服务分配 Asset ID 与路径 `assets/audio/<id>.<格式>`，上传名只作 `Asset.title`。
- 导入不创建片段、不识别、不选音色。`inspect_document_audio` 读已保存资产，包括未被引用的；运行快照的 `productionAssets` 只含被引用的。

**图片导入**：普通调用为 `import_workspace_image({path})`，固定源与检查字节的规则同音频，只登记资产；放入正文另用 `insertBlock`。

普通导入与采用的字段从内核原请求 Schema 派生。`source` 可显式固定此前读取的版本，`requestId` 可标识这次意图；省略时只在本次调用内部生成。默认仅返回 saved、素材或步骤 ID 和时长或尺寸；`details: true` 返回原生核验详情。高级 `request` 仍接受原完整结构，保留 source、id、file/hash 等约束及原回执；不能与普通业务字段混传。高级 inspect → import 流程继续可用。

可信 dsh 在自身确认前用同一准备函数，经目标工作区的只读接口固定请求；源发现使用有界 outline。准备值在会话文稿绑定中按这一调用的 token 保存，并核对工具定义和原参数，执行时核对并只取一次，不修改日志参数，也不在确认后重新读取新源或新字节来替代。每个绑定最多保留 64 项；终态事件和绑定关闭清理准备值。外部 MCP 在服务端直接调用相同准备函数及原生事务。两条路径都不增加 writer、计划账本或模型工具。确认期间的源或文件变化返回冲突；要求审阅的工作区仍按原权限拒绝直接写入。

普通模式收到过期源、重复意图或丢失应答时，不隐式重新固定版本或自动再导入；先读取已保存素材与步骤状态。完整 request 在同一进程且结果仍是当前源时可按原意图回放原回执。

**客户端本地文件**

`prepare_media_upload({kind})` 建立临时上传引用，返回选文件的网址；同一操作用 `{upload}` 查询状态。作者打开网址选择文件，上传自动开始；SDK 可调用 `PresmiumMcpClient.uploadMedia(document, kind, File, signal?)` 直接传输。文件字节通过独立 HTTP 通道传输，不放进工具参数或结果。状态成为 ready 后，调用原 `import_workspace_image({upload})` 或 `import_workspace_audio({upload})`，与 `path` 二选一；inspect 和高级 request 的 file 同样支持 upload，原生服务固定实际文件名、SHA-256 与字节数。导入仍经原权限、审批、CAS 与一次历史提交；上传本身不登记素材、不修改文稿、不编译。

上传引用绑定成员、文稿目录、文稿 UUID 与类型，有效十分钟，服务关闭或重启即失效。最多 64 个引用；已保存与正在传输的缓冲区合计最多 64 MiB，单图片 8 MiB、单音频 16 MiB。临时网址只授权一次字节写入，不授权读取内容或导入；写完后不能覆盖，失效与取消释放缓冲。原引用在有效期内可重复用于原生检查和幂等回执，不把丢失应答变成重新上传的要求。

浏览器链接使用当前调用的公开地址与代理前缀，并保留上传页同源登录会话。SDK 仅向已配置 MCP 连接地址推导的固定同源路径发送字节及该连接的认证，禁止重定向，不把认证转发到返回链接中的其它地址。未提供此服务的宿主不暴露该操作；图片及一般导入输入沿用文稿写入权限；所有者可在允许付费操作时建立音频上传引用，供不修改文稿的声音克隆使用。上传权限不代替原导入的审阅检查或训练的所有者与付费确认。

**片段**

- `read_production_plan` 只读已有快照，没有时返回 `production-document-unavailable`，需先显式读 `presmium://ir?document=…`。
- `validate_media_clip_change` 预检，`change_media_clip` 提交。添加或修改需当前完整 `ProductionBinding`；移除只需 source，坏计划下也能清理。
- 所选步骤必须 `timing=confirmed`。入点非负，出点不超过真实时长，偏移加区间不超过该步；越界整体拒绝，不静默裁切或改 hold 与 cue。
- 移除片段保留原文件。保存成功不代表新计划就绪。

**原音作为本步配音**：普通调用为 `adopt_recording({stepId, assetId})`，服务端在确认前固定 source 并读取真实资产的 SHA-256。原生入口复查步骤与字节，只把该步 `voiceSource` 改为 recording，不启动 ASR、TTS 或播放。

- 不设 `sourceRange` 时完整播放一次，设置时只写本步覆盖。字幕取当前讲稿文字，`alignment=none`，不移用 ASR 词时码。

`production_enable` 复用文稿语义动作，补齐讲授和语音插件及讲授渲染端配置，重复调用不改变文稿。

## 8. 录音与转写

### 8.1 数据归属

| 数据 | 保存位置 | 规则 |
| --- | --- | --- |
| 原始音频 | canonical `Asset` 与文稿内原字节 | 不原地裁切或覆盖；重录产生新资产 |
| 转写任务 | `<文稿>/transcriptions/<id>/task.json` | 持久 journal，含取消意图 |
| ASR 结果 | `<文稿>/transcriptions/<id>/<revision>.json` | 不可变候选；重新识别产生新版本 |
| 候选修订草稿 | 浏览器 | 未采用内容不进入编译 |
| 作者讲稿 | `narrations` 与 `steps[].narrationIds` | 只有明确采用才写入 |
| 采用来源 | `Narration.provenance` | 候选版本、音频 ID 与 SHA、segment IDs；之后手改不改写它 |
| 合成音频 | speech 精确请求缓存 | 显式任务生成 |

候选不参与编译，删除候选不影响已采用讲稿。旧讲授轨（`track_transcribe` 写的 `utterances`）不是采用入口。

### 8.2 候选与任务

- `TranscriptionRevision` 固定 source、音频 ID 与 SHA、实际引擎、毫秒 `segments` 与 `timing: 'words' | 'segments' | 'none'`。只有校验过的 words 才算 `words`。转写整份资产。
- 工具：`start_transcription`（spend）、`get_transcriptions`、`get_transcription`、`get_transcription_result`、`cancel_transcription`（operate）。
- `get_transcriptions` 从原任务拥有者读取实时摘要页，默认 8 项、最多 20 项，完整响应不超过 7168 个缩进 JSON 字符。摘要保留任务 ID、意图、单调序号、状态、进度、当前/过期状态、创建时间与结果引用；`get_transcription` 读取完整原生任务。过长错误只给预览并标为 `detailsTruncated`。任务先按原创建顺序、问题再按 ID 排列；继续时把 `nextCursor` 作为 `cursor`，不用 source、verification 或快照参数。游标定位原条目的稳定 ID；新任务出现在重新读取的第一页，已删除的游标返回 409，不自动从头续读。每页反映读取时的状态，计数属于这次原生列表，原生容量不足仍带 `truncated`。Web 使用原拥有者的完整列表，坏记录作为问题保留，观察不会编译、调用 ASR 或修改文稿。
- `get_transcription_result` 沿用必需的候选 ID 与 revision，服务逐次核验原结果。小结果保留原对象；超过 2048 个序列化字符时，按 `nextOffset` 返回 `json-text-fragment`，每片最多 2048 个解码后 UTF-16 字符、完整响应最多 7168 个缩进 JSON 字符。可选 `path` 沿自身字段与规范数组索引选择文本、段落或元数据；选中的小值返回 `encoding: value`。续读保持同一 ID、revision 和 path，先拼接 text 再解析，不需要额外源版本或验证 token。偏移不拆有效代理对；候选被改动时拒绝混读，文稿正文独立变化不使该不可变结果失效。
- 语音服务经 `Compiler.nodeServices()` 按目标文稿装配，不运行 IR pass 或场景。
- 每文稿同时一个 ASR 任务。同 intent 同输入返回同一任务。重启时进行中的付费请求不自动重试，标为 `transcription-interrupted`。
- 转写期间正文可编辑；完成时源已变仍保存带原 source 的候选，标为需重新检查。取消尽力中止，提供方可能已计费；取消后晚到的结果不采用。

### 8.3 差异预览与采用

契约在 `kernel/src/contracts/transcription-adoption.ts`。采用复用 `DocumentEditor` 的计划与事务。

- 每个 target 固定 `sectionId`、`stepId`、可选 `narrationId` 与 `segmentIds`。ASR 时间不推断步骤；未分配的段落留在候选中。
- 一步多份讲稿时保留各自边界；被范围外步骤共享的讲稿不直接修改。
- 差异按 typed 节点计算，不经 Markdown 往返。text 可替换；pronunciation 与 cue 是受保护原子，`content` 用 `{ type: 'preserve', key }` 引用预检的 `targets[].atoms`。只有原子两侧文字唯一对应时才建议位置，否则报告冲突。未处理的原子阻止采用；`discardAtoms` 明确删除，删 cue 暂停另需 `removeCueTimings`。ASR 文字不是 cue。
- 有冲突时预检返回 `conflicts`，不创建 planId。`draftRevision` 递增使旧计划失效。原音摘要或时长不符时拒绝。
- 一次采用是一次历史项，不改 `voiceSource`、不合成、不加片段。

### 8.4 麦克风录制

`editor_action` 的 `view.set` 使用原生入口切换文档、阅读、放映与视频制作；`native-history.undo/redo` 使用当前编辑器的撤销栈，保存历史仍使用文稿历史动作。`recording.start/stop/cancel/discard/save/listen/pause` 复用当前录音候选和试听实例，开始时显示原音频卡。状态由客户端读取返回，不传音频字节。取消重录保留原候选，丢弃需明确确认，保存只创建资产。设备许可等待可取消，迟到的许可释放设备。要求审阅的工作区不接受经浏览器执行的原生撤销、重做或录音保存；调用方不能用浏览器通道绕过文稿事务的审阅限制。

- 入口在 Video 的"原音频"卡，使用公开 `getUserMedia` 与 `MediaRecorder`；先取得设备许可再显示录制中。Doc 不提供录音控件。
- 停止后形成内存 File，走 `document/audio` 的同一事务与限额。保存、采用、转写分开；重录不覆盖已保存资产。未上传的录音只在内存，不承诺崩溃恢复。

## 9. 音色与配音

- `get_voice_authoring_capabilities` 与 `get_voice_catalog` 不等待编译。`status=configured` 只表示引擎声明可合成；目录区分 available、unsupported 与 unknown。音色目录与文稿正文无关：不指定来源的读取跟随文稿的最新版本，读取期间的保存（例如刚选的音色）只让它重读，不返回冲突；指定 `source` 的读取在版本变化时仍返回 409 `document-version-changed`。Studio 中显示与提供音色的地方共用一份按文稿、引擎、语言与语音服务缓存的目录（`packages/workbench/src/voice-catalog.ts`），失败的读取不缓存。
- 每文稿一个配音 owner；`VOICEOVER_EXECUTION` 是实际实现，`VOICEOVER` 只是安装标记。
- 视频制作的播放按钮复用此 owner 按当前缺失单元开始任务；生成中可以暂停取消，已完成缓存保留。该播放意图绑定源码、工程修订和明确导航版本，不由被动任务观察触发；agent 的生成仍经 `spend`。

| 工具 | kind | 作用 |
| --- | --- | --- |
| `get_voiceover_status` | read | 自动准备当前文稿的 IR，再读声音目标、缓存状态与 StepId；不合成 |
| `get_voiceover_jobs`、`get_voiceover_job` | read | 近期任务，带 source、revision、sequence 与当前性 |
| `start_voiceover` | spend | `{ intent, source, revision, scope }`；只生成精确缓存缺失的单元 |
| `cancel_voiceover` | operate | cancelling 保持到实际停止；已完成的缓存保留 |
| `quote_voice_preview` | read | 实际文字、提供方与缓存状态；quote 两分钟有效 |
| `preview_voice` | spend | 返回 `presmium://voice-preview/{id}?document=…` 音频资源 |

- 工作区在读取配音状态、准备试听及预检或开始生成时，自动准备所选来源的编译结果；已有结果属于旧来源时重新编译。无需先打开预览或读取 IR 资源。编译期间来源变化返回冲突，旧 revision 与范围继续被拒绝，不自动重试生成。能力与音色目录仍只装配 Node 服务，不运行场景；任务查询与取消不触发编译。
- MCP 的 `get_voiceover_status` 按步骤、未绑定页面与任务摘要续读，默认八条、最多二十条，完整 JSON 响应最多 7168 个 UTF-16 字符。将 `nextCursor` 作为下一次的 `cursor` 即可；宿主在续读位置内绑定文稿来源与 IR 版本，变化时拒绝续读。任务摘要保留原 ID、状态与进度，多个步骤的范围只返回数量，长错误仅返回预览，完整任务由 `get_voiceover_job` 读取。网页沿用原生完整状态。
- `get_voice_catalog` 与 `get_voiceover_jobs` 使用相同的八条默认值、二十条上限与 7168 字符预算。目录续读绑定文稿来源、引擎与语言，近期任务按原任务身份续读；移除的续读条目返回冲突。目录保留可用性及服务端／内置来源。生成、轮询与取消的普通回执不回显多步骤目标数组，只给数量，并明确标记摘要；完整任务字段用 `get_voiceover_job` 的 `path` 选择，`path: []` 选择整条观察。小值直接返回，大值按最多 2048 个解码字符的 JSON 文本片段续读，完整状态值仍受 7168 字符限制。`nextCursor` 自带字段、偏移与所选值校验，模型只需保留原任务查询并传回游标；所选值变化时拒绝拼接，未选择的进度变化不影响固定范围的续读。没有新的快照账本。
- 任务查询与取消不编译，坏 JSON 下也可用；任务不转到新源继续，状态在当前进程内。生成试听不代表客户端已播放。
- ASR 词时属于原录音，永远不作为新 TTS 的字幕时间。新 TTS 有真实 words 时按 display 与 spoken 映射字幕，否则只显示分段或标明的比例估时。可能调用 ASR 的对齐只在明确的生成或对齐意图内发生。
- 产物只在 source、revision、planId 与缓存键全部匹配时进入当前计划，旧 TTS 不与新字幕混播。

**命令行**（`packages/cli/src/voiceover.ts`）：`presmium voiceover <文稿>` 不经工作区服务，在自己的进程中编译文稿，用文稿插件的同一个 `VOICEOVER_EXECUTION`。运营者目录、语音服务与密钥按 `presmium serve` 的方式取得（`PRESMIUM_OPERATOR_DIR`、运营者的语音设置、`PRESMIUM_SPEECH_*`）。

- 预检是 `VoiceoverExecution.sentences`：按阅读顺序列出整份文稿生成时处理的每一句，带精确的 `SynthesisRequest`、精确缓存是否命中、不能生成的原因与步骤绑定；只查缓存与音色目录，不合成。`defaultVoice` 按“文稿默认音色换成它”回答，继承文稿默认或未设置音色的语句改用它。
- 不加 `--yes` 时只报告：每个语音服务（本机或云端）、音色、缺少精确缓存的语句数与字符数（云端服务按字符计费）、不能生成的语句及原因；不合成、不写文件。`--yes` 是作者对这次收费生成的同意，与 MCP 的 `spend` 批准相当；不加它不会开始任何收费操作。
- `--yes` 时以缺失语句所在步骤的 `steps` 范围（有跨步语句时为 `document`）调用 `prepare` 与 `run`，只合成缺失的语句，之后再读一遍 `sentences` 核验；仍有应配音的语句没有音频、被取消或文稿已变化时退出码为 1。CLI 不经 `DOCUMENT_VOICE_TASKS` 与 `createVoiceoverOwner`，生成锁只在本进程有效，不与运行中的工作台同时生成同一文稿。
- `--voice <服务>:<音色>` 先按 `voice.set` 的文稿范围规则（`changeDocumentVoice`，保留页面与步骤的设置）改 `production.defaults.voiceSource`，经 `validateDocument` 后按文件原有的缩进原子写入 `index.pmd`；新音色下有语句因音色或服务不可用而不能生成时不写入。
- `--prune` 经 `SpeechService.pruneCache` 删除当前语句都不用的缓存条目（`.presmium/speech/` 的音频、记录与对齐文件，以及 `speech.lock.json` 的条目）。条目按请求键（服务、音色、语言、语速、风格、文字与读音，与配置档无关）判断是否在用，同一句在另一配置下生成的音频保留；请求没有服务且没有默认服务、或文稿有错误诊断时拒绝。

### 音色训练

`clone_voice` 复用语音服务的训练与同意记录，只向文稿所有者执行。`sample` 与 `consent.statement` 各接受文稿范围内的工作区相对音频路径，或 `{upload}` 临时音频引用，每份最多 10 MiB。客户端用第 7 节的同一上传入口传递样本与口头同意，训练输入不登记资产、不提交文稿；服务端固定原字节后才请求付费确认，执行前再次核对文稿来源。外部 MCP 与 Studio 助手均在各自审批之前准备输入。Studio 通过宿主专用 RPC 复用同一原生准备数据，将引用留在宿主闭包中，不向模型增加参数或工具。准备数据绑定调用成员、文稿与原始参数，最多保留 90 秒和四份，只执行一次；审批拒绝、取消、完成或绑定关闭时释放。清理请求最多等待两秒，断线后的数据仍按原期限过期；旧服务不支持此协议时拒绝操作，不退回普通训练调用。`get_voice_clone_status` 读取同一引擎与音色的状态；没有可用引擎时能力报告不可用。丢失训练应答时查询状态，不自动重新训练。

## 10. 任务反馈

构建、配音与转写各自保留执行器。共同规则：

- 任务带 `id`、`intent`、文稿、source、单调 `sequence`（状态拥有者分配，Web 与 MCP 看到同一序号）、范围、状态、提供方、错误与产物。状态为 queued、running、cancelling、cancelled、done、failed；来源变化后 `current: false`。
- 断开连接不取消任务。丢失应答时先按 intent 查询，已接纳就跟踪，未接纳才重发同一意图。按 intent 的取消可早于接纳。
- 取消已结束或已在取消中的任务直接返回当前状态，不请求批准。
- `build` 省略 source 时在服务端读取当前保存版本；显式 source 绑定先前读取。每个目标先经 `OutputJobs.check` 接纳，提交时仍核对同一 source 与输入；未知目标返回 422 `job-target-unknown`；同 source 与输入已有作业时返回 `reused: true`。
- 外部精简目录的 `build/get_builds` 默认只返回作业状态、进度与产物入口；`get_builds` 指定 `jobId` 才展开源绑定、文件详情与日志。完整兼容目录和 dsh 保持完整作业回执。
- 指定不支持或未配置的引擎返回不可重试的 422；503 只表示语音服务未解析或没有可用引擎。

## 11. 作者客户端

播放、定位、准备预览与草稿操作由已连接的浏览器执行。`AuthoringClients` 是进程内的在线登记与请求回执，不持有 writer 或编译器。

| 工具 | kind | 作用 |
| --- | --- | --- |
| `get_authoring_clients` | read | 默认读取文稿客户端；`scope: workspace` 读取窗口的位置与可用动作，不含未提交内容 |
| `editor_action` | operate | 业务动作；连接与源校验由服务端提供 |
| `cancel_authoring_client_request` | operate | 取消同一调用方确切的待执行请求，等待真实应答 |
| `request_authoring_client` | operate | 指定 clientId、epoch、connectionId、客户端 revision、source、requestId 与动作 |
| `get_authoring_client_request` | read | sent、executing、done、refused、failed、expired，及浏览器观察与 `current` |

动作清单是 `AUTHORING_CLIENT_ACTIONS`（`kernel/src/contracts/authoring-clients.ts`）：`state.read`、`source.flush`、`preview.prepare`、`playback.pause/play/seek/rate`、`position.step`，`view.set`、`native-history.undo/redo`、`recording.start/stop/cancel/discard/save/listen/pause`，以及 `body-drafts.*`、`comment-drafts.*` 与 `component-drafts.*` 的 inspect、read、restore、discard；正文另有 `body-drafts.retry`，制作表单使用 `production-drafts.inspect/read/discard`。

- 客户端执行前报告 executing，服务端确认该连接仍拥有请求；断线、来源变化或超时都不授权执行。请求 30 秒过期，同 requestId 只读原回执；丢失回执先 `state.read`，不换 requestId 重试。
- `source.flush` 只等待当前 source actor 保存；组词、冲突或锁定时不开放。
- 定位与播放先暂停，不切模式、不编译；播放只面向已准备的 `ProductionBinding`。
- 阅读客户端报告 `view: scrolly`；当前文稿、页面与步骤推断继续使用它的真实位置。阅读中的步骤定位等待同一预览连接回报目标位置，重复定位当前步骤也重新回报；没有有效预览时不开放定位。
- `preview.prepare` 显式编译并准备已保存源，不合成或播放；编辑未保存或有模态框时不开放。
- 草稿 inspect 每页最多 10 项，只返回元数据；read 按第 4 节分片，带完整 UTF-8 SHA-256，格式为 `presmium-document-json-v1`（正文）、`presmium-rich-text-json-v1`（批注）或 `presmium-component-parameters-json-v1`（组件属性）。当前内存稿遮蔽同 ID 的旧存储。
- 批注 restore 只需候选 `draft`，客户端选择唯一的原生恢复入口并严格保留当前分支。`composerId` 与 `expectedCurrent` 是可选的成对高级绑定，不能只提供其一；原生目标不唯一时拒绝。inspect 默认只给出 `restorable` 标记，动作内的 `details: true` 才展开这些绑定；普通恢复与丢弃回执不重复输入的引用，恢复仍返回采用后的新引用。表单标识与保留分支的核验信息只在顶层 `details: true` 或高级请求中展开。组件属性 restore 仍显式提供候选与 `expectedCurrent`。恢复都不提交，仍由作者 Save 或 Apply。
- 批注恢复包含新建文字批注、整个内容块或某一步的位置批注，以及已挂载的回复和已有批注编辑器。新建批注复用原生打开入口，严格提交候选副本后，等待真实编辑器载入并读回内容才报告完成；关闭的表单可以重新打开。原选区签名或位置失效时拒绝恢复，原分支仍保留。位置恢复控制器只在表单打开或该内容块存在草稿时注册。
- 批注 discard 退休确切版本。已挂载的原生表单在存储确认后清除选中输入；已有批注编辑器恢复当前保存值，回复与新建表单恢复为空。其它分支不变。组词、提交中、只读、来源或输入变化时拒绝；存储失败保留输入。退休标记与恢复副本的严格事务都接收取消及原生输入守卫；异步哈希后重新核对内存记录身份，再退休旧版本。取消不回滚已经提交的本地备份。
- 修改前的只读准备可以等待本地存储回执，并在原引用、来源、原生输入及所有者均未变化时有限重读；不重复恢复、退休或保存，也不换用新的来源或分支。读取分片和元数据分页仍需使用同一观察版本，变化时拒绝续读。
- 批注 inspect/read 即使保存源暂时无效仍可读取本地草稿，不把客户端缓存当作保存源已核验；restore/discard 保持严格来源校验。点击全局批准入口及其浮层保留当前批注表单，批准中的新输入仍使原请求失效。
- 正文动作复用当前 `DocumentSession` 与原生备份库。inspect 返回单个不透明的确切分支引用、`current` 标记、存储状态、基线版本、组词与待提交状态；`baseObserved` 只比较浏览器上次观察的保存版本。存储读取不完整时报告 `coverage: partial`。read 必须显式选择引用；被动状态与 inspect 都不带正文。
- 正文 restore 选择非 current 备份，先严格保存原分支再恢复到原生编辑器，不自动保存或消除冲突。discard 带 `confirm: true`：current 恢复当前已保存正文，非 current 只退休选中的备份。retry 选择确切 current 引用，显式刷新并保存；服务端在确认前固定源版本，浏览器刷新与最终 CAS 都必须匹配该版本。并发刷新替换观察、输入变化、组词或来源变化时拒绝，不隐式换源重试。要求审阅的工作区拒绝 retry。
- 正文 inspect、read、restore、discard 按同一成员、文稿、客户端连接与输入版本授权；即使保存源暂时失效或浏览器观察落后，仍可读取与退休本地备份。restore 与 current discard 另外需要原生入口成功读取保存源。只涉及本地草稿的完成回执不宣称服务端源已核验。取消会终止等待与未提交的恢复标记事务，已排队的作者备份仍保存；回执只报告实际 outcome、dirty、conflicted 与必要的备份状态。
- 制作表单草稿复用 `DocumentProduction` 的原生存储，包含步骤的最短停留与末尾停顿、字幕时间、录音区间、音色设置、音频片段提案与转写校对草稿。音色与媒体输入仍由原表单在重新打开时恢复；音频片段按单个待修改项返回引用，丢弃保留同一步的其它片段草稿。inspect 每页最多 10 项，返回不透明的 `draft`、种类、目标、存储状态、是否需要复查与可否丢弃，不返回输入值。步骤、字幕、音色与媒体输入属于当前标签页的存储，转写校对沿用原有浏览器 localStorage，按候选版本、步骤、讲稿和所选段落区分；读取返回候选引用、目标与手工修改的节点、原子保留选择和共享方式，已采用的草稿不列出。转写结果仍经原转写采用接口审阅与保存。重新打开原生表单会核对最新存储，未持久化输入保留在内存；存储被其它窗口修改时拒绝覆盖。录音区间只在当前工作台内存中保留；读取不完整或存储内容已被外部改动时报告 `coverage: partial`。
- `production-drafts.read` 使用确切 `draft`，按第 4 节分片返回 `presmium-production-draft-json-v1`；保存源失效时仍可读当前本地提案。`discard` 使用同一引用并要求 `confirm: true`，严格核对保存源和客户端输入版本，通过原生入口清除选中提案并将已打开表单重置为保存值（转写校对恢复未修改的候选提案），不提交文稿。组词、保存中、只读或来源冲突时拒绝丢弃；标签页存储比较原值后先持久化、再清内存，失败保留原输入。新输入、来源变化与取消使旧请求失效；inspect 的游标不能跨输入版本续读。此存储只保留当前未采用提案，不提供历史分支恢复。
- `current` 是对该客户端的观察，不是跨窗口原子结论。主题、缩放、面板与播放头是客户端设置，不写进文稿。

### 窗口与文稿导航

窗口动作复用 `editor_action`：`window.read` 等待窗口现场应答，`document.open` 接受 `action.document`，`document.close` 返回首页。顶层 `document` 不用于这些动作；根文稿目录是空字符串，与首页不同。只有未绑定文稿、未预先确认的工作区所有者连接可调用，文稿内助手不能离开自身文稿。多个在线窗口必须明确传入 `clientId`。

`AuthoringWindows` 与 `AuthoringClients` 的生命周期不同：窗口从首页到文稿切换一直在线，文稿租约在离开时退休。两者复用同一认证 WebSocket，窗口通道不带 CanonicalSource、不放宽原文稿 ACK。服务端在批准前固定目标文稿 UUID，提交、执行授权和完成应答时复查；同一路径换成另一份文稿会拒绝。浏览器完成原生打开并确认文稿身份后才返回 opened。

`get_authoring_clients({scope: "workspace"})` 返回被动的最后报告：`clientId`、`connected`、`location`、`actions`、`observedAt` 与待执行请求的 `pending.handle`；`details: true` 才展开 epoch、connectionId 与 snapshot revision。被动观察与 `window.read` 的现场应答不相互替代。pending 回执只有 `{handle}`，直接交给既有查询或取消工具；它只能解析同一成员的已有回执，不授权重发。未知句柄拒绝，不唯一区分的句柄要求完整引用；完整的 scope/clientId/epoch/requestId 仍可用于调试，不能与 handle 混传。

导航暂停播放并停止试听，调用工作台原生打开或关闭入口，不隐式保存、丢弃、恢复或编译。正文的原生文稿 actor 与后台保存继续归原文稿所有；录音范围输入由原 `DocumentProduction` 按文稿身份保留，切换后仍可继续 Apply。组词、未完成表单、待提交录音、素材写入与进行中的录音范围保存阻止导航。新的输入、人工导航、取消和断线中止待执行导航；已由作者切换到的新视图不会被旧请求覆盖。取消未完成的目标载入返回首页，已提交事务不回滚。

窗口最多保留 16 个客户端与 64 个短期请求，请求 30 秒过期。同一请求 ID 只返回原回执；断线后不重放。`current` 只比较这一个连接最后报告的状态与原目标身份，不是跨窗口原子结论。

## 12. 历史、审阅与权限

工作区审阅由同一个 `AgentSessionReviews` 管理，`get_review/change_review` 是它的有界 MCP 入口。工具目录与执行入口都要求未绑定文稿、未预先确认的工作区所有者凭据；文稿内助手不获得这些工具。修改请求走 `write/workspace` 确认。

- `get_review` 默认只返回审阅身份、运行状态、文件数、步骤数和 snapshot；没有审阅时为 `review: null`。`part: files/steps` 分页读取元数据，`part: diff` 指定确切文件和可选检查点，按 UTF-16 偏移分片并携带完整 diff 的 SHA-256。后续页须固定 snapshot。二进制或过大的 diff 明确报告不可用，不当作空差异。
- 默认读取在 Git owner 层不生成文本 diff；详细读取只生成所选文件的 diff，不注册 watcher、不改变自动超时。请求最多 8192 字符，响应最多 7168 字符。
- `change_review` 接受、拒绝所选文件或整份候选、恢复检查点。拒绝和恢复需 `confirm: true`。普通调用的 snapshot 由服务端读取；可显式固定此前读取的 snapshot。运行中、候选树或审阅身份变化、未知文件与检查点都拒绝，不自动换成新的材料继续。
- 接受固定原 Git 树的字节，等待编辑器 flush、工作区根锁与 Git 队列后重新核对候选，再经原文件 CAS 与提交事务发布。最终写入不重新读取候选文件，二进制、链接与可执行模式都由同一 Git 树绑定。回执只返回真实 outcome、提交 ID 和处理或剩余文件数；丢失应答后先读取审阅与历史，不自动重复接受或丢弃。

**未提交修改**（`kernel/src/contracts/workspace-changes.ts`）

- Web 的“更改”面板与 MCP 的 `get_workspace_changes/change_workspace_changes` 共用 `Revisions`。列表每页最多 20 项、响应不超过 7168 字符；后续页须固定 snapshot。snapshot 绑定 HEAD、分支、真实索引与工作文件的原始字节和执行模式。没有版本库时返回 `available: false`。
- 提交只需 `action: commit` 与 `message`；放弃需 `action: discard` 与 `confirm: true`。`paths` 可选，省略时固定请求开始时的文件集合，审批期间新增的文件不加入。`snapshot` 可选，用于固定此前读到的状态。外部入口仅允许未绑定文稿、未预先确认的所有者，经 `write/workspace` 审批，遵守 required review。
- 服务端在审批前冻结选中文件及经仓库规则编码的 blob；提交在独立索引中构造树、复核真实分支与索引后用 expected-old 更新引用。无关暂存保留，提交回执只带实际版本标识。放弃恢复选中文件的 HEAD 内容与选中索引条目，无关工作文件和暂存不变。失败时同时尝试恢复原始文件与索引，不以规范化后的 blob 充当原始文件备份。
- 拒绝活动的合并、变基、冲突索引、目录替换与不支持的文件类型；列表标注 unsupported，不使一个不支持的文件堵住独立选择。文稿文件提交须为有效 UTF-8 regular 文件并通过 IR 校验；删除文稿走项目动作。读取差异不刷新真实索引，但仓库自身的 clean filter 仍可能运行。
- 处理上限为 16384 文件、512 MiB 原始内容；请求不超过 1 Mi 字符。提交与放弃都不自动重试。丢失应答后读取更改与历史；`refreshed: false` 表示放弃已完成但客户端文稿目录通知未完成，不重复放弃。

**历史**（`kernel/src/contracts/document-history.ts`）

- 每次保存（作者动作、Studio 中的保存、AI 的修改与撤消）记录为独立本地历史库中的一个版本，不修改项目 Git 的分支、HEAD 或索引，带 `Presmium-Origin` 等尾注与 `Co-authored-by`。本机服务的作者（`LOCAL_AUTHOR`）以首次建立历史时仓库配置的 `user.name` 与 `user.email` 为作者，git 没有配置时为 `local author <local@presmium.invalid>`；多人服务中的成员以自己的名字与邮箱为作者。提交者是 git 配置的身份，没有时为 `Presmium <presmium@presmium.invalid>`。
- 工作区服务按规范化工作区路径，在 `$XDG_STATE_HOME/presmium/history/<SHA-256>` 建立独立的 Git 历史库（未配置时为 `~/.local/state/presmium/history/`）。首次使用导入已有项目的可达 HEAD 历史，并以磁盘上的真实文件建立基准；空目录也可直接创建第一份文稿，不会自动创建项目 `.git`。保存、撤消、恢复和历史读取使用此库；“更改”面板与 `change_workspace_changes` 仍操作项目自己的 Git，只有明确提交版本才推进项目分支。工作区移动到新路径时会建立另一份本地历史，原库保留。工作区中的嵌套 git 仓库（含 `.git` 的子目录，包括还没有提交的）不进入本地历史、审阅树与 AI 候选目录：git 不能加入没有提交的仓库，有提交的也只能记成对它的引用；每个这样的目录在服务中第一次遇到时记一条日志。服务的 git 命令由一个随服务启动的小进程（`packages/workspace/src/node/git-runner.mjs`）启动：从大进程启动子进程每次会占住事件循环数毫秒到数十毫秒；这个进程不可用时，命令在服务中启动，每轮事件循环至多一个。服务启动时删除之前被中途结束的服务留在本地历史库中的 `index.lock`（服务持有工作区租约，没有其他服务在用这个库），并记一条日志。工作区根目录下留有 DeltaBox 的状态目录 `.deltabox/`、`.deltabox-lite-state/`（AI 会话的 DeltaBox 状态应在候选目录中）时，服务启动不删除它们（可能仍有会话在用），而把它们写进项目 git 的本地 `info/exclude`（不是作者提交的文件），并记一条日志；新工作区的 `.gitignore` 模板也忽略这两个目录。保存中较重的检查（文稿校验）各占一轮事件循环，最近校验过的文稿文本不再重复校验。服务中没有人等待的失败记一条日志，不结束服务；失去工作区租约而停止时也记一条日志。
- `get_document_history` 每页最多 20 条原修改，`undone` 与 `revertTarget` 由完整历史链派生。`historyBinding` 含已保存原文的 version、fingerprint 与本地历史 HEAD `snapshot`。读取期间原文或 HEAD 变化（保存、文稿树中的重命名、AI 的修改）返回 409 `history-snapshot-changed`；Studio 读取第一页时稍等后重读，几次之后仍在变化才说明，不把这种并发显示给作者。
- `read_history_file` 读可达提交中的文本文件，默认 `index.pmd`；不恢复当前文稿。
- `undo_document_change`、`redo_document_change`、`revert_document_change` 传 `{ id, source, snapshot, expect }`，expect 是读取得到的完整提交 ID。执行时复核原文、HEAD 与目标，产生新的 revert 提交；不 checkout、不 reset、不 discard。
- 越界提交、目标文件有未记录到本地历史的改动、首个基线都拒绝；本地历史不可用时 `available: false`。浏览器原生 Undo 不归这些工具管。

**审阅权限**：required review 下，文稿内 agent 不能自行接受或丢弃候选修改；外部未绑定的所有者经上述审阅入口处理。直接 agent 来源的写入返回 409 `authoring-review-required`。

**权限**

- 预检与提交都检查服务端成员、角色与文稿绑定令牌；外部 agent 与 dsh 经过同一权限。
- 写入来源由宿主固定：MCP 为 agent，HTTP 作者路径为 editor。payload 不接受 `origin` 或 `confirmed`；`confirmed` 只由可信宿主在 spend 授权后注入。
- operate 与 spend 工具先运行服务上与提交同路径的 `check*` 方法，通过后才经 `call.approve` 请作者批准；检查失败直接返回错误码，作者看不到批准请求。批准后全部重查，期间文稿被改返回 409；拒绝或超时返回 403 `operation-not-allowed`。

## 13. 诊断与验证

**诊断**（`packages/mcp/src/diagnostics.ts`）

- `get_diagnostics` 读工作台正在用的 `DiagnosticSnapshot`，不编译、不检查，标 `verification: 'unobserved'`。
- `check_document` 显式编译并运行插件、发布与渲染端的检查（含文稿代码能否打包），返回计数与快照版本，标 `currentSource: 'unverified'` 与 `browser: 'unobserved'`。
- 每条诊断保留 origin、源位置与 revision；不同生产者不合并，空快照不证明源有效。作者窗口的异常与请求失败经 `POST diagnostics/authoring` 报告，不需先准备 IR。
- `get_runtime` 是作者窗口最后的报告，不证明新源成功。

**验证层次**：每层独立报告，低层成功不代表高层成功。

1. 保存：`verification.saved`，重读权威文稿与文件。
2. 编译：快照的 `IRDocument.source` 与诊断。
3. 计划：`ProductionBinding`、确认时长、精确配音缓存、真实媒体与字幕对齐来源；estimated 只能按稳定步骤播放并在缺失音频处缓冲，不能任意按时间定位或导出；unknown 仍不可按时间播放。
4. 浏览器：经客户端请求取得该 source 的位置、组件错误与播放状态。
5. 产物：任务的 source 与输入指纹、文件、媒体类型与字幕。

agent 的循环：探测能力 → 读源 → 预检 → 提交或开始任务 → 轮询 → 验证 → 按诊断修订。收费服务与播放只在用户要求的范围内发起。

**画面**（`packages/workspace/src/node/capture.ts`，契约 `packages/kernel/src/contracts/capture.ts`）

- `capture_slides` 给出一页在放映中的画面：默认每一步的终态帧，`at` 给出进入一步之后若干毫秒的画面，一次最多 12 张（步骤数 × 时间点）；`arrive: 'backward'` 先显示后一步，再像讲者一样退回这一步（用页面自己的时钟），检查倒退的画面，页面因此重新加载时以 `capture-page-reloaded` 失败，最后一步之后没有步骤时照常显示并在 `problems` 中说明；`measure` 是 CSS 选择器，同时给出幻灯片中匹配元素的框（幻灯片像素），连同开头的文字与 `id`、`class`、`data-*` 属性；`appearance`、`scale`、`clip` 选择亮暗、倍率与区域；`captions: false` 不画放映的字幕层（放映页面的 `?captions=off`），每张画面的讲稿总以文本放在结果的 `narration` 中。结果是 PNG 图片与它们在服务状态目录中的文件（保留最近 20 次）。
- `capture_overview` 一次拍下全部页面（默认每页最后一步，`steps: 'all'` 为每一步）：每张画面写入一个目录，文件名补零后按阅读顺序排序（`03-12-页面.png`：第 3 页、第 12 步，步骤从 0 数），目录中另有 `narration.md`（每张画面的讲稿，标题是文件名），并给出每张 20 个缩略图、标注“页 · 步 标题”的总览图，供冷读评审与前后对比。
- `capture_reading` 给出阅读版（网页）的一页：按窗口宽度（默认 1280，手机 390）打开，整个 section 滚动一遍让组件加载，静止后截取，超过 8000 像素截断（`cut`）；`measure` 给出 section 中元素的框（CSS 像素）。
- 三个拍摄动作都返回 `capture` 证据身份：`id`、`createdAt`、`directory`、`manifestFile`、`retained`，以及浏览器报告时的 `source`（文稿来源）和 `codeBundle`（实际载入的文稿代码包）。同一文稿来源不代表同一场景代码；跨轮审阅同时核对两者。`capture.json` 清单与图片同目录，记录本轮参数、画面、问题，以及适用的讲稿与总览图，不写图片的 base64。缺少浏览器来源时保持未验证，不以服务端快照补写冒充。
- `retain: true` 把这轮证据留在服务缓存的 `retained/`，不受最近 20 轮清理影响；默认仍为最近拍摄缓存。它不是项目归档或云端下载。评审直接引用本轮清单和文件，不把旧图复制到同一个临时目录。拍摄前后浏览器来源或代码包变化、浏览器来源与所选文稿不符时，以 `capture-source-changed` 失败，移除这次未完成的证据，重新拍摄。
- `capture_slides` 的 `backward` 与 `at` 不能组合，冲突返回 `capture-arrive-moment-conflict` 和两次可直接调用的建议参数；用 direct 加 `at` 检查动画时刻，另用不带 `at` 的 backward 检查倒退终态，不静默忽略时间点。
- 工作区服务在无头 Chromium 中打开文稿的查看器页面（放映加 `form=slides`，都带 `capture`），窗口按幻灯片的尺寸调整，减弱动画。页面的 `presmiumCapture.show({ section, step, at })` 以独占的驱动推动步骤时钟（`StepClockDriver.exclusive`，讲授播放器等其它驱动等它结束），定位到这一步，等组件的代码加载完、幻灯片不再变化、时钟的工作完成后返回，因此同一步与时间的画面每次相同，与到达顺序无关。
- 浏览器在第一次请求时启动，空闲两分钟后关闭；请求一次一个。文稿代码中打包失败的文件只影响载入它的部分：页面照常打开，那个组件或场景显示失败，每个出错的文件作为一条 `presmium.preview.code` 诊断记录（文件、行与原因，找不到的模块），准备预览时更新；有这个部分的页面 `capture_slides` 以 `capture-failed` 失败，原因是这个错误。整个代码都无法打包时预览失败，原因同样记录，`capture_slides` 以 `capture-preview-failed` 失败。

### MCP 操作的实时反馈

工作区服务持有仅在内存中的操作观察器。MCP 的执行入口为真实调用发送开始与终态，成功、失败和取消分开；普通 HTTP 编辑不冒充 MCP 操作。宿主为自己读取的调用（Studio 给一轮对话准备的文稿上下文）在请求的 `_meta` 中带 `presmium/unobserved`，不算 AI 的操作。活动仅含操作类别、已解析的文稿目录及页、块、步骤 ID，不含工具参数、正文、凭据或原始失败原因。数字页码和步骤编号按可编辑文稿解析为稳定 ID，不为反馈额外编译。观察器不写文稿、不授予权限，也不替代工具回执或编译、配音任务的状态。

`agent-activity/events` 是 owner 可读、按成员隔离的快照流；Studio 将其复用到已有的工作区 socket，不增加轮询或第二条浏览器连接。全工作区最多保留 64 项观察，终态短暂保留后移除，服务关闭释放订阅与计时器；重连先取得当前快照，断线清除客户端的旧显示。活动不跨服务重启持久化。

界面在现有顶栏给出紧凑状态、可访问的完整动作与位置，以及跟随开关。Studio 中状态以对话为准：作者发出请求之前不显示；一轮对话进行中，有正在运行的操作时显示它（“编辑中”等），否则显示“思考中”；这一轮结束后显示“已完成”或“已取消”（短暂保留）与“失败”（保留到下一次请求），结果来自宿主记录的这一轮的结束原因。对话之外的操作（其他智能体经 MCP 调用）只在运行时显示。没有对话的宿主只按操作显示。高亮按编辑器的规范 ID 投影到实际块、页标题或讲稿字段。跟随使用原有文稿和步骤选择；有本地草稿、录音、弹窗或冲突时不抢占位置。作者输入、滚动或导航暂停自动跟随，取消载入只清理这次仍持有的未完成导航，不覆盖后来的人为导航。活动观察不作为“正在写入”的锁，不改变审批、CAS、保存或回滚行为。

## 14. 不提供的能力

以下能力报告 unavailable 或没有工具：

- 统一任务接口、事件游标与跨重启的意图账本。
- 步骤的新建、重排与删除动作，共享讲稿的分离编辑，独立组件实现副本。
- 任意 checkout；选中文件的提交与丢弃使用第 12 节的共享未提交修改入口。
- 原音与新讲稿的自动词对齐、跨步连续分配原音、只转写所选区间。
- 通用 `plan_document_change`、`apply_document_change` 的大文稿输入没有预算（它们的结果不带文稿，用 `read_document_part` 读取）；agent 优先用页面与语义动作。

## 15. 文稿树、引用与同步块

工作区的文稿树、回收站和文稿之间的引用由 `DocumentIndex`（`packages/workspace/src/node/document-index.ts`）从文件派生，不另存。服务启动时异步建立索引，分片读取并让出事件循环；之后靠文件事件（监视文稿文件夹与容纳它们的文件夹，不监视文稿内的子文件夹）只重新读取变了的 `index.pmd`，树操作直接告诉索引它改了哪些文件；每 30 秒异步走查一遍工作区，补上文件事件报告不了的变化。因此保存、升级、树操作、撤消与工作区外的改动都直接反映。只改正文的保存只替换这份文稿在索引中的条目（引用的入链也只改它的）；位置、标题或文稿增减才重建树。搜索用索引时已转成小写的文字，不重新解析文稿；回答都来自内存，`embed/source` 只读源文稿一个文件。同一进程中编译器扫描工作区、列出文稿时直接用这个索引，不再遍历与解析全部文稿；文稿列表只为变了的文稿（或其祖先变了的文稿）重新生成摘要。它给出树（节点、显示顺序、问题 `tree.unknown-parent`、`tree.cycle`、`tree.duplicate-id`）、回收站、每份文稿的引用与同步块（出链）和引用它的地方（入链，带引用所在的句子，不超过约 120 字），以及搜索：先按文稿标题，再按页面标题与块文字。契约在 `packages/kernel/src/contracts/document-tree.ts`。

工作台按目标复用引用预览与同步块的读取结果；文稿重新打开完成来源核验、已保存来源版本或工程观测变化、文稿树变化后，清理这些派生结果，再读取当前源内容。

同一轮加载中、来自同一文稿的同步块合并读取，每批最多 20 个目标，用一次文件读取与解析取得该批的源快照；请求结束后不保留整份源文稿。单个目标、带取消信号的读取及不支持批量路由的服务仍用单项读取。批量读取失败时，各目标分别回到单项读取，错误提示以单项结果为准。

| HTTP 路由 | 回答 | MCP 工具 |
| --- | --- | --- |
| `GET tree` | `DocumentTree`（含回收站） | `get_tree` |
| `POST tree/operation`（`TreeOperation`） | `TreeOperationResult` | `create_document`、`move_document`、`rename_document`、`duplicate_document`、`trash_document`、`restore_document`、`purge_document`、`convert_embed_to_copy` |
| `GET document/links?id=` | `DocumentLinks` | `get_backlinks` |
| `GET documents/search?q=&limit=` | `DocumentSearchHit[]`（默认 20，最多 100） | `search_documents` |
| `GET document/preview?id=&section=&block=` | `DocumentPreview` | `get_document_preview` |
| `GET embed/source?document=&block=` | `EmbedSource` | 无 |
| `POST embed/sources`（`{ document, blocks }`，1 至 20 个块 ID） | `EmbedSource[]`，按输入顺序，同一份源快照 | 无 |
| `GET tree/attention` | `WorkspaceAttention`：目标（文稿、页面或内容块）已不存在或在回收站中的引用与同步块，各自的处数、所在文稿数与树序中的第一处 | 无 |
| `GET tree/events` | SSE，事件 `tree`，数据 `{ type: 'tree' }`；`tree/attention` 的回答变化时数据为 `{ type: 'attention' }` | 无 |

读取需要 reader，树操作需要 editor；文稿按 ID 指定。`tree/events` 在树或回收站变化后推送：树操作之后立即，其他改动（保存、撤消、工作区外编辑）在文件事件后约 40 毫秒；Studio 经共享 socket 的 `tree` 主题订阅它。`embed/source` 的 `assets` 是相对工作区路由的 `document/asset` 地址。MCP 的树操作是 `operate` 类，与其他改工作区的动作一样审批，记为 agent 的修订；绑定到单份文稿的令牌不能使用。

`tree/attention` 只遍历索引中已有的引用与同步块，不读文件，索引每变化一次至多算一遍；有打开的 `tree/events` 时，变化后即算出并在结果不同时推送 `attention`。

`POST document/materials?document=<文件夹>`（editor，multipart 的 `files`，最多 20 个、合计 32 MiB）把来源材料原样存进文稿文件夹的 `materials/`，重名时加“ (2)”等，在文稿锁下记一条修订，回答 `DocumentMaterialsAnswer`（相对文稿文件夹的路径）；文稿内容不引用它们，Studio 的“从来源材料写作”用它。

树操作（`packages/workspace/src/node/tree-operations.ts`）都是原子的：在涉及文稿的锁与历史锁之下改文件，记一条修订，涉及的每份文稿的历史中都有它（回答的 `revisions` 逐份列出），可以撤消；任何一步失败都还原全部文件，不留修订。文件夹只在回收站进出时移动，移动与改名不动文件夹。

- `create { title, parent, after? }`：在 `docs/<由标题得出的名字>/` 用默认文稿模板新建一份文稿（名字保留标题中各种文字的字母与数字，例如中文，其余字符连成一个 `-`；没有字母与数字时为 `document`，重名时加 `-2` 等），一页一步，放在 `after` 之后（缺省或 `null` 为第一个）。放在上级之下时不写语言、插件、渲染端、插件配置、执行与检查，由上级继承。标题为空是 `tree.title-empty`。
- `move { id, parent, after? }`：只改被移动文稿的 `placement`，`rank` 取新邻居之间；移到自己或自己的下级之下是 `tree.cycle`。
- `rename { id, title }`：只改 `metadata.title`。
- `duplicate { id }`：复制到新文件夹，新 ID，标题加“副本 / (copy)”，放在原文稿之后；下级文稿不复制，其中的引用不变。
- `trash { id }`：文稿与它的全部下级各自移到 `.trash/<id>/`，旁边的 `trashed.json` 记 `deletedAt`、原文件夹 `from`、原 `parent` 与 `rank`、随它进回收站的下级 `children`（下级的记录有 `with`）。回收站中的文稿不在树中；引用它的地方显示最后的标题，同步块照常显示并警告。
- `restore { id }`：把文稿与随它进回收站的下级移回原文件夹（被占用时新建 `docs/<名字>`）；原上级不在时放到顶层末尾，回答的 `toTopLevel` 逐份写明，`parent` 为 `trashed`（上级在回收站中）或 `missing`（上级已不存在）。回收站条目的 `parentTrashed` 表示它的上级文稿也在回收站中。
- `purge { id }`：先把其他文稿中显示它（及随它进回收站的下级）的同步块转为副本（`converted` 列出），再彻底删除它们；引用它的地方变成缺失。
- `embed-to-copy { document, block }`：把同步块换成源内容的副本（[IR](ir.md) 2.4 节），需要的素材文件复制进本文稿文件夹，同名而内容不同时放在 `synced/<源文稿 ID 前 8 位>/` 下。

错误码：`tree.not-found`（文稿、`after` 或同步块不存在）、`tree.cycle`、`tree.trash-not-found`、`tree.title-empty`、`tree.operation-invalid`、`tree.single-document`（单文稿工作区没有树操作）、`embed.missing`（转为副本时源已不在）。

agent 用已有的文稿修改插入引用和同步块：引用是正文中的行内节点 `{ type: 'reference', target: { document, section?, block? }, label?, fallback }`（`updateText` 或整份替换），同步块是 `insertBlock` 插入的 `{ id, type: 'embed', source: { document, block } }`，再用 `setStepState` 让它在步骤中显示；目标 ID 用 `search_documents` 或 `get_tree` 查。被引用的标题变化后，工作区把引用处的 `fallback` 更新为当前标题（[IR](ir.md) 2.5 节）。
