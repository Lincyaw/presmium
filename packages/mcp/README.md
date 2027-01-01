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
| `find` | List documents with `{}`, search with `query`, restrict the search to document titles with `input.titleOnly`, or list objects such as pages with `ref.type`. |
| `read` | Read a returned `ref`. An empty call reads the active editor context in Studio. |
| `edit` | Change the referenced object. Pages, steps and documents share the `title` action. Use `document/change` to save several content edits together. |
| `run` | Start work, capture a view or control a session. A workspace build returns a job reference for reading progress or requesting cancellation. |

```sh
presmium mcp tools
presmium mcp call find
presmium mcp call find '{"query":"SRE Benchmark","input":{"titleOnly":true}}'
presmium mcp call find '{"ref":{"type":"page"},"query":"Light"}'
presmium mcp call edit '{"ref":{"type":"page","id":1},"action":"title","input":{"title":"Light"}}'
presmium mcp call run '{"ref":{"type":"capture"},"action":"slides","input":{"section":"intro"}}' --out shots
presmium mcp call run '{"ref":{"type":"build"},"input":{"to":["web"]}}'
```

Document search matches titles and folders before indexed page titles and block text. Full names rank ahead of partial names. Case, spacing, hyphens and underscores are interchangeable in names, so `sre-benchmark` finds “SRE Benchmark”. Add `input.limit` to adjust the number of hits (default 20, maximum 100). Hosts without a content index can still search document names.

Copy `ref.document` from a hit to look up pages in that document. For example, if the result gives `papers/demo`, use `find({ref:{type:"page",document:"papers/demo"},query:"Results"})`. For unbound document and page lookups, `find` and `read` also accept a unique full title or folder name. An exact directory wins. A partial or ambiguous name returns an error with up to five candidates and a suggested `find` call. Use the returned directory for edits and runs. In a bound session, select the document first.

Copy a page's complete `ref` from a page search into `read` or `edit` to keep the document, stable ID and saved source together. A stale source produces a conflict. For results with `nextOffset`, repeat the query with that offset and the returned source, snapshot or file version as specified by the action. A build with multiple targets returns one ref per job.

Use `find({"describe":true,"query":"voice"})` to discover related types. With a type, discovery lists its actions. For example, `find({"describe":true,"ref":{"type":"page"},"verb":"edit","action":"title"})` shows its input fields. Add `schema:true` for JSON Schema or `variant` for one branch of a discriminated input. The catalog reflects the host and credential. Plugins can declare an object type and action under `plugin:<type>`; other plugin actions are discoverable on `plugin`.

For a long saved block or field, pass the returned `next` directly to `read` until `complete:true`. Join the decoded `text` fragments in order and parse the JSON once. The continuation pins the source and preserves the field path. A changed source returns 409. Using only `input.offset` with an unpinned ref reads the latest save, so compare `valueDigest` before joining fragments.

After `page/preview`, call `edit` with `next.ref`, `next.action` and `next.input`. The plan in the ref supplies the request. When the preview lists `confirmDeletion` in `next.requiredInput`, inspect the impact and supply `input:{confirmDeletion:true}` only with the author's consent.

## Register a figure and save its source

Use `document/change` to save up to 32 operations and 15 text files in one transaction. For example, this call inserts a React component at the start of an existing section named `results`.

```js
await edit({
  ref: { type: "document", document: "papers/demo" },
  action: "change",
  input: {
    operations: [
      { type: "upsertDefinition", definition: {
        id: "Fig1E", kind: "component", schemaVersion: 1,
        implementation: { type: "file", path: "figures/Fig1E.tsx" },
        parameterSchema: { type: "object" }, states: []
      } },
      { type: "insertBlock", sectionId: "results", index: 0,
        block: { type: "component", id: "plot", definitionId: "Fig1E", parameters: {} } }
    ],
    fileChanges: [{
      path: "papers/demo/figures/Fig1E.tsx", base: null,
      content: 'export default function Fig1E() { return <svg viewBox="0 0 80 40"><path d="M0 40L40 0L80 40Z"/></svg> }'
    }]
  }
})
```

Use workspace-relative paths in `fileChanges` and document-relative paths in definitions and assets. A null `base` creates a file exclusively. To update a file supply its saved version. `upsertDefinition` replaces the full definition by ID. Use `addAsset` for a new asset and `replaceAsset` for an existing one. Omit `fileChanges` to register files already on disk.

The last `document/stream` batch can also create files. Send `done:true` with `{op:"figure",id,svg}` for standalone SVG or `{op:"component",id,definitionId,parameters,tsx}` for a default-export React component. The editor creates the files and registers them with their blocks in one save.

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

Read actions run without asking. The local owner's credential authorizes ordinary document edits and `image/import` from a workspace file or ready upload. When file writes are enabled, this covers creating and updating workspace text files, including existing SVG and TSX figures, `presmium.workspace.yaml` and `package.json`. The source editor still checks paths, versions, document boundaries and required review. Other credentials keep their existing policies.

| Action | Local owner edits |
|---|---|
| `file/change` | Supply workspace-relative paths. Use `create:true` only for new files. Keep each batch within one document or the workspace scope. |
| `document/change` or `document/apply` | Use operations and `fileChanges` with the current version for updates or `base:null` for creation. Whole-document replacements keep their regular approval policy. |
| `document/stream` | Send new `figure.svg` or `component.tsx` in the final batch. Check `withFiles`. |

Check `find({describe:true,ref:{type:"file"},verb:"edit",action:"change"})` or the corresponding action on `image` or `document`. For operations with files, check `withFiles`. One `write` decision covers all files and document edits in the batch. When `approval` is `ask`, Studio reports `approvalStatus.answerable`, `pending` and `timeoutMs`. A host handling confirmation itself can prompt directly.

| Result | Action |
| --- | --- |
| 403 `approval-unavailable` | Open a Studio window that can answer the request. |
| 409 `approval-pending` | Wait for the prior approval to finish. Group related files in a single batch. |
| 403 `operation-not-allowed` | Check `error.detail.reason` for `denied` or `expired`. Do not automatically repeat the request. |

The workspace's `approvals` control the policy. `presmium mcp --allow <kinds>` configures only a service this process starts. Execution, paid generation, browser control, credential changes and repository operations retain their own policies. In `--compiler-only` mode, `--allow` determines the execution kinds offered and allowed by that compiler host.

## Not supported

- Compiler-only stdio has no workspace services (authoring, history, projects, transcription, voiceover, audio).
- Retry receipts and plans are kept per process only.
- Configurations that require agent review reject canonical apply.
- Large generic `edit document/preview` and `edit document/apply` inputs are not bounded; their results leave the document out (read it with `read document/field`).

## Documentation

- [Streaming pages and figures](../../docs/page-stream.md)
- [Author guide](https://github.com/Lincyaw/presmium/blob/main/site/guide/locales/en/index.pmd): agents in your editor.

## License

Apache-2.0
