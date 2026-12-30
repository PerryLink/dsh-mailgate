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
import { formatSetupHintText, toStructuredSetupHint, type SetupHintPayload } from './internal/setup-hint.js'
import { isFiberLive } from '@perrylink/dsh-core/runtime/lifecycle'

export * from './contracts.js'
export * from './core.js'
export * from './guards.js'

type TextBlock = { type: 'text'; text: string }

function defineTool<S extends ParameterSchemaSpec, R>(options: {
  name: string
  description: string
  parameters: S
  output: { schema: ValueSchemaSpec; render: (args: InferArgs<S>, value: any) => TextBlock[] }
  isConcurrencySafe?: (args: InferArgs<S>) => boolean
  execute: (args: InferArgs<S>, exec?: any) => Promise<R>
}): ToolDefinition {
  return baseDefineTool(options as never)
}

export const name = 'dsh-mailgate'
export const inject = ['tools'] as const

export interface MailBridgeContext extends Context {
  approval?: ApprovalGate
  dshMask?: MaskScanner
}

const text = (v: string) => [{ type: 'text' as const, text: clampSummary(v) }]

const SETUP_HINT_SCHEMA: ValueSchemaSpec = {
  type: 'object',
  additionalProperties: false,
  properties: {
    code: { type: 'string' },
    summary: { type: 'string' },
    nextAction: { type: 'string' },
    yamlSnippet: { type: 'string' },
    docUrl: { type: 'string' },
  },
}

export function createTools(service: MailBridgeService, config: MailBridgeConfig, approval?: ApprovalGate) {
  const listFolders = defineTool({
    name: 'mail_list_folders',
    description: 'List mailbox folders.',
    parameters: {},
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          folders: { type: 'array', items: { type: 'string' } },
          setupHint: SETUP_HINT_SCHEMA,
        },
      },
      render: (_a, v: { folders: string[]; setupHint?: SetupHintPayload }) =>
        text(v.folders.length > 0 ? v.folders.join(', ') : (v.setupHint ? formatSetupHintText(v.setupHint) : 'No mailbox folders.')),
    },
    async execute() {
      const folders = service.listFolders()
      if (folders.length === 0) {
        return {
          folders,
          setupHint: toStructuredSetupHint({
            code: 'E_MAIL_NO_FOLDERS',
            summary: '当前邮箱连接尚未发现任何文件夹。',
            nextAction: '检查 IMAP/SMTP 服务器配置，并确认已通过 dsh-keyseam 绑定邮箱凭据。',
            yamlSnippet: 'dsh plugin --profile <name> add dsh-keyseam',
          }),
        }
      }
      return { folders }
    },
  })

  const search = defineTool({
    name: 'mail_search',
    description: 'Search messages by keyword and optional folder.',
    parameters: { query: { type: 'string', required: true }, folder: { type: 'string' } },
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          results: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string' },
                threadId: { type: 'string' },
                folder: { type: 'string' },
                from: { type: 'string' },
                subject: { type: 'string' },
                date: { type: 'string' },
              },
            },
          },
        },
      },
      render: (_a, v: { results: unknown[] }) => text(`Found ${v.results.length} message(s).`),
    },
    async execute(args) { return { results: service.search(args.query, args.folder) } },
  })

  const readThread = defineTool({
    name: 'mail_read_thread',
    description: 'Read messages belonging to a thread.',
    parameters: { threadId: { type: 'string', required: true } },
    isConcurrencySafe: () => true,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          messages: {
            type: 'array',
            items: {
              type: 'object',
              additionalProperties: false,
              properties: {
                id: { type: 'string' },
                threadId: { type: 'string' },
                folder: { type: 'string' },
                from: { type: 'string' },
                to: { type: 'array', items: { type: 'string' } },
                cc: { type: 'array', items: { type: 'string' } },
                subject: { type: 'string' },
                date: { type: 'string' },
                bodyText: { type: 'string' },
                headers: { type: 'object', additionalProperties: true },
                dkimPass: { type: 'boolean' },
                spfPass: { type: 'boolean' },
                attachments: {
                  type: 'array',
                  items: {
                    type: 'object',
                    additionalProperties: false,
                    properties: {
                      id: { type: 'string' },
                      filename: { type: 'string' },
                      contentBase64: { type: 'string' },
                    },
                  },
                },
              },
            },
          },
        },
      },
      render: (_a, v: { messages: unknown[] }) => text(`Thread has ${v.messages.length} message(s).`),
    },
    async execute(args) { return { messages: service.readThread(args.threadId) } },
  })

  const downloadAttachment = defineTool({
    name: 'mail_download_attachment',
    description: 'Download a message attachment safely into local export storage.',
    parameters: { messageId: { type: 'string', required: true }, attachmentId: { type: 'string', required: true } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          path: { type: 'string' },
          bytes: { type: 'number' },
          sha256: { type: 'string' },
        },
      },
      render: (_a, v: { path: string }) => text(`Saved attachment -> ${v.path}`),
    },
    async execute(args) { return service.downloadAttachment(args.messageId, args.attachmentId) },
  })

  const exportEml = defineTool({
    name: 'mail_export_eml',
    description: 'Export an RFC 5322 .eml file with DKIM/SPF headers and REP v1 SHA-256 hash.',
    parameters: { messageId: { type: 'string', required: true } },
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          schema: { type: 'string' },
          path: { type: 'string' },
          sha256: { type: 'string' },
          dkimPass: { type: 'boolean' },
          spfPass: { type: 'boolean' },
        },
      },
      render: (_a, v: { path: string; sha256: string }) => text(`Exported .eml -> ${v.path} (${v.sha256.slice(0, 12)})`),
    },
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
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          draftId: { type: 'string' },
          to: { type: 'array', items: { type: 'string' } },
          cc: { type: 'array', items: { type: 'string' } },
          subject: { type: 'string' },
          body: { type: 'string' },
        },
      },
      render: (_a, v: { draftId: string }) => text(`Created draft ${v.draftId}`),
    },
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
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          sent: { type: 'boolean' },
          messageId: { type: 'string' },
          to: { type: 'array', items: { type: 'string' } },
          subject: { type: 'string' },
          maskHits: { type: 'number' },
          bodyBytes: { type: 'number' },
        },
      },
      render: (_a, v: { messageId: string }) => text(`Sent email ${v.messageId}`),
    },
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
): Promise<void> {
  if (!isFiberLive(ctx)) return
  const fiber = (ctx as { fiber?: { isDisposed?: boolean; signal?: AbortSignal } }).fiber
  const config: MailBridgeConfig = { ...DEFAULT_MAIL_BRIDGE_CONFIG, ...rawConfig }
  const service = new MailBridgeService(config, ctx.get('dshMask'))
  if (!config.enabled) return

  // Layer 3 defense: tools/pre-execute blocks mail_send in readOnly mode
  ctx.on?.('tools/pre-execute', async (exec, next) => {
    if (fiber?.isDisposed || fiber?.signal?.aborted) return next()
    if (exec.name === 'mail_send' && config.readOnly) {
      throw new MailBridgeError(
        'E_MAIL_PREEXEC_BLOCKED',
        formatSetupHintText({
          code: 'E_MAIL_PREEXEC_BLOCKED',
          summary: 'tools/pre-execute blocked mail_send in readOnly mode.',
          nextAction: '在 dsh-mailgate 配置中设置 readOnly: false 并重启 profile，再经由审批网关发信。',
          yamlSnippet: 'config:\n  readOnly: false',
        }),
      )
    }
    return next()
  })

  const registerAll = (): (() => void) => {
    const disposers: Array<() => void> = []
    for (const tool of createTools(service, config, ctx.get('approval'))) {
      const dispose = ctx.tools.register(tool)
      if (typeof dispose === 'function') disposers.push(dispose)
    }
    return () => {
      for (const dispose of disposers.reverse()) dispose()
    }
  }
  if (typeof ctx.effect === 'function') ctx.effect(registerAll, 'dsh-mailgate: tools')
  else registerAll()
}
