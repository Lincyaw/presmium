import '@lincyaw/design/design.css'
import { iconMarkup } from '@lincyaw/design'
import { prefetchPresentation, whenPresentationReady } from '@lincyaw/presmium/site'
import type { SiteContent } from '@lincyaw/presmium/site'
import './style.css'
import { pathData, shapeSeries, trace } from '../cases/fourier/scenes/epicycles.ts'
import type { Point } from '../cases/fourier/scenes/epicycles.ts'

type Locale = 'zh-CN' | 'en'
const messages = {
  'zh-CN': {
    title: '把复杂的内容讲清楚', description: 'Presmium 是开源的演示工具：同一份文稿既能用于课堂讲授，也能发布为网站或导出为视频。',
    editor: '在线编辑', nav: ['功能', '影片', '示例', 'GitHub'], mainNav: '主导航', menu: '打开菜单', closeMenu: '关闭菜单', ready: '准备就绪', start: '开始使用',
    eyebrow: '开源的演示工具', hero: '一份文稿，\n讲课、建站、出片',
    lead: '把公式、代码、数据和动画写进同一份文稿，圈出段落就能让 AI 修改。课上逐步讲解，课后发布为网站或导出为视频。',
    watch: '观看 60 秒影片', source: '打开示例文稿', sourceLabel: '一份文稿，三种用途',
    file: '转动的圆如何画出音符', sourceNote: '傅里叶级数 · 公式 · 代码 · 动画', formats: ['网站', '放映', '视频'],
    statement: '把时间留给讲解本身。', substatement: '排版、动画与发布由 Presmium 完成',
    features: [
      ['01', '圈出段落，交给 AI 修改', '在文稿中选中段落并写下批注，AI 按批注修改。每次修改都记入版本历史，可随时撤消。', 'comment'],
      ['02', '按步骤讲解', '复杂过程拆成若干步骤，每按一次前进一步，公式、数据与图形同步变化。听众没跟上时，可退回上一步重讲。', 'steps'],
      ['03', '课后可以回看', '同一份文稿可发布为网站、幻灯片与视频，听众课后能按自己的节奏重看。', 'website'],
    ],
    filmTag: '示例', filmTitle: '一堂难讲的课，从头到尾。', filmLead: '深夜，学生发来一个问题。老师圈出段落请 AI 补上动画，第二天逐步讲解，课后用同一份文稿生成网站与视频。下方播放器直接运行影片的文稿，跳到任一章节，画面立即还原到对应步骤。',
    filmHint: '60 秒 · 由文稿直接播放', filmPlay: '播放影片', filmDownload: '下载视频文件', filmSource: '打开影片中的那堂课', filmScript: '影片文稿',
    chapters: ['深夜提问', '换一种讲法', '课堂讲解', '课后'],
    galleryTag: '示例', galleryTitle: '示例库',
    galleryLead: '教程按顺序动手学；范例是完整的课程与影片；动画参考按场景收录可复用的动画。每份都能在网页中阅读，或在工作台中打开编辑。',
    galleryAll: '查看全部示例', all: '全部', count: (n: number) => `${n} 份`, pages: (n: number) => `${n} 页`, open: '打开', empty: '该类别暂无示例。', filters: '按类别筛选', children: (title: string) => `${title}之下的文稿`,
    categories: {
      tutorials: ['教程', '七课，从编辑讲义到正文、步骤、代码、配音、上课与发布，每页一个可动手的演示。'],
      cases: ['范例', '完整的课程、宣传片与论文视频，可放映，也可导出为视频。'],
      animation: ['动画参考', '按场景整理的动画：算法、数据、数学、文字、标注、产品演示、转场与三维等，可直接复用。'],
    },
    collectionTag: '本站同样由 Presmium 构建', collectionTitle: '搭建自己的网站',
    collectionLead: '首页可以自由设计，文稿逐份加入。内置课程、文档、展示三种主题，构建结果可直接部署到 GitHub Pages 等静态托管服务。',
    cards: [
      ['示例文稿', '亲手走一遍示例', '逐步观察圆一个个加入、曲线越来越接近音符的过程，也可以直接切换到放映。', '打开示例', 'document'],
      ['独立首页', '首页按需设计', '本页用 HTML、CSS 与 TypeScript 单独编写，与文稿一起由 Presmium 构建。', '在 GitHub 查看首页源码', 'website'],
      ['静态发布', '部署到自己的网址', '网站连同文稿、视频、字幕与素材一并构建，部署后即可访问。', '开始建站', 'export'],
    ],
    faqTitle: '常见问题',
    faqs: [
      ['首页必须是一份文稿吗？', '不必。首页可以用站点 JSON 组合内容区块，也可以用 HTML、CSS 与 JavaScript 自由编写；文稿仍写在 index.pmd 中。'],
      ['能把整个工作区发布为网站吗？', '可以。构建时会收集工作区内的全部文稿，为每份文稿生成独立地址与导航，并打包所用素材。'],
      ['网站能播放视频吗？', '可以。视频可以用浏览器自带的播放器播放并附加字幕，也可以像本页一样嵌入文稿的放映页直接运行。本页的影片就是一份 Presmium 文稿，可下载的视频文件也由它导出。'],
      ['已有内容，如何开始？', '先新建站点并选择主题，再把文稿放入。如需自行设计首页，将 site.landing 指向首页文件即可。'],
    ],
    cta: '下一次讲解，就用 Presmium 准备。', ctaLead: '开源免费，安装即可使用。', install: '首次使用，请先安装', copy: '复制命令', copied: '已复制',
    footer: '开源演示工具：一份文稿，讲课、建站、出片。', footerGroups: ['产品', '资源'], footerLinks: ['功能', '影片', '示例', '开始使用', 'GitHub', 'npm', '首页源码'],
    sites: [['软件工程课', '九讲软件工程课，从 PDF 讲义改写为浏览器中放映的讲座，带动画与课堂互动。英文。', ['完整网站', '英文']], ['三分钟读完一篇论文', '每篇论文一段三分钟的配音动画：问题、为何重要、方法与证据。', ['完整网站', '论文']]], appearance: '切换亮暗外观', languageLabel: 'Switch to English', language: 'EN', skip: '跳到正文',
  },
  en: {
    title: 'Make complex things clear', description: 'Write one document and present it live, publish it as a website, or export it as a video. Presmium is an open-source presentation tool.',
    editor: 'Web editor', nav: ['Features', 'Film', 'Examples', 'GitHub'], mainNav: 'Main navigation', menu: 'Open menu', closeMenu: 'Close menu', ready: 'Ready to present', start: 'Get started',
    eyebrow: 'Open-source presentation tool', hero: 'Write it once.\nPresent it anywhere.',
    lead: 'Equations, code, data and animation in one document. Mark a passage and the AI edits it. Present it step by step, then share it as a website or a video.',
    watch: 'Watch the 60-second film', source: 'Open the example', sourceLabel: 'One document, three ways to use it',
    file: 'Turning circles draw a note', sourceNote: 'Fourier series · Math · Code · Animation', formats: ['Website', 'Slides', 'Video'],
    statement: 'Spend your time on making it clear.', substatement: 'Layout, animation and publishing, taken care of',
    features: [
      ['01', 'Mark it, say what you want', 'Select a passage, leave a comment, and let the AI make the change. Every edit lands in the version history, so you can undo it.', 'comment'],
      ['02', 'One step at a time', 'Break a complex process into steps. Each click moves one step, and the equation, data and plot change together. Lost the room? Go back a step.', 'steps'],
      ['03', 'Still there afterwards', 'The same document becomes a website, slides and a video, so your audience can go through it again on their own.', 'website'],
    ],
    filmTag: 'One example', filmTitle: 'One hard lesson, start to finish.', filmLead: 'A student asks a question late at night. The teacher marks a paragraph, asks the AI for an animation, walks the class through it the next day, then shares the same document as a website and a video. The player below runs the film\'s own document: jump to any chapter and the picture returns to that step.',
    filmHint: '60 seconds · played from its document', filmPlay: 'Play the film', filmDownload: 'Download video file', filmSource: 'Open the lesson from the film', filmScript: 'The film\'s document',
    chapters: ['A question at night', 'Another way to explain', 'Presenting', 'Afterwards'],
    galleryTag: 'Examples', galleryTitle: 'Example library',
    galleryLead: 'Tutorials teach hands-on, in order; examples are complete courses and films; animation references collect reusable animations by scenario. Every one can be read on the web or opened for editing in the workbench.',
    galleryAll: 'Browse all examples', all: 'All', count: (n: number) => `${n} ${n === 1 ? 'document' : 'documents'}`, pages: (n: number) => `${n} ${n === 1 ? 'page' : 'pages'}`, open: 'Open', empty: 'No examples in this category yet.', filters: 'Filter by category', children: (title: string) => `Documents under ${title}`,
    categories: {
      tutorials: ['Tutorials', 'Seven lessons, from editing a document to content, steps, code, voiceover, presenting and publishing, one hands-on demo per page.'],
      cases: ['Examples', 'Complete courses, a product film and a paper video, ready to present or export as video.'],
      animation: ['Animation references', 'Animations by scenario: algorithms, data, mathematics, text, annotation, product demos, transitions and 3D, ready to reuse.'],
    },
    collectionTag: 'This website was made with Presmium too', collectionTitle: 'Build your own website',
    collectionLead: 'Design the homepage however you like and keep adding documents. Choose a course, docs or showcase theme, and put the result on GitHub Pages or any static host.',
    cards: [
      ['Example document', 'Walk through the same example', 'Step through as circles are added and the curve closes in on a musical note, or switch straight to the slides.', 'Open the example', 'document'],
      ['Custom homepage', 'Make the homepage your own', 'This page is plain HTML, CSS and TypeScript, built together with the documents by Presmium.', 'View the homepage source on GitHub', 'website'],
      ['Static publishing', 'Put it at your own address', 'The whole site is built with its documents, videos, captions and assets, ready to serve from your own address.', 'Create a site', 'export'],
    ],
    faqTitle: 'A few things before you begin',
    faqs: [
      ['Does the homepage have to be a document?', 'No. Compose sections in site JSON, or write it freely in HTML, CSS and JavaScript. Documents stay in index.pmd.'],
      ['Can I turn a whole workspace into a website?', 'Yes. The build collects every document in the workspace, gives each its own address, generates the navigation and bundles the assets they use.'],
      ['Can the website play video?', 'Yes. Play videos with captions in the browser\'s own player, or, as here, embed a document\'s presentation and play it live. This film is itself a Presmium document, and the downloadable video was exported from it.'],
      ['I already have material. How do I start?', 'Create a site, pick a theme and add your documents. For your own homepage, point site.landing at your homepage file.'],
    ],
    cta: 'Make your next talk with it.', ctaLead: 'Open source, free, and ready once installed.', install: 'First time? Install Presmium', copy: 'Copy command', copied: 'Copied',
    footer: 'An open-source presentation tool. Write it once, present it anywhere.', footerGroups: ['Product', 'Resources'], footerLinks: ['Features', 'The film', 'Examples', 'Get started', 'GitHub', 'npm', 'Homepage source'],
    sites: [['Software Engineering course', 'Nine lectures converted from PDF slides into talks presented in the browser, with animation and classroom interaction.', ['Full website', 'English']], ['Papers in three minutes', 'One three-minute narrated animation per paper: the problem, why it matters, the method and the evidence. In Chinese.', ['Full website', 'Papers']]], appearance: 'Switch appearance', languageLabel: '切换到中文', language: '中文', skip: 'Skip to content',
  },
} as const

const site = JSON.parse(document.getElementById('presmium-site-data')?.textContent || '{}') as Partial<SiteContent>
const base = site.base || new URL('./',document.baseURI).pathname
// The page is in English unless the visitor asks otherwise: `?lang=` first, then the choice made on this page before.
const LOCALE_KEY = 'presmium-site-locale'
const asLocale = (value: string | null | undefined): Locale | undefined => !value ? undefined : value.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en'
function remembered(): Locale | undefined {
  try { return asLocale(localStorage.getItem(LOCALE_KEY)) } catch { return undefined }
}
let locale: Locale = asLocale(new URL(location.href).searchParams.get('lang')) ?? remembered() ?? 'en'
const repoUrl = 'https://github.com/Lincyaw/presmium'
const sourceUrl = `${repoUrl}/tree/main/examples/gallery/site`
const npmUrl = 'https://www.npmjs.com/package/@lincyaw/presmium'
const docUrl = site.documents?.find(doc => doc.id === 'cases/fourier')?.href || `${base}cases/fourier/`
type SiteDocument = NonNullable<typeof site.documents>[number]
// A document's first tag that names a category files it in the example library; the rest are its topics.
const CATEGORIES = [['tutorials', '教程', 'edit'], ['cases', '范例', 'notebook'], ['animation', '动画参考', 'sparkle']] as const
type Category = typeof CATEGORIES[number][0]
// Within a category the library follows this reading order; any other document keeps the site's order after them.
const ORDER = [...['editing', 'content', 'steps', 'code', 'narration', 'classroom', 'publishing'].map(name => `tutorials/${name}`), ...['fourier', 'bubble-sort', 'animation-libraries', 'promo', 'riddle-paper'].map(name => `cases/${name}`), ...['algorithms', 'data', 'math-ml', 'text', 'emphasis', 'structure', 'product', 'transitions', 'paths-3d', 'craft', 'timeline', 'lengths', 'story', 'films'].map(name => `animation-library/${name}`)]
const rank = (doc: SiteDocument) => { const at = ORDER.indexOf(doc.id); return at === -1 ? ORDER.length : at }
const documents = (site.documents ?? []).map((doc, index) => ({ doc, index })).sort((a, b) => rank(a.doc) - rank(b.doc) || a.index - b.index).map(({ doc }) => doc)
// Two examples are whole websites of their own, built from their workspaces and published under this one; the
// library files them with the other complete examples.
const SITES = [['se-course', '范例'], ['papers', '范例']] as const
const siteEntries = (): SiteDocument[] => SITES.map(([dir, tag], i) => { const [title, description, topics] = messages[locale].sites[i]!; return { id: `site:${dir}`, title, description, href: `${base}${dir}/`, tags: [tag, ...topics] } as SiteDocument })
const allDocuments = () => [...documents, ...siteEntries()]
const categoryOf = (doc: SiteDocument) => CATEGORIES.find(([, tag]) => doc.tags?.includes(tag))?.[0]
const inCategory = (category: Category) => allDocuments().filter(doc => categoryOf(doc) === category)
const GALLERY = /^#\/examples(?:\/([a-z]+))?$/
const route = () => { const match = GALLERY.exec(location.hash); return match ? { gallery: true, category: CATEGORIES.find(([id]) => id === match[1])?.[0] } : { gallery: false, category: undefined } }
const promo = site.documents?.find(doc => doc.id === 'cases/promo')
const slidesUrl = promo?.slides ?? `${promo?.href ?? `${base}cases/promo/`}slides/`
const promoUrl = promo?.href || `${base}cases/promo/`
const command = 'presmium new my-site --type site'
// The film is played from its source: the film document's presentation with its lecture, drawn live by the browser
// at the viewer's resolution. Each chapter starts at a step of a section: the film from the studio on is one section
// whose steps are the studio, the class, the website and the video.
const CHAPTERS = [['film-question', 0, '00:00'], ['film-ask', 0, '00:13'], ['film-ask', 1, '00:29'], ['film-ask', 2, '00:41']] as const
function playFilm(section: string, step = 0) {
  const frame = document.getElementById('film-frame')!
  let live = frame.querySelector('iframe')
  if (!live) {
    live = document.createElement('iframe')
    live.className = 'film-live'
    live.title = messages[locale].filmTitle
    live.allow = 'autoplay; fullscreen'
    frame.append(live)
  }
  live.src = `${slidesUrl}?view=present&track=script&section=${section}&step=${step}&autoplay`
  live.focus()
  coverUntilReady(frame, live)
}
// The poster stays over the film until its scene is drawn and its lecture has settled, so the reader never sees the
// player loading.
let stopWatching: (() => void) | undefined
function coverUntilReady(frame: HTMLElement, live: HTMLIFrameElement) {
  const poster = frame.querySelector<HTMLElement>('.film-poster')
  if (!poster) return
  poster.dataset.cover = 'loading'
  stopWatching?.()
  stopWatching = whenPresentationReady(live, () => poster.remove(), { lecture: true })
}
// The film's files load ahead in idle time.
addEventListener('load', () => ('requestIdleCallback' in window ? requestIdleCallback(() => void prefetchPresentation(slidesUrl), { timeout: 3000 }) : setTimeout(() => void prefetchPresentation(slidesUrl), 1500)), { once: true })
const icon = (name: Parameters<typeof iconMarkup>[0]) => iconMarkup(name)
// The example lesson in miniature: the note's outline and the curves its 2, 8 and 64 largest circles draw, computed
// from the lesson's own Fourier series.
const chart = () => {
  const s = shapeSeries('note')
  const notes = [2, 8, 64].map((N, i) => {
    const place = ([x, y]: Point): Point => [60 + i * 100 + x * 100, 62 + y * 100]
    return `<path class="plot-target" stroke-dasharray="3 3" d="${pathData(s.points, place, true)}"/><path class="plot-trace" d="${pathData(trace(s, N, 400), place)}"/><text x="${60 + i * 100}" y="130" text-anchor="middle">N = ${N}</text>`
  })
  return `<svg class="fourier-plot" viewBox="0 0 320 140" aria-hidden="true">${notes.join('')}</svg>`
}
const button = (href: string, label: string, primary = false) => `<a class="pm-ui-button${primary ? ' pm-ui-button--primary' : ''}" href="${href}">${label}${icon('chevron-right')}</a>`

function render() {
  const t = messages[locale], view = route()
  document.documentElement.lang = locale
  document.title = view.gallery ? `${t.galleryTitle} · Presmium` : `Presmium · ${t.title}`
  document.querySelector('meta[name="description"]')?.setAttribute('content', t.description)
  document.getElementById('app')!.innerHTML = `
    <a class="skip pm-ui-link" href="#main">${t.skip}</a>
    <div class="ambient" aria-hidden="true"><img class="ambient-blue" src="${new URL('./assets/ambient-blue.svg', import.meta.url)}" alt=""><img class="ambient-teal" src="${new URL('./assets/ambient-teal.svg', import.meta.url)}" alt=""><img class="ambient-violet" src="${new URL('./assets/ambient-violet.svg', import.meta.url)}" alt=""></div>
    <header class="topbar"><div class="topbar-inner wrap"><a class="wordmark" href="${base}">${icon('slides')}<span>Presmium</span></a>
      <nav id="site-nav" aria-label="${t.mainNav}"><a href="#features">${t.nav[0]}</a><a href="#film">${t.nav[1]}</a><a href="#/examples"${view.gallery ? ' aria-current="page"' : ''}>${t.nav[2]}</a><a href="https://profile.aoyangfang.top/presmium/editor/?lang=${locale}">${t.editor}</a><a class="nav-external" href="${repoUrl}" target="_blank" rel="noopener">${t.nav[3]}${icon('external')}</a></nav>
      <div class="nav-actions"><button class="pm-ui-button pm-ui-button--ghost" id="language" aria-label="${t.languageLabel}">${icon('language')}<span>${t.language}</span></button><button class="pm-ui-icon-button pm-ui-icon-button--ghost" id="appearance" aria-label="${t.appearance}">${icon('contrast')}</button>${button('#start',t.start,true)}<button class="pm-ui-icon-button pm-ui-icon-button--ghost menu-button" id="menu" aria-label="${t.menu}" aria-expanded="false" aria-controls="site-nav">${icon('menu')}</button></div>
    </div></header>
    <main id="main">${view.gallery ? gallery(view.category) : home()}</main><footer><div class="footer-inner wrap"><div class="footer-brand"><a class="wordmark" href="${base}">${icon('slides')}<span>Presmium</span></a><p>${t.footer}</p></div>${[[['#features',0],['#film',1],['#/examples',2],['#start',3]],[[repoUrl,4],[npmUrl,5],[sourceUrl,6]]].map((links,g)=>`<div class="footer-group"><h2>${t.footerGroups[g]}</h2>${links.map(([href,i])=>`<a href="${href}">${t.footerLinks[i as number]}</a>`).join('')}</div>`).join('')}</div></footer>`
  bind(t)
}
function home() {
  const t = messages[locale]
  return `
      <section class="hero wrap">
        <div class="hero-copy"><p class="eyebrow">${t.eyebrow}</p><h1>${t.hero.replace('\n','<br>')}</h1><p class="lead">${t.lead.replace('\n','<br>')}</p><div class="hero-actions">${button('#film',t.watch,true)}${button(docUrl,t.source)}</div><p class="hero-note"><code>pnpm add -g @lincyaw/presmium</code></p></div>
        <div class="hero-art" role="img" aria-label="${t.sourceLabel}"><div class="document-card"><div class="window-bar"><span>index.pmd</span>${icon('document')}</div><h2>${t.file}</h2><p>${t.sourceNote}</p>${chart()}<div class="document-bottom"><span>${icon('check')} ${t.ready}</span><span>01 / 03</span></div></div><div class="output-row">${t.formats.map((f,i)=>`<div class="output-card">${icon((['website','slides','video'] as const)[i]!)}<span>${f}</span><b>0${i+1}</b></div>`).join('')}</div></div>
      </section>
      <section class="features wrap" id="features"><div class="section-heading"><p class="eyebrow">${t.substatement}</p><h2>${t.statement}</h2></div><div class="feature-grid">${t.features.map(([n,title,body,i])=>`<article><div class="feature-top"><span class="feature-icon">${icon(i as Parameters<typeof iconMarkup>[0])}</span><span>${n}</span></div><h3>${title}</h3><p>${body}</p></article>`).join('')}</div></section>
      <section class="film-section wrap" id="film"><div class="section-heading film-heading"><div><p class="eyebrow">${t.filmTag}</p><h2>${t.filmTitle}</h2></div><p>${t.filmLead}</p></div><div class="player-frame" id="film-frame"><button class="film-poster" id="film-play" aria-label="${t.filmPlay}"><img src="${base}presmium-60s-poster.jpg" alt=""><span class="film-play">${icon('play')}</span></button></div><div class="film-meta"><span>${t.filmHint}</span><div><a class="pm-ui-link" href="${base}presmium-60s.webm" download>${t.filmDownload}${icon('download')}</a><a class="pm-ui-link" href="${docUrl}">${t.filmSource}${icon('chevron-right')}</a><a class="pm-ui-link" href="${promoUrl}">${t.filmScript}${icon('chevron-right')}</a></div></div><div class="chapter-list">${t.chapters.map((c,i)=>`<button class="pm-ui-button pm-ui-button--ghost" data-section="${CHAPTERS[i]![0]}" data-step="${CHAPTERS[i]![1]}"><span>${CHAPTERS[i]![2]}</span>${c}</button>`).join('')}</div></section>
      <section class="collection wrap" id="examples"><div class="section-heading"><p class="eyebrow">${t.galleryTag}</p><h2>${t.galleryTitle}</h2><p class="section-lead">${t.galleryLead}</p></div><div class="category-grid">${CATEGORIES.filter(([id]) => inCategory(id).length).map(([id,,i])=>`<a class="category-card" href="#/examples/${id}"><div class="card-label">${icon(i)}<span>${t.count(inCategory(id).length)}</span></div><h3>${t.categories[id][0]}</h3><p>${t.categories[id][1]}</p></a>`).join('')}</div><div class="section-actions">${button('#/examples',t.galleryAll)}</div></section>
      <section class="collection wrap" id="source"><div class="section-heading"><p class="eyebrow">${t.collectionTag}</p><h2>${t.collectionTitle}</h2><p class="section-lead">${t.collectionLead}</p></div><div class="collection-grid">${t.cards.map(([tag,title,body,label,i],index)=>`<article><div class="card-label">${icon(i as Parameters<typeof iconMarkup>[0])}<span>${tag}</span></div><h3>${title}</h3><p>${body}</p><a class="pm-ui-link" href="${[docUrl,sourceUrl,'#start'][index]}">${label}${icon('chevron-right')}</a></article>`).join('')}</div></section>
      <section class="faq wrap"><h2>${t.faqTitle}</h2><div>${t.faqs.map(([q,a],i)=>`<details${i===0?' open':''}><summary>${q}${icon('plus')}</summary><p>${a}</p></details>`).join('')}</div></section>
      <section class="start wrap" id="start"><h2>${t.cta}</h2><p>${t.ctaLead}</p><div class="command"><code>${command}</code><button class="pm-ui-icon-button pm-ui-icon-button--ghost" id="copy" aria-label="${t.copy}">${icon('copy')}</button></div><span id="copy-status" role="status"></span><p class="install">${t.install} <code>pnpm add -g @lincyaw/presmium</code></p></section>
`
}
// The documents of a category as the workspace's document tree nests them (`parent`): a document whose parent is in
// the same category is listed in its parent's card, not as a card of its own.
type TreeNode = { doc: SiteDocument, children: TreeNode[] }
function treeOf(docs: SiteDocument[]): TreeNode[] {
  const nodes = new Map(docs.map(doc => [doc.id, { doc, children: [] as TreeNode[] }]))
  const roots: TreeNode[] = []
  for (const doc of docs) (doc.parent !== undefined && nodes.get(doc.parent) || { children: roots }).children.push(nodes.get(doc.id)!)
  return roots
}
// The example library: every published document filed under its category, one category at a time or all of them.
function gallery(category?: Category) {
  const t = messages[locale]
  const children = (nodes: TreeNode[], title?: string): string => nodes.length ? `<ul class="example-children"${title ? ` aria-label="${t.children(title)}"` : ''}>${nodes.map(({ doc, children: below }) => `<li><a href="${doc.href}"><span>${doc.title}</span>${doc.pages ? `<span class="example-child-meta">${t.pages(doc.pages)}</span>` : ''}</a>${children(below)}</li>`).join('')}</ul>` : ''
  const card = ({ doc, children: below }: TreeNode, index: number) => { const id = categoryOf(doc)!, topics = (doc.tags ?? []).filter(tag => !CATEGORIES.some(([, name]) => name === tag)); return `<article class="example-card"><a class="example-link" href="${doc.href}"><div class="example-thumb"><span>${t.categories[id][0]} / ${String(index + 1).padStart(2, '0')}</span>${icon(CATEGORIES.find(([key]) => key === id)![2])}</div><div class="example-body"><h3>${doc.title}</h3>${doc.description ? `<p>${doc.description}</p>` : ''}<div class="example-meta">${doc.pages ? `<span>${t.pages(doc.pages)}</span>` : ''}${topics.slice(0, 3).map(topic => `<span>${topic}</span>`).join('')}<b>${t.open}${icon('chevron-right')}</b></div></div></a>${children(below, doc.title)}</article>` }
  const group = (id: Category, heading: boolean) => { const docs = inCategory(id); return docs.length ? `<section class="example-group" aria-label="${t.categories[id][0]}">${heading ? `<div class="example-group-heading"><h2>${t.categories[id][0]}</h2><p>${t.categories[id][1]}</p></div>` : ''}<div class="example-grid">${treeOf(docs).map(card).join('')}</div></section>` : '' }
  const filters = [['', t.all, allDocuments().filter(categoryOf).length] as const, ...CATEGORIES.map(([id]) => [id, t.categories[id][0], inCategory(id).length] as const).filter(([, , n]) => n)]
  return `<section class="gallery wrap"><div class="section-heading"><p class="eyebrow">${t.galleryTag}</p><h1>${t.galleryTitle}</h1><p class="section-lead">${t.galleryLead}</p></div>
    <div class="pm-ui-segmented gallery-filters" role="group" aria-label="${t.filters}">${filters.map(([id, label, n]) => `<a class="pm-ui-segmented__option" href="#/examples${id ? `/${id}` : ''}" aria-pressed="${(category ?? '') === id}">${label}<span>${n}</span></a>`).join('')}</div>
    ${category ? group(category, false) || `<p class="section-lead">${t.empty}</p>` : CATEGORIES.map(([id]) => group(id, true)).join('')}</section>`
}
function bind(t: typeof messages[Locale]) {
  // On narrow screens the navigation folds into the menu button; choosing a link closes it again.
  const header = document.querySelector<HTMLElement>('.topbar')!, menu = document.getElementById('menu')!
  const fold = (open: boolean) => { header.toggleAttribute('data-open', open); menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? t.closeMenu : t.menu); menu.innerHTML = icon(open ? 'close' : 'menu') }
  menu.onclick = () => fold(!header.hasAttribute('data-open'))
  header.querySelectorAll('nav a').forEach(link => link.addEventListener('click', () => fold(false)))
  header.onkeydown = event => { if (event.key === 'Escape' && header.hasAttribute('data-open')) { fold(false); menu.focus() } }
  document.getElementById('appearance')!.onclick = () => document.documentElement.classList.toggle('dark')
  document.getElementById('language')!.onclick = () => {
    locale = locale === 'zh-CN' ? 'en' : 'zh-CN'
    try { localStorage.setItem(LOCALE_KEY, locale) } catch { /* the choice still holds on this visit */ }
    const url = new URL(location.href); url.searchParams.set('lang',locale); history.replaceState(null,'',url)
    render(); document.getElementById('language')!.focus()
  }
  const copy = document.getElementById('copy')
  if (copy) copy.onclick = async () => {
    try { await navigator.clipboard.writeText(command); document.getElementById('copy-status')!.textContent = t.copied }
    catch { const range = document.createRange(); range.selectNodeContents(document.querySelector('.command code')!); getSelection()?.removeAllRanges(); getSelection()?.addRange(range) }
  }
  const film = document.getElementById('film-play')
  if (film) film.onclick = () => playFilm(CHAPTERS[0][0])
  document.querySelectorAll<HTMLButtonElement>('[data-section]').forEach(button => button.onclick = () => playFilm(button.dataset.section!, Number(button.dataset.step)))
  syncMotion()
}
function syncMotion() {
  document.querySelectorAll<HTMLElement>('.ambient img').forEach(element => element.style.animationPlayState = document.hidden ? 'paused' : 'running')
}
document.addEventListener('visibilitychange',syncMotion)
// The library and the homepage share one page: switching between them renders the other view; any other anchor
// scrolls the homepage to it.
let shown = route().gallery
addEventListener('hashchange', () => {
  const view = route()
  if (view.gallery || view.gallery !== shown) { render(); scrollTo(0, 0) }
  shown = view.gallery
  if (!view.gallery && location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView()
})
document.documentElement.classList.toggle('dark',matchMedia('(prefers-color-scheme: dark)').matches)
render()
