---
"@lincyaw/workspace": patch
---

Speed up document history reads by batching Git tree queries within bounded responses and reusing directory resolution during each request, while preserving historical document checks and undo/redo behavior.
