---
"@lincyaw/cli": patch
"@lincyaw/workspace": patch
---

Defer command-specific service dependencies so checking, reading IR and building a single document can start without loading the workspace service.
