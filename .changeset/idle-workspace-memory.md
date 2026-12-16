---
"@lincyaw/cli": patch
"@lincyaw/compiler": patch
"@lincyaw/mcp": patch
"@lincyaw/server": patch
"@lincyaw/workspace": patch
"@lincyaw/workbench": patch
"@lincyaw/web": patch
"@lincyaw/dsh": patch
---

Reduce idle memory in Studio and MCP. Defer workspace startup until the first stdio request, release idle managed services and viewer workers, and limit retained document, search and preview data.
