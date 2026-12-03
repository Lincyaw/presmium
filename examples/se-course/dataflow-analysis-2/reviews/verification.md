# Dataflow Analysis 2 verification

Verified on 2026-12-03: 20 pages, 74 steps, English narration, reading explanations, nineteen animated scenes and one classroom solver. The final editable source SHA-256 is `6b9ba8f43cd04835061ee2e965e6ebdadc01e7aba8fc82ef0cabebf5fd21ba3f`.

| Area | Observed result |
|---|---|
| Document and compilation | `presmium check` has zero errors, warnings and information findings; web and slides build successfully. Layering check passes. |
| Source facts | D1–D8, all CFG edges and all gen/kill sets checked against the PDF. Four outgoing snapshots agree with source pp49,70,88,106–107. 5120 adjacent-set comparisons preserve monotonicity. Stabilization occurs at the fifteenth block visit, after the third complete sweep. |
| Layout | All 74 states checked at 1280×720, 1920×1080, 1366×768, 1024×768 and 1600×900. Zero errors or small-type warnings. Every changed layout was rechecked at the same five sizes. All twenty headings measure one line. |
| Forward changes | Two full passes cover all 73 forward boundaries, including page boundaries. The first exposed two duplicate-label overlaps during union; the affected pages were repaired and checked twice again. Final repaired-scope passes report zero errors and zero unchecked changes. |
| Direct and backward | 74 direct/backward SVG-and-control state comparisons agree. The last state of the document has no later state to return from, so its tool explicitly uses direct arrival; 73 genuine backward arrivals remain. The final shortened recap heading received its own layout and backward checks. |
| Rest and timed pictures | Native retained captures contain all 74 states in both light and dark, plus 57 timed samples for transfer, union, back-edge propagation, first-pass calculation, growth and undefined-use propagation. All twelve final capture groups identify the same source and code bundle. |
| Reading layout | Solver page captured and inspected at widths 1280 and 390 in light and dark. The narrow reading page presents the solver as a readable table with public host buttons. |
| Classroom solver | Two windows stay synchronized after Next block and Next pass. Keyboard Space activates a focused control; focused arrows stay within the control; PageDown advances the presentation. Reset restores the current step's baseline. Fifteen visits reach stability and disable advance controls. A reloaded second window joins the final state. No browser page errors observed. |
| Independent review | Separate code reviewer approved the final implementation. A fresh reader reviewed all narration, 74 rest frames and 57 timed samples, reconstructed the three sweeps and correctly explained why B3 gains only D6 in pass 2. All five cold-read findings were closed after revised captures. |
| PowerPoint and PDF | Final PowerPoint contains 74 slides, 74 pictures and 74 nonempty speaker-note parts. PDF contains 74 pages with one picture each. Both derive from actual final native presentation pictures; source fingerprint matches. PDF pages 1,26,35,51,74 were reopened, with representative pages inspected visually. |

The native PPTX draft used scene fallback paragraphs rather than the animated scene pictures. It was rejected as a delivery artifact. The delivered files instead use the verified presentation pictures and the canonical step narration. PPTX/PDF are static step pictures; the browser presentation retains continuous movement and the solver controls.

The explanatory-motion review used timed samples and the actual browser transition checker. It did not review a continuous narrated film. No voice synthesis, lecture video, repository test suite, Firefox/WebKit, touch device, screen reader, physical projector or hardware clicker was tested.

Production choices and the closed findings are recorded in [the storyboard](../storyboard.md). The persistent claim and delivery state are in [the progress record](../../progress/dataflow-analysis-2.json).
