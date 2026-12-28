# @lincyaw/workspace

Presmium's workspace: the site of several documents (`presmium build` at a workspace root) and the local workbench `presmium serve`, with the document templates.

Part of [Presmium](https://github.com/Lincyaw/presmium), which compiles canonical index.pmd teaching documents into web pages, slides, Jupyter notebooks and narrated playback.

## Install

It comes with `@lincyaw/cli`.

## Workspaces

A workspace has `presmium.workspace.yaml` at its root; every `index.pmd` below it is a document, placed in the document tree by its own `placement` (the file lists no documents):

```yaml
title: Introduction to machine learning
defaults: { lang: en }   # settings every document inherits unless it sets its own
site:
  nav:
    - { text: Week 1, link: /week1/ }
```

`presmium build` at the root builds the site into `dist/web/`, with the documents' translations under `/<document>/<lang>/`.

Node callers can import `isWorkspaceRoot` from `@lincyaw/workspace/config` to identify a workspace without loading its service.

## The workbench (preview)

`presmium serve` runs the workbench on your machine: the live site, editing the source in the browser, managing documents and the history of changes. The routes the workbench (`@lincyaw/workbench`) uses are experimental; the command, the workspace configuration file and the Node services stay.

In the sidebar, use the plus beside a document and type the child’s title. Enter creates it and Escape cancels. The tree service creates children inside their parent’s actual folder, even when Studio opened an outer directory. A top-level document starts in `docs/`. The initial title supplies the folder name, with a numeric suffix for collisions. Rename updates the folder using the same naming rule. A top-level document stays in its enclosing directory. A child goes under its current parent, so saving the same title in Rename can repair an older misplaced child. Nested folders and assets travel with it. Document IDs stay stable and typed local links are updated. Editing a page heading or reordering the tree alone does not move files.

Studio stores undo history separately from your project's branch and staging area. When opening a workspace, Presmium skips new files that Git ignores in the project. You can still edit a document kept local by the project's `.git/info/exclude`. Saving it records its previous and current versions in local history and leaves the project exclusion in place.

## Documentation

- [Author guide](https://github.com/Lincyaw/presmium/blob/main/site/guide/locales/en/index.pmd): workspaces
- [Security and the trust model](https://github.com/Lincyaw/presmium/blob/main/SECURITY.md)

## License

Apache-2.0
