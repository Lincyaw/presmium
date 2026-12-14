import { createRoot } from 'react-dom/client'
import * as host from '@lincyaw/host'
import { docBlocks, IR_VERSION, withPublishedAssets } from '@lincyaw/kernel'
import type { IRDocument } from '@lincyaw/kernel'
import { BlockPreview, createViewer, loadDocumentParts, OverlayViewOutlet, PageViewOutlet, registerComponent, ViewerProvider } from '@lincyaw/viewer'
import { createViewerNavigation, createWebHostAdapter } from '../../packages/web/src/client/host.ts'
import { lowerDocument } from '../../packages/compiler/src/document-lowering.ts'
import PmScene from '../../packages/addon-motion/components/PmScene.tsx'
import PmMarkmap from '../../packages/addon-content/components/PmMarkmap.tsx'
import PmMedia from '../../packages/addon-content/components/PmMedia.tsx'
import PmQuiz from '../../packages/addon-classroom/components/PmQuiz.tsx'
import PmHint from '../../packages/addon-guide/components/PmHint.tsx'
import scenes from './scenes.ts'
import { loader } from './loader.ts'
import type { Payload } from './project.ts'
import '../../packages/web/src/app/base.css'
import '@lincyaw/design/block-preview.css'
import './runtime.css'

async function mount(input: Payload, port: MessagePort) {
  const { doc, mode, assets, modules } = input
  const lang = document.documentElement.lang = doc.metadata.lang ?? 'zh-CN'
  document.documentElement.classList.toggle('dark', input.dark)
  document.body.dataset.mode = mode
  const urls = new Map([...assets].map(([location, file]) => [location, URL.createObjectURL(file)]))
  for (const asset of Object.values(doc.assets)) asset.location = urls.get(asset.location) ?? ''
  const snapshot: IRDocument = {
    ir: IR_VERSION, meta: { title: doc.metadata.title, entry: 'index.pmd', lang },
    config: { plugins: doc.metadata.plugins ?? [], presmium: doc.metadata.presmium ?? {}, renderers: doc.metadata.renderers ?? {} },
    sections: lowerDocument(doc, '/index.pmd', '/', () => {}, () => {}),
    diagnostics: [], production: doc.production, productionAssets: doc.assets,
  }
  const load = loader(modules)
  for (const [name, component] of Object.entries({ PmScene, PmMarkmap, PmMedia, PmQuiz, PmHint })) registerComponent(name, component)
  for (const { block } of docBlocks(snapshot)) {
    const node = block.node
    if (node.type !== 'component') continue
    if (node.name === 'PmMedia') {
      const { src, poster, still, captions } = node.props
      const files = node.assets ??= {}
      for (const [key, file] of Object.entries({ src, poster, still })) if (typeof file === 'string') files[key] = file
      if (captions && typeof captions === 'object') for (const [lang, file] of Object.entries(captions))
        if (typeof file === 'string') files['captions.' + lang] = file
    }
    if (node.assets) {
      const { props } = withPublishedAssets(node, location => urls.get(location) ?? '')
      const original = node.props
      node.props = props
      for (const state of block.stepStates ?? []) {
        if (!state.parameters) continue
        for (const key of Object.keys(props)) if (state.parameters[key] === original[key] && props[key] !== original[key])
          delete state.parameters[key]
      }
    }
    if (!node.definition) continue
    const path = node.definition.file.slice(1)
    if (!modules.get(path)) { node.name = 'missing:' + block.id; continue }
    if (node.definition.kind === 'scene') {
      node.name = 'PmScene'
      node.props.scene = path
      for (const state of block.stepStates ?? []) if (state.parameters) delete state.parameters.scene
      scenes[path] = async () => load(path)
    } else {
      node.name = 'project:' + block.id
      try {
        const component = (await load(path))[node.definition.exportName ?? 'default']
        if (component) registerComponent(node.name, component)
      } catch { /* Viewer renders the author's fallback. */ }
    }
  }
  const viewer = createViewer(snapshot, { embedded: true, exitPresentation: () => port.postMessage({ exit: true }) })
  const shared = host.createSharedStates(doc.id)
  const dark = host.createStore(input.dark)
  const adapter = createWebHostAdapter(viewer, { lang, shared, isDark: () => dark })
  host.installHost(adapter)
  if (mode === 'present') viewer.setView('present')
  if (mode === 'read') viewer.show({ section: input.section, step: input.step })
  else viewer.go({ section: input.section, step: input.step })
  const navigation = createViewerNavigation(viewer)
  await host.startHost({ mode: 'document', config: snapshot.config.presmium, navigation, transports: shared.transports })
  await loadDocumentParts(snapshot)
  const root = document.getElementById('preview')!
  const target = [...docBlocks(snapshot)].find(({ block }) => block.id === input.block)
  createRoot(root).render(<host.HostProvider adapter={adapter}><ViewerProvider viewer={viewer}>
    {mode === 'present' ? <div className="pm-slides-page pm-document"><OverlayViewOutlet /></div> :
      target ? <BlockPreview block={target.block} section={target.section} /> :
      <PageViewOutlet sections={doc.sectionOrder} />}
  </ViewerProvider></host.HostProvider>)
  if (mode === 'block') new ResizeObserver(() => port.postMessage({ height: root.offsetHeight })).observe(root)
  viewer.position.subscribe(() => port.postMessage({ position: viewer.position.getSnapshot() }))
  port.onmessage = ({ data }) => {
    const here = viewer.position.getSnapshot()
    if (data.position && (here.section !== data.position.section || here.step !== data.position.step)) viewer.show(data.position)
    if (typeof data.dark === 'boolean') {
      document.documentElement.classList.toggle('dark', data.dark)
      dark.set(data.dark)
    }
  }
  addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') {
      event.preventDefault()
      if (event.isTrusted) port.postMessage({ draft: true })
    }
  }, true)
  port.postMessage({ ready: true })
}

// Never run project code when preview.html is visited directly or embedded with origin access.
if (window.parent !== window && window.origin === 'null') {
  parent.postMessage('presmium:viewer-ready', location.origin)
  const connect = (event: MessageEvent) => {
    if (event.source !== parent || event.origin !== location.origin || !event.ports[0]) return
    removeEventListener('message', connect)
    const port = event.ports[0]
    void mount(event.data, port).catch(error => { console.error(error); port.postMessage({ failed: true }) })
  }
  addEventListener('message', connect)
}
