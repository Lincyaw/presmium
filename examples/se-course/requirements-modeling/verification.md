# Verification — Requirements & Modeling

Verified on 2026-12-02 with Chromium. This is a 25-page, 90-step English lecture based on the supplied 64-page PDF. Source-page mapping and review decisions are in `storyboard.md`.

- Document check: zero errors, warnings or information findings; web and slides built successfully.
- Layout: all 90 states at 1280×720, 1920×1080, 1366×768, 1024×768 and 1600×900; zero errors/warnings. All states also checked dark at 1280×720 and 640×480. After the final edits, the affected 6 pages/21 states were rechecked in all five sizes and both dark sizes: zero errors/warnings, minimum fit 0.987395.
- Interaction layout: all 5 identifier phases at 1280×720 and 640×480, including controls clicked; zero errors/warnings. All seven original tokens produced the source's classifications; Reset synchronized to a second presentation window. Enter/Space consumed input, focused arrows stayed in the control, and PageDown advanced the presentation. Reading mode remained usable with no outer-page horizontal scrolling in light/dark at both widths.
- Transitions: two rounds covering all 89 forward step changes, including page boundaries; zero errors and no unchecked changes in either round. The project checker was run in three independent page groups. Each observation lasted the target state's declared duration plus 400 ms (1.8 s for the manually controlled component), covering the whole authored animation.
- Reverse arrival: all 89 states with a following state compared against direct arrival. Visible text, bounding geometry (rounded to 0.001 px), fill/stroke colors and visibility agreed. Some PNGs differed at small antialiased edges; image byte equality was not used as a requirement.
- Independent code review: no remaining blocker/major. Five source-cost rows sum to 100; 19/20=95%; seven identifier examples agree; 3,906 short strings agree with the identifier rule.
- Independent visual review: 180 light/dark rest frames, full narration, and timed samples of the core explanations. Reported symbol/terminology issues were fixed. Final targeted review found no unresolved issue. Motion samples cover the full operation at 400 ms intervals; this does not rule out every shorter flash.
- Exports: PowerPoint and PDF each contain 90 steps. PowerPoint includes 90 notes pages. The built-in full-deck print path produced missing scenes even after removing prose fallbacks. Delivery files instead use all 90 verified browser presentation canvases, with one image per slide and the corresponding step narration as notes. The PDF has an image on every page; the PPTX has 90 embedded images and 90 notes pages. Both were opened by inspecting their actual page images and package contents.
- Structural checks: layering and design-token checks passed. No new tests were written; no test suite, full demo build, full e2e, `pnpm test` or `pnpm verify` was run.

Not checked: Firefox/Safari, touch hardware, screen readers, a physical projector/clicker, or the files in the native PowerPoint application. No speech was synthesized and no audio/video was produced.

Reproducible source and outputs: `index.pmd` plus its referenced scene/component files; use the commands in `README.md`. Local review artifacts are in the ignored `.presmium/requirements-modeling-work/` directory.
