export type MailProtocol = 'imap-smtp' | 'jmap'

export interface MailAccountMeta {
  accountId: string
  protocol: MailProtocol
  imapHost: string
  smtpHost: string
  secretRef: string
  requiresImapIdHandshake?: boolean
}

export interface MailMessageRecord {
  id: string
  threadId: string
  folder: string
  from: string
  to: string[]
  cc?: string[]
  subject: string
  date: string
  bodyText: string
  headers?: Record<string, string>
  dkimPass?: boolean
  spfPass?: boolean
  attachments?: Array<{ id: string; filename: string; contentBase64: string }>
}

export interface ApprovalGate {
  request(params: {
    action: string
    summary: string
    details: Record<string, unknown>
  }): Promise<{ approved: boolean; reason?: string }>
}

export interface MaskScanner {
  scan?(text: string): { hasSensitive: boolean; maskedText: string; hits: number }
}

export interface MailBridgeConfig {
  enabled: boolean
  readOnly: boolean
  requireMaskScanBeforeSend: boolean
  maxSummaryBytes: number
  exportDir?: string
  accounts: MailAccountMeta[]
}

export const DEFAULT_MAIL_BRIDGE_CONFIG: MailBridgeConfig = {
  enabled: true,
  readOnly: true,
  requireMaskScanBeforeSend: true,
  maxSummaryBytes: 8192,
  accounts: [],
}

export class MailBridgeError extends Error {
  readonly code: string
  constructor(code: string, message: string) {
    super(`${code}: ${message}`)
    this.name = 'MailBridgeError'
    this.code = code
  }
}
