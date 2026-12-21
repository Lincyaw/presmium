# @lincyaw/viewer

Presmium's IR runtime: renders compiled documents in the browser with React, in pluggable runtime views (the document, scrollytelling, the present view, the presenter view), and applies live updates without reloading. The web form and the slides are both this runtime: a slide is a section on a canvas of a fixed size, scaled as a whole. Runnable code blocks can be edited in place before they run (CodeMirror 6, loaded the first time a block is edited).

Part of [Presmium](https://github.com/Lincyaw/presmium), which compiles canonical index.pmd teaching documents into web pages, slides, Jupyter notebooks and narrated playback.

## Install

The web renderer `@lincyaw/web` brings it. Plugins that extend it declare it as a peer dependency (`"@lincyaw/viewer": "^1.0.0"`).

## Live captions

Open **Caption Settings** beside the captions toggle in the presentation bar. Drag the sliders to adjust text size (70–160%), maximum width (40–100%) and maximum height (5–10%). The outline previews the limits on the fitted slide. The check mark or Escape returns to the presentation controls. Reset restores the document's text size, 89% width and 10% height.

Both step captions and timed captions stay inside the bottom tenth of the slide. The viewer limits text size to fit at least one line. Scroll inside a long caption to read the rest. Each new caption starts at the top. Settings stay in the current browser tab for this document and leave video exports unchanged.

## Viewer plugins

A plugin's `src/client/viewer.ts` exports a `ViewerPlugin`, which registers views, node renderers, components, actions and layers. A layer's `scope` puts it over the window (`viewport`, the default), over the view (`view`), on each slide (`slide`, in the canvas's coordinates, its props also giving the slide's `section` and `step`) or in the presentation bar (`bar`):

```ts
import type { ViewerPlugin } from '@lincyaw/viewer'

const plugin: ViewerPlugin = (ctx) => {
  ctx.registerAction({ id: 'my.next', keys: ['n'], run: viewer => viewer.next() })
}
export default plugin
```

Author editing lives in one native BlockNote document editor in the workbench. It saves normalized `index.pmd` through document-version transactions. The viewer remains a runtime snapshot consumer; independent readers and presentations do not load the authoring editor. React extensions subscribe to public viewer stores with `useStore(viewer.position)` or `useStore(viewer.doc)`.

## Documentation

- [Plugin guide](https://github.com/Lincyaw/presmium/blob/main/site/plugins/locales/en/index.pmd)

## License

Apache-2.0
