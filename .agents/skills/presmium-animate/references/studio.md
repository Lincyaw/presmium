# Reversible steps in Studio

Send the first meaningful picture immediately with `presmium__run({operations:[page,figure],done:false})`. Each page starts at its first stop. Append one or more `step` operations in the next call, without repeating the page or figure. Give each step a unique ID and short title. Finish with `done:true` on the last call of the whole document.

One click changes one relationship. Move the same object by ID. Keep related changes on one clock and hold the result for the presenter. Use `step.changes` for nodes and `step.edges` for connectors, both keyed by figure ID then object ID. Use `step.states` for components with declared states. Let the final picture show the conclusion even on mute. Keep the bottom area clear for captions.

Wait for each acknowledgement. If a write is uncertain, stop and inspect the current document. After a confirmed save, answer briefly.
