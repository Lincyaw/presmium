# @lincyaw/dsh

Presmium's bundle for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (MIT): Presmium's workbench as a DeepSeek Harness distribution. Its host side keeps web sessions at the workspace root with read/write access throughout that directory. Selecting a lecture updates Presmium's document tools and context without changing the session or its working directory. It also provides Presmium's approval policy, authoring skills, and the workbench's data routes. Its client side (`./client`, precompiled) replaces DeepSeek Harness's layout with Presmium's (the documents, a document edited on its rendered page with comments and version history, the AI assistant docked at the right), maps its colours onto Presmium's and puts Presmium's brand in its places. Experimental (0.x): it follows one exact version of DeepSeek Harness, `0.3.0-rc.1`.

Part of [Presmium](https://github.com/Lincyaw/presmium), which compiles canonical index.pmd teaching documents into web pages, slides, Jupyter notebooks and narrated playback.

## Usage

`presmium studio` installs and starts it; you do not add it yourself. A launcher of its own writes a profile with `@lincyaw/dsh/launch` (`writeProfile`), passes the patches `launchPatches(carrier)` returns with `--patch`, and sets `launchEnv(dshHome)`; it can start the workspace service as studio does with `launchWorkspaceServer`. With `PRESMIUM_SERVICE_URL` and `PRESMIUM_SERVICE_TOKEN` the bundle uses that workspace service, otherwise it starts `presmium serve` itself in the same way.

To collect usage for analysis, set `PRESMIUM_TELEMETRY_URL` to your OTLP/HTTP logs endpoint (for example `http://collector:4318/v1/logs`) in the environment that starts the studio, with `PRESMIUM_TELEMETRY_HEADERS` (`key=value,…`, values URL-encoded) for its authorization and optionally `PRESMIUM_TELEMETRY_USER` as the resource's `user.id`. The bundle then exports every event of every session as `session-log` records, and the author's operations in the workbench as `presmium.workbench.<operation>` events; a request handed to the AI carries `dsh.request.id`, the id its user message carries in the session, which leads to the turn it started. Without the URL nothing is recorded or sent. DeepSeek Harness's own telemetry stays off.

In a checkout of the repository the client bundle is built when DeepSeek Harness starts and its sources are newer (`build/ensure.mjs`); `node build/client.mjs` builds it by hand, and packing the package (`prepack`) builds it for publishing.

Conversation file links, code line references and the workspace file list open the same central editor. The adapter uses Harness's public resource resolver and workspace path helpers, keeping line locations, open tabs and unsaved changes together. Images, PDF, Office, spreadsheets and HTML retain Harness's dedicated previews. The same routing applies when Harness's own layout is enabled.

Presmium provides one navigation shell and composes Harness's session browser and settings through public slots. Chat history is the single activity entry for history and conversation; selecting a history row restores chat even when the same session was hidden. Plugins and automations sit beside Settings in the activity bar and open global panels without losing document drafts. New chat, history and close actions use the conversation's resident header; the duplicate right-sidebar opener is removed. Auxiliary panels follow the actual resized track; on smaller windows, panels give way rather than covering each other. The fallback layout enables both Harness's `ui-layout` and `ui-sidebar`.

## Authoring in Studio

Open Full Chat for microphone input and the Session panel. Voice input uses the configured DeepSeek cloud service or local SenseVoice. Check the provider before recording. In an existing conversation, use `/side` to start a separate discussion or `/timeline` to see the task tree. Timed model reports are off by default. After a restart, choose whether to continue interrupted sessions.

Use Settings → Plugins → Connectors to install and authorize a source or add an MCP server. External operations are subject to the connector's permissions and are outside local document history.

DSH's native file and shell services work in the session's private directory. Presmium checks source versions and handles publication and review. Finish any pending edits in an older Studio before upgrading.

## Documentation

Studio keeps the teaching workflow simple: describe a change, inspect its preview, select the relevant content and review the agent's edit. Full code editing can use the VS Code extension. The bound editor supplies the document identity and preview availability. The assistant can stream a new page directly, then revise that local preview without approval. It reads selections or runtime feedback on demand. The author chooses Save to Document to keep the result. `read diagnostics/get` reads the same bounded diagnostic snapshot as the workbench without compiling; `run diagnostics/check` explicitly runs compilation and plugin checks; `read presentation/outputs` reads compiled recordings, and `read window/runtime` reads reported browser failures, live code results and session resets. These reports are observations, not verification of newly edited source; rerun affected code after a change. No author window means no browser feedback is available.

- [Design of the workbench on DeepSeek Harness](https://github.com/Lincyaw/presmium/blob/main/docs/studio.md)

## License

Apache-2.0. DeepSeek Harness is a separate project under the MIT license; this package is not affiliated with or endorsed by DeepSeek.
