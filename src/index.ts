import { defineTool as baseDefineTool, type InferArgs, type ParameterSchemaSpec, type ToolDefinition, type ValueSchemaSpec } from '@deepseek-ai/dsh-tools'
import type { Context } from '@deepseek-ai/cordis'
import {
  DEFAULT_MAIL_BRIDGE_CONFIG,
  MailBridgeError,
  type ApprovalGate,
  type MailBridgeConfig,
  type MaskScanner,
} from './contracts.js'
import { MailBridgeService } from './core.js'
import { clampSummary } from './guards.js'

export * from './contracts.js'
export * from './core.js'
export * from './guards.js'

type TextBlock = { type: 'text'; text: string }

function defineTool<S extends ParameterSchemaSpec, R>(options: {
  name: string
  description: string
  parameters: S
  output: { schema: ValueSchemaSpec; render: (args: InferArgs<S>, value: any) => TextBlock[] }
  execute: (args: InferArgs<S>, exec?: any) => Promise<R>
}): ToolDefinition {
  return baseDefineTool(options as never)
}

export const name = 'dsh-mailgate'
export const inject = {
  required: ['tools'] as const,
  optional: ['perrylinkSecret', 'dshMask', 'approval'] as const,
}

export interface MailBridgeContext extends Context {
  approval?: ApprovalGate
  dshMask?: MaskScanner
}

const text = (v: string) => [{ type: 'text' as const, text: clampSummary(v) }]

export function createTools(service: MailBridgeService, config: MailBridgeConfig, approval?: ApprovalGate) {
  const listFolders = defineTool({
    name: 'mail_list_folders',
    description: 'List mailbox folders.',
    parameters: {},
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { folders: string[] }) => text(v.folders.join(', ')) },
    async execute() { return { folders: service.listFolders() } },
  })

  const search = defineTool({
    name: 'mail_search',
    description: 'Search messages by keyword and optional folder.',
    parameters: { query: { type: 'string', required: true }, folder: { type: 'string' } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { results: unknown[] }) => text(`Found ${v.results.length} message(s).`) },
    async execute(args) { return { results: service.search(args.query, args.folder) } },
  })

  const readThread = defineTool({
    name: 'mail_read_thread',
    description: 'Read messages belonging to a thread.',
    parameters: { threadId: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { messages: unknown[] }) => text(`Thread has ${v.messages.length} message(s).`) },
    async execute(args) { return { messages: service.readThread(args.threadId) } },
  })

  const downloadAttachment = defineTool({
    name: 'mail_download_attachment',
    description: 'Download a message attachment safely into local export storage.',
    parameters: { messageId: { type: 'string', required: true }, attachmentId: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { path: string }) => text(`Saved attachment -> ${v.path}`) },
    async execute(args) { return service.downloadAttachment(args.messageId, args.attachmentId) },
  })

  const exportEml = defineTool({
    name: 'mail_export_eml',
    description: 'Export an RFC 5322 .eml file with DKIM/SPF headers and REP v1 SHA-256 hash.',
    parameters: { messageId: { type: 'string', required: true } },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { path: string; sha256: string }) => text(`Exported .eml -> ${v.path} (${v.sha256.slice(0, 12)})`) },
    async execute(args) { return service.exportEml(args.messageId) },
  })

  const draftCreate = defineTool({
    name: 'mail_draft_create',
    description: 'Create an unsent email draft.',
    parameters: {
      to: { type: 'array', items: { type: 'string' }, required: true },
      cc: { type: 'array', items: { type: 'string' } },
      subject: { type: 'string', required: true },
      body: { type: 'string', required: true },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { draftId: string }) => text(`Created draft ${v.draftId}`) },
    async execute(args) { return service.createDraft(args) },
  })

  const sendMail = defineTool({
    name: 'mail_send',
    description: 'Send an email (requires readOnly=false and Fail-Closed ctx.approval showing recipients/subject/attachments).',
    parameters: {
      to: { type: 'array', items: { type: 'string' }, required: true },
      cc: { type: 'array', items: { type: 'string' } },
      subject: { type: 'string', required: true },
      body: { type: 'string', required: true },
      attachments: { type: 'array', items: { type: 'string' } },
    },
    output: { schema: { type: 'object', additionalProperties: true }, render: (_a, v: { messageId: string }) => text(`Sent email ${v.messageId}`) },
    async execute(args) { return service.sendMail(args, approval) },
  })

  // Layer 1 defense: hide mail_send when readOnly is enabled
  return config.readOnly
    ? [listFolders, search, readThread, downloadAttachment, exportEml, draftCreate]
    : [listFolders, search, readThread, downloadAttachment, exportEml, draftCreate, sendMail]
}

export async function apply(
  ctx: MailBridgeContext,
  rawConfig: Partial<MailBridgeConfig> = {},
): Promise<MailBridgeService> {
  const config: MailBridgeConfig = { ...DEFAULT_MAIL_BRIDGE_CONFIG, ...rawConfig }
  const service = new MailBridgeService(config, ctx.dshMask)
  if (!config.enabled) return service

  // Layer 3 defense: tools/pre-execute blocks mail_send in readOnly mode
  ctx.on?.('tools/pre-execute', async (exec, next) => {
    if (exec.name === 'mail_send' && config.readOnly) {
      throw new MailBridgeError('E_MAIL_PREEXEC_BLOCKED', 'tools/pre-execute blocked mail_send in readOnly mode')
    }
    return next()
  })

  const registerAll = () => {
    for (const tool of createTools(service, config, ctx.approval)) ctx.tools.register(tool)
  }
  if (typeof ctx.effect === 'function') ctx.effect(() => { registerAll(); return () => {} })
  else registerAll()
  return service
}
