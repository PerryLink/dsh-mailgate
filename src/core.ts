import { createHash, randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  DEFAULT_MAIL_BRIDGE_CONFIG,
  MailBridgeError,
  type ApprovalGate,
  type MailBridgeConfig,
  type MailMessageRecord,
  type MaskScanner,
} from './contracts.js'
import {
  assertSafeFilename,
  assertSafeMailHost,
  enforceMailSendGate,
  needsChinaImapIdHandshake,
} from './guards.js'

export class MailBridgeService {
  readonly #config: MailBridgeConfig
  readonly #messages = new Map<string, MailMessageRecord>()
  readonly #drafts = new Map<string, { draftId: string; to: string[]; cc: string[]; subject: string; body: string }>()
  readonly #exportDir: string
  readonly #maskScanner?: MaskScanner

  constructor(config: Partial<MailBridgeConfig> = {}, maskScanner?: MaskScanner) {
    this.#config = { ...DEFAULT_MAIL_BRIDGE_CONFIG, ...config }
    this.#maskScanner = maskScanner
    const dshHome = process.env.DSH_HOME?.trim() || process.cwd()
    this.#exportDir = this.#config.exportDir ?? path.join(dshHome, 'dsh-mailgate', 'exports')
    for (const acc of this.#config.accounts) {
      assertSafeMailHost(acc.imapHost)
      assertSafeMailHost(acc.smtpHost)
    }
  }

  seedMessage(msg: MailMessageRecord): void {
    this.#messages.set(msg.id, msg)
  }

  getImapHandshakeProfile(host: string) {
    const safeHost = assertSafeMailHost(host)
    return {
      host: safeHost,
      sendImapId: needsChinaImapIdHandshake(safeHost),
      clientId: { name: 'PerryLink-DSH-MailBridge', version: '0.1.0' },
    }
  }

  listFolders(): string[] {
    const set = new Set<string>(['INBOX', 'Sent', 'Drafts', 'Archive'])
    for (const m of this.#messages.values()) set.add(m.folder)
    return [...set]
  }

  search(query: string, folder?: string) {
    const q = query.trim().toLowerCase()
    const matches = [...this.#messages.values()].filter((m) => {
      if (folder && m.folder !== folder) return false
      if (!q) return true
      return (
        m.subject.toLowerCase().includes(q) ||
        m.from.toLowerCase().includes(q) ||
        m.bodyText.toLowerCase().includes(q)
      )
    })
    return matches.map((m) => ({
      id: m.id,
      threadId: m.threadId,
      folder: m.folder,
      from: m.from,
      subject: m.subject,
      date: m.date,
    }))
  }

  readThread(threadId: string) {
    const msgs = [...this.#messages.values()].filter((m) => m.threadId === threadId || m.id === threadId)
    if (msgs.length === 0) {
      throw new MailBridgeError('E_MAIL_THREAD_NOT_FOUND', `Thread not found: ${threadId}`)
    }
    return msgs
  }

  async downloadAttachment(messageId: string, attachmentId: string) {
    const msg = this.#messages.get(messageId)
    if (!msg) throw new MailBridgeError('E_MAIL_NOT_FOUND', `Message not found: ${messageId}`)
    const att = msg.attachments?.find((a) => a.id === attachmentId)
    if (!att) throw new MailBridgeError('E_MAIL_ATTACHMENT_NOT_FOUND', `Attachment not found: ${attachmentId}`)
    const safeName = assertSafeFilename(att.filename)
    const dir = path.join(this.#exportDir, 'attachments')
    await mkdir(dir, { recursive: true })
    const filePath = path.join(dir, `${messageId}-${safeName}`)
    const buf = Buffer.from(att.contentBase64, 'base64')
    await writeFile(filePath, buf)
    return {
      path: filePath,
      bytes: buf.byteLength,
      sha256: createHash('sha256').update(buf).digest('hex'),
    }
  }

  async exportEml(messageId: string) {
    const msg = this.#messages.get(messageId)
    if (!msg) throw new MailBridgeError('E_MAIL_NOT_FOUND', `Message not found: ${messageId}`)
    const authHeader = `dkim=${msg.dkimPass ? 'pass' : 'none'}; spf=${msg.spfPass ? 'pass' : 'none'}`
    const eml = [
      `Message-ID: <${msg.id}@dsh-mailgate.local>`,
      `Date: ${msg.date}`,
      `From: ${msg.from}`,
      `To: ${msg.to.join(', ')}`,
      ...(msg.cc?.length ? [`Cc: ${msg.cc.join(', ')}`] : []),
      `Subject: ${msg.subject}`,
      `Authentication-Results: ${authHeader}`,
      'MIME-Version: 1.0',
      'Content-Type: text/plain; charset=utf-8',
      '',
      msg.bodyText,
    ].join('\r\n')

    await mkdir(this.#exportDir, { recursive: true })
    const outPath = path.join(this.#exportDir, `${assertSafeFilename(msg.id)}.eml`)
    await writeFile(outPath, eml, 'utf8')
    return {
      schema: 'rep/v1' as const,
      path: outPath,
      sha256: createHash('sha256').update(eml, 'utf8').digest('hex'),
      dkimPass: Boolean(msg.dkimPass),
      spfPass: Boolean(msg.spfPass),
    }
  }

  createDraft(params: { to: string[]; cc?: string[]; subject: string; body: string }) {
    const draftId = `draft-${randomUUID().slice(0, 8)}`
    const draft = { draftId, to: [...params.to], cc: [...(params.cc ?? [])], subject: params.subject, body: params.body }
    this.#drafts.set(draftId, draft)
    return draft
  }

  async sendMail(
    params: { to: string[]; cc?: string[]; subject: string; body: string; attachments?: string[] },
    approval?: ApprovalGate,
  ) {
    await enforceMailSendGate({
      readOnly: this.#config.readOnly,
      to: params.to,
      cc: params.cc ?? [],
      subject: params.subject,
      attachments: params.attachments ?? [],
      approval,
    })

    let outboundBody = params.body
    let maskHits = 0
    if (this.#config.requireMaskScanBeforeSend && this.#maskScanner?.scan) {
      const scan = this.#maskScanner.scan(outboundBody)
      maskHits = scan.hits
      outboundBody = scan.maskedText
    }
    return {
      sent: true,
      messageId: `sent-${randomUUID().slice(0, 8)}`,
      to: params.to,
      subject: params.subject,
      maskHits,
      bodyBytes: Buffer.byteLength(outboundBody, 'utf8'),
    }
  }
}
