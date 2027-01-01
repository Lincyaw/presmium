import { readFile, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import { PREVIEW_APPEARANCE_PARAM, slideShape } from '@lincyaw/kernel'
import type { IRDocument, Renderer, SlideShape } from '@lincyaw/kernel'
import send from 'send'
import { PRINTED_ATTRIBUTE, printQuery } from '../domain/index.ts'
import type { SlidesPrintQuery } from '../domain/index.ts'
import { checkDocumentCode } from './document-bundle.ts'
import { devDocument } from './renderer.ts'
import { buildSlidesSite } from './site-build.ts'
import { figureFiles, readFigures } from './figures.ts'
import { PICTURE_ATTRIBUTE, readSlideLayouts } from './slide-layout.ts'
import type { SlideLayout } from './slide-layout.ts'

export type { SlideItem, SlideLayout, SlideParagraph, SlideRun } from './slide-layout.ts'

/**
 * The slides form: the viewer app's slides page (its presentation, one slide at a time on a canvas of a fixed size), built
 * as the web form is, and served by the same dev server. The exports print it: the page lays every slide out at the
 * canvas's size (`?print`), and Chromium prints it to a PDF, takes a picture of each slide, or reads the SVG figures
 * (`<svg data-figure>`) the slides draw at each step.
 */

const BUILD_DIR = '.presmium/slides/build'
const PRINT_TIMEOUT = 120_000
// The pictures are taken at twice the canvas's size, sharp on a projector.
const PICTURE_SCALE = 2

export const slidesRenderer: Renderer = {
  id: 'slides',
  site: true,
  support: () => 'full',
  async build(doc, ctx) {
    await buildSlidesSite(doc, { ...ctx, workDir: join(ctx.deckDir, BUILD_DIR) }, ctx.nodeVitePlugins ?? [])
    return { outDir: ctx.outDir, skipped: [] }
  },
  dev: (doc, ctx) => devDocument(doc, ctx, 'slides'),
  // The same code as the web form's, bundled once: the second check finds the first one's bundle.
  check: checkDocumentCode,
}

interface PrintingPage {
  goto(url: string, options: { waitUntil: 'load', timeout: number }): Promise<unknown>
  waitForSelector(selector: string, options: { timeout: number }): Promise<unknown>
  pdf(options: { path: string, width: string, height: string, printBackground: boolean }): Promise<unknown>
  $$(selector: string): Promise<{ screenshot(options: { path: string }): Promise<unknown>, getAttribute(name: string): Promise<string | null> }[]>
  evaluate<T>(run: () => T): Promise<T>
  evaluate<T, A>(run: (arg: A) => T | Promise<T>, arg: A): Promise<T>
}

/** What printing uses of Playwright's Chromium (`playwright-chromium`), which the caller loads. */
export interface PrintingChromium {
  launch(): Promise<{
    newPage(options: { viewport: SlideShape, deviceScaleFactor: number, reducedMotion: 'reduce', serviceWorkers: 'block' }): Promise<PrintingPage>
    close(): Promise<void>
  }>
}

export interface PrintOptions extends SlidesPrintQuery {
  /** The slides as `slidesRenderer` built them, for the root path. */
  dir: string
  chromium: PrintingChromium
  /**
   * One PDF file, a picture of each page, each figure's SVG at each of its steps, or what each page shows (`layout`,
   * with a picture `<n>.png` of each region that has no text or table form), in a directory.
   */
  format: 'pdf' | 'png' | 'svg' | 'layout'
  /** Standalone SVGs use their own viewBox. Also print the named SVGs on individual PDF pages. */
  figurePdfs?: string[]
  /** The PDF file, or the directory of the pictures or figures. */
  output: string
  dark?: boolean
  /** How long the page may take to be ready, in milliseconds. */
  timeout?: number
  signal?: AbortSignal
}

/** A printed page: a slide (by number from 1) at a step, and its picture (`<slide>.png`, `<slide>-<step + 1>.png` with `steps`). */
export interface PrintedPage {
  section: string
  slide: number
  step: number
  file?: string
}

export interface Printed {
  shape: SlideShape
  pages: PrintedPage[]
  /** The figures' files, with `svg`: each figure's distinct pictures, `<name>-<n>.svg`. */
  figures?: { file: string, section: string, slide: number, step: number }[]
  /** With `layout`: what each page shows, in the order of `pages`. */
  layouts?: SlideLayout[]
}

const PRINTED_PAGE = '.pm-slides-print__page'
const FIGURE = 'svg[data-figure]'

/** Serves the built slides on a loopback port, through `send` (Express's): types and validators as HTTP defines them. */
async function serveBuilt(dir: string): Promise<{ url: string, close(): Promise<void> }> {
  const server = createServer((req, res) => {
    send(req, new URL(req.url ?? '/', 'http://localhost').pathname, { root: dir, dotfiles: 'allow' })
      .on('error', (error: { status?: number }) => res.writeHead(error.status ?? 500).end())
      .pipe(res)
  })
  await new Promise<void>(done => server.listen(0, '127.0.0.1', done))
  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    close: () => new Promise((done) => {
      server.close(() => done())
      server.closeAllConnections()
    }),
  }
}

/** Prints the built slides: every slide (or `slides`) at its last step, or each of its steps with `steps`. */
export async function printSlides(options: PrintOptions): Promise<Printed> {
  const shape = slideShape(JSON.parse(await readFile(join(options.dir, 'ir.json'), 'utf8')) as IRDocument)
  const timeout = options.timeout ?? PRINT_TIMEOUT
  const server = await serveBuilt(options.dir)
  try {
    const browser = await options.chromium.launch()
    const stop = () => void browser.close()
    options.signal?.addEventListener('abort', stop, { once: true })
    try {
      options.signal?.throwIfAborted()
      const page = await browser.newPage({ viewport: shape, deviceScaleFactor: options.format === 'png' || options.format === 'layout' ? PICTURE_SCALE : 1, reducedMotion: 'reduce', serviceWorkers: 'block' })
      const query = `${printQuery(options)}&${PREVIEW_APPEARANCE_PARAM}=${options.dark ? 'dark' : 'light'}`
      await page.goto(`${server.url}/${query}`, { waitUntil: 'load', timeout })
      await page.waitForSelector(`html[${PRINTED_ATTRIBUTE}]`, { timeout })
      options.signal?.throwIfAborted()
      const pages: PrintedPage[] = await page.evaluate(() => [...document.querySelectorAll<HTMLElement>('.pm-slides-print__page > .pm-slide')]
        .map(slide => ({ section: slide.dataset.section!, slide: Number(slide.dataset.slide), step: Number(slide.dataset.step) })))
      if (options.format === 'pdf') {
        await page.pdf({ path: options.output, width: `${shape.width}px`, height: `${shape.height}px`, printBackground: true })
        return { shape, pages }
      }
      if (options.format === 'svg') {
        const files = figureFiles(await page.evaluate(readFigures, { page: PRINTED_PAGE, figure: FIGURE, standalone: !!options.figurePdfs }))
        await Promise.all(files.map(figure => writeFile(join(options.output, figure.file), figure.svg)))
        const figures = files.map(figure => ({ file: figure.file, ...pages[figure.page]! }))
        if (options.figurePdfs?.length) {
          const sheet = await browser.newPage({ viewport: shape, deviceScaleFactor: 1, reducedMotion: 'reduce', serviceWorkers: 'block' })
          for (const figure of files) {
            const file = figure.file.replace(/\.svg$/, '.pdf')
            if (!options.figurePdfs.includes(file)) continue
            const size = await sheet.evaluate(async source => {
              const svg = new DOMParser().parseFromString(source, 'image/svg+xml').documentElement
              if (!(svg instanceof SVGSVGElement)) throw new Error('Invalid SVG')
              const width = Math.ceil(svg.width.baseVal.value), height = Math.ceil(svg.height.baseVal.value)
              if (!width || !height) throw new Error('Empty SVG')
              document.body.style.margin = '0'
              svg.style.display = 'block'
              document.body.replaceChildren(svg)
              await document.fonts.ready
              return { width: width + 'px', height: height + 'px' }
            }, figure.svg)
            await sheet.pdf({ path: join(options.output, file), ...size, printBackground: true })
            figures.push({ file, ...pages[figure.page]! })
          }
        }
        return { shape, pages, figures }
      }
      if (options.format === 'layout') {
        const layouts = await page.evaluate(readSlideLayouts, { page: PRINTED_PAGE, attribute: PICTURE_ATTRIBUTE })
        for (const element of await page.$$(`[${PICTURE_ATTRIBUTE}]`)) {
          options.signal?.throwIfAborted()
          await element.screenshot({ path: join(options.output, `${await element.getAttribute(PICTURE_ATTRIBUTE)}.png`) })
        }
        return { shape, pages, layouts }
      }
      const elements = await page.$$(PRINTED_PAGE)
      for (const [i, element] of elements.entries()) {
        options.signal?.throwIfAborted()
        const printed = pages[i]!
        printed.file = `${printed.slide}${options.steps ? `-${printed.step + 1}` : ''}.png`
        await element.screenshot({ path: join(options.output, printed.file) })
      }
      return { shape, pages }
    } catch (error) {
      options.signal?.throwIfAborted()
      throw error
    } finally {
      options.signal?.removeEventListener('abort', stop)
      await browser.close()
    }
  } finally {
    await server.close()
  }
}
