import { randomBytes } from 'node:crypto'
import { lstatSync, readdirSync, readFileSync } from 'node:fs'
import { createServer } from 'node:http'
import type { IncomingMessage, Server } from 'node:http'
import { homedir } from 'node:os'
import { join } from 'node:path'

const application = 'io.github.lincyaw.presmium'

/** Older builds did not record fallback origins. Inspect only the app's own
 * first-party origin labels, never database contents or another browser's profile. */
export function previousWebViewPorts(): number[] {
  const ports = new Set<number>()
  if (process.platform === 'darwin') {
    webkitLabels(join(homedir(), 'Library/WebKit', application, 'WebsiteData/Default'), ports)
  } else {
    const windows = process.platform === 'win32'
    const base = windows ? process.env.LOCALAPPDATA || join(homedir(), 'AppData/Local')
      : process.env.XDG_DATA_HOME || join(homedir(), '.local/share')
    const app = join(base, application)
    // WebView2 and older WebKitGTK profiles encode the origin in the IndexedDB directory name.
    const roots = windows ? ['EBWebView/Default/IndexedDB'] : ['webkitgtk/databases/indexeddb/v1', 'databases/indexeddb/v1']
    for (const folder of roots) {
      try {
        for (const entry of readdirSync(join(app, folder), { withFileTypes: true })) {
          const match = /^http_127\.0\.0\.1_(\d{4,5})(?:\.indexeddb\.leveldb)?$/.exec(entry.name)
          const port = Number(match?.[1])
          if (entry.isDirectory() && port > 1023 && port <= 65535) ports.add(port)
        }
      } catch { /* No profile in this layout. */ }
    }
    if (!windows) webkitLabels(join(app, 'webkitgtk/storage'), ports)
  }
  return [...ports]
}

function webkitLabels(dir: string, ports: Set<number>) {
  // WebKit's origin label contains the top and frame origins (length-prefixed HTTP, IPv4 loopback, optional u16).
  const loopback = Buffer.from('\x04\0\0\0\x01http\x09\0\0\0\x01127.0.0.1\x01', 'latin1')
  const length = loopback.length + 2
  try {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      try {
        const folder = join(dir, entry.name, entry.name)
        if (!lstatSync(folder).isDirectory()) continue
        const metadata = lstatSync(join(folder, 'origin'))
        if (!metadata.isFile() || metadata.size !== length * 2) continue
        const label = readFileSync(join(folder, 'origin'))
        if (label.length !== length * 2 || !label.subarray(0, length).equals(label.subarray(length)) ||
          !label.subarray(0, loopback.length).equals(loopback)) continue
        const port = label.readUInt16LE(loopback.length)
        if (port > 1023 && readdirSync(folder).some(name => name === 'IndexedDB' || name === 'LocalStorage')) ports.add(port)
      } catch { /* An origin can disappear while WebKit cleans up. */ }
    }
  } catch { /* A new profile or a different storage layout has no known fallback origins. */ }
}

/** IndexedDB is partitioned by top-level origin in WebKit. Bind the old address ourselves
 * for one local read, then return to the editor. Never visit an address owned by another process. */
export async function recoverOrigins(origins: Set<string>, editor: string, script: string, root: string,
  workspaceId: string, save: (req: IncomingMessage, origin: string) => Promise<unknown>) {
  const servers = new Map<string, Server>()
  // The native window bridge is authorized only on the editor's exact root path.
  const finish = `/?resume=${randomBytes(32).toString('base64url')}`
  const destinations: string[] = []
  const next = () => destinations.shift() ?? editor + finish
  const escape = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
  const pages = await Promise.all([...origins].map(async origin => {
    if (origin === editor) return
    const path = `/recover/${randomBytes(32).toString('base64url')}`
    const { host, port } = new URL(origin)
    const server = createServer((req, res) => {
      res.setHeader('cache-control', 'no-store')
      if (req.headers.host !== host || req.url !== path) return void res.writeHead(404).end()
      if (req.method === 'POST' && req.headers.origin === origin && req.headers['content-type'] === 'application/json') {
        void save(req, origin).then(result => res.end(JSON.stringify(result)), () => res.writeHead(500).end())
        return
      }
      if (req.method !== 'GET') return void res.writeHead(405).end()
      res.writeHead(200, {
        'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'referrer-policy': 'no-referrer',
        'content-security-policy': "default-src 'none'; script-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'",
      }).end(`<!doctype html><html data-next="${next()}" data-root="${escape(root)}" data-workspace-id="${workspaceId}"><meta name="color-scheme" content="light dark"><title>Presmium</title><script>${script}</script></html>`)
    })
    return new Promise<string | undefined>(resolve => {
      server.once('error', () => resolve(undefined))
      server.listen(Number(port), '127.0.0.1', () => {
        servers.set(origin, server)
        resolve(origin + path)
      })
    })
  }))
  for (const url of pages) if (url) destinations.push(url)
  const close = () => {
    destinations.length = 0
    for (const server of servers.values()) server.close()
    servers.clear()
  }
  setTimeout(close, 120_000).unref()
  return { finish, start: () => destinations.shift(), close }
}
