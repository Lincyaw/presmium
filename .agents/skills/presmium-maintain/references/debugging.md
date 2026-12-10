# Debugging the studio and measuring performance

The procedure and the evidence fields are in `docs/debugging.md`. This file keeps the order of work and the
rules for judging evidence.

## Start from the running service

Read the `pnpm studio` terminal first: stderr forwards the workspace service log, and startup prints the
persistent log path (default `~/.local/state/presmium/studio/presmium-studio-<hash>.log`, following
`XDG_STATE_HOME`). Align lines by `[preview N]` or `[job]` (`docs/studio.md` 11.2).

- A backend preview `ready` only means the address is ready; the browser may still be loading or in the
  handshake.
- Separate CLI initialization, backend address readiness and browser usability. Read the browser's
  `data-pm-startup-ready-ms` on the document root for the final document-list handoff; it excludes
  earlier native/backend startup. Compare cold and warm opens separately. Verify new-user Welcome,
  retry/details on early failure, no-script escape and keyboard isolation as well as ordinary reload.
- dsh output is only in the log file and contains the login token; never copy tokens or cookies into a report.
- On `dsh web authentication required`, tell 401 (authentication) from 403 (Host/Origin) and use the
  current full launch URL (`docs/debugging.md` section 2).
- Root-window errors and failed workspace requests appear as `presmium.workbench.error` and
  `presmium.workbench.request` in the diagnostic snapshot. Do not add a global fetch wrapper.
- `EACCES` on `packages/dsh/build/dist/client.json` or `client.js` in a shared checkout is a permission
  problem of the generated client, not a browser cache issue.
- LAN HTTP editing must work without `crypto.randomUUID` or `crypto.subtle`. Use the shared UUID and
  workbench SHA-256 helpers for drafts, agent receipts and media fingerprints. Verify a committed draft
  can be read and recovered on an actual non-loopback HTTP origin; shell startup alone does not cover it.
- Requests stuck across tabs: compare with an independent same-cookie Node request; a browser
  request-created event does not prove the server received it (`docs/debugging.md` section 3). Never weaken
  the source actor guards to get past it.
- For a missing import, verify recovery after creating its file or installing an already-declared dependency,
  without editing the importing source. Also check directory entries and package subpaths. Failed code bundles
  recheck missing imports with Vite's public resolver under the same build conditions; they never scan package trees.
- For TypeScript configuration changes, verify the cached bundle changes after editing an inherited JSONC or
  package config, including configs nearest to imported modules. Repeat with a cold bundle and compare the output.
  For plugin installation or repair, compile again with the same compiler instance and confirm its loading diagnostic clears.
- Source saves and batch transactions share text validation. Check that a rejected binary path or null byte leaves
  both the original bytes and editing history unchanged, then save and reopen ordinary UTF-8 text.
- Profile history with both a short sequence and thousands of real Git commits including undo and redo.
  Compare complete answers, abbreviated revision IDs, document ownership and operation boundaries; confirm saves
  and undo/redo retain their targets after later external commits and leave the project HEAD unchanged.

## Collect evidence with `pnpm debug:studio`

1. Read the service log. Through an agent connected to the workspace, read
   `presmium://diagnostics?document=<document directory>` and call `read` on `window/runtime` and `presentation/outputs`
   (`presmium__` prefix in dsh). No window feedback means no browser was observed, not that the page is
   healthy.
2. Reproduce in an isolated copy: `pnpm debug:studio [<workspace>] --document <document directory>`
   (default: a fresh copy of `examples/gallery`). It uses its own state, ports and Chromium and leaves
   the original alone.
3. Read `summary.json` in the output directory (default `.presmium/debug/<time>/`, `--output <new dir>`),
   then `events.jsonl` for the failing step. Do not stop at the exit code.
4. Narrow with `--views` (default `document,present,document`), `--timeout <ms>` (default 45000) and
   `--headed`; `pnpm debug:studio --help` lists the options.

Rules for judging:

- Every switch waits for real content: sections in Document, `.pm-slide` in Present, the lecture player
  when configured.
- When the problem only happens in the author's tab, check that tab's console and network too.
- Keep a baseline before the fix and rerun with the same document, views, timeout and load after it.
- For lecture playback, verify that the active audio element has playable data and its media time advances. A moving
  player timestamp or HTTP 200 for an audio file does not prove sound played. Check a cold load, a later clip and a
  jump; the timeline must hold while the active audio is loading or buffering. A direct `?view=lecture` link with a
  single track opens that track's player; multiple tracks keep their chooser. Pages publishes `/build-info.json`
  with the checked-out commit and source CLI version for deployment diagnosis.
  The lecture preloads a 30-second window of audio and pictures, with at most four audio files selected for preload.
  Both current audio (two seconds of playable data, or the rest of a shorter clip) and the current picture must be
  ready before future audio and pictures warm. The shared step clock waits for the player's actual current page.
  Check that future resources load before Play, and that a previously finished clip plays again after
  seeking back. Server audio uses native media URLs with document and production identities, supports Range/206 and
  stops loading on disposal; check paths containing literal `%XX` too. Capture and export still await all pictures.
  For load comparisons keep compression, cache and bandwidth identical; record first ready picture, usable player
  and advancing native media time after Play separately.
  Compare the same audio alone with the complete page before attributing a long transfer to the network. Inspect
  `loadedmetadata`, `buffered` and the final byte: some files only become playable after a full download despite
  the two-second threshold. Check actual image URLs and sizes too; both imported images and static relative
  `new URL(..., import.meta.url)` assets must reach the shared WebP encoder and participate in bundle invalidation.
  Published Opus clips have an optional `playbackMedia` fast-start M4A: compare packet identity and timeline bounds,
  verify playable data before the final byte, and check legacy Ogg playback too. Private server media keeps its original
  version-bound resource path. A deep link must mount its selected page first; its picture hints follow only that
  page's static dependencies and start after the framework load to avoid delaying the first visible page.
- After an upgrade, compare the desktop/CLI version with the service state's captured `version`, not only the app's
  bundle metadata. A newer launcher must hand over an older host before reuse. Verify an existing stdio client survives
  the switch, an active execution finishes, asynchronous plugin cleanup releases the lease before replacement, and no
  business request is replayed. Unversioned legacy hosts use authenticated graceful process shutdown.
- For freezes during external agent edits, start a separate MCP client before opening the document and keep editing through startup. Compare direct file writes with MCP edits, sample the browser main thread, and verify target decorations appear and clear while the editor continues to respond.
- After an upgrade, verify on the author's actual workspace copy (old `@lincyaw/slidev-addon-*` imports map
  to `@lincyaw/addon-*`). Never delete their copy, rewrite their sources or externalize modules to pass.

## Performance changes

Follow `docs/architecture.md` 1.1 (budgets, cache limits). The goal is 100 ms from an edit or switch to the
visible result.

- Record cold start, edit-to-compile and save-to-preview; separate CPU time from waiting. Compare before
  and after alternately under the same load; IR, numbering and source lines stay unchanged. Never drop
  validation to reach the goal.
- Measure with one worker and the default resource budget; report the real system load. A small document or
  the best round does not prove every case.
- For video export, run `node scripts/bench-lecture-export.mjs <document> --start-ms <time> --frames 60 --rounds 2 --output <file>.json`.
  It builds an isolated static lecture without generating speech. Compare step advancement, font readiness and
  ordinary versus fast lossless PNG capture separately, alternating capture order at identical frame times.
  Check decoded RGBA equality on animated formulas, page boundaries and original figures with captions, then
  measure a real encoded export as well. Keep resolution, frame rate and encoder settings unchanged. Never
  benchmark by starting a second export in the active document's fixed export directory. Each benchmark round
  needs a fresh browser context: lecture advancement is forward-only and two players in one context share
  position broadcasts. Do not remove scene readiness or frame barriers to improve a timing number.
  Contact-sheet decoding and tiling must use asynchronous child processes so MCP and the app remain responsive
  after the frame counter reaches its total. Check event-loop responsiveness, cancellation and temporary-frame
  cleanup on an actual video; the resulting sheet must keep its original pixels and labels.
- Preview loading: Vite dependency pre-bundling finishes in one round (`DEBUG=vite:deps` shows no "new
  dependencies found").
- Consecutive saves cancel the old compile and publish only the latest result.
- Do not implement "compiled preview" as rebuilding the whole site per edit; check repeated loading and
  module transformation before proposing a framework switch.

`node scripts/bench-workbench-preview.mjs <output>.json --rounds 3` times first opens and returns in one
isolated workbench (`--example` for the example's documents). Keep address request, iframe load and compile
time apart. It opens the source editor from the sidebar tree, then starts the presentation; editor readiness,
presentation readiness and actual click-to-ready timings are separate fields. For cache work compare the recorded
frame instances as well as requests: inline editor previews may finish loading during a presentation action.
Check that the presentation iframe and `window` are reused, a return loads no new scripts for that frame,
paused documents stop, at most two frames stay loaded per panel, and packages without both `restartable`
declarations are destroyed instead (`docs/architecture.md` 1.1). When the owner asks for tests:
`e2e/preview-cache.spec.ts`, and `pnpm exec playwright test e2e/perf.spec.ts --no-deps`.

For document code cache changes, compare checking, preview and static build with different shared-module
sets: unused additions/removals reuse the same artifact; a queried import becoming external or bundled,
or changing its legacy/canonical mapping, rebuilds it. Include failed-part probes: a missing import later
supplied as an external must recover without a local package install. Verify that comment-only source
edits install a current manifest and the following lookup hits it.
