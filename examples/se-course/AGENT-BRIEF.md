# Brief for a page builder

You build one or more pages of an English lecture deck made with Presmium, presented in a browser by a teacher. Quality matters: the author reviews animation, structure and on-stage interaction. Read in this order:
1. `storyboard.md` in this folder (requirements, terms, rules, your page's table). `testing-basics/scenes/space.ts` and `theme.ts` (shared data, colours, type sizes). Both are read-only.
2. For a scene: the presmium-animate skill, `references/libraries.md` ("Rules for every library" and "GSAP"). For a component: `packages/host/src/host.ts`, `shared-state.ts`, `index.ts`.
3. The accepted pages `testing-basics/components/EquivalenceGrid.tsx`, `PairwisePicker.tsx` and `scenes/strategies.ts` are the style reference: same look, same spacing, same way of moving. The entries of your page in `testing-basics/index.pmd` (steps, narration).

## Ownership
- You own exactly the files named in your task: one component plus its `.css`, or one scene. Edit nothing else: not `index.pmd`, `space.ts`, `theme.ts`, another page's file. Need another prop, duration, title or narration: say it in your report.
- No commits. No starting, stopping or restarting services. No `presmium dev`, `build` or `studio`. Nothing outside this workspace except your scratch directory.
- The service at http://127.0.0.1:4461 is shared and read-only for you: do not save, publish or edit through it. Other agents edit other files at the same time; their saves reload open pages.

## Technical
- The slide body is 857.5 x 407.3 px. Use an SVG `viewBox="0 0 160 76"` at 100% width (aspect 160/76), plus HTML overlays for buttons if useful. 1 unit = 5.36 px. Nothing a student reads is below TYPE.small (14.47 px). Title and footer belong to the slide, not to you.
- On screen only labels, keywords and numbers: no sentences from the narration, no "illustrative" or "example" notes.
- Scenes: build one timeline with `gsapScene` over all states; a state's rest frame must be right when reached directly; no SVG ids; no raw hex, only `theme.ts` roles and `--pm-color-*` tokens; works in light and dark; place beats at fractions of `durations[k]`.
- Components: `phase` is the prop from the step; stays mounted across steps. Teacher state in `useSharedState('<page>:<name>', initial, { scope: 'local' })` so the presenter window and the projected window agree. Every step must look right with no clicks, after a jump, and when arrived at backwards (no replay animation on going back). Every control is a real button or role="button" with tabIndex, a focus ring and stopPropagation on keydown for Space, Enter, arrows, Home, End while focused; PageUp/PageDown always pass (a clicker must work). A mouse click does not take focus, so the keyboard keeps moving the slide after it. Respect prefers-reduced-motion. Scope CSS under a unique prefix. The same component also shows on a web page, where no step moves it: make it usable and readable there.
- Pictures: an external picture that serves the point (a photo, a screenshot, a figure) may be used as it is; it need not be redrawn or animated. Use the ones in `testing-basics/images/` (from the original deck) with module imports, alt text and kept aspect ratio. No source, author, file name or page number anywhere on screen or in the reading text: sources live in the storyboard only. Animate only what movement explains.
- Facts, dates, numbers, names and sides (which way something lies or moves) come only from the storyboard and the shared modules; a gap is a question to the coordinator, not a choice. If you must invent an illustration (a method body), say so in your report.
- Facts come only from the storyboard and the shared modules. Anything you compute, verify with a script and report.

## Checking
Node 24: `source ~/.nvm/nvm.sh; nvm use --silent 24.22.3`, in this workspace folder
- `node node_modules/@lincyaw/presmium/bin/presmium.mjs mcp call run '{"ref":{"type":"diagnostics"},"action":"check","input":{}}'`: 0 findings. It does not verify what your page looks or behaves like.
- `node node_modules/@lincyaw/presmium/bin/presmium.mjs mcp call run '{"ref":{"type":"capture"},"action":"slides","input":{"section":"<page>","captions":false}}' --out <new folder in your scratch>`: every step at rest. Add `"steps":[k]`, `"at":[ms]` (a moment inside a step), `"appearance":"dark"`, `"arrive":"backward"`, `"measure":"<css selector>"`. Look at every PNG with the Read tool.
- **Presentation URL:** `http://127.0.0.1:4461/testing-basics/slides/?view=present&section=<page id>&step=<k>` (the `testing-basics/` page without `slides/` is the web reading page). Playwright lives in `<repository>/node_modules/.pnpm/playwright@1.64.1/node_modules/playwright`; import `playwright/index.mjs`.
- **`run capture/slides` cannot show component motion.** With `at` it returns a component's rest frame; with scenes it does show the state at that time. To see motion, go to step k-1 in Playwright, press ArrowRight and take screenshots every 100-150 ms, or record. It also runs with reduced motion and cannot click.
- **`run diagnostics/check` says nothing about what your page looks like or does.** It passed broken pages (a cut-off card, a 569 px wide scene, the placeholder). Never report it as a check of your page.
- **Every save by anyone reloads open pages**, resets in-memory shared state and can leave the browser at another step. After each `goto` check `.pm-present[data-step]` and set `window.__mark`; if the mark is gone, discard the result and say so. `ERR_NETWORK_CHANGED` and 503s come in bursts: retry. At most three windows of the service per browser (presenter, projected, web page); the fourth times out.
- **A check that has never failed proves nothing.** For each check you write, run a control that must fail (break the page on purpose) and one that must pass, and say what the number measures. Do not guess a cause; measure it. Report every value under the limit, not only the minimum. Do not report what you only read in the code as if you had seen it.
- Use your own subfolder of the scratch directory, and stop only processes you started (by PID, never by name pattern).
- Cases to cover: no clicks; jump to each step; forward, backward; dark; smallest text; overlap and clipping (measure boxes); the interaction's limits; Reset; keyboard; two windows; reduced motion.

## Report, short
1. Per step: what shows, what moves. 2. Paths of final rest-frame PNGs. 3. Checks run, checks not run. 4. Facts verified, with output. 5. Anything you would change in shared files or in your brief. 6. Pitfalls for the next course: what cost you time and how to avoid it. No claims you did not verify.
