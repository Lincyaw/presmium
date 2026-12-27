# Drawing in the open document

Call `presmium__run` now with the opening picture. The first stop is the page itself. Use one `figure` with a short accessible title, stable node IDs and centered positions on a 960 × 432 canvas. Keep the entire node inside the canvas. Give names enough width. Use `person` for people, `seat` for seating, `ticket` for passes and `database` for stored records. Reserve `actor` for a cartoon character.

Use real connections between IDs. Append a stop to the open page with `{"op":"step","id":"send","title":"Submit","edges":{"flow":{"submit":{"from":"client","to":"api"}}}}` where `flow` is the figure ID. Replace a connection with the same ID, remove it with `null`. To move a node use `changes: {flow: {client: {x: 280}}}`. To introduce one on this step, supply all six fields `type,x,y,width,height,label`. Draw time from left to right. Avoid overlapping labels and lines through unrelated nodes.

Set `done:true` only on the last batch. A saved receipt ends the task. For an unfamiliar field use `presmium__find({variant:"figure",schema:true})`. The separate `presmium.paper.figure` template illustrates a paper detail.
