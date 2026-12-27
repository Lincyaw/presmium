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
import { CONTENT_ID, mediaAssets } from '../../packages/addon-content/src/domain/index.ts'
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
    const media = node.plugin === CONTENT_ID && node.name === 'PmMedia'
    if (media) node.assets = mediaAssets(node.props)
    if (node.assets) {
      const publish = (location: string) => urls.get(location) ?? ''
      const { props } = withPublishedAssets(node, publish)
      for (const state of block.stepStates ?? []) {
        if (!state.parameters) continue
        if (media) {
          state.assets = mediaAssets(state.parameters)
          state.parameters = withPublishedAssets({ ...node, props: state.parameters, assets: state.assets }, publish).props
        } else for (const key of Object.keys(props)) {
          if (state.parameters[key] === node.props[key] && props[key] !== node.props[key]) delete state.parameters[key]
        }
      }
      node.props = props
    }
    if (!node.definition) continue
    const path = node.definition.file.slice(1)
    if (!modules.get(path)) { node.name = 'missing:' + block.id; continue }
    if (node.definition.kind === 'scene') {
      node.props.scene = path
      scenes[path] = async () => load(path)
    } else {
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
