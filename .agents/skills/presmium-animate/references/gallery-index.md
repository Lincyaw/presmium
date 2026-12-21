# Animation gallery index (239 scenes, 14 decks, shared kits)

Single index for all reusable scenes in `gallery/`. Every entry resolves to `gallery/<group>/scenes/<name>.ts` (e.g. `gsap` `merge` → `gallery/gsap/scenes/merge.ts`, `catalog/product-ui` `cursor-zoom` → `gallery/catalog/product-ui/scenes/cursor-zoom.ts`, `lengths` `fx/gsap/odometer` → `gallery/lengths/scenes/fx/gsap/odometer.ts`). Copy imported helpers from the deck's `scenes/lib/`, `scenes/kit/` or `gallery/lengths/scenes/kit/`. For library choice and pitfalls see [Libraries](libraries.md); for topic guidance see [Scenarios](scenarios.md); for duration craft see [Lengths](lengths.md).

## 1. Scenario decks (`gallery/<deck>/index.pmd`)

Each scenario deck holds complete `index.pmd` definitions, `data.durations` and parameters (the first ten forward scenes by one-line files):

| Deck | Covers / 适用主题 |
|---|---|
| `algorithms` | Sorting, search, trees, graphs, code diff/morph/typing · 算法、数据结构与代码演示 |
| `data` | Charts, bars, rankings, distributions, hierarchies, geo, paper figure tour · 数据图表与论文原图导览 |
| `math-ml` | Calculus, linear algebra, optimization, neural nets, physics, waves · 数学、机器学习与物理 |
| `text` | Titles, captions, kinetic type, word highlight, comparisons · 标题、字幕、动态排版与文案对照 |
| `emphasis` | Callouts, spotlights, pen annotations, pulse/blur/shake · 标注、圈选、聚光灯与强调 |
| `structure` | Grids, ripples, cards, hubs, timelines, checklists, steps · 布局结构、卡片翻转与步骤组织 |
| `product` | UI flows, devices, cursors, clicks, forms, notifications, chat/AI · 产品界面、光标演示与交互 |
| `transitions` | Camera moves (push/pull/dolly/rack focus), wipes, match cuts, carry · 镜头运动、转场与跨步延续 |
| `paths-3d` | Motion paths, packets, 3D particles/materials/shadows, shaders · 路径流动、三维场景与着色器 |
| `craft` | Easings, springs, physics, stop-motion, beam prune, posterize · 缓动、弹簧与运动质感 |
| `lengths` | 1 s / 5 s / 10 s atoms & pieces + shared `kit/` · 分时长模板（1/5/10 秒）与通用工具库 |
| `films` | 30 s & 60 s product spots and paper videos composed from `lengths` · 30/60 秒成片范例 |
| `story` | Worked 2 min narrated explainer (`flow-matching`) · 完整两分钟叙事配音范例（流匹配） |
| `timeline` | Narration cues, step sync & code-beside-animation (`bubble`, `steps`) · 讲稿标记与步骤同步 |

## 2. Find an effect or scene (all 239 canonical scenes)

### Text, titles & captions · 文字、标题、动态排版与字幕
- **Reveal per char/word/line 逐字/逐词出现**: gsap `split-text`; anime `token-split`; catalog/text-captions `text-reveal`; lengths `1s/enter`, `fx/gsap/hinge-lines`
- **Typing & terminal 打字机与终端**: gsap `text-plugin`; remotion `typewriter`; catalog/data-code `code-typing`, `terminal-run`; lengths `1s/type`
- **Captions, lower-third & word highlight 字幕条/人名条/跟读高亮**: remotion `word-highlight`, `kinetic-type`, `lower-third`; catalog/text-captions `captions`, `lower-third`, `camera-caption`; catalog/motion-showcase `focus-words`; lengths `5s/kinetic`
- **Title cards & impact type 标题卡/冲击字/老虎机切换**: catalog/text-captions `title-card`, `glyph-slam`, `slot-swap`, `weight-wave`, `scramble-reveal`; remotion `spring-pop`; lengths `film/title-card`, `film/cta`, `fx/remotion/impact-slam`, `fx/remotion/pop-burst`
- **Correcting & comparing claims 划掉改写/正反对照**: catalog/text-captions `strike-replace`, `versus-cards`

### Code, algorithms & data structures · 代码、算法与数据结构
- **Code diff, morph & focus 代码差异/平滑变形/聚焦行**: catalog/data-code `code-diff`, `code-morph`, `code-focus`
- **Sorting, swapping & reordering 排序/交换/重排**: gsap `swap-arc`, `nested`; anime `bubble-swap`; motion `reorder`; remotion `swap`; lengths `1s/swap`; timeline `bubble`
- **Searching, scanning & bits 二分查找/指针扫描/二进制**: gsap `keyframes`; motion `scan`; anime `binary-set`, `hash-scramble`
- **Merging, pruning & trees 合并/剪枝/决策树/弹簧树**: gsap `merge`, `flip-fit`; motion `spring-tree`; remotion `beam-prune`; catalog/data-code `decision-tree`; d3 `tree-morph`
- **Graphs, paths & packets 图遍历/BFS/最短路/数据包**: gsap `draw-svg`, `motion-path`; anime `graph-bfs`, `packet-path`, `draw-fill`; motion `packet`, `flow`; d3 `force-path`; remotion `loop-pulse`; three `route`
- **Grids, waves & step sync 网格波纹/步骤同步**: gsap `stagger-grid`; anime `grid-ripple`; motion `ripple`; timeline `steps`; remotion `sequence-steps`, `spring-chain`

### Charts, numbers & data stories · 图表、数字与数据故事
- **Counters & odometers 数字滚动/里程表**: gsap `counter`; anime `param-counter`; motion `counter`; remotion `counter`; lengths `fx/gsap/odometer`
- **Bars, rankings & benchmarks 柱状图/动态排行/榜单突破**: motion `bars`; remotion `bar-chart`; gsap `css-vars`; d3 `bar-race`, `histogram`; lengths `5s/leaderboard`, `5s/key-result`, `10s/data-story`, `fx/d3/threshold-ignite`, `fx/d3/frontier-push`
- **Lines, axes, streams & pies 折线/坐标轴缩放/流图/饼图/环形**: d3 `axis-zoom`, `line-draw`, `stack-stream`, `pie-arcs`, `data-join`; lengths `fx/d3/comet-draw`, `fx/d3/bend-into-donut`
- **Hierarchies, spatial & geo 矩形树图/圆堆积/旭日/弦图/地理**: d3 `treemap-tiling`, `pack-zoom`, `sunburst-zoom`, `voronoi-lloyd`, `contour-density`, `quadtree-find`, `chord`, `globe`
- **Heatmaps, gauges, signals & tiles 热力图/仪表盘/示波器/瓦片图**: anime `attention-heat`; motion `heatmap`, `ring`; d3 `heatmap-scales`; catalog/motion-showcase `stat-gauge`; catalog/data-code `oscilloscope`, `tile-map`, `chart-story`
- **Paper figure tour 论文原图裁切与坐标导览**: catalog/paper-figure `figure-tour` (crop tool: `gallery/catalog/paper-figure/tools/figure.py`)

### Math, ML, physics & 3D · 数学、机器学习、物理与三维
- **Curves, drawing & morphing 曲线绘制/形变/泰勒/傅里叶**: anime `draw-curve`, `taylor-morph`; gsap `morph-svg`; motion `draw`, `morph`; remotion `path-draw`; lengths `10s/fourier`
- **Optimization, ML & neural nets 梯度下降/聚类/神经网络/注意力/流匹配**: anime `descent-canvas`, `kmeans-seeded`, `nn-sync`; motion `canvas`; gsap `seeded`; remotion `monte-carlo`; three `descent`, `clusters`; lengths `5s/attention`, `10s/method`, `film/rnn-chain`, `fx/three/neural-signal`, `fx/three/ai-orb`; story `flow-matching`
- **Linear algebra, geometry & 3D space 向量/矩阵/投影/粒子/材质光影**: three `matrix`, `projection`, `surfaces`, `lathe`, `hull`, `lorenz`, `galaxy`, `materials`, `shadows`, `hanoi`; motion `matrix`
- **Shaders & 3D figure rings 着色器/波干涉/3D 图环/样本球**: catalog/shader-3d-bg `figure-ring`, `sample-sphere`, `noise-to-marble`, `wave-interference`, `paper-grain`, `before-after`
- **Physics, oscillations & easings 抛体/重力/弹簧/缓动对比/定格**: gsap `physics`, `utils`; anime `ball-keyframes`, `wave-loop`, `easing-lanes`; motion `easings`, `spring-compare`, `cssvar`, `labels`; remotion `easing`, `freeze`, `wobble`, `posterize`; catalog/motion-showcase `pendulum-settle`, `physical-exit`, `confetti`, `stop-motion`

### Annotations, emphasis & structure · 标注、强调与信息结构
- **Pen marks, callouts & spotlights 手写圈画/批注/聚光灯/气泡/白板**: catalog/annotate-cursor `pen-annotate`, `keyword-marks`, `callout`, `spotlight`, `speech-bubble`, `sketch-checklist`, `sketch-flow`; catalog/motion-showcase `outline-callout`, `whiteboard-sketch`; lengths `fx/motion/emphasize-marker`
- **Pulse, shake, blur & glow 脉冲/抖动/模糊聚焦/光效扫边**: gsap `emphasis`; motion `emphasis`, `blur`, `pulse`; lengths `fx/motion/border-beam`, `fx/motion/tilt-glare`, `fx/anime/shockwave-lens`, `fx/gsap/comet-stroke`, `fx/gsap/morph-anticipation`
- **Cards, flips, hubs & layers 卡片翻转/中心放射/轮播/分层爆炸图**: gsap `flip-3d`; anime `flip-cards`; motion `flip`; catalog/motion-showcase `hub-spokes`, `surround`, `card-grid`, `carousel`, `checklist`; lengths `1s/replace`, `1s/loop`, `fx/motion/exploded-layers`, `fx/anime/gooey-split`

### Product UI, cursors & brand promos · 产品演示、光标操作与宣传片
- **Cursors, clicks & UI controls 光标点击/框选/Agent 操作/表单/拖拽**: catalog/annotate-cursor `click-trail`, `text-select`, `agent-cursor`; catalog/product-ui `cursor-zoom`, `settings-toggle`, `signup-form`, `context-menu`, `drag-drop`; lengths `5s/feature-click`, `fx/anime/submit-burst`
- **Devices, screens & app moments 设备框/多屏流/前后对比/聊天/AI流式**: catalog/product-ui `device-frame`, `device-splay`, `screen-flow`, `before-after`, `notification-stack`, `chat-thread`, `ai-answer`, `onboarding-stepper`, `modal-morph`, `testimonial`; lengths `5s/turntable`, `fx/remotion/device-hero`, `fx/three/glass-card`
- **Logos, brand stings & problem→solution 徽标开场/痛点方案**: lengths `5s/logo-sting`, `10s/problem-solution`, `fx/anime/neon-trace`, `fx/three/particle-logo`

### Camera moves, transitions & carry · 镜头运动、转场与跨步延续
- **Camera moves 推镜/拉镜/希区柯克变焦/移焦/摇镜/分屏**: catalog/transitions-camera `push-in`, `pull-back`, `dolly-zoom`, `rack-focus`, `zoom-through`, `pan-stations`, `split-compare`
- **Cuts & wipes 甩镜/速度剪辑/匹配剪辑/擦除/虹膜/网格转场**: catalog/transitions-camera `whip-pan`, `velocity-cut`, `match-cut`, `slide-wipe`, `fade-through`, `grid-wipe`, `iris`, `flip`; catalog/text-captions `text-match-cut`; motion `wipe`; remotion `series-transition`, `wipe`; lengths `fx/remotion/whip-pan`
- **Carry across beats 跨步延续（单对象演变）**: catalog/carry `one-dot`

## 3. Shared kits & helpers (`scenes/kit/` & `scenes/lib/`)

| Path | What it provides |
|---|---|
| `gallery/lengths/scenes/kit/frame.ts`, `atoms.ts`, `icons.ts`, `fourier.ts` | `@scope` 16:9 frame, GSAP 1 s atoms (`enter`/`replace`/`type`), icons, Fourier & Bézier fit |
| `gallery/lengths/scenes/kit/fx/{time,camera,moves,paths,sample,noise,random,trail,theme,ids,defs}.ts` | `clock(at,durations)`, `spring01`, `wobble`, `shake`, log-space camera, carry moves, `uid()`, seeded RNG, paths/trails |
| `gallery/lengths/scenes/kit/{anime,d3,motion,remotion,three}-fx.ts` | Library-specific polish helpers shared by `fx/<library>/` scenes |
| `gallery/d3/scenes/kit/{stage,fields}.ts` | Reusable D3 stage and vector/scalar field helpers |
| `gallery/catalog/<deck>/scenes/lib/*.ts` | Per-deck helpers (`paper-figure/scenes/lib/{figure,tour}.ts` for crop axes/camera/wipe; `annotate-cursor`, `data-code`, `motion-showcase`, `product-ui`, `shader-3d-bg`, `text-captions`, `transitions-camera`) |
