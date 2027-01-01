import { mkdir, readFile, rm } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { join } from 'node:path'
import { blockText, sectionNarration, stepScript } from '@lincyaw/kernel'
import type { ExportContext, Exporter, IRDocument, IRSection, PresmiumNodePlugin } from '@lincyaw/kernel'
import { playwrightChromium } from '@lincyaw/kernel/node'
import { printSlides, slidesRenderer } from '@lincyaw/web/slides'
import type { PrintingChromium, PrintOptions } from '@lincyaw/web/slides'
import PptxGenJS from 'pptxgenjs'
import { drawSlides } from './pptx.ts'

const { version } = createRequire(import.meta.url)('../../package.json') as { version: string }

// PowerPoint measures a slide in inches, at 96 pixels each.
const PIXELS_PER_INCH = 96
const PICTURES = '.pictures'

/** Whether the document has the slides form: its configuration names it, or names no renderer. */
function hasSlides(doc: IRDocument): boolean {
  const named = Object.keys(doc.config.renderers)
  return named.length === 0 || named.includes('slides')
}

/**
 * What the one who asked chose (`presmium-export`'s flags): `steps`, a page for every step; `slides`, the slides by number
 * from 1; `dark`; `timeout`, how long the page may take, in milliseconds.
 */
function printChoices(options: Record<string, unknown>): Pick<PrintOptions, 'steps' | 'slides' | 'dark' | 'timeout' | 'figurePdfs'> {
  const slides = Array.isArray(options.slides) ? options.slides.filter((n): n is number => Number.isInteger(n) && n > 0) : undefined
  return {
    steps: options.steps === true,
    ...slides ? { slides } : {},
    ...options.dark === true ? { dark: true } : {},
    ...typeof options.timeout === 'number' && options.timeout > 0 ? { timeout: options.timeout } : {},
  }
}

/** Builds the slides and prints them. */
async function printed(ctx: ExportContext, format: 'pdf' | 'png' | 'svg' | 'layout', output: string) {
  ctx.progress('build')
  const dir = await ctx.build('slides')
  ctx.progress('print')
  const chromium = await playwrightChromium<PrintingChromium>(ctx.deckDir, import.meta.url)
  // Slide export keeps each step. A manuscript asks for the final frame, with optional standalone PDFs.
  const choices = printChoices(ctx.options)
  const figurePdfs = ctx.options.figurePdfs
  if (format === 'svg') {
    choices.steps = !Array.isArray(figurePdfs)
    if (Array.isArray(figurePdfs)) choices.figurePdfs = figurePdfs.filter((file): file is string => typeof file === 'string')
  }
  const result = await printSlides({ dir, chromium, format, output, signal: ctx.signal, ...choices })
  return { ...result, doc: JSON.parse(await readFile(join(dir, 'ir.json'), 'utf8')) as IRDocument }
}

/** A slide's speaker notes: the script of each of its steps, in order, or its narration blocks. */
function speakerNotes(section: IRSection): string {
  const script = stepScript(section)
  return script.length ? script.map(entry => entry.text).join('\n\n') : sectionNarration(section).map(blockText).join('\n\n')
}

function slidesExporter(id: string, label: Record<string, string>, run: Exporter['run']): Exporter {
  return { id, label, available: hasSlides, run }
}

const plugin: PresmiumNodePlugin = {
  id: 'presmium.slides',
  version,
  kernel: '^1.0.0',
  renderer: slidesRenderer,
  exporters: [
    slidesExporter('pdf', { 'zh-CN': 'PDF', 'en': 'PDF' }, async (ctx) => {
      await printed(ctx, 'pdf', join(ctx.outDir, 'slides.pdf'))
      return { files: ['slides.pdf'] }
    }),
    slidesExporter('png', { 'zh-CN': '幻灯片图片', 'en': 'Slide Pictures' }, async (ctx) => {
      const { pages } = await printed(ctx, 'png', ctx.outDir)
      return { files: pages.map(page => page.file!) }
    }),
    // Each figure the slides draw (`<svg data-figure="name">`) as SVG, a file for each change it goes through.
    slidesExporter('svg', { 'zh-CN': '图形（SVG）', 'en': 'Figures (SVG)' }, async (ctx) => {
      const { figures } = await printed(ctx, 'svg', ctx.outDir)
      return { files: (figures ?? []).map(figure => figure.file) }
    }),
    // Each slide as PowerPoint draws it, to be edited there: its text, tables and pictures where the slide view has them,
    // what has no such form (a formula, a figure, a component) as its picture, and its script as the speaker notes.
    slidesExporter('pptx', { 'zh-CN': 'PowerPoint', 'en': 'PowerPoint' }, async (ctx) => {
      const pictures = join(ctx.outDir, PICTURES)
      await mkdir(pictures, { recursive: true })
      try {
        const { shape, pages, layouts, doc } = await printed(ctx, 'layout', pictures)
        ctx.progress('pptx')
        const pptx = new PptxGenJS()
        pptx.defineLayout({ name: 'PRESMIUM', width: shape.width / PIXELS_PER_INCH, height: shape.height / PIXELS_PER_INCH })
        pptx.layout = 'PRESMIUM'
        pptx.title = doc.meta.title
        const sections = new Map(doc.sections.map(section => [section.id, section]))
        drawSlides(pptx, shape, layouts ?? [], pictures, (page) => {
          const section = sections.get(pages[page]?.section ?? '')
          return section ? speakerNotes(section) : ''
        })
        await pptx.writeFile({ fileName: join(ctx.outDir, 'slides.pptx') })
        return { files: ['slides.pptx'] }
      } finally {
        await rm(pictures, { recursive: true, force: true })
      }
    }),
  ],
}

export default plugin
