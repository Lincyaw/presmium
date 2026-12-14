import * as host from '@lincyaw/host'
import { docBlocks, documentBlockSection, PREVIEW_APPEARANCE_PARAM, PREVIEW_SLIDE_FIT_PARAM, withPublishedAssets } from '@lincyaw/kernel'
import { loadDocumentParts, registerComponent, slideCrowdingProblems } from '@lincyaw/viewer'
import { createViewerNavigation } from '../../packages/web/src/client/host.ts'
import { createPageApp } from '../../packages/web/src/app/page-app.ts'
import { blockPreviewReporter } from '../../packages/web/src/app/block-report.ts'
import { connectWebPreviewFrame } from '../../packages/web/src/client/preview-connect.ts'
import { siteShell } from '../../packages/web/src/domain/config.ts'
import { snapshot as compile } from './snapshot.ts'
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
import '../../packages/web/src/app/site.css'

async function mount({ doc, assets, modules, revision, directory }: Payload) {
  const params = new URLSearchParams(location.search)
  const block = params.get('presmium-block') ?? undefined
  const fit = params.get(PREVIEW_SLIDE_FIT_PARAM)
  const lang = document.documentElement.lang = doc.metadata.lang ?? 'zh-CN'
  const dark = host.createStore(params.get(PREVIEW_APPEARANCE_PARAM) === 'dark')
  const appearance = () => document.documentElement.classList.toggle('dark', dark.getSnapshot())
  dark.subscribe(appearance)
  appearance()
  const urls = new Map([...assets].map(([location, file]) => [location, URL.createObjectURL(file)]))
  for (const asset of Object.values(doc.assets)) asset.location = urls.get(asset.location) ?? ''
  const snapshot = compile(doc, revision)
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
  const config = {
    kind: 'document' as const, base: './', document: directory, lang, block, origins: [location.origin],
    site: { title: doc.metadata.title, shell: siteShell({}, lang), locales: [], links: {} },
  }
  const page = createPageApp({ config, doc: snapshot, embedded: true, components: {}, dark, ssr: false,
    slideFit: fit ? () => parent.postMessage({ type: 'presmium-slide-fit', nonce: fit, problems: slideCrowdingProblems() }, location.origin) : undefined })
  const viewer = page.viewer!
  const navigation = createViewerNavigation(viewer)
  await host.startHost({ mode: 'document', config: snapshot.config.presmium, navigation, transports: page.shared.transports })
  await loadDocumentParts(snapshot)
  const section = block && documentBlockSection(doc, block)
  if (section) viewer.go({ section, step: Math.max(0, doc.sections[section]!.stepOrder.indexOf(params.get('presmium-block-step') ?? '')) })
  const reporter = block && blockPreviewReporter(config, snapshot, viewer)
  await page.app.mount('#app')
  if (reporter) await reporter.ready()
  else if (!fit) connectWebPreviewFrame({ viewer, dark, setActive: async value => { page.active.set(value) } }, config)
  addEventListener('keydown', event => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 's') event.preventDefault()
  }, true)
}

if (window.parent !== window && window.origin === 'null') {
  const connect = (event: MessageEvent) => {
    if (event.source !== parent || event.origin !== location.origin || event.data !== 'snapshot' || !event.ports[0]) return
    removeEventListener('message', connect)
    event.ports[0].onmessage = ({ data }) => { void mount(data) }
  }
  addEventListener('message', connect)
  parent.postMessage('presmium:viewer-ready', location.origin)
}
