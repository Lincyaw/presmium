# @lincyaw/addon-publish

## 1.0.0-rc.203

No changes in this release.

## 1.0.0-rc.202

No changes in this release.

## 1.0.0-rc.201

No changes in this release.

## 1.0.0-rc.200

No changes in this release.

## 1.0.0-rc.199

No changes in this release.

## 1.0.0-rc.198

No changes in this release.

## 1.0.0-rc.197

No changes in this release.

## 1.0.0-rc.196

No changes in this release.

## 1.0.0-rc.195

No changes in this release.

## 1.0.0-rc.194

No changes in this release.

## 1.0.0-rc.193

No changes in this release.

## 1.0.0-rc.192

No changes in this release.

## 1.0.0-rc.191

No changes in this release.

## 1.0.0-rc.190

No changes in this release.

## 1.0.0-rc.189

No changes in this release.

## 1.0.0-rc.188

No changes in this release.

## 1.0.0-rc.187

No changes in this release.

## 1.0.0-rc.186

No changes in this release.

## 1.0.0-rc.185

No changes in this release.

## 1.0.0-rc.184

No changes in this release.

## 1.0.0-rc.183

No changes in this release.

## 1.0.0-rc.182

No changes in this release.

## 1.0.0-rc.181

No changes in this release.

## 1.0.0-rc.180

No changes in this release.

## 1.0.0-rc.179

No changes in this release.

## 1.0.0-rc.178

No changes in this release.

## 1.0.0-rc.177

No changes in this release.

## 1.0.0-rc.176

No changes in this release.

## 1.0.0-rc.175

No changes in this release.

## 1.0.0-rc.174

No changes in this release.

## 1.0.0-rc.173

No changes in this release.

## 1.0.0-rc.172

No changes in this release.

## 1.0.0-rc.171

No changes in this release.

## 1.0.0-rc.170

No changes in this release.

## 1.0.0-rc.169

No changes in this release.

## 1.0.0-rc.168

No changes in this release.

## 1.0.0-rc.167

No changes in this release.

## 1.0.0-rc.166

No changes in this release.

## 1.0.0-rc.165

No changes in this release.

## 1.0.0-rc.164

No changes in this release.

## 1.0.0-rc.163

No changes in this release.

## 1.0.0-rc.162

No changes in this release.

## 1.0.0-rc.161

No changes in this release.

## 1.0.0-rc.160

No changes in this release.

## 1.0.0-rc.159

No changes in this release.

## 1.0.0-rc.158

No changes in this release.

## 1.0.0-rc.157

No changes in this release.

## 1.0.0-rc.156

No changes in this release.

## 1.0.0-rc.155

No changes in this release.

## 1.0.0-rc.154

No changes in this release.

## 1.0.0-rc.153

No changes in this release.

## 1.0.0-rc.152

No changes in this release.

## 1.0.0-rc.151

No changes in this release.

## 1.0.0-rc.150

No changes in this release.

## 1.0.0-rc.149

No changes in this release.

## 1.0.0-rc.148

No changes in this release.

## 1.0.0-rc.147

No changes in this release.

## 1.0.0-rc.146

No changes in this release.

## 1.0.0-rc.145

No changes in this release.

## 1.0.0-rc.144

No changes in this release.

## 1.0.0-rc.143

No changes in this release.

## 1.0.0-rc.142

No changes in this release.

## 1.0.0-rc.141

No changes in this release.

## 1.0.0-rc.140

No changes in this release.

## 1.0.0-rc.139

No changes in this release.

## 1.0.0-rc.138

No changes in this release.

## 1.0.0-rc.137

No changes in this release.

## 1.0.0-rc.136

No changes in this release.

## 1.0.0-rc.135

No changes in this release.

## 1.0.0-rc.134

No changes in this release.

## 1.0.0-rc.133

No changes in this release.

## 1.0.0-rc.132

No changes in this release.

## 1.0.0-rc.131

### Patch Changes

- The cloud can run on the server's bare IP at one address (`install.sh --ip`): Caddy routes the console, sign-in, Studio and shared pages by path, shared pages run sandboxed, and the certificate comes from Let's Encrypt for a public IP or Caddy's own CA otherwise. `--registry` pulls from a mirror and failed pulls say why. The viewer starts in sandboxed pages.

## 1.0.0-rc.130

No changes in this release.

## 1.0.0-rc.129

No changes in this release.

## 1.0.0-rc.128

No changes in this release.

## 1.0.0-rc.127

No changes in this release.

## 1.0.0-rc.126

No changes in this release.

## 1.0.0-rc.125

No changes in this release.

## 1.0.0-rc.124

No changes in this release.

## 1.0.0-rc.123

No changes in this release.

## 1.0.0-rc.122

No changes in this release.

## 1.0.0-rc.121

No changes in this release.

## 1.0.0-rc.120

No changes in this release.

## 1.0.0-rc.119

No changes in this release.

## 1.0.0-rc.118

No changes in this release.

## 1.0.0-rc.117

No changes in this release.

## 1.0.0-rc.116

### Patch Changes

- 13c1df8: `presmium-export` and `presmium-diff` find the slides renderer through the project's `@lincyaw/presmium`, as `presmium` does, so they export in a project that installs only Presmium and the publish plugin (they failed with "no plugin of the document exports pdf"). New projects install Presmium's own packages as soon as they are released, without pnpm's one-day `minimumReleaseAge` delay, and so does the Claude Code plugin.

## 1.0.0-rc.115

No changes in this release.

## 1.0.0-rc.114

No changes in this release.

## 1.0.0-rc.113

### Minor Changes

- 13e932f: Export step-built SVG figures: `presmium-export --format svg` (and **Export → Figures as SVG** in the studio) writes each `<svg data-figure="name">` a component draws as `<name>-<n>.svg`, one file per step that changes it, with its look written on each element. The new `presmium-figure` skill shows how to draw such a figure as a React component and build it up step by step.

## 1.0.0-rc.112

No changes in this release.

## 1.0.0-rc.111

No changes in this release.

## 1.0.0-rc.110

No changes in this release.

## 1.0.0-rc.109

No changes in this release.

## 1.0.0-rc.108

No changes in this release.

## 1.0.0-rc.107

No changes in this release.

## 1.0.0-rc.106

No changes in this release.

## 1.0.0-rc.105

No changes in this release.

## 1.0.0-rc.104

No changes in this release.

## 1.0.0-rc.103

No changes in this release.

## 1.0.0-rc.102

No changes in this release.

## 1.0.0-rc.101

No changes in this release.

## 1.0.0-rc.100

No changes in this release.

## 1.0.0-rc.99

No changes in this release.

## 1.0.0-rc.98

No changes in this release.

## 1.0.0-rc.97

No changes in this release.

## 1.0.0-rc.96

No changes in this release.

## 1.0.0-rc.95

No changes in this release.

## 1.0.0-rc.94

No changes in this release.

## 1.0.0-rc.93

No changes in this release.

## 1.0.0-rc.92

No changes in this release.

## 1.0.0-rc.91

No changes in this release.

## 1.0.0-rc.90

No changes in this release.

## 1.0.0-rc.89

No changes in this release.

## 1.0.0-rc.88

No changes in this release.

## 1.0.0-rc.87

No changes in this release.

## 1.0.0-rc.86

No changes in this release.

## 1.0.0-rc.85

No changes in this release.

## 1.0.0-rc.84

No changes in this release.

## 1.0.0-rc.83

No changes in this release.

## 1.0.0-rc.82

No changes in this release.

## 1.0.0-rc.81

No changes in this release.

## 1.0.0-rc.80

No changes in this release.

## 1.0.0-rc.79

No changes in this release.

## 1.0.0-rc.78

No changes in this release.

## 1.0.0-rc.77

No changes in this release.

## 1.0.0-rc.76

No changes in this release.

## 1.0.0-rc.75

No changes in this release.

## 1.0.0-rc.74

No changes in this release.

## 1.0.0-rc.73

No changes in this release.

## 1.0.0-rc.72

No changes in this release.

## 1.0.0-rc.71

No changes in this release.

## 1.0.0-rc.70

No changes in this release.

## 1.0.0-rc.69

No changes in this release.

## 1.0.0-rc.68

No changes in this release.

## 1.0.0-rc.67

No changes in this release.

## 1.0.0-rc.66

No changes in this release.

## 1.0.0-rc.65

No changes in this release.

## 1.0.0-rc.64

No changes in this release.

## 1.0.0-rc.63

No changes in this release.

## 1.0.0-rc.62

No changes in this release.

## 1.0.0-rc.61

No changes in this release.

## 1.0.0-rc.60

No changes in this release.

## 1.0.0-rc.59

No changes in this release.

## 1.0.0-rc.58

No changes in this release.

## 1.0.0-rc.57

No changes in this release.

## 1.0.0-rc.56

No changes in this release.

## 1.0.0-rc.55

No changes in this release.

## 1.0.0-rc.54

No changes in this release.

## 1.0.0-rc.53

No changes in this release.

## 1.0.0-rc.52

No changes in this release.

## 1.0.0-rc.51

No changes in this release.

## 1.0.0-rc.50

No changes in this release.

## 1.0.0-rc.49

No changes in this release.

## 1.0.0-rc.48

No changes in this release.

## 1.0.0-rc.47

No changes in this release.

## 1.0.0-rc.46

No changes in this release.

## 1.0.0-rc.45

No changes in this release.

## 1.0.0-rc.44

No changes in this release.

## 1.0.0-rc.43

No changes in this release.

## 1.0.0-rc.42

No changes in this release.

## 1.0.0-rc.41

No changes in this release.

## 1.0.0-rc.40

No changes in this release.

## 1.0.0-rc.39

No changes in this release.

## 1.0.0-rc.38

No changes in this release.

## 1.0.0-rc.37

No changes in this release.

## 1.0.0-rc.36

No changes in this release.

## 1.0.0-rc.35

No changes in this release.

## 1.0.0-rc.34

No changes in this release.

## 1.0.0-rc.33

No changes in this release.

## 1.0.0-rc.32

No changes in this release.

## 1.0.0-rc.31

No changes in this release.

## 1.0.0-rc.30

No changes in this release.

## 1.0.0-rc.29

No changes in this release.

## 1.0.0-rc.28

No changes in this release.

## 1.0.0-rc.27

No changes in this release.

## 1.0.0-rc.26

No changes in this release.

## 1.0.0-rc.25

No changes in this release.

## 1.0.0-rc.24

No changes in this release.

## 1.0.0-rc.23

No changes in this release.

## 1.0.0-rc.22

No changes in this release.

## 1.0.0-rc.21

No changes in this release.

## 1.0.0-rc.20

No changes in this release.

## 1.0.0-rc.19

No changes in this release.

## 1.0.0-rc.18

No changes in this release.

## 1.0.0-rc.17

No changes in this release.

## 1.0.0-rc.16

No changes in this release.

## 1.0.0-rc.15

No changes in this release.

## 1.0.0-rc.14

No changes in this release.

## 1.0.0-rc.13

No changes in this release.

## 1.0.0-rc.12

No changes in this release.

## 1.0.0-rc.11

No changes in this release.

## 1.0.0-rc.10

No changes in this release.

## 1.0.0-rc.9

No changes in this release.

## 1.0.0-rc.8

No changes in this release.

## 1.0.0-rc.7

No changes in this release.

## 1.0.0-rc.6

No changes in this release.

## 1.0.0-rc.5

No changes in this release.

## 1.0.0-rc.4

No changes in this release.

## 1.0.0-rc.3

No changes in this release.

## 1.0.0-rc.2

No changes in this release.

## 1.0.0-rc.1

### Major Changes

- afda9e9: The slides no longer use Slidev. They are the viewer's own slides page: each section a slide on a canvas of a fixed size (980 wide and 16:9 unless `renderers.slides` says otherwise), drawn in the Book layout and scaled as a whole, from the same prebuilt viewer app as the web form. A section's `{hints} slides:` takes `layout` (`default`, `cover`, `center`, `full`), `class` and `zoom`.
  
  - `presmium build --to slides` takes about 2 s for a lecture; `presmium dev --to slides` and the workbench's slides preview are the viewer's page with `?form=slides` (a switch from the document to the slides in the workbench takes about 0.15 s), and an edit reaches the slide as the sections it changed.
  - The exports print that page in Chromium (`playwright-chromium`, an optional peer of `@lincyaw/render-slides`): `pdf`, `png` (a picture of each slide, or of each step) and `pptx` (a picture of each slide, its narration as the speaker notes, with `pptxgenjs`). `presmium-export` and `presmium-diff` use them; `presmium-export` no longer takes `--wait`, since the page tells when it is ready.
  - The exporters' context builds a renderer's output (`ExportContext.build`, in place of `prepare`) and carries the asker's `options`; the compiler's `exportDocument` runs an exporter, for the workspace's jobs and for the command line.
  - Removed: `@lincyaw/addon-core` (the slides' host adapter; a headmatter that still lists it compiles, with a note), every plugin's `setup/` and Slidev layers, the plugins' `vitePlugins` (a plugin's `vite.config.ts` gives the viewer app's build its Vite plugins and Vue's `isCustomElement`), `Renderer.prepare`, `RenderContext.vitePlugins`, the host's `PmStepScope`, the kernel's `servedAssets`, `prebundleDependencies`, `warmDevPage` and `linkBrowserDependencies`, the publish addon's PWA build of the slides, and the slides' themes.
  - The presenter draws on the slides (`d`, or the pen in the presentation's bar: four inks, the eraser, undo, clear) with drauu: each slide's drawing is shared between the presenter's and the audience's windows and the classroom, and kept in the document's `.presmium/drawings/` while a server serves the page (`@lincyaw/addon-stage`). Viewer plugins can put layers on each slide (`scope: 'slide'`) and controls in the presentation's bar (`scope: 'bar'`).
  - A runnable code block can be edited in place before it runs (CodeMirror 6, loaded the first time a block is edited; Mod-Enter runs), and restored, in the pages and the slides alike.

### Minor Changes

- ae6b2a0: Heavy outputs are compile jobs, as in Overleaf: the author or the AI starts them, sees their progress and log, and opens, plays or downloads their files.
  
  - `@lincyaw/kernel`: `PresmiumNodePlugin.exporters` (`Exporter`, `ExportContext`, `ExportOutput`); `RenderContext.log`; the jobs' types (`OutputTarget`, `CompileJob`, `JobFile`, `JobsAnswer`) and `OutputJobs`, the hosts' interface; `forEachLine` in `@lincyaw/kernel/node`.
  - `@lincyaw/compiler`: `BuildOptions.base` and `log`; `availableRenderers` and `documentExporters`; `serveDirectory` serves files through `send` (ranges, validators, conditional requests), with `?download` attachments and `origins` (CORS).
  - `@lincyaw/render-slides`: the slides as PDF or PowerPoint (`pdf`, `pptx`), for any document with the slides form; the Slidev build's output goes to the job's log.
  - `@lincyaw/addon-lecture`: the lecture as a video (`video`), with its captions and the frames' progress; `exportVideo` reports captions with their language.
  - `@lincyaw/addon-publish`: `presmium-export --format pptx`; its tools' output can go to a log, and a signal stops them.
  - `@lincyaw/workspace`: the jobs, one at a time, their files below `/__outputs/`, a revision made once; the `jobs`, `jobs/cancel` and `jobs/events` routes; the server host's `build` runs as jobs.
  - `@lincyaw/server`, `@lincyaw/mcp`: `ServerHost.jobs`; MCP `build` starts jobs (renderers and exports, `wait`), `get_builds` lists them.
  - `@lincyaw/workbench`: the Export pane; `@lincyaw/dsh` proxies the job routes and tells the AI about them; `@lincyaw/design`: the `export`, `download`, `video`, `website` and `notebook` icons.
- c5cbc1c: The official plugins are renamed from `@lincyaw/slidev-addon-*` to `@lincyaw/addon-*`. A headmatter or an operator plugin list that still names a plugin the old way loads the renamed package; `presmium check` says the current name once for each (an `info` of `presmium.plugins`), and the IR lists the current names.
- 672d5e5: Unify the viewer, web shell, host and plugin components on React with external stores and shared React modules. Replace the Vue runtime and component sources, including generated plugin projects and examples.
  
  Add a lazy BlockNote body editor with source-preserving MyST saves and explicit narration blocks. Text pages, animation blocks and step narration share the preview protocol; narration timing and animation step navigation remain available during presentation.

### Patch Changes

- 18781ba: Text background colours are clearly visible in dark mode. The dark values of `accent-soft`, `ok-soft`, `warn-soft` and `danger-soft` are lifted off the page, and the grey background uses a new token `muted-soft` instead of `sunk`, so the page insets keep their look. Body text on every background stays above 8:1 and each semantic colour on its own background above 4.5:1; light mode is unchanged. Documents that saved the grey background as `sunk` show it as `muted-soft` in the editor and the published pages without being rewritten.
- f85bc88: 界面文本按术语规范收尾：失败原因（保存、预览、发送给 AI、复刻音色、Jupyter、讲授工具与配音、代码引用参数、提示命令）按代码显示为 zh-CN 与 en 的目录文本，不再显示服务端或浏览器的英文原文；文稿修改的待确认说明改为按页面的简短摘要，不再显示 JSON 与标识；启动报告按插件声明的双语名称显示（`PluginManifest.name`）；视频制作的提示显示本地化的动作名；撤消与恢复的快捷键每个平台只写一种（Apple 设备 ⌘Z、⌘⇧Z，其他 Ctrl+Z、Ctrl+Y）；Jupyter 与 MCP 的凭据叫“访问令牌 / access token”；命令行的系统语言判断移入 `@lincyaw/kernel/node` 的 `systemLocale`。`AgentTool.errors` 让插件工具为它抛出的错误码提供按文稿语言的说明。
- a9325fe: 读者、讲者看到的界面文字按界面术语与文案规范（docs/glossary.md）统一：演示者视图、观众视图、结束放映、讲稿与配音、撤消、更新（不再显示“重新编译”）、网页视图；en 的命令、窗格与视图用 Title Case，消息与字段用 sentence case，弯引号与美式拼写（Canceled）。启动报告、对话框的“关闭”、站点启动失败与审批失败的提示改为目录文本；读者问答按共享的界面语言规则（`currentLocale()`）告诉模型用哪种语言回答；Notebook 中的终端说明、手动字幕过期提示、配音试听文字按文稿的 `lang` 取自目录。
- 3f4442a: Name the classroom's and the other plugins' public API after what each name does, and move the demonstration components out of the published plugins. Old name to new name:
  
  - `@lincyaw/addon-classroom`:
    - The classroom store's records name the right options of a quiz `correct` (`QuizState`, `QuizSource` and the `PmQuiz` prop, which was `answer`), the asker of a question `participant` (was `author`) and the component a record belongs to `quizId`, `pulseId`, `predictId`, `exerciseId` (were `quiz`, `pulse`, `predict`, `exercise`). Records that earlier versions wrote are still read. A deck that writes `{component} PmQuiz` with an `answer` prop passes `correct` instead; `{quiz}` is unchanged.
    - `isAnswer`, `isQuizState`, `isPulseVote`, `isSubmission`, `isQuestion`, `isNote`, `isSavedPrediction`, `isPrediction` to `toAnswer`, `toQuizState`, `toPulseVote`, `toSubmission`, `toQuestion`, `toNote`, `toSavedPrediction`, `toPrediction` (they return the record, or `undefined`); `useCollection` takes such a function.
    - `useSession`, `useNotes`, `useWrite`, `bothStores` to `useParticipation`, `useNoteStore`, `useGuardedWrite`, `layeredStore`; `readersHave`, `isLabel`, `sectionNumbers` to `isForStudents`, `isAuthorLabel`, `toSectionNumbers`; `tally`, `distribution`, `summarize`, `summaryText`, `Tally`, `ExerciseSummary` to `quizTally`, `pulseTally`, `exerciseTally`, `exerciseTallyText`, `QuizTally`, `ExerciseTally`; `QuestionGroup.place` to `label`. New: `classroomRows`, `unansweredCount`, `ClassroomRecords`, `ClassroomRows`. No longer exported: `READERS`, `CHECK_PROGRAM`, `typicalError`.
    - The passes are named `presmium.classroom.places`, `presmium.classroom.predict-reveals` and `presmium.classroom.predict-fallbacks`.
  - `@lincyaw/addon-session`: `createClassroom`, `Classroom`, `ClassroomOptions` to `createClassroomConnection`, `ClassroomConnection`, `ClassroomConnectionOptions`, and its `serve()` to `setServer()`; `useClassroom` to `useClassroomSession`; `started`, `ended`, `cursorOf`, `plain`, `loopbackLink`, `roomId`, `sessionConfig` to `startRecord`, `endRecord`, `clonePosition`, `jsonClone`, `isLoopbackLink`, `readableString`, `toSessionConfig`. `ClassroomSnapshot.presenterPosition`, which nothing read, is removed.
  - `@lincyaw/classroom-server`: `ClassroomServerOptions.host` to `listenAddress`; the command's file is `bin/presmium-classroom-server.mjs` (the command and its `--host` are unchanged).
  - `@lincyaw/addon-publish`: `OFFLINE_MANIFEST`, `OfflineManifest` to `OFFLINE_CACHE_RULES`, `OfflineCacheRules`; `onInBuild`, `publishOptions` to `slidevEnablesInBuild`, `toPublishOptions`. New: `MEDIA_EXTENSIONS`. The pass is named `presmium.publish.remote-assets`.
  - `@lincyaw/addon-core`: the demonstration components `PmDemoStepper`, `PmDemoGreeting`, `PmDemoAnimated`, `PmDemoBroken`, the demonstration plugins (`demoPlugins`, `DEMO_GREETER`, `DEMO_GREETING`, `Greeter`), `wantsDemo`, the `presmium.core.demo` option and the `presmiumPlugins` export are removed (they live in a test plugin of the repository). `sharedOut`, `sharedReceiver`, `slideSectionOf`, `SlideSections.placeOf` to `sharedStateOut`, `createSharedStateIn`, `toSlideSection`, `SlideSections.slideAt`. The pass is named `presmium.core.slide-sections`.
  - `@lincyaw/host`: `pluginsOf(module)` takes no configuration: a plugin module no longer exports `presmiumPlugins(config)`.
  - `@lincyaw/addon-content`: `<presmium-demo-counter>`, `defineDemoElements`, `DEMO_COUNTER_TAG`, `contentPlugin` and the `./client` export are removed. The pass is named `presmium.content.plantuml`.
  - `@lincyaw/addon-code`: `found`, `notFound`, `locate`, `unitRecord`, `codeConfig` to `resolvedAt`, `unresolved`, `lineRange`, `originUnits`, `toCodeConfig`; `Candidate.print` and `Snippet.units` to `Candidate.fingerprint` and `Snippet.regions`. No longer exported: `dedent`, `isRegionMarker`.
  - `@lincyaw/addon-stage`: `STAGE_MESSAGES` to `MESSAGES`, `screenMode` to `toScreenMode`; `./client` no longer re-exports the names of `./domain`. The pass is named `presmium.stage.footnotes`. `StageViewerContext` is removed: the viewer plugin takes `ViewerPluginContext` from `@lincyaw/viewer`, as the guide and session plugins now do too.
- 7ac550a: Name the kernel's, the compiler's and the host's public API after what each name does. Old name to new name:
  
  - `@lincyaw/kernel`: `json`, `problem` and `eventStream` to `jsonResponse`, `problemResponse` and `sseResponse`; `prefixed` to `prefixedLogger`; `Role` to `ParticipantRole`; `RendererExtension` (the extension bound to a render context) to `BoundRendererExtension`; `startPreviewAgent` and `PreviewAgent` to `connectPreviewFrame` and `PreviewFrame`; `previewActive` to `isPreviewActive`; `readPreviewCommand` and `readPreviewReport` to `toPreviewCommand` and `toPreviewReport`. New: `isRenderable`, `environmentExecutor`, `propText`, `ABSOLUTE_URL`, `NON_FILE_URL`, `urlSlug`, `OFFLINE_REQUESTS`, `PreviewProblem`, and, moved from `@lincyaw/viewer`, `FollowAnchor`, `backSection` and `followedPlace`. The workspace service's wire types (`DocumentsAnswer`, `FilesAnswer`, `IrAnswer`, `ReviewSnapshot` and the others, experimental) and `DocumentSummary` are now kernel contracts. `@lincyaw/kernel/contracts` exports only types, service tokens and the preview protocol's parsers; `localeOf`, `deckLocale` and `stepStateAt` are in `@lincyaw/kernel`. No longer exported: `GIT_SAFE_CONFIG`, `HOST_OWNER`, `normalizeWhitespace`.
  - `@lincyaw/kernel/node`: `optimizeDeps` to `linkBrowserDependencies`; `preBundle` is removed. New: `isInside`, `lanAddresses`, `bracketIPv6`.
  - `@lincyaw/compiler`: `buildView` to `buildToDist` (it takes `{ to }`; build into another directory with `build`); `lineOf` to `lineContaining`; `readFrontmatter` to `parseFrontmatter`; `inside` to `isInside` in `@lincyaw/kernel/node`; `Compilation.files`, `dependencies` (`{ files, revisions }`), `runs`, `frontmatter`, `forAudience` and `audienceOf` to `sourceFiles`, `inputs` (`{ files, gitReads }`), `runStats`, `headmatter`, `audienceDocument` and `audienceCompilation`. New types: `DevOptions`, `DevServers`, `GitRead`. No longer exported: `audienceView`, `operatorPlugins`.
  - `@lincyaw/host`: `stopPresmium` to `stopHost`; `useTheme` and `Theme` to `useAppearance` and `Appearance`; `ToolbarPlace`, `useToolbarPlace` and `provideToolbarPlace` to `ToolbarPlacement`, `useToolbarPlacement` and `provideToolbarPlacement`, and `PmToolbar`'s prop `place` to `placement`. No longer exported: `startPresmium`, `stopPresmiumOnPageHide`, `StartOptions`, `createOperations`, `createStatusRegistry`, `createPresenterPanels`, `createToolbar`, `deckChannel`, `positionSlide`.
  - `@lincyaw/server`: `networkAddresses` to the kernel's `lanAddresses`; `HostDocument` to the kernel's `DocumentSummary`; `json` and `problem` are no longer re-exported.
  - `@lincyaw/mcp`: `McpDocument` to the kernel's `DocumentSummary`.
  - `@lincyaw/viewer`: `FollowAnchor`, `backSection`, `followedPlace`, `stepKeys`, `stepTrail`, `trailStep` and `StepKeys` are imported from `@lincyaw/kernel`.
  - `@lincyaw/workbench`: `PreviewView`, `WorkspaceDocument`, `RevertAnswer`, `ReviewView` and `ReviewFollowed` to `PreviewRenderer`, `DocumentSummary`, `RevertResult`, `ReviewSnapshot` and `ReviewUpdate`.
  - `@lincyaw/addon-publish`: `OFFLINE_MESSAGES` to the kernel's `OFFLINE_REQUESTS`.
- 34e51cb: 减少编译器启动时加载的无用解析模块，解除编辑模型对显示组件的循环依赖，并加快审阅接受、恢复与批量提交。devcontainer 指纹和导出归档共用定义文件范围，文稿编辑不再使仅使用镜像的环境失效。
  
  修复 WASI 编译时读取请求头文件、Jupyter 终端启动失败后的资源释放、原生 Node 中加载 Chromium，以及浏览器导出启动失败后的清理。讲授构建保留完整文稿的语音锁定记录，学生版构建后仍可离线构建完整版。
- d0e13b5: The web form no longer uses VitePress. One prebuilt viewer (the web form's runtime with the plugins' browser parts, built once for a set of plugins and kept in the user's cache) shows every page: in the workbench, in `presmium dev` and `presmium serve`, and in a built site, whose pages it renders on the server first and then hydrates. A document is data beside it: its IR, its own code as a small bundle, its search index, its published files. Our own site shell replaces VitePress's: header and navigation, chapters, the page's sections, pager, footer, search (MiniSearch over the IR, Chinese tokenized), languages, light and dark, the phone layout, the workspace's home page and a 404 page; it is drawn with the design tokens only.
  
  - A build of one lecture's web form takes about 2 s instead of about 25 s, and a workspace site copies the viewer once below `_app/` for all its documents; the bytes are the same in any checkout.
  - `presmium dev` and `presmium serve` start no VitePress process; an edit reaches the page as the sections it changed, and the viewer renders only those again.
  - Plugins declare the files their browser code loads while it runs as `assets` (`RuntimeAssets`: served below the document's site path and copied into a built site); the browser code finds them with the host's `siteBase()`. A document's IR is served and built as `ir.json`, its revision in the `Presmium-Revision` header of a dev server.
  - Removed: the `@lincyaw/web/client` VitePress theme export and the per-document VitePress projects.
