import { errorMessage, isRecord } from '@lincyaw/kernel'
import { objectTools, isOrdinaryMediaCall, mediaResult, prepareMediaArguments, operationCall, validateArguments, describeObjects, resolveCatalogCall } from '@lincyaw/mcp/client'
import type { CalledImage, CatalogCall, ListedTool } from '@lincyaw/mcp/client'
import type { DshAgent, DshAttachments, DshContentBlock, DshContext, DshImageMediaType, DshLlm, DshToolDefinition, DshToolExecution } from './dsh-types.ts'
import type { DocumentBinding, PreparedBindingCall } from './bindings.ts'

export const name = 'presmium-tools'
export const inject = ['presmium', 'tools']

export const PREFIX = 'presmium__'
export const isCandidateTool = (tool: ListedTool): boolean => tool.workspace === 'candidate'

export async function resolvePresmiumCall(binding: DocumentBinding | undefined, exec: Pick<DshToolExecution, 'name' | 'arguments'>) {
  if (!binding || !exec.name.startsWith(PREFIX)) throw new Error('operation-unavailable')
  const target = await resolveCatalogCall(binding.registeredTools ?? binding.tools, exec.name.slice(PREFIX.length), exec.arguments)
  if (!target.discovery && JSON.stringify(binding.tools.find(tool => tool.name === target.tool.name)) !== JSON.stringify(target.tool)) throw new Error('operation-definition-changed')
  if (!target.discovery && typeof target.arguments.document === 'string' && target.arguments.document !== binding.document.dir
    && !['get_document_preview', 'get_backlinks'].includes(target.tool.name)) {
    throw new Error(`document-out-of-scope: select ${JSON.stringify(target.arguments.document)} in Studio first. Current document: ${JSON.stringify(binding.document.dir)}`)
  }
  if (target.tool.name === 'stream_pages') {
    const clientId = binding.editor?.clientId
    if (!clientId || (target.arguments.clientId !== undefined && target.arguments.clientId !== clientId)) throw new Error('editor-context-unavailable')
    return { ...target, arguments: { ...target.arguments, clientId } }
  }
  return target
}

function needsPreparation(target: CatalogCall): boolean {
  return target.tool.name === 'stream_pages' || target.tool.name === 'clone_voice' || isOrdinaryMediaCall(target.tool.name, target.arguments)
}

export async function preparePresmiumCall(binding: DocumentBinding, exec: DshToolExecution, target: CatalogCall) {
  if (target.tool.name === 'split_document') {
    const result = await binding.client.call('edit', { ref: { type: 'document' }, action: 'previewSplit', input: target.arguments }, exec.signal)
    if (result.isError) throw new Error(result.text)
    return
  }
  if (target.discovery || !needsPreparation(target)) return
  if (!isRecord(exec.arguments)) throw new Error('operation-arguments-invalid')
  const preparedCalls = binding.preparedCalls ??= new Map()
  const signature = JSON.stringify([target.tool, target.arguments]), previous = preparedCalls.get(exec.token)
  if (previous) {
    if (previous.signature !== signature) throw new Error('operation-definition-changed')
    return
  }
  if (preparedCalls.size >= 64) throw new Error('operation-preparation-busy')
  if (target.tool.name === 'stream_pages') {
    // Pin the editor selected during preflight even if the same document is open in two windows.
    preparedCalls.set(exec.token, { signature, arguments: target.arguments })
    return
  }
  const client = isCandidateTool(target.tool) ? binding.client : binding.authorClient
  if (target.tool.name === 'clone_voice') {
    const native = await client.prepareVoiceClone(target.arguments, exec.signal)
    try {
      exec.signal.throwIfAborted()
      if (preparedCalls.size >= 64) throw new Error('operation-preparation-busy')
      preparedCalls.set(exec.token, { signature, arguments: target.arguments, native })
    } catch (error) { await native.close(); throw error }
    return
  }
  const args = await prepareMediaArguments(target.tool.name, target.arguments, async (name, args) => {
    exec.signal.throwIfAborted()
    const operation = binding.tools.find(tool => tool.name === name)
    if (!operation) throw new Error('operation-unavailable')
    const call = operationCall(operation, args)
    const result = await client.call(call.name, call.args, exec.signal)
    exec.signal.throwIfAborted()
    if (result.isError) throw new Error(result.text)
    return result.structured ?? JSON.parse(result.text)
  })
  // Validate the fixed native request using the same definition; never rewrite logged arguments.
  const prepared = await validateArguments(target.tool.inputSchema, args)
  exec.signal.throwIfAborted()
  if (preparedCalls.size >= 64) throw new Error('operation-preparation-busy')
  preparedCalls.set(exec.token, { signature, arguments: prepared })
}

const IMAGE_TYPES = new Set<string>(['image/png', 'image/jpeg', 'image/webp', 'image/gif'])

/**
 * A tool result's images as dsh's durable image blocks, which reach the model beside the text; only when the model of
 * the session's latest request declares image input, as dsh's own MCP client does. Otherwise, and when the attachment
 * store refuses them, one line says they were left out (the text names their files where the tool has any) and the call
 * still succeeds.
 */
async function imageBlocks(ctx: DshContext, tool: string, images: CalledImage[], exec: DshToolExecution): Promise<DshContentBlock[]> {
  const leftOut = (why: string): DshContentBlock[] => [{ type: 'text', text: `[${images.length} image${images.length === 1 ? '' : 's'} not attached: ${why}]` }]
  const attachments = ctx.get('attachments') as DshAttachments | undefined
  const llm = ctx.get('llm') as DshLlm | undefined
  const { provider, model } = exec.agent?.session.requestContext() ?? {}
  if (!attachments || !llm || !provider || !model) return leftOut('this session takes no images')
  const info = await llm.resolveModelInfo(provider, model, exec.signal).catch(() => undefined)
  if (!info?.inputModalities?.includes('image')) return leftOut(`the model ${model} does not take images`)
  if (images.some(image => !IMAGE_TYPES.has(image.mimeType))) return leftOut('not PNG, JPEG, WebP or GIF')
  try {
    const refs = await attachments.saveImages(images.map((image, n) => ({ data: Buffer.from(image.data, 'base64'), mediaType: image.mimeType as DshImageMediaType, name: `${tool}-${n + 1}.${image.mimeType.slice('image/'.length)}` })))
    return refs.map(attachment => ({ type: 'image', attachment }))
  } catch (error) {
    return leftOut(errorMessage(error))
  }
}

function definition(ctx: DshContext, agent: DshAgent, tool: ListedTool): DshToolDefinition {
  const prepared = new Map<symbol, DshContentBlock[]>()
  return {
    name: `${PREFIX}${tool.name}`,
    description: tool.description,
    parameters: tool.inputSchema,
    output: { schema: { type: 'string' }, render: (_args, value) => [{ type: 'text', text: String(value) }] },
    async execute(args, exec) {
      if (exec.agent !== agent) throw new Error('operation-binding-changed')
      const binding = ctx.presmium.bindings.bindingOf(agent)
      if (!binding) throw new Error('operation-binding-changed')
      const target = await resolvePresmiumCall(binding, { name: PREFIX + tool.name, arguments: args })
      if (target.discovery) return JSON.stringify(describeObjects(binding.registeredTools ?? binding.tools, target.arguments))
      const ordinaryMedia = isOrdinaryMediaCall(target.tool.name, target.arguments)
      let argumentsToSend = target.arguments
      let fixed: PreparedBindingCall | undefined
      if (needsPreparation(target)) {
        const prepared = binding.preparedCalls?.get(exec.token)
        binding.preparedCalls?.delete(exec.token)
        if (!prepared || prepared.signature !== JSON.stringify([target.tool, target.arguments]) || target.tool.name === 'clone_voice' && !prepared.native) {
          await prepared?.native?.close()
          throw new Error('operation-not-prepared')
        }
        fixed = prepared
        argumentsToSend = fixed.arguments
      }
      let result
      const call = operationCall(target.tool, argumentsToSend)
      try { result = target.tool.name === 'clone_voice' ? await fixed!.native!.call(exec.signal) : await (isCandidateTool(target.tool) ? binding.client : binding.authorClient).call(call.name, call.args, exec.signal) }
      finally { await fixed?.native?.close() }
      if (result.isError) throw new Error(result.text)
      const receipt = result.structured, editor = binding.editor
      if (target.tool.name === 'stream_pages' && editor?.clientId && editor.clientId === argumentsToSend.clientId
        && receipt?.acknowledged && typeof receipt.streamId === 'string' && typeof receipt.nextOffset === 'number'
        && Array.isArray(argumentsToSend.operations)) {
        // Keep just the recent IDs across turns. The document and all values stay in the editor.
        const targets = editor.stream?.streamId === receipt.streamId ? editor.stream.targets : []
        for (const op of argumentsToSend.operations) {
          if (op.op === 'page') targets.push({ page: op.id, step: op.firstStepId })
          if (op.op === 'step') targets.push({ step: op.id })
          if (op.op === 'component' || op.op === 'figure') targets.push({ block: op.id,
            nodes: op.nodes && Object.keys(op.nodes).slice(0, 32), edges: op.edges && Object.keys(op.edges).slice(0, 32) })
        }
        editor.stream = { streamId: receipt.streamId, nextOffset: receipt.nextOffset, targets: targets.slice(-12) }
      }
      if (ordinaryMedia) return JSON.stringify(mediaResult(target.tool.name, result.structured ?? JSON.parse(result.text), target.arguments))
      if (result.images.length > 0) prepared.set(exec.token, [...result.text ? [{ type: 'text' as const, text: result.text }] : [], ...await imageBlocks(ctx, tool.name, result.images, exec)])
      return result.text
    },
    projectContent(exec, result) {
      const content = prepared.get(exec.token)
      prepared.delete(exec.token)
      return result.isError ? undefined : content
    },
    finalizeContent(exec) {
      prepared.delete(exec.token)
      return undefined
    },
  }
}

export function apply(ctx: DshContext): void {
  ctx.on('tools/result', async (exec: Readonly<DshToolExecution>) => {
    const calls = ctx.presmium.bindings.bindingOf(exec.agent)?.preparedCalls, prepared = calls?.get(exec.token)
    calls?.delete(exec.token)
    await prepared?.native?.close()
  })
  const live = new Set<DshAgent>()
  const idleSince = new Map<DshAgent, number>()
  const selections = new WeakMap<DshAgent, () => void>()
  const registered = new WeakMap<DshAgent, { binding?: DocumentBinding, tools?: ListedTool[], catalog: ListedTool[], stop?: () => void, dispose: (() => void)[] }>()
  // A root and all of its subagents share a process. Never evict it for one idle sibling.
  const sweep = async () => {
    const bindings = ctx.presmium.bindings
    const roots = new Set<string>()
    for (const agent of idleSince.keys()) {
      const root = bindings.rootSessionOf(agent)
      if (roots.has(root)) continue
      roots.add(root)
      const members = () => [...live].filter(member => bindings.rootSessionOf(member) === root)
      const idle = () => live.has(agent) && members().every(member =>
        member.status === 'idle' && (idleSince.get(member) ?? Infinity) <= Date.now() - 120_000)
      if (!idle()) continue
      try {
        if (!await bindings.sleepCandidate(agent, idle)) continue
        for (const member of members()) {
          if (bindings.bindingOf(member)) continue
          idleSince.delete(member)
          const prior = registered.get(member)
          prior?.stop?.()
          // DSH admits tool identities before pre-step. Retain the schema until rebind.
          if (prior) registered.set(member, { catalog: prior.catalog, tools: prior.tools, dispose: prior.dispose })
        }
      } catch (error) { ctx.logger?.('presmium')?.warn(errorMessage(error)) }
    }
  }
  ctx.effect(() => {
    let sweeping = false
    const timer = setInterval(() => {
      if (sweeping || !idleSince.size) return
      sweeping = true
      void sweep().finally(() => { sweeping = false })
    }, 15_000).unref()
    return () => { clearInterval(timer); live.clear(); idleSince.clear() }
  })
  const install = (agent: DshAgent, binding: DocumentBinding | undefined) => {
    if (!live.has(agent) || ctx.presmium.bindings.bindingOf(agent) !== binding) return
    const previous = registered.get(agent)
    if (previous && previous.binding === binding && previous.tools === binding?.tools) return
    previous?.stop?.()
    const catalog = binding ? objectTools(binding.tools) : []
    // DSH admits registration identities before pre-step. Renew the candidate and its
    // trusted metadata without replacing those identities while a step is preparing.
    // A changed public schema waits for idle; old metadata refuses changed operations.
    const replace = !previous || agent.status === 'idle' && JSON.stringify(previous.catalog) !== JSON.stringify(catalog)
    const compatible = replace || JSON.stringify(previous!.catalog) === JSON.stringify(catalog)
    const tools = compatible ? binding?.tools : previous?.tools
    if (replace) for (const dispose of previous?.dispose ?? []) dispose()
    if (binding) binding.registeredTools = tools ?? []
    registered.set(agent, {
      binding, tools, catalog: replace ? catalog : previous!.catalog,
      stop: binding?.toolChanges.watch(() => { if (agent.status === 'idle') install(agent, binding) }),
      dispose: replace ? catalog.map(tool => agent.ctx.tools.register(definition(ctx, agent, tool))) : previous!.dispose,
    })
  }
  const sync = async (agent: DshAgent) => {
    const binding = await ctx.presmium.bindings.syncBinding(agent)
    if (binding?.toolChanges.error) await binding.toolChanges.refresh()
    install(agent, binding)
    if (live.has(agent) && agent.status === 'idle') idleSince.set(agent, Date.now())
  }
  ctx.on('agent/created', async ({ agent }: { agent: DshAgent }) => {
    live.add(agent)
    await sync(agent)
    if (!live.has(agent)) return
    selections.set(agent, ctx.presmium.bindings.watchSelection(agent.session.id, { before: () => agent.whenIdle(), after: () => sync(agent) }))
  })
  ctx.on('agent/disposed', async ({ agent }: { agent: DshAgent }) => {
    live.delete(agent)
    idleSince.delete(agent)
    selections.get(agent)?.(); selections.delete(agent)
    const previous = registered.get(agent)
    registered.delete(agent)
    previous?.stop?.()
    for (const dispose of previous?.dispose ?? []) dispose()
    const bindings = ctx.presmium.bindings
    await bindings.serializeCandidate(agent, async () => {
      if (bindings.rootSessionOf(agent) === agent.session.id) await bindings.retireCandidate(agent)
      else await bindings.unbind(agent.session.id, false)
    })
  })
  ctx.on('agent/pre-step', async ({ agent }: { agent: DshAgent }, next: () => Promise<unknown>) => {
    await ctx.presmium.bindings.serializeCandidate(agent, () => ctx.presmium.bindings.refreshCandidate(agent))
    await sync(agent)
    return next()
  })
  ctx.on('agent/status', ({ agent, status }: { agent: DshAgent, status: DshAgent['status'] }) => {
    if (!live.has(agent)) return
    if (status === 'idle') {
      idleSince.set(agent, Date.now())
      install(agent, ctx.presmium.bindings.bindingOf(agent))
    } else idleSince.delete(agent)
  })
}
