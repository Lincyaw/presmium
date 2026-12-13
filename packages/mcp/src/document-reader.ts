import { createMcpHandler, McpServer } from '@modelcontextprotocol/server'

/** The host authenticates each request and resolves the grant. The tool accepts no client-selected path or id. */
export function createDocumentReader() {
  const handler = createMcpHandler(({ authInfo }) => {
    const read = authInfo?.extra?.read
    if (typeof read !== 'function') throw new TypeError('missing-document-scope')
    const server = new McpServer({ name: 'presmium-document', version: '1.0.0' })
    server.registerTool('read_document', {
      description: 'Read the single Presmium document selected by its owner.',
      annotations: { readOnlyHint: true },
    }, async () => ({ content: [{ type: 'text', text: await read() }] }))
    return server
  })
  return {
    fetch(request: Request, documentId: string, read: () => Promise<string>) {
      return handler.fetch(request, { authInfo: { token: '', clientId: documentId, scopes: ['read'], extra: { read } } })
    },
    close: () => handler.close(),
  }
}
