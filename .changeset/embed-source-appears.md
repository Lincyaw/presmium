---
"@lincyaw/compiler": patch
"@lincyaw/workspace": patch
"@lincyaw/mcp": patch
---

A synced block whose source document is added after the workspace service started now shows that document as soon as it appears, and follows every later edit to it. A compilation records the document IDs its references and synced blocks did not find (`Compilation.inputs.documents`), the workspace service compiles those documents again when the document tree changes, and the single-document MCP no longer keeps such a compilation. A file watch alone could not see this: the source document had no file to watch.
