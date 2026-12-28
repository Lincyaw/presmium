---
name: presmium-figure
description: "Draw and revise editable static/step-built figures in Presmium Studio (`PmFigure`): put shapes, text and connectors directly in index.pmd, build diagrams step by step and export each picture as SVG; also covers custom React SVG figures. Not for motion timelines (use presmium-animate). Use for SVG graphics, vector diagrams, flowcharts, architecture diagrams or 'export every step as SVG'. 画图、架构图、流程图、示意图、在工作台逐步拖动编辑图形、按步骤导出 SVG 时使用。"
---

# Step-built SVG figures

Use the [visual writing checks](../presmium-author/references/writing.md#let-the-layout-tell-the-story). Show structure with proximity and alignment. Use boundaries only for meaningful containment and reserve callouts for the decisive difference.

Use the built-in **PmFigure** for diagrams people will edit in Studio. Each displayed step has its own still picture. The web page, slides and standalone SVG exports share the drawing. A notebook embeds the last visible picture as an SVG attachment. For motion design and timelines see `presmium-animate`. For a bespoke drawing that needs curves, image assets or a charting library, see [Custom SVG](#2-custom-svg).

In the [compact Studio tools](references/studio.md), send `page` and `figure` first. Append `step` with `changes` for nodes and `edges` for connections, keyed by figure ID then object ID. Each batch renders without a separate preview.

With the full MCP tools, [stream a page into the document](../presmium-author/references/assistance.md#streaming-pages) with `run document/stream`. Start with `page` and `component` using `definitionId:"presmium.figure"` and parameters `name`, `title`, `nodes` and optional `edges`. The `figure` shortcut supplies the name from the block ID. Send `step` with changed node properties. Revise a generated step with `component.update`. Each step preserves the shape IDs and produces an editable picture. End the turn with `done:true` to save it as one undoable change.

## 1. Editable figures

Give each step a short ID and decide what it shows. In Studio, type `/figure` or `/图形`, choose **Figure** and then **Edit Figure**. Pick a thumbnail in **Steps**. Drag an object to move it, drag any corner to resize it, or double-click to edit its text. Use **Objects** to find overlapping objects and connections and **Object Properties** to adjust them. On smaller screens, open **Steps and Objects** from the toolbar. Changes save to the displayed step. Undo and Redo in the canvas apply to that step.

For manual editing of `index.pmd` outside Studio, read the [complete three-step example](references/editable/index.pmd). Reuse its definition including its public parameter schema, or create one with `figureDefinition(id)` from `@lincyaw/kernel`. The implementation is `{"type":"plugin","plugin":"presmium.figure","name":"PmFigure"}`. No project code or extra plugin installation is needed. Give the component block a unique export `name` and an accessible `title` in its parameters. Put the block ID in the page's children and each step in its stepOrder. Save full `nodes` and `edges` maps in each visible step's visual, for example

```json
{
  "blockId": "pipeline-figure",
  "visible": true,
  "parameters": {
    "nodes": {
      "input": { "type": "rect", "label": "Input", "x": 240, "y": 216, "width": 180, "height": 84 },
      "model": { "type": "trapezoid", "label": "Encoder", "x": 660, "y": 216, "width": 220, "height": 104, "color": "ok" }
    },
    "edges": { "encode": { "from": "input", "to": "model" } }
  }
}
```

- Use stable keys for the same objects across pictures. The 960 × 432 canvas uses centre coordinates. Keep every object inside it. The minimum width and height are 24. Use `rect`, `ellipse`, `diamond`, `trapezoid` and `text` for generic diagrams. For software systems use `person`, `client`, `gateway`, `service`, `queue`, `cache`, `database`, `repository` and `artifact`. The animation props `seat` and `ticket` depict physical objects. Use line breaks in labels. Optional `fontSize` is 8–96, default 26. Set `border` to `solid`, `dashed` or `none`.
- Choose `accent`, `muted`, `ok`, `warn` or `danger` for `color` on a node or edge. Each edge connects two distinct existing object IDs. Endpoints follow the shapes. Arrows are on by default. Set `arrow` to false for a line or `dashed` to true for dashes. Remove attached edges with a deleted object.
- For editable paper mechanisms use separate `specification`, `agent`, `code`, `patch`, `input`, `assertion` and `counterexample` objects. Use `test`, `validator` or `verdict` with `status` set to `pending`, `pass`, `fail` or `unknown`. A square test with an empty label works as a matrix cell. Give equal-width `bar` objects a `fraction` from 0 to 1, computed from the supplied measurements. Keep units in the label. Separate `evidence` from `claim` and use `masked` on either for a reversible visual mask. The label remains in the document.
- People and AI edit the **same fields**. Read the latest step and preserve manual placements, styles, other pictures and any motion code outside the requested change. Keep all data in `index.pmd`. Do not generate an extra layout file, an edit overlay, or a static fallback for this component.
- With MCP, read the step and pass its source back with the change. For example, to change only the encoder label in the bundled example, use

```js
const step = await read({ ref: { type: "step", document, id: "encode-image" } })
await edit({
  ref: { type: "component", document, source: step.source },
  action: "updateStep",
  input: { blockId: "pipeline-figure", stepId: "encode-image",
    changes: [{ op: "set", path: ["nodes", "visual", "label"], value: "Visual encoder" }] }
})
```

The step action preserves later inherited pictures. On a version conflict, reread the current step and recheck the intended change. If working directly on files, resolve inherited parameters first and preserve dependent pictures. Verify the changed step and its neighbours, then follow [Look, then export](#4-look-then-export).

## 2. Custom SVG

A custom React component controls its own drawing. Studio can preview and export it. To make a custom diagram draggable, recreate its editable objects as a PmFigure with the author's agreement. Keep existing animations and custom implementations intact when editing their pictures or code.

Put it in a project file such as `figures/Pipeline.tsx`. Read the current state with `useStepScope()` from `@lincyaw/host` and draw from it:

```tsx
import { useStepScope } from '@lincyaw/host'
import './figure.css'

const ORDER = ['input', 'model', 'output', 'focus'] as const

export default function Pipeline({ title = 'Pipeline' }: { title?: string }) {
  const state = (useStepScope().state ?? 'focus') as typeof ORDER[number]
  const shown = ORDER.indexOf(state)
  return (
    <svg data-figure="pipeline" className="figure" viewBox="0 0 600 160" role="img" aria-label={title}>
      {shown >= 0 && <rect x="20" y="50" width="160" height="60" rx="10" />}
      {shown >= 1 && <rect x="220" y="50" width="160" height="60" rx="10" className={state === 'focus' ? 'is-focus' : undefined} />}
      {/* … one element group per picture */}
    </svg>
  )
}
```

Rules:

- The root element is one `<svg>` with `data-figure="<name>"` and a `viewBox`. The name becomes the file name; use lowercase words with hyphens, unique in the document. A figure without `data-figure` is not exported.
- Without a state (the reading page shows the whole figure) draw the last picture.
- Draw elements only from the state; add an element by rendering it, remove it by not rendering it. Change a look by changing a class or attribute.
- Style with a CSS file next to the component and the design tokens (`var(--pm-color-accent)`, `var(--pm-color-ink)`, `var(--pm-color-line-strong)`, `var(--pm-color-bg)`, `var(--pm-color-accent-soft)`, `var(--pm-font-sans)`). The export resolves them to plain colors; `--dark` exports the dark palette.
- Text stays text in the SVG. The file names the font but does not embed it; where the font is missing, the viewer substitutes one. Leave room in boxes for that.
- Pictures (`<image href>`) are embedded into the file as data.
- Give `<marker>`, gradient and pattern IDs a prefix of the figure's name, since several figures share one page.
- Do not give the definition a static `fallback`: the print page that the export reads shows a component's fallback instead of the component.

## 3. Register a custom component in the document

In `index.pmd`, add a definition, a component block that uses it, and one step per picture that sets the block's state. The complete working document is in [references/custom/index.pmd](references/custom/index.pmd), its component in [references/custom/figures/Pipeline.tsx](references/custom/figures/Pipeline.tsx):

```json
"definitions": {
  "pipeline-definition": {
    "id": "pipeline-definition", "kind": "component", "schemaVersion": 1,
    "implementation": { "type": "file", "path": "figures/Pipeline.tsx" },
    "parameterSchema": { "type": "object", "properties": { "title": { "type": "string", "title": "Title" } } },
    "states": [{ "id": "input" }, { "id": "model" }, { "id": "output" }, { "id": "focus" }]
  }
},
"blocks": {
  "pipeline-figure": { "id": "pipeline-figure", "type": "component", "definitionId": "pipeline-definition", "parameters": { "title": "Tokens to logits" } }
},
"steps": {
  "pipeline-input": { "id": "pipeline-input", "sectionId": "pipeline", "visuals": [{ "blockId": "pipeline-figure", "visible": true, "state": "input" }], "narrationIds": [] }
}
```

The section lists the steps in order in `stepOrder` and the block in `children`. IDs are unique across the whole document: a definition cannot share its ID with a section. Values that differ per picture (a number, a label) can go in the visual's `parameters`; the component receives them as props.

Run `presmium check` and fix every error before exporting.

## 4. Look, then export

Preview with `presmium dev` and step through the slides forward and backward; each step must show its picture. Then export from the document folder (set up once: `pnpm add -D @lincyaw/addon-publish playwright-chromium` and `pnpm exec playwright install chromium`):

```sh
pnpm exec presmium-export --format svg --output figures-out
```

It writes, for each figure, `<name>-1.svg`, `<name>-2.svg`, … one per step that changes it (a step that leaves the figure as it was writes no new file), or `<name>.svg` when it never changes. Every `.svg` file already in that folder is removed first, so export into a folder of its own. `--range 2,4-5` limits the export to those slides, `--dark` uses the dark palette. In the studio, **Export → Figures as SVG** makes the same files.

The export fails with "the slides draw no figure" when no `<svg data-figure>` was drawn: check the attribute, and that the definition has no `fallback`.

Afterwards open a few of the files on their own (in a browser tab, not inside the slides) and check that every picture is complete and that text fits its boxes.
