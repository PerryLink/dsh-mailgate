import { isIP } from 'node:net'
import { MailBridgeError, type ApprovalGate } from './contracts.js'

const CN_IMAP_ID_DOMAINS = ['163.com', '126.com', 'yeah.net', 'qq.com']

export function assertSafeMailHost(host: string): string {
  const h = host.trim().toLowerCase().replace(/^\[|\]$/g, '')
  if (!h || h === 'localhost' || h === '::1' || h === '169.254.169.254' || h === 'metadata.google.internal') {
    throw new MailBridgeError('E_MAIL_SSRF_BLOCKED', `Blocked internal/metadata mail host: ${host}`)
  }
  const mapped = /^::ffff:(\d+\.\d+\.\d+\.\d+)$/i.exec(h)?.[1]
  const ipv4 = mapped ?? (isIP(h) === 4 ? h : undefined)
  if (ipv4) {
    const p = ipv4.split('.').map(Number)
    if (p[0] === 127 || p[0] === 10 || p[0] === 0 || (p[0] === 169 && p[1] === 254) || (p[0] === 172 && p[1] >= 16 && p[1] <= 31) || (p[0] === 192 && p[1] === 168)) {
      throw new MailBridgeError('E_MAIL_SSRF_BLOCKED', `Blocked private IP mail host: ${host}`)
    }
  }
  return h
}

export function needsChinaImapIdHandshake(host: string): boolean {
  const h = host.toLowerCase()
  return CN_IMAP_ID_DOMAINS.some((d) => h === d || h.endsWith(`.${d}`))
}

export function assertSafeFilename(filename: string): string {
  const base = filename.replace(/[/\\]/g, '_').replace(/\.\./g, '_').trim()
  if (!base || base === '.' || base === '..') {
    throw new MailBridgeError('E_MAIL_INVALID_FILENAME', `Invalid attachment filename: ${filename}`)
  }
  return base
}

export async function enforceMailSendGate(params: {
  readOnly: boolean
  to: readonly string[]
  cc: readonly string[]
  subject: string
  attachments: readonly string[]
  approval?: ApprovalGate
}): Promise<void> {
  if (params.readOnly) {
    throw new MailBridgeError('E_MAIL_READONLY_BLOCKED', 'mail_send is blocked while readOnly=true')
  }
  if (!params.approval) {
    throw new MailBridgeError('E_MAIL_APPROVAL_REQUIRED', 'Fail-closed: ctx.approval is required before sending any email')
  }
  const decision = await params.approval.request({
    action: 'mail_send',
    summary: `Send email "${params.subject}" to ${params.to.join(', ')}`,
    details: {
      to: [...params.to],
      cc: [...params.cc],
      subject: params.subject,
      attachments: [...params.attachments],
    },
  })
  if (!decision.approved) {
    throw new MailBridgeError('E_MAIL_APPROVAL_REJECTED', decision.reason || 'Email send rejected by user approval gate')
  }
}

export function clampSummary(text: string, maxBytes = 8192): string {
  if (Buffer.byteLength(text, 'utf8') <= maxBytes) return text
  const suffix = '\n...[truncated to <=8 KB budget]'
  return Buffer.from(text, 'utf8').subarray(0, maxBytes - Buffer.byteLength(suffix, 'utf8')).toString('utf8') + suffix
}
