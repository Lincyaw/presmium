import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: {
    alias: { 'node:path': createRequire(import.meta.url).resolve('path-browserify'), 'virtual:presmium-motion/scenes': resolve(import.meta.dirname, 'scenes.ts') },
    dedupe: ['react', 'react-dom'],
  },
  preview: { cors: true },
  build: {
    rolldownOptions: {
      input: ['index.html', 'frame.html', 'preview.html'].map(name => resolve(import.meta.dirname, name)),
      onwarn(warning, warn) {
        // All modules here run in the browser, including Mantine's client components.
        if (warning.code !== 'MODULE_LEVEL_DIRECTIVE') warn(warning)
      },
    },
  },
})
