export { systemLocale } from '@lincyaw/kernel/node'
import { DOCUMENT_ENTRY } from '@lincyaw/kernel'
import type { DocumentChange, Locale, PresmiumDocument } from '@lincyaw/kernel'

export interface McpMessages {
  navigate(section: string, step: number): string
  run(section: string, block: string): string
  build(renderers: string): string
  cancelBuild(target: string): string
  adoptRecording(step: string): string
  importAudio(file: string): string
  importImage(file: string): string
  generateVoiceover(scope: string): string
  cancelVoiceover(target: string): string
  previewVoice(voice: string): string
  cloneVoice(voice: string): string
  changeSpeechSettings: string
  editSource: string
  changeWorkspaceChanges(action: 'commit' | 'discard'): string
  changeReview(action: 'accept' | 'reject' | 'restore'): string
  changeMediaClip(action: 'add' | 'update' | 'remove', clipId: string): string
  historyChange(which: 'undo' | 'redo' | 'revert', revision: string): string
  authoringClientAction(action: string, save?: boolean): string
  projectChange: string
  splitDocument(title: string): string
  treeChange: string
  duplicatePage: string
  applyPagePlan: string
  applyAuthoringAction: string
  applyDocumentChange: string
  startTranscription: string
  cancelTranscription: string
  adoptTranscription: string
  renderers(ids: readonly string[]): string
  classroomStart(name: string): string
  classroomEnd: string
  tool(name: string): string
  change: {
    at(page: number, title: string, what: string): string
    what: Record<'text' | 'image' | 'code' | 'component' | 'container' | 'insert' | 'move' | 'delete' | 'update' | 'section' | 'step' | 'script' | 'timing' | 'definition' | 'addAsset' | 'asset' | 'documentTitle' | 'pageTitle' | 'stepTitle', string>
    document: string
    files(count: number): string
    more(count: number): string
    join: string
    none: string
  }
  detail(member: string): string
  noWindow: string
  windowClosed: string
  noPresentingWindow: string
}

// Approval titles name a command (glossary: verb phrases in zh-CN, Title Case in en); identifiers such as step,
// block, clip, and version ids stay in the approval's detail, not in its title.
export const MCP_MESSAGES: Record<Locale, McpMessages> = {
  'zh-CN': {
    navigate: (section, step) => `放映跳转到“${section}”${step > 0 ? `第 ${step} 步` : ''}`,
    run: section => `运行“${section}”中的代码`,
    build: renderers => `导出文稿（${renderers}）`,
    cancelBuild: target => `取消导出（${target}）`,
    adoptRecording: () => '将录音用作配音',
    importAudio: file => `导入音频“${file}”`,
    importImage: file => `导入图片“${file}”`,
    generateVoiceover: scope => `生成配音（${scope}）`,
    cancelVoiceover: () => '取消生成配音',
    previewVoice: voice => `试听音色“${voice}”`,
    cloneVoice: voice => `训练音色“${voice}”`,
    changeSpeechSettings: '修改语音服务设置',
    editSource: '保存文件',
    changeWorkspaceChanges: action => action === 'commit' ? '记录文件修改' : '放弃未保存的修改',
    changeReview: action => action === 'accept' ? '接受工作区修改' : action === 'reject' ? '拒绝工作区修改' : '恢复审阅步骤',
    changeMediaClip: action => action === 'add' ? '添加音频片段' : action === 'update' ? '调整音频片段' : '删除音频片段',
    historyChange: which => which === 'undo' ? '撤消上一次修改' : which === 'redo' ? '恢复上一次撤消的修改' : '撤消版本历史中的一项修改',
    authoringClientAction: (action, save) => action === 'pages.stream' ? save ? '修改当前文稿并保存这一轮的全部更改' : '修改当前文稿，生成中断或空闲时自动保存' : '在编辑器中执行操作',
    projectChange: '更改工作区',
    splitDocument: title => `将页面拆到新文稿“${title}”并检查两份文稿`,
    treeChange: '更改文稿树',
    duplicatePage: '复制页面',
    applyPagePlan: '应用页面修改',
    applyAuthoringAction: '应用文稿操作',
    applyDocumentChange: '应用文稿修改',
    startTranscription: '转写录音',
    cancelTranscription: '取消转写',
    adoptTranscription: '采用转写文本',
    renderers: ids => ids.length ? ids.map(id => ({ web: '网站', slides: '幻灯片', notebook: 'Notebook', lecture: '讲授' } as Record<string, string>)[id] ?? id).join('、') : '全部形态',
    classroomStart: name => `开始课堂${name ? `“${name}”` : ''}`,
    classroomEnd: '结束课堂',
    tool: name => `使用工具“${name}”`,
    change: {
      at: (page, title, what) => `第 ${page} 页${title ? `“${title}”` : ''}：${what}`,
      what: { text: '插入文字', image: '插入图片', code: '插入代码', component: '插入组件', container: '插入分栏或标签页', insert: '插入内容块', move: '移动内容块', delete: '删除内容块', update: '修改文字', section: '修改页面标题或版式', step: '修改步骤的显示', script: '修改讲稿', timing: '修改时间', definition: '注册或更新组件定义', addAsset: '添加素材', asset: '替换素材', documentTitle: '修改文稿标题', pageTitle: '修改页面标题', stepTitle: '修改步骤标题' },
      document: '整份文稿将被替换',
      files: count => `修改 ${count} 个代码或素材文件`,
      more: count => `另有 ${count} 项修改`,
      join: '；',
      none: '没有修改',
    },
    detail: member => `由 AI 代 ${member} 请求`,
    noWindow: '无法跳转：你没有打开这份文稿的窗口。请先打开文稿。',
    windowClosed: '无法跳转：显示这份文稿的窗口已关闭。请重新打开文稿后重试。',
    noPresentingWindow: '无法更改课堂：你没有正在放映这份文稿的窗口。请先放映，或打开演示者视图。',
  },
  'en': {
    navigate: (section, step) => `Move the Presentation to “${section}”${step > 0 ? `, Step ${step}` : ''}`,
    run: section => `Run Code in “${section}”`,
    build: renderers => `Export Document (${renderers})`,
    cancelBuild: target => `Cancel Export (${target})`,
    adoptRecording: () => 'Use Recording as Voiceover',
    importAudio: file => `Import Audio “${file}”`,
    importImage: file => `Import Picture “${file}”`,
    generateVoiceover: scope => `Generate Voiceover (${scope})`,
    cancelVoiceover: () => 'Cancel Voiceover',
    previewVoice: voice => `Preview Voice “${voice}”`,
    cloneVoice: voice => `Train Cloned Voice “${voice}”`,
    changeSpeechSettings: 'Change Speech Settings',
    editSource: 'Save File',
    changeWorkspaceChanges: action => action === 'commit' ? 'Record File Changes' : 'Discard Uncommitted Changes',
    changeReview: action => action === 'accept' ? 'Accept Workspace Changes' : action === 'reject' ? 'Reject Workspace Changes' : 'Restore Review Step',
    changeMediaClip: action => action === 'add' ? 'Add Audio Clip' : action === 'update' ? 'Adjust Audio Clip' : 'Delete Audio Clip',
    historyChange: which => which === 'undo' ? 'Undo Last Change' : which === 'redo' ? 'Redo Last Change' : 'Undo a Change from Version History',
    authoringClientAction: (action, save) => action === 'pages.stream' ? save ? 'Edit This Document and Save All Changes in This Turn' : 'Edit This Document With Autosave on Interruption or Inactivity' : 'Perform Editor Action',
    projectChange: 'Change Workspace',
    splitDocument: title => `Move pages to “${title}” and check both documents`,
    treeChange: 'Change Document Tree',
    duplicatePage: 'Duplicate Page',
    applyPagePlan: 'Apply Page Change',
    applyAuthoringAction: 'Apply Document Action',
    applyDocumentChange: 'Apply Document Change',
    startTranscription: 'Transcribe Recording',
    cancelTranscription: 'Cancel Transcription',
    adoptTranscription: 'Use Transcript',
    renderers: ids => ids.length ? ids.map(id => ({ web: 'Website', slides: 'Slides', notebook: 'Notebook', lecture: 'Lecture' } as Record<string, string>)[id] ?? id).join(', ') : 'all forms',
    classroomStart: name => `Start Classroom${name ? ` “${name}”` : ''}`,
    classroomEnd: 'End Classroom',
    tool: name => `Use Tool “${name}”`,
    change: {
      at: (page, title, what) => `Page ${page}${title ? ` “${title}”` : ''}: ${what}`,
      what: { text: 'insert text', image: 'insert a picture', code: 'insert code', component: 'insert a component', container: 'insert columns or tabs', insert: 'insert a block', move: 'move a block', delete: 'delete a block', update: 'change text', section: 'change the page title or layout', step: 'change what a step shows', script: 'change the script', timing: 'change the timing', definition: 'register or update a component definition', addAsset: 'add an asset', asset: 'replace an asset', documentTitle: 'change the document title', pageTitle: 'change the page title', stepTitle: 'change the step title' },
      document: 'The whole document is replaced',
      files: count => `Change ${count} ${count === 1 ? 'code or asset file' : 'code or asset files'}`,
      more: count => `and ${count} more ${count === 1 ? 'change' : 'changes'}`,
      join: '; ',
      none: 'No changes',
    },
    detail: member => `Requested by the AI for ${member}`,
    noWindow: 'Couldn’t move the presentation: none of your windows shows this document. Open it first.',
    windowClosed: 'Couldn’t move the presentation: the windows showing this document closed. Open it again and retry.',
    noPresentingWindow: 'Couldn’t change the classroom: none of your windows presents this document. Present it, or open Presenter View, first.',
  },
}

export interface McpCliMessages {
  usage: string
  unexpectedArgument(argument: string): string
  badAllow(kinds: readonly string[], value: string): string
  notFound(entry: string): string
  bridging(url: string): string
  unreachable: string
  invalidRequest: string
  missingTool: string
  unexpectedToolArgument(argument: string): string
  unknownTool(tool: string): string
  badToolArguments(value: string): string
  noService: string
  workspaceLauncherMissing: string
  workspaceStartTimeout: string
  workspaceStateUnavailable: string
  saved(file: string): string
  notSaved(count: number): string
}

export const MCP_CLI_MESSAGES: Record<Locale, McpCliMessages> = {
  'zh-CN': {
    usage: `用法：presmium mcp [<目录>] [--allow <种类>] [--compiler-only]
      presmium mcp tools [<工具>] [--json] [--schema]
      presmium mcp call <工具> [<JSON 参数>] [--out <目录>]

经标准输入输出向 Claude Code、Codex 等 AI 工具提供 MCP 服务（<目录> 是工作区的根目录、
含有 ${DOCUMENT_ENTRY} 的目录或这个文件本身；默认为 .；名为 tools 或 call 的目录写作 ./tools、
./call）。建议在客户端配置中传入绝对路径。默认复用该工作区的 Presmium Studio 或 presmium serve，
没有时自动启动工作区服务，初始化前准备好编辑、历史、截帧与构建工具。本地作者可以直接导入图片，在文稿 figures/ 下新建 SVG 和 TSX 插图。
收费、其他文件写入与浏览器操作保留原审批策略。--compiler-only 显式使用独立编译，不启动或复用工作区服务。

已连接原生 MCP 的 AI 直接使用工具。tools 与 call 供没有 MCP 客户端的脚本与流水线使用，连接
当前目录正在运行的 Presmium 服务，与 AI 经 presmium mcp
得到的相同：tools 列出此连接可用的 find、read、edit、run；tools <工具> 返回自动生成的参数摘要，
--schema 返回完整参数格式，--json 输出 JSON。定义均直接来自服务端；call 调用一个工具，参数是一个 JSON 对象
（默认为 {}），结果以 JSON 写到标准输出。工具返回的图片用 --out 保存为 PNG 文件，路径写到标准错误。读取以外的操作与 AI 的请求一样，
由服务端按访问权限决定是否确认；本地作者的访问令牌已经允许文稿编辑。工具失败时退出码为 1，用法错误
或服务不可达时为 2。

  --allow <种类>  为自建服务或独立编译明确允许 operate、spend、write、agent，不改已有服务策略
  --compiler-only  独立编译一份文稿，不提供工作区作者动作或截帧
  --out <目录>    call：把工具返回的图片保存到这个目录
  --json          tools：以 JSON 输出工具与参数摘要
  --schema        tools：输出完整参数格式
  -h, --help      显示本说明`,
    unexpectedArgument: argument => `多余的参数“${argument}”。presmium mcp 只接受一个目录。`,
    badAllow: (kinds, value) => `--allow 不接受“${value}”。可用的种类：${kinds.join('、')}。`,
    notFound: entry => `找不到 ${entry}。请检查路径，或用 presmium new 新建文稿。`,
    bridging: url => `presmium mcp: 转接到正在运行的 Presmium 服务 ${url}`,
    unreachable: '无法确认此请求的执行结果。请检查状态或历史后再决定是否重试；连接会自动发现重新启动的服务。',
    invalidRequest: '请求引用重复，请等待前一个请求结束。',
    missingTool: '缺少工具名。请在 presmium mcp call 之后给出工具名；presmium mcp tools 列出全部工具。',
    unexpectedToolArgument: argument => `多余的参数“${argument}”。presmium mcp call 接受工具名与一个 JSON 对象，presmium mcp tools 接受一个工具名与 --json、--schema。`,
    unknownTool: tool => `当前服务没有工具“${tool}”。用 presmium mcp tools 查看可用工具。`,
    badToolArguments: value => `参数“${value}”不是 JSON 对象。请把参数写成一个 JSON 对象，用单引号括起。`,
    noService: '无法使用工具：当前目录（或它所在的工作区）没有正在运行的 Presmium Studio 或 presmium serve。请先启动其中一个，然后重试。',
    workspaceLauncherMissing: '没有可复用的工作区服务。请使用 presmium mcp 自动启动作者服务；独立 presmium-mcp 需要已运行的 Studio/serve，或显式加 --compiler-only 只编译文稿。',
    workspaceStartTimeout: '等待工作区作者服务超过 30 秒。请检查正在启动的工作区服务后重试。',
    workspaceStateUnavailable: '工作区服务未能提供就绪的连接信息。请检查该工作区的服务后重试。',
    saved: file => `已保存 ${file}`,
    notSaved: count => `结果中有 ${count} 张图片，没有保存：加 --out <目录> 保存为 PNG 文件。`,
  },
  'en': {
    usage: `Usage: presmium mcp [directory] [--allow <kinds>] [--compiler-only]
       presmium mcp tools [tool] [--json] [--schema]
       presmium mcp call <tool> [<JSON arguments>] [--out <dir>]

Serves MCP on stdio for AI tools such as Claude Code and Codex (the directory is a workspace root,
a directory holding ${DOCUMENT_ENTRY}, or that entry file; default: .; write a directory named tools
or call as ./tools or ./call). Use an absolute path in the client configuration. By default it reuses
the workspace's Studio or presmium serve, or starts the workspace service before initialization.
Editing, history, captures and builds are available from the first catalog. Local authors can import images and
create SVG and TSX figures in the document's figures/ directory. Paid operations, other file writes
and browser control retain their own approval policies.
--compiler-only explicitly compiles one document without starting or reusing a workspace service.

An AI client with native MCP uses those tools directly. tools and call are for scripts and pipelines
without an MCP client, using the service running for the current directory. tools lists the available find, read, edit and run tools. tools <tool> returns
automatically generated argument summaries; --schema returns complete input schemas, and --json
outputs JSON. Definitions come directly from the server. call calls one tool with a JSON object of arguments (default: {}) and writes its result
as JSON to standard output. The pictures a tool returns are saved as PNG files with --out, and their paths written to standard error.
The server decides confirmation from access rights; the local author's access token already authorizes
document editing. The exit code is 1 when the tool fails, and 2 on a
usage error or when the service can’t be reached.

  --allow <kinds>  explicitly allow operate, spend, write, agent for an owned service or compiler host;
                   existing services keep their policy
  --compiler-only  compile one document without workspace authoring or captures
  --out <dir>      call: save the pictures the tool returns in this directory
  --json          tools: output tool and argument summaries as JSON
  --schema        tools: output complete input schemas
  -h, --help       show this help`,
    unexpectedArgument: argument => `Unexpected argument “${argument}”. presmium mcp takes one directory.`,
    badAllow: (kinds, value) => `--allow does not take “${value}”. The kinds are ${kinds.join(', ')}.`,
    notFound: entry => `Couldn’t find ${entry}. Check the path, or make a document with presmium new.`,
    bridging: url => `presmium mcp: relaying to the running Presmium service at ${url}`,
    unreachable: 'The request outcome is unknown. Check status or history before deciding to retry; this connection automatically discovers a restarted service.',
    invalidRequest: 'This request reference is already in use. Wait for the earlier request to finish.',
    missingTool: 'No tool given. Name the tool after presmium mcp call; presmium mcp tools lists them all.',
    unexpectedToolArgument: argument => `Unexpected argument “${argument}”. presmium mcp call takes a tool name and one JSON object; presmium mcp tools takes one tool name and --json, --schema.`,
    unknownTool: tool => `This service has no tool named “${tool}”. Use presmium mcp tools to list available tools.`,
    badToolArguments: value => `The arguments “${value}” are not a JSON object. Write them as one JSON object, in single quotes.`,
    noService: 'Couldn’t use the tools: no Presmium Studio or presmium serve is running for this directory (or its workspace). Start one, then retry.',
    workspaceLauncherMissing: 'No workspace service is available. Use presmium mcp to start its authoring service automatically; standalone presmium-mcp needs a running Studio/serve, or explicit --compiler-only for document compilation.',
    workspaceStartTimeout: 'Waited over 30 seconds for the workspace authoring service. Check the workspace service starting it, then retry.',
    workspaceStateUnavailable: 'The workspace service did not provide ready connection information. Check the service for this workspace, then retry.',
    saved: file => `Saved ${file}`,
    notSaved: count => `The result has ${count} ${count === 1 ? 'picture' : 'pictures'}, not saved: add --out <dir> to save them as PNG files.`,
  },
}


type Detail = Record<string, unknown>
const path = (detail: Detail) => typeof detail.path === 'string' ? detail.path : ''
const which = (detail: Detail, zh: boolean) => detail.which === 'redo' ? zh ? '恢复' : 'redo' : zh ? '撤消' : 'undo'
const paths = (detail: Detail) => Array.isArray(detail.paths) ? detail.paths.join(', ') : ''
const list = (value: unknown, none: string) => Array.isArray(value) && value.length ? value.join(', ') : none
const kind = (detail: Detail) => typeof detail.kind === 'string' ? detail.kind : 'operate'

/**
 * Author-readable text for failure codes an agent relays, in the document's language. The code and the detail beside
 * it carry what the AI needs (tool names, fields); this text names only what the author sees.
 */
export const MCP_ERROR_TEXT: Record<Locale, Record<string, (detail: Detail) => string>> = {
  'zh-CN': {
    'operation-unavailable': () => '当前连接没有这项操作。请搜索可用操作。',
    'object-action-unavailable': () => '当前连接没有这个对象动作。请按对象查看可用动作。',
    'object-reference-conflict': () => '对象引用与输入有冲突。请复制结果返回的引用，并省略已经包含的字段。',
    'object-title-target-invalid': () => '请提供标题。修改步骤标题还需要步骤标识。',
    'object-id-required': () => '请使用带有标识的对象引用。',
    'split-selection-invalid': () => '请按页面标识选择要拆出的页面，原文稿至少保留一页。',
    'split-translated': () => '请先处理文稿的译文关联。',
    'split-comment-crosses-pages': () => '有批注跨越两份文稿，请调整页面选择。',
    'page-referenced': () => '请先处理跨文稿的引用或步骤依赖。',
    'document-version-changed': () => '文稿已更改，请重新读取后再操作。',
    'documents-unavailable': () => '当前工作区还没有可用文稿。请检查连接的工作区，或等文稿加载后用 find({}) 查看列表。',
    'document-required': () => '当前工作区有多份文稿。请用 find({}) 查看列表，将目标文稿的 ref.document 填入请求。',
    'document-not-found': detail => `当前工作区的 ${detail.available} 份文稿中找不到“${detail.requested}”。请用 find 按标题关键词搜索，或用 find({}) 查看列表，复制结果中的 ref.document。`,
    'document-ambiguous': detail => `“${detail.requested}”匹配到多份文稿。请按目录区分，复制目标文稿的 ref.document。`,
    'document-directory-required': () => '这项操作需要完整的文稿目录。请复制候选文稿的 ref.document。',
    'document-entity-not-found': detail => `文稿中找不到标识为“${detail.requested}”的对象。请用 find 重新列出此类对象，复制结果中的 ref。`,
    'document-field-not-found': () => '对象中找不到该字段。请先省略 path 读取对象，再核对字段名和数组下标。',
    'document-read-offset-invalid': () => '读取位置无效。请从头读取，续读时使用上次返回的位置。',
    'document-read-request-too-large': () => '读取请求过长。请缩短字段路径或减少请求内容。',
    'document-read-response-too-large': () => '读取结果过长。请指定更具体的字段。',
    'presentation-page-not-found': detail => `找不到页面“${detail.requested}”。请用 find 列出放映页面，核对页面标识和页码。`,
    'presentation-block-not-found': detail => `页面“${detail.section}”中找不到内容块“${detail.requested}”。请用 read 读取该页，核对内容块标识。`,
    'search-query-empty': () => '请输入搜索词。查看全部文稿请用 find({})。',
    'tree.folder-conflict': () => '目标文件夹不可用。',
    'tree.contains-other-documents': () => '文件夹中还有其他文稿。请检查文稿的保存位置后再移入回收站。',
    'document-out-of-scope': () => '当前连接只允许操作选中的文稿。请用 find({}) 核对目录，需要操作其他文稿时先切换文稿。',
    'object-id-unexpected': () => '这项动作不接受对象标识。文稿目录请填入 ref.document。',
    'object-description-required': () => '查看动作参数时请启用说明。',
    'operation-arguments-invalid': () => '操作参数不符合要求，请查看参数说明后重新决定。',
    'operation-variant-unavailable': () => '这项操作没有所选动作。请查看参数摘要中的可选动作。',
    'operation-variant-ambiguous': () => '所选动作匹配多个参数。请读取完整参数格式。',
    'operation-variant-schema-unsupported': () => '这项操作的参数格式不支持筛选。请省略 variant 读取完整格式。',
    'client-busy': () => '这个客户端正在处理另一个请求。请等待完成，或取消那个请求后再试。',
    'client-document-revision-required': () => '续读文稿时缺少修订号。请完整使用上次返回的下一批读取参数。',
    'client-document-connection-required': () => '续读文稿时缺少窗口连接标识。请完整使用上次返回的下一批读取参数。',
    'client-state-changed': () => '编辑器的状态已变化。请重新读取当前内容并丢弃旧的分页位置，避免重复提交修改。',
    'window-context-unavailable': () => '未找到唯一的编辑器窗口。请读取工作区窗口列表并选择窗口。',
    'window-host-unavailable': () => '当前工作区没有可用的窗口控制服务。',
    'window-permission-denied': () => '请使用工作区所有者的外部连接控制窗口。',
    'window-action-unavailable': () => '当前窗口有未完成的输入或操作，暂时不能导航。请先完成或取消它。',
    'window-busy': () => '这个窗口还有待完成的请求。请查看或取消原请求。',
    'window-target-unavailable': () => '目标文稿当前不可用。请从工作区文稿列表中选择。',
    'window-target-changed': () => '目标文稿的身份或位置已变化。请重新读取后再决定是否打开。',
    'window-state-changed': () => '窗口状态或输入已变化。这次操作没有得到确认，请先读取窗口状态。',
    'window-unavailable': () => '所选窗口已断开连接。请重新读取工作区窗口列表。',
    'window-query-ambiguous': () => '请求句柄不唯一。请使用完整请求引用。',
    'window-request-not-found': () => '这次窗口请求的回执已不可用。请读取当前窗口状态。',
    'voice-clone-permission-denied': () => '训练和读取合成音色需要所有者权限。',
    'voice-clone-invalid': () => '音色训练的参数不完整或格式不正确。',
    'voice-clone-unavailable': () => '当前语音服务没有可用的音色训练功能。请检查服务配置。',
    'voice-clone-audio-type': () => '请选择支持的音频文件作为样本和授权声明。',
    'voice-clone-expired': () => '这次音色训练请求已过期，请重新选择样本后再开始。',
    'workspace-review-permission-denied': () => '审阅工作区修改需要未绑定文稿的所有者凭据。',
    'workspace-review-unavailable': () => '当前工作区没有可用的审阅服务。',
    'workspace-review-changed': () => '审阅内容已变化，请重新读取后决定如何处理。',
    'workspace-review-running': () => 'AI 仍在修改候选内容，请等待本轮结束后再审阅。',
    'workspace-review-not-found': () => '当前没有待审阅的修改。',
    'workspace-review-step-not-found': () => '找不到所选审阅步骤，请重新读取步骤列表。',
    'workspace-review-file-not-found': () => '所选文件没有可读取的审阅差异。',
    'workspace-review-path-changed': () => '所选文件已不在当前审阅中，请重新读取文件列表。',
    'workspace-review-diff-unavailable': () => '该文件是二进制文件或差异过大，无法返回文本差异。',
    'workspace-review-query-invalid': () => '审阅读取参数无效，请检查读取范围与分页引用。',
    'workspace-review-change-invalid': () => '审阅操作参数无效，请检查动作、步骤和确认选项。',
    'workspace-review-request-too-large': () => '审阅请求过大，请缩小所选范围。',
    'workspace-review-response-too-large': () => '所选审阅条目过大，无法在读取限额内返回。',
    'source-file-forbidden': () => '当前凭据不能访问或修改这个文本文件。',
    'source-host-unavailable': () => '当前服务没有文本编辑功能。',
    'source-file-not-found': () => '找不到所选文本文件，请先读取文件列表。',
    'source-file-exists': () => '该文件已经存在，请重新读取后再决定如何修改。',
    'source-file-too-large': () => '文件超出文本编辑器的大小限额。',
    'source-file-changed': () => '文件在读取期间变化，请重新读取。',
    'source-version-changed': () => '文件已变化，请读取当前版本后再决定如何修改。',
    'source-scope-changed': () => '文件归属或访问范围已变化，请重新读取文件列表。',
    'source-list-changed': () => '文件列表已变化，请从第一页重新读取。',
    'source-text-required': () => '此操作只支持 UTF-8 文本文件。',
    'source-request-invalid': () => '文件操作参数无效，请检查文件路径与读取范围。',
    'source-request-too-large': () => '文件请求过大，请缩小修改范围。',
    'source-response-too-large': () => '所选文件条目超出响应限额，请缩小读取范围。',
    'source-operation-failed': () => '文件操作失败，请查看诊断并重新读取文件状态。',
    'source-canonical-edit-required': () => '有效文稿请使用文稿编辑动作；文件入口只修复已有的无效文稿，不能新建文稿。',
    'source-find-not-unique': () => '待替换文字没有唯一匹配，请读取更多上下文后再修改。',
    'source-ignored-file': () => '所选文件未加入版本历史，无法保存这次修改。',
    'document-invalid': () => '文稿内容不符合格式，请查看返回的字段问题后再修复。',
    'document-identity-changed': () => '请通过新建或复制操作创建另一份文稿。',
    'changes-permission-denied': () => '当前凭据不能处理这些文件修改。',
    'changes-repository-unavailable': () => '无法读取版本历史，请查看诊断后重试。',
    'changes-git-unavailable': () => '当前工作区没有可用的版本历史。',
    'changes-recovery-required': () => '修改未能完整恢复，请先检查当前文件和版本状态，再决定下一步。',
    'changes-state-changed': () => '文件、分支或版本状态已变化，请重新读取后决定。',
    'changes-selection-changed': () => '所选文件已不在未提交修改中，请重新读取文件列表。',
    'changes-selection-too-large': () => '所选修改超出处理限额，请缩小范围。',
    'changes-file-unsupported': () => '所选文件包含不支持的类型或目录替换，请先处理冲突。',
    'changes-path-forbidden': () => '所选路径不属于可处理的工作区文件。',
    'changes-repository-busy': () => '版本历史正在合并或恢复，请完成后再处理这些修改。',
    'changes-index-busy': () => '版本记录正在被其他操作使用，请稍后重新读取。',
    'changes-workspace-busy': () => '相关文稿正在修改，请稍后重新读取。',
    'changes-encoding-failed': () => '无法准备选中的文件内容，请查看诊断。',
    'changes-index-update-failed': () => '无法准备文件的版本状态，请查看诊断。',
    'changes-revision-unavailable': () => '无法确认新记录的修改，原状态未发布。',
    'changes-object-unavailable': () => '无法读取恢复所需的内容，文件未恢复。',
    'changes-request-invalid': () => '文件修改参数无效，请检查动作、文件选择与确认选项。',
    'changes-request-too-large': () => '文件选择过大，请缩小请求范围。',
    'changes-response-too-large': () => '所选修改条目超出响应限额。',
    'changes-operation-failed': () => '处理文件修改失败，请重新读取状态并查看诊断。',
    'changes-document-invalid': () => '所选文稿内容无效，请修复后再记录修改。',
    'changes-empty': () => '当前选择没有未提交的修改。',
    'speech-settings-permission-denied': () => '修改语音服务设置需要工作区所有者的权限。',
    'speech-settings-invalid': () => '语音服务设置不完整或格式不正确。请检查后重试。',
    'speech-settings-conflict': () => '语音服务设置已经变化。请重新读取后再修改。',
    'speech-settings-busy': () => '语音服务设置正在修改。请稍后重试。',
    'speech-settings-unavailable': () => '暂时无法读取或保存语音服务设置。请稍后重试。',
    'operation-name-required': () => '查看操作参数需要指定操作名称。',
    'editor-context-unavailable': () => '没有收到编辑器的当前页面。请指定页面和步骤，或在 Studio 中打开文稿。',
    'media-upload-unavailable': () => '暂时无法使用此上传链接，请重新发起上传。',
    'media-upload-permission-denied': () => '没有权限使用这次上传。',
    'media-upload-invalid': () => '上传参数无效，请重新选择文件。',
    'media-upload-busy': () => '暂时没有可用的上传空间，请稍后重试。',
    'media-upload-size': () => '请选择符合大小要求的文件。',
    'media-upload-kind': () => '上传的文件类型与导入操作不一致。',
    'media-upload-not-ready': () => '文件尚未完成上传。',
    'media-upload-already-written': () => '这次上传已开始接收文件，请使用原文件或重新发起上传。',
    'media-upload-failed': () => '文件上传失败，请重试。',
    'transcription-result-offset-invalid': () => '转写结果的读取位置无效。',
    'transcription-result-field-missing': () => '未找到该转写结果字段。',
    'transcription-result-response-too-large': () => '转写结果的读取片段超出上限。',
    'voice-status-cursor-invalid': () => '配音状态的续读位置无效。',
    'voice-status-changed': () => '文稿、预览版本或续读条目已变化，请重新读取配音状态。',
    'voice-status-response-too-large': () => '配音状态条目超出读取上限。',
    'voice-read-cursor-invalid': () => '语音数据的续读位置无效。',
    'voice-read-changed': () => '所选语音数据或续读条目已变化，请重新读取。',
    'voice-read-response-too-large': () => '语音数据条目超出读取上限。',
    'voice-read-path-invalid': () => '所选任务字段不存在。',
    'transcription-list-changed': () => '转写任务列表已变化，请重新读取第一页。',
    'transcription-list-entry-too-large': () => '转写任务条目超出读取上限。',
    'voice-clone-preparation-changed': () => '声音训练的准备输入已变化，请重新检查。',
    'document-narration-target': () => '讲稿块或步骤已经变化。请重新读取后选择。',
    'document-narration-text-missing': () => '讲稿中没有找到这段原文。请读取当前讲稿后重试。',
    'document-narration-text-ambiguous': () => '讲稿中有多处相同的文字。请提供更完整的原文。',
    'document-edit-request-too-large': () => '修改内容过长。请减少本次修改的内容后重试。',
    'no-such-section': () => '找不到这页。请重新读取页面列表后重试。',
    'workspace-file-missing': detail => `找不到文件“${path(detail)}”。请检查路径，或先把文件放进工作区。`,
    'workspace-file-forbidden': detail => `“${path(detail)}”不属于这份文稿，不能在这里使用。`,
    'workspace-file-irregular': detail => `“${path(detail)}”不是工作区中的普通文件（可能是链接或文件夹）。`,
    'workspace-path-invalid': detail => `“${path(detail)}”不是有效的工作区路径。`,
    'history-target-changed': detail => `无法${which(detail, true)}这项修改：版本历史已经变化。请重新打开版本历史后重试。`,
    'history-revert-outside-documents': detail => `无法撤消这项修改：它涉及文稿之外的文件（${paths(detail)}），只有工作区所有者可以撤消。`,
    'job-source-required': () => '无法导出：需要文稿当前保存的版本。请重新读取文稿后重试。',
    'job-source-unavailable': () => '无法核对文稿的版本。请不指定版本，直接导出。',
    'job-source-changed': () => '无法导出：文稿在读取之后又保存过。请重新读取文稿后重试。',
    'job-source-not-compiled': () => '无法导出：文稿刚保存的版本还没有准备好。请稍后重新读取文稿再导出。',
    'job-inputs-changed': () => '导出失败：导出期间有文件被修改。请重新导出。',
    'job-target-unknown': detail => `这份文稿不能导出为“${detail.target}”；可以导出为：${list(detail.targets, '无')}。`,
    'job-targets-empty': () => '这份文稿没有可以导出的形态。请指明要导出的形态。',
    'job-translations-invalid': () => '无法导出：文稿的译文有错误。请修正译文后重试。',
    'transcription-engine-unsupported': detail => `语音服务“${detail.engine}”不能转写录音；可以转写的语音服务：${list(detail.engines, '无')}。`,
    'transcription-engine-unknown': detail => `没有名为“${detail.engine}”的语音服务；可以转写的语音服务：${list(detail.engines, '无')}。`,
    'voice-engine-unsupported': () => '所选的语音服务不能生成配音。请在“设置 → 语音服务”中选择能生成配音的服务。',
    'voice-engine-unknown': () => '所选的语音服务没有设置。请在“设置 → 语音服务”中设置后重试。',
    'operation-not-allowed': detail => detail.reason === 'expired' ? '确认请求已过期，操作未执行。' : '你拒绝了这项操作，操作未执行。',
    'approval-pending': () => '还有一项操作等待确认。请先处理它，相关文件可以合并提交。',
    'file-writes-disabled': () => '工作区已停用文件写入。',
    'stream-files-require-done': () => '请把 SVG 或 React 源码放在最后一批，并设置 done 为 true。',
    'stream-files-invalid': () => '每批最多创建 15 个文件，请检查文件名是否重复。',
    'capture-unavailable': () => '这里不能拍摄幻灯片：需要 Presmium Studio 或 presmium serve 正在运行。',
    'capture-section-unknown': detail => `没有页面“${String(detail.section ?? '')}”。可以拍摄的页面：${list(detail.sections, '无')}。`,
    'capture-step-invalid': detail => `这一页没有第 ${String(detail.step ?? '')} 步；步骤从 0 到 ${String(detail.last ?? 0)}。`,
    'capture-moment-invalid': () => '时间点要是不小于 0 的毫秒数。',
    'capture-arrive-moment-conflict': () => '无法同时拍摄倒退终态和指定时间点。请分两次调用：direct 配合 at 拍摄动画时刻，backward 不传 at 检查倒退终态。',
    'capture-source-changed': () => '无法完成拍摄：页面来源在拍摄时与文稿不一致或发生变化。请等待当前预览就绪后重新拍摄。',
    'capture-too-many-frames': detail => `一次最多拍摄 ${String(detail.max ?? '')} 张（步骤数 × 时间点数），这次要 ${String(detail.requested ?? '')} 张。请分几次拍摄。`,
    'capture-browser-unavailable': () => '无法启动用于拍摄的浏览器。请运行 pnpm exec playwright install chromium 后重试。',
    'capture-preview-failed': () => '这份文稿现在无法放映，所以无法拍摄。原因见 get_diagnostics。',
    'capture-slide-missing': () => '放映页面没有显示这一页。请稍后重试。',
    'capture-failed': () => '拍摄失败。请稍后重试；问题反复出现时查看 get_diagnostics。',
    'capture-width-invalid': detail => `窗口宽度要在 ${String(detail.min ?? 320)} 到 ${String(detail.max ?? 2560)} 像素之间。`,
    'capture-page-reloaded': () => '放映页面在退回这一步时重新加载了：倒退没有保留页面，这是放映的问题。请检查这一页的组件。',
    'approval-unavailable': detail => `这项操作需要你允许，但没有打开的 Presmium 窗口可以询问你。请在浏览器中打开 presmium studio 或 presmium serve 打印的网址后重试；也可以用 presmium serve --allow ${kind(detail)} 启动，或在 presmium.workspace.yaml 的 approvals 中允许这类操作。`,
    'authoring-review-required': () => '无法直接应用这项修改：请先接受或拒绝 AI 之前的修改。',
    'authoring-permission-denied': () => '无法应用这项修改：你没有编辑这份文稿的权限。',
  },
  'en': {
    'operation-unavailable': () => 'This connection does not offer that operation. Read the available operations.',
    'object-action-unavailable': () => 'This object action is unavailable. Use find with describe:true for the available actions.',
    'object-reference-conflict': () => 'The reference conflicts with the input. Copy the returned ref and omit fields it already supplies.',
    'object-title-target-invalid': () => 'Supply the title and, for a step, its reference.',
    'object-id-required': () => 'Use a reference that identifies one object.',
    'split-selection-invalid': () => 'Select pages by their stable identifiers and leave at least one in the original document.',
    'split-translated': () => 'Resolve the translation links before splitting this document.',
    'split-comment-crosses-pages': () => 'A comment spans both documents. Adjust the selection.',
    'page-referenced': () => 'Resolve references or step dependencies across the split first.',
    'document-version-changed': () => 'The document changed. Read it again before continuing.',
    'documents-unavailable': () => 'No documents are available yet. Check the connected workspace or use find({}) after loading finishes.',
    'document-required': () => 'This workspace has several documents. Use find({}) and copy ref.document from the desired result.',
    'document-not-found': detail => `No match for “${detail.requested}” in this workspace (${detail.available} ${detail.available === 1 ? 'document' : 'documents'}). Use find with title keywords or list documents with find({}). Copy ref.document from the result.`,
    'document-ambiguous': detail => `Several documents match “${detail.requested}”. Check the directories and copy ref.document from the intended result.`,
    'document-directory-required': () => 'This action needs the full document directory. Copy ref.document from the suggested document.',
    'document-entity-not-found': detail => `The document has no object with ID “${detail.requested}”. Use find to list objects of this type and copy a current ref.`,
    'document-field-not-found': () => 'This field is missing. Omit path to read the object, then check field names and array indices.',
    'document-read-offset-invalid': () => 'Invalid read offset. Start over and use the returned position to continue reading.',
    'document-read-request-too-large': () => 'The read request is too large. Shorten the field path or reduce the request size.',
    'document-read-response-too-large': () => 'The result is too large. Select a more specific field.',
    'presentation-page-not-found': detail => `Page “${detail.requested}” was not found. Use find to list presentation page IDs and numbers.`,
    'presentation-block-not-found': detail => `Page “${detail.section}” has no block “${detail.requested}”. Use read on the page to check its block IDs.`,
    'search-query-empty': () => 'Enter a search term or use find({}) to list all documents.',
    'tree.folder-conflict': () => 'The destination folder is unavailable.',
    'tree.contains-other-documents': () => 'This folder contains other documents. Check their locations before moving it to the trash.',
    'document-out-of-scope': () => 'This connection is bound to one document. Check the directory with find({}). To work on another document, switch to it first.',
    'object-id-unexpected': () => 'This action does not accept an object identifier. Use ref.document for a directory.',
    'object-description-required': () => 'Use describe:true to inspect an action.',
    'operation-arguments-invalid': () => 'The operation arguments are invalid. Check its argument summary before deciding again.',
    'operation-variant-unavailable': () => 'That operation has no matching variant. Read its argument summary for available variants.',
    'operation-variant-ambiguous': () => 'That variant matches several parameters. Read the complete input schema.',
    'operation-variant-schema-unsupported': () => 'This input schema cannot be filtered safely. Omit variant to read the complete schema.',
    'client-busy': () => 'This client is handling another request. Wait for it to finish or cancel that exact request.',
    'client-document-revision-required': () => 'The continuation is missing its revision. Use all the continuation fields from the previous read.',
    'client-document-connection-required': () => 'The continuation is missing its editor connection. Use all the continuation fields from the previous read.',
    'client-state-changed': () => 'The editor state changed. Read the current content again without the old continuation. Avoid resubmitting edits.',
    'window-context-unavailable': () => 'There is no single connected editor window. Read the workspace window list and choose a client.',
    'window-host-unavailable': () => 'Window control is unavailable in this workspace.',
    'window-permission-denied': () => 'Use an external workspace owner connection to control windows.',
    'window-action-unavailable': () => 'This window has pending input or an operation. Finish or cancel it before navigating.',
    'window-busy': () => 'This window has a pending request. Inspect or cancel that exact request.',
    'window-target-unavailable': () => 'The target document is unavailable. Choose one from the workspace document list.',
    'window-target-changed': () => 'The target document identity or location changed. Read it again before deciding whether to open it.',
    'window-state-changed': () => 'The window state or input changed. This action was not confirmed; read the window state first.',
    'window-unavailable': () => 'The selected window disconnected. Read the workspace window list again.',
    'window-query-ambiguous': () => 'This request handle is ambiguous. Use the complete request reference.',
    'window-request-not-found': () => 'This window request receipt is no longer available. Read the current window state.',
    'voice-clone-permission-denied': () => 'Training and reading cloned voices requires owner access.',
    'voice-clone-invalid': () => 'Voice cloning arguments are incomplete or invalid.',
    'voice-clone-unavailable': () => 'The current speech service has no available voice cloning capability. Check its configuration.',
    'voice-clone-audio-type': () => 'Select supported audio files for the sample and consent statement.',
    'voice-clone-expired': () => 'This voice training request expired. Select the sample again before starting.',
    'workspace-review-permission-denied': () => 'Workspace reviews require an owner credential that is not bound to a document.',
    'workspace-review-unavailable': () => 'Workspace review is unavailable.',
    'workspace-review-changed': () => 'The review changed. Read it again before deciding what to do.',
    'workspace-review-running': () => 'The AI Assistant is still changing the candidate. Wait for the turn to finish.',
    'workspace-review-not-found': () => 'There is no active review.',
    'workspace-review-step-not-found': () => 'The review step was not found. Read the steps again.',
    'workspace-review-file-not-found': () => 'The selected file has no review diff.',
    'workspace-review-path-changed': () => 'A selected file is no longer in this review. Read the file list again.',
    'workspace-review-diff-unavailable': () => 'The file is binary or its diff is too large to return as text.',
    'workspace-review-query-invalid': () => 'The review query is invalid. Check its scope and pagination reference.',
    'workspace-review-change-invalid': () => 'The review action is invalid. Check the action, step and confirmation.',
    'workspace-review-request-too-large': () => 'The review request is too large. Select a smaller scope.',
    'workspace-review-response-too-large': () => 'The selected review item exceeds the response limit.',
    'source-file-forbidden': () => 'This credential cannot access or edit this source file.',
    'source-host-unavailable': () => 'Source editing is unavailable on this host.',
    'source-file-not-found': () => 'The source file was not found. Read the file list first.',
    'source-file-exists': () => 'The file already exists. Read it before deciding how to edit it.',
    'source-file-too-large': () => 'The file exceeds the source editor size limit.',
    'source-file-changed': () => 'The file changed during the read. Read it again.',
    'source-version-changed': () => 'The file changed. Read its current version before deciding how to edit it.',
    'source-scope-changed': () => 'The file ownership or access scope changed. Read the file list again.',
    'source-list-changed': () => 'The file list changed. Read it again from the first page.',
    'source-text-required': () => 'This operation only supports UTF-8 text files.',
    'source-request-invalid': () => 'The source request is invalid. Check the file path and read range.',
    'source-request-too-large': () => 'The source request is too large. Edit a smaller scope.',
    'source-response-too-large': () => 'The selected source item exceeds the response limit. Read a smaller scope.',
    'source-operation-failed': () => 'The source operation failed. Check diagnostics and read the file state again.',
    'source-canonical-edit-required': () => 'Use document actions for valid documents. Source editing only repairs an existing invalid document; it cannot create a document.',
    'source-find-not-unique': () => 'The original text does not have exactly one match. Read more context before editing.',
    'source-ignored-file': () => 'This file is excluded from history, so this change cannot be saved.',
    'document-invalid': () => 'The document is invalid. Check the reported fields before repairing it.',
    'document-identity-changed': () => 'Use the create or copy action to make a different document.',
    'changes-permission-denied': () => 'This credential cannot manage these file changes.',
    'changes-repository-unavailable': () => 'The repository state is unavailable. Check diagnostics before retrying.',
    'changes-git-unavailable': () => 'This workspace has no repository.',
    'changes-recovery-required': () => 'Recovery was incomplete. Inspect current files and version state before another operation.',
    'changes-state-changed': () => 'Files, branch or staging changed. Read the state again before deciding.',
    'changes-selection-changed': () => 'A selected file is no longer uncommitted. Read the file list again.',
    'changes-selection-too-large': () => 'The selected changes exceed the limit. Select a smaller scope.',
    'changes-file-unsupported': () => 'The selection contains an unsupported file kind or directory substitution. Resolve it first.',
    'changes-path-forbidden': () => 'The selected path is outside the allowed workspace files.',
    'changes-repository-busy': () => 'The repository has an active merge or recovery operation. Finish it first.',
    'changes-index-busy': () => 'Another operation is using the index. Read the state again later.',
    'changes-workspace-busy': () => 'A related document is being changed. Read the state again later.',
    'changes-encoding-failed': () => 'The selected file content could not be prepared. Check diagnostics.',
    'changes-index-update-failed': () => 'The index state could not be prepared. Check diagnostics.',
    'changes-revision-unavailable': () => 'The new version could not be verified. The state was not published.',
    'changes-object-unavailable': () => 'The content needed for restoration could not be read. Files were not restored.',
    'changes-request-invalid': () => 'The changes request is invalid. Check its action, selection and confirmation.',
    'changes-request-too-large': () => 'The file selection is too large. Select a smaller scope.',
    'changes-response-too-large': () => 'The selected change item exceeds the response limit.',
    'changes-operation-failed': () => 'The file changes operation failed. Read the state again and check diagnostics.',
    'changes-document-invalid': () => 'A selected document is invalid. Repair it before recording changes.',
    'changes-empty': () => 'The selection has no uncommitted changes.',
    'speech-settings-permission-denied': () => 'Changing speech settings requires a workspace owner credential.',
    'speech-settings-invalid': () => 'Speech settings are incomplete or invalid. Check the values and retry.',
    'speech-settings-conflict': () => 'Speech settings changed. Read the current settings before editing again.',
    'speech-settings-busy': () => 'Speech settings are being changed. Retry shortly.',
    'speech-settings-unavailable': () => 'Speech settings could not be read or saved. Retry shortly.',
    'operation-name-required': () => 'Name an operation to inspect its arguments.',
    'editor-context-unavailable': () => 'No current editor page was reported. Specify a page and step, or open the document in Studio.',
    'media-upload-unavailable': () => 'This upload is unavailable. Request another upload.',
    'media-upload-permission-denied': () => 'You do not have permission to use this upload.',
    'media-upload-invalid': () => 'The upload parameters are invalid. Choose the file again.',
    'media-upload-busy': () => 'Upload capacity is busy. Try again later.',
    'media-upload-size': () => 'Choose a file within the upload size limit.',
    'media-upload-kind': () => 'The upload type does not match this import.',
    'media-upload-not-ready': () => 'The file has not finished uploading.',
    'media-upload-already-written': () => 'This upload already started receiving a file. Use that file or request another upload.',
    'media-upload-failed': () => 'The file upload failed. Try again.',
    'transcription-result-offset-invalid': () => 'The transcription result offset is invalid.',
    'transcription-result-field-missing': () => 'The transcription result field was not found.',
    'transcription-result-response-too-large': () => 'The transcription result fragment exceeds the response limit.',
    'voice-status-cursor-invalid': () => 'The voice status continuation is invalid.',
    'voice-status-changed': () => 'The document, preview version or continuation item changed. Read voice status again.',
    'voice-status-response-too-large': () => 'The voice status item exceeds the response limit.',
    'voice-read-cursor-invalid': () => 'The voice data continuation is invalid.',
    'voice-read-changed': () => 'The selected voice data or continuation item changed. Read again.',
    'voice-read-response-too-large': () => 'The voice data item exceeds the response limit.',
    'voice-read-path-invalid': () => 'The selected task field does not exist.',
    'transcription-list-changed': () => 'The transcription task list changed. Read the first page again.',
    'transcription-list-entry-too-large': () => 'The transcription task entry exceeds the response limit.',
    'voice-clone-preparation-changed': () => 'The prepared voice-clone input has changed. Check it again.',
    'document-narration-target': () => 'The script block or step changed. Read its current blocks and choose again.',
    'document-narration-text-missing': () => 'The original text was not found in this script. Read the current script and retry.',
    'document-narration-text-ambiguous': () => 'The text appears more than once. Provide a longer exact phrase.',
    'document-edit-request-too-large': () => 'This edit is too large. Reduce its content and retry.',
    'no-such-section': () => 'This page could not be found. Read the page list again and retry.',
    'workspace-file-missing': detail => `There is no file “${path(detail)}”. Check the path, or put the file in the workspace first.`,
    'workspace-file-forbidden': detail => `“${path(detail)}” does not belong to this document and can’t be used here.`,
    'workspace-file-irregular': detail => `“${path(detail)}” is not a regular file of the workspace (it may be a link or a folder).`,
    'workspace-path-invalid': detail => `“${path(detail)}” is not a valid workspace path.`,
    'history-target-changed': detail => `Couldn’t ${which(detail, false)} this change: the version history changed. Open Version History again and retry.`,
    'history-revert-outside-documents': detail => `Couldn’t undo this change: it touches files outside the documents (${paths(detail)}); only the workspace owner can undo it.`,
    'job-source-required': () => 'Couldn’t export: the document’s saved version is needed. Read the document again and retry.',
    'job-source-unavailable': () => 'Couldn’t check the document’s version. Export without naming a version.',
    'job-source-changed': () => 'Couldn’t export: the document was saved again after it was read. Read it again and retry.',
    'job-source-not-compiled': () => 'Couldn’t export: the version just saved is not ready yet. Read the document again shortly, then export.',
    'job-inputs-changed': () => 'Export failed: files changed during the export. Export again.',
    'job-target-unknown': detail => `This document can’t be exported as “${detail.target}”; it can be exported as: ${list(detail.targets, 'nothing')}.`,
    'job-targets-empty': () => 'This document has no form to export. Name the form to export.',
    'job-translations-invalid': () => 'Couldn’t export: the document’s translations have errors. Fix them and retry.',
    'transcription-engine-unsupported': detail => `The voice service “${detail.engine}” can’t transcribe recordings; voice services that can: ${list(detail.engines, 'none')}.`,
    'transcription-engine-unknown': detail => `There is no voice service “${detail.engine}”; voice services that can transcribe: ${list(detail.engines, 'none')}.`,
    'voice-engine-unsupported': () => 'The selected voice service can’t generate voiceovers. Choose one that can in Settings > Voice Service.',
    'voice-engine-unknown': () => 'The selected voice service is not set up. Set it up in Settings > Voice Service and retry.',
    'operation-not-allowed': detail => detail.reason === 'expired' ? 'The approval expired. The operation did not run.' : 'You denied the request. The operation did not run.',
    'approval-pending': () => 'Another request is waiting for approval. Finish that request first. You can submit related files together.',
    'file-writes-disabled': () => 'File writes are disabled in this workspace.',
    'stream-files-require-done': () => 'Send SVG or React source in the last batch with done set to true.',
    'stream-files-invalid': () => 'Use up to 15 distinct file names per batch.',
    'capture-unavailable': () => 'Slides can’t be captured here: Presmium Studio or presmium serve must be running.',
    'capture-section-unknown': detail => `There is no page “${String(detail.section ?? '')}”. Pages that can be captured: ${list(detail.sections, 'none')}.`,
    'capture-step-invalid': detail => `This page has no step ${String(detail.step ?? '')}; its steps run from 0 to ${String(detail.last ?? 0)}.`,
    'capture-moment-invalid': () => 'Moments are milliseconds, 0 or more.',
    'capture-arrive-moment-conflict': () => 'Timed moments and backward arrival cannot be captured together. Use separate calls: direct with at for animation moments, and backward without at for reverse arrival at rest.',
    'capture-source-changed': () => 'Capturing could not finish: the page source differed from the document or changed during capture. Wait for the current preview to be ready, then capture again.',
    'capture-too-many-frames': detail => `At most ${String(detail.max ?? '')} pictures a call (steps × moments); this asks for ${String(detail.requested ?? '')}. Capture in several calls.`,
    'capture-browser-unavailable': () => 'The browser for capturing could not start. Run pnpm exec playwright install chromium and retry.',
    'capture-preview-failed': () => 'This document can’t be presented now, so it can’t be captured. get_diagnostics says why.',
    'capture-slide-missing': () => 'The presentation did not show this page. Retry shortly.',
    'capture-failed': () => 'Capturing failed. Retry shortly; if it keeps failing, read get_diagnostics.',
    'capture-width-invalid': detail => `The window width must be from ${String(detail.min ?? 320)} to ${String(detail.max ?? 2560)} pixels.`,
    'capture-page-reloaded': () => 'The presentation reloaded while going back to this step: going back did not keep the page, which is a fault of the presentation. Check this page’s components.',
    'approval-unavailable': detail => `This operation needs your approval, but no Presmium window is open to ask you. Open the address presmium studio or presmium serve printed in a browser and retry, or start presmium serve --allow ${kind(detail)}, or allow this kind of operation under approvals in presmium.workspace.yaml.`,
    'authoring-review-required': () => 'Couldn’t apply this change yet: accept or reject the AI’s earlier changes first.',
    'authoring-permission-denied': () => 'Couldn’t apply this change: you don’t have permission to edit this document.',
  },
}

/** A short, readable account of a document change for its approval: by page, what it does; no ids and no source. */
export function documentChangeSummary(t: McpMessages, change: DocumentChange, content: PresmiumDocument): string {
  const pageOf = new Map<string, string>()
  const walk = (section: string, blocks: readonly string[]) => {
    for (const id of blocks) {
      pageOf.set(id, section)
      const block = content.blocks[id]
      if (block && 'children' in block && Array.isArray(block.children)) walk(section, block.children)
    }
  }
  for (const id of content.sectionOrder) walk(id, content.sections[id]?.children ?? [])
  const stepPage = (step: string | undefined) => step ? content.steps[step]?.sectionId : undefined
  const parts: string[] = []
  if (change.replacement) parts.push(t.change.document)
  const byPage = new Map<string | undefined, string[]>()
  for (const op of change.operations ?? []) {
    const titleTarget = op.type === 'setTitle' ? op.target : undefined
    const [section, what] = titleTarget?.kind === 'document' ? [undefined, t.change.what.documentTitle]
      : titleTarget?.kind === 'page' ? [titleTarget.id, t.change.what.pageTitle]
      : titleTarget?.kind === 'step' ? [stepPage(titleTarget.id), t.change.what.stepTitle]
      : op.type === 'insertBlock' ? [op.sectionId, t.change.what[op.block.type in t.change.what ? op.block.type as 'text' : 'insert']]
      : op.type === 'moveBlock' ? [op.sectionId, t.change.what.move]
        : op.type === 'deleteBlock' ? [pageOf.get(op.blockId), t.change.what.delete]
          : op.type === 'updateText' ? [pageOf.get(op.blockId), t.change.what.update]
            : op.type === 'updateSection' ? [op.sectionId, t.change.what.section]
              : op.type === 'setStepState' ? [stepPage(op.stepId), t.change.what.step]
                : op.type === 'setNarration' || op.type === 'removeNarration' || op.type === 'setStepNarrations' ? [stepPage(op.stepId), t.change.what.script]
                  : op.type === 'setTiming' ? [op.sectionId ?? stepPage(op.stepId), t.change.what.timing]
                    : [undefined, op.type === 'upsertDefinition' ? t.change.what.definition : op.type === 'addAsset' ? t.change.what.addAsset : t.change.what.asset]
    const list = byPage.get(section) ?? []
    if (!list.includes(what)) list.push(what)
    byPage.set(section, list)
  }
  for (const [section, whats] of byPage) {
    const page = section ? content.sectionOrder.indexOf(section) + 1 : 0
    const what = whats.join(t.change.join)
    parts.push(page > 0 ? t.change.at(page, content.sections[section!]?.title ?? '', what) : what.charAt(0).toUpperCase() + what.slice(1))
  }
  if (change.fileChanges?.length) parts.push(t.change.files(change.fileChanges.length))
  if (parts.length === 0) return t.change.none
  const shown = parts.slice(0, 4)
  if (parts.length > shown.length) shown.push(t.change.more(parts.length - shown.length))
  return shown.join('\n')
}
