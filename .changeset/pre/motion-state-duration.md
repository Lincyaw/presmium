---
"@lincyaw/addon-motion": patch
"@lincyaw/skills": patch
---

Motion scenes take their playback pace from the document: `metadata.presmium["presmium.motion"].stateDuration` (`"1s"`, `800`), inherited down the document tree, plays every state into that length while the timeline keeps the definition's `data.durations`, so no beat is cut. `presmium check` warns about a value that is not a positive duration.
