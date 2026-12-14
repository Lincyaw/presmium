import * as React from 'react'
import * as jsx from 'react/jsx-runtime'
import * as host from '@lincyaw/host'
import * as motion from '@lincyaw/addon-motion/scene'
import { parse } from 'es-module-lexer/js'
import { dependency } from './project.ts'

const libraries = { react: React, 'react/jsx-runtime': jsx, '@lincyaw/host': host, '@lincyaw/addon-motion/scene': motion }
const moduleURL = (source: string) => URL.createObjectURL(new Blob([source], { type: 'text/javascript' }))

// These bindings and URLs live only in a single opaque preview frame. Browser ESM
// keeps live bindings and default/named exports intact across authored modules.
export function loader(modules: Map<string, string>) {
  Object.defineProperty(globalThis, 'presmiumLibraries', { value: libraries })
  const cache = new Map<string, string>()
  const pending = new Set<string>()
  function url(path: string): string {
    const known = cache.get(path)
    if (known) return known
    if (pending.has(path)) throw Error('cycle')
    pending.add(path)
    try {
      const source = compile(path)
      const result = moduleURL(source)
      cache.set(path, result)
      return result
    } finally { pending.delete(path) }
  }
  function compile(path: string) {
    if (Object.hasOwn(libraries, path)) {
      const library = libraries[path as keyof typeof libraries]
      const names = Object.keys(library).filter(name => /^[a-zA-Z_$][\w$]*$/.test(name) && name !== 'default')
      return 'const lib = globalThis.presmiumLibraries[' + JSON.stringify(path) + '];export default lib.default ?? lib;export const {' + names.join(',') + '} = lib;'
    }
    let source = modules.get(path)
    if (!source) throw Error('module')
    if (path.endsWith('.css')) {
      const style = document.createElement('style')
      style.textContent = source
      document.head.append(style)
      return ''
    }
    const [imports] = parse(source)
    for (const { s, e, n, d } of [...imports].reverse()) {
      if (d === -2) continue
      if (!n) throw Error('dynamic')
      const ref = url(dependency(path, n))
      source = source.slice(0, s) + (d === -1 ? ref : JSON.stringify(ref)) + source.slice(e)
    }
    return source
  }
  return async (path: string) => import(/* @vite-ignore */ url(path))
}
