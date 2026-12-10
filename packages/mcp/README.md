# @lincyaw/mcp

Presmium's agent environment: a document's tools and resources over MCP, for agents such as Claude Code, Codex or VS Code.

Part of [Presmium](https://github.com/Lincyaw/presmium), which compiles canonical index.pmd teaching documents into web pages, slides, Jupyter notebooks and narrated playback.

## Connect

Configure the AI tool once with the stdio command `presmium mcp <workspace-or-document>`. Use an absolute directory or document path so the target does not depend on the client's working directory. A project made by `presmium new` has a `.mcp.json` for Claude Code; launch it from the project directory. For other clients:

```sh
claude mcp add presmium -- presmium mcp /absolute/path/to/workspace
codex mcp add presmium -- presmium mcp /absolute/path/to/workspace
```

`presmium mcp [directory-or-index.pmd]` uses the nearest enclosing `presmium.workspace.yaml`, or the document's directory when there is no workspace configuration. It reuses an existing Studio or `presmium serve` for that workspace; otherwise it starts the workspace service using the same Presmium installation. The service is ready before MCP initialization completes, so the initial catalog offers authoring and captures. A browser window and a model are not required. Open Studio separately when an operation needs browser state or an approval window.

| Mode | Tools |
| --- | --- |
| Default `presmium mcp` | Authoring, history, projects, transcription, voiceover, audio and images, captures, builds and browser-client actions. Availability still follows the workspace configuration, credentials, approvals and connected windows. Use `find({})` and set `ref.document` when the workspace serves several documents. |
| `presmium mcp --compiler-only <document>` | Standalone document compilation: reading, diagnostics and skills, with `run code/execute` and `build` when their kinds are explicitly allowed. No workspace authoring or captures; does not start or reuse a workspace service. |

Multiple stdio clients share one workspace service. A client that reuses Studio or another service leaves it running when the client closes. A client that starts the service closes it and releases its workspace lease on exit; surviving stdio clients can acquire a replacement for subsequent requests. A Studio opened later with default local listener settings borrows that service, and closing Studio leaves it running. The originating stdio session remains the owner: keep it open while using that Studio. Closing the owner terminates the borrowed service and ends Studio; Studio does not migrate to a replacement host. To use explicit Studio `--host`, `--preview-port` or `--preview-url` settings, stop the existing service and start Studio with those settings first. A service started by an older Presmium version may require stopping it before the current Studio can attach.

Service discovery follows process identity even when the address and token stay the same. Sent business requests remain bound to their original connection and are never replayed. Check saved state or job history after an unknown outcome. Only readonly subscriptions are restored automatically.

The servers also serve MCP at `/mcp` over Streamable HTTP, with `Authorization: Bearer <token>`. When Studio starts its own workspace service, it defaults to port 4321 and preserves its access token for the same launch directory across restarts and upgrades. A Studio borrowing a service uses that service's address and token. Read the file printed at startup; a service-state JSON file holds the credential in its `token` field. `presmium dev` and `presmium serve` also print their address and token-file path. The standalone `presmium-mcp` executable can relay to an existing workspace service; automatic service startup is supplied by the main `presmium mcp` command. Use `--compiler-only` explicitly for standalone compilation.

## Find, read, edit and run

From a workspace with a running service, use the same four tools as a connected agent.

| Tool | Typical call |
| --- | --- |
| `find` | List documents with `{}`, search with `query`, or list objects such as pages with `ref.type`. |
| `read` | Read a returned `ref`. An empty call reads the active editor context in Studio. |
| `edit` | Change the referenced object. Pages, steps and documents share the `title` action. Use `document/change` to save several content edits together. |
| `run` | Start work, capture a view or control a session. A workspace build returns a job reference for reading progress or requesting cancellation. |

```sh
presmium mcp tools
presmium mcp call find
presmium mcp call find '{"ref":{"type":"page"},"query":"Light"}'
presmium mcp call edit '{"ref":{"type":"page","id":1},"action":"title","input":{"title":"Light"}}'
presmium mcp call run '{"ref":{"type":"capture"},"action":"slides","input":{"section":"intro"}}' --out shots
presmium mcp call run '{"ref":{"type":"build"},"input":{"to":["web"]}}'
```

Copy a page's complete `ref` from a search result into `read` or `edit` to keep the document, stable ID and saved source together. A stale source produces a conflict. For results with `nextOffset`, repeat the query with that offset and the returned source, snapshot or file version as specified by the action. A build with multiple targets returns one ref per job.

Use `find({"describe":true,"query":"voice"})` to discover related types. With a type, discovery lists its actions. For example, `find({"describe":true,"ref":{"type":"page"},"verb":"edit","action":"title"})` shows its input fields. Add `schema:true` for JSON Schema or `variant` for one branch of a discriminated input. The catalog reflects the host and credential. Plugins can declare an object type and action under `plugin:<type>`; other plugin actions are discoverable on `plugin`.

## Resources

| URI | Content |
| --- | --- |
| `presmium://documents` | Documents served |
| `presmium://deck` | Deck summary |
| `presmium://sections`, `presmium://sections/{section}`, `presmium://sections/{section}/steps/{step}`, `presmium://sections/{section}/outputs` | Sections, steps and recorded outputs |
| `presmium://ir` | Compiled deck (reading it prepares the IR when needed) |
| `presmium://diagnostics` | Current diagnostic snapshot; subscribe to hear of changes |
| `presmium://runtime` | Reports from the author's open browser windows |
| `presmium://focus` | What the author points at in the workbench; subscribable |
| `presmium://position` | Presentation position; subscribable |
| `presmium://classroom` | Classroom state |
| `presmium://skills`, `presmium://skills/{name}/{path}` | Skill catalog and paged skill files |
| `presmium://authoring-action/…`, `presmium://page-change/…`, `presmium://page-duplication/…` | Full candidates and impact of a plan |
| `presmium://voice-preview/{id}` | Audio of a generated voice preview |

With several documents, add `?document=<dir>`, for example `presmium://sections?document=lectures/intro`.

## Approval

Each action has a permission kind: `read`, or one of the approval kinds `operate`, `spend`, `write` and `agent`. Read actions run without asking. The local owner's credential authorizes ordinary canonical document editing; execution, paid generation, source-file writes and browser control retain their own confirmation policies. Other issued tokens retain their policy and document binding. An operation that needs approval waits in an open Presmium window or uses the client's host confirmation under Presmium's policy. A refusal returns 403 `operation-not-allowed`; do not repeat the refused request. With no approval window, it returns 403 `approval-unavailable`. Open Studio or explicitly configure the applicable kind in the workspace's `approvals`. `presmium mcp --allow <kinds>` configures only a service this process starts; it never changes an existing service's policy. Automatic startup does not grant paid generation or source-file writes. In `--compiler-only` mode, `--allow` determines the execution kinds offered and allowed by that compiler host.

## Not supported

- Compiler-only stdio has no workspace services (authoring, history, projects, transcription, voiceover, audio).
- Retry receipts and plans are kept per process only.
- Configurations that require agent review reject canonical apply.
- Large generic `edit document/preview` and `edit document/apply` inputs are not bounded; their results leave the document out (read it with `read document/field`).

## Documentation

- [Author actions](../../docs/authoring-actions.md): the shared plan, commit and verify protocol, limits, recording, transcription, voiceover, audio, history and diagnostics.
- [Author guide](https://github.com/Lincyaw/presmium/blob/main/site/guide/locales/en/index.pmd): agents in your editor.

## License

Apache-2.0
