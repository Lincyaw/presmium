# @lincyaw/cli

The `presmium` command: `new`, `check`, `ir`, `build`, `dev` and `serve` for Presmium documents and workspaces.

Part of [Presmium](https://github.com/Lincyaw/presmium), which turns structured teaching documents into web pages, slides, Jupyter notebooks and narrated lectures.

## Install

Most people install the `presmium` package, which brings this command with Studio, the renderers and the official plugins:

```sh
pnpm add -g @lincyaw/presmium
```

In a project that picks its own renderers and plugins, install the CLI with them (Node.js 24.22.3 or later in the 24.x series, or 26.13.1 or later):

```sh
pnpm add -D @lincyaw/cli @lincyaw/web @lincyaw/render-slides @lincyaw/render-notebook
```

## Commands

| Command | What it does |
|---|---|
| `presmium check [deck]` | Compile and run the checks and publication checks (`--json`, `--update-lock`, `--env`, `--audience`, `--external-links`) |
| `presmium ir [deck]` | Print the IR as JSON (`--out`) |
| `presmium build [deck]` | Build `dist/ir.json` and `dist/<renderer>/` (`--to`, `--out`, `--audience`); at a workspace root, the workspace site in `dist/web/` |
| `presmium sync [deck] --out <directory> [--watch]` | Export named TeX fragments and standalone SVG or PDF figures from `presmium.sync.json` |
| `presmium dev [deck]` | Dev servers that update on save (`--to`, `--out`, `--server-port`, `--allow`) |
| `presmium new [dir]` | A new lecture, workspace or plugin project (`--type`, `--title`, `--lang`, `--name`, `--no-git`); from `create-presmium`, which the `presmium` package brings |
| `presmium serve [dir]` | The workspace service, on this machine: the documents and their sites, compiled on demand (`--port`, `--host`, `--operator-dir`, `--preview-origin`) |
| `presmium studio [dir]` | The workbench (experimental), included with Presmium (`--port`, `--host`); uses the running command's bundled version |

`[deck]` is a directory with `index.pmd` or an entry file, by default the current directory. Exit codes: 0 no errors, 1 error findings, 2 usage or internal error. `presmium --help` lists every option.

## Testing plugins

`@lincyaw/cli/testing` runs the real command in a child process, for integration tests:

```ts
import { presmium } from '@lincyaw/cli/testing'

const { code, stdout } = await presmium(dir, ['build', '--to', 'web'])
```

## Documentation

- [Author guide](https://github.com/Lincyaw/presmium/blob/main/site/guide/locales/en/index.pmd)
- [Plugin guide](https://github.com/Lincyaw/presmium/blob/main/site/plugins/locales/en/index.pmd)

## License

Apache-2.0

## Keep LaTeX fragments and figures up to date

Run `presmium sync lesson --out paper/presmium --watch` alongside the editor. Omit `--watch` for a single export. Keep the template, captions, bibliography and layout in the LaTeX project. Use a dedicated output directory. Only files named in the mapping are replaced. Removing a mapping leaves the last file in place.

Save `presmium.sync.json` beside `index.pmd`. Use IDs from the actual document. Each output takes one selector.

```json
{
  "files": {
    "abstract.tex": { "heading": "abstract-heading" },
    "results.tex": { "rows": "results-table" },
    "workflow.pdf": { "figure": "workflow" },
    "workflow.svg": { "figure": "workflow" }
  },
  "references": { "workflow-caption": "fig:workflow" }
}
```

- `heading` takes the following text in the same page or group, up to the next heading of equal or higher rank. It can span text blocks. `node` selects one top-level rich-text node and `block` selects an entire text block.
- `node` on a simple rectangular table emits a tabular. `rows` omits header rows and the final row break so the template can supply both. Use `\input{presmium/results}\\` in a tabular.
- Include prose with `\input{presmium/abstract}`. Load hyperref for links and mapped cross-references. The optional `references` map turns a local page or block target into `\autoref{fig:workflow}`. Set the matching label in the template. Ordinary URLs stay hyperlinks.
- `figure` selects a unique `data-figure` name on an SVG visible in the final slide state. Use the same name for both formats. The slides renderer and playwright-chromium are required for figures. Include PDFs with graphicx and `\includegraphics[width=\linewidth]{presmium/workflow.pdf}`.

The watcher follows saved document, mapping, component and stylesheet changes in the document folder. Validation and rendering finish before individual files are atomically replaced. Correct a reported error and save again. The command does not run LaTeX or push changes.
