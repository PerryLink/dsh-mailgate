import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { MailBridgeService } from '../lib/core.js'
import { assertSafeMailHost, needsChinaImapIdHandshake } from '../lib/guards.js'
import { apply } from '../lib/index.js'

test('163/126/QQ hosts enable IMAP ID handshake and SSRF blocks private/metadata hosts', () => {
  assert.equal(needsChinaImapIdHandshake('imap.163.com'), true)
  assert.equal(needsChinaImapIdHandshake('imap.qq.com'), true)
  assert.equal(needsChinaImapIdHandshake('imap.fastmail.com'), false)
  assert.throws(() => assertSafeMailHost('169.254.169.254'), /E_MAIL_SSRF_BLOCKED/)
  assert.throws(() => assertSafeMailHost('[::ffff:127.0.0.1]'), /E_MAIL_SSRF_BLOCKED/)
})

test('mail_export_eml produces REP v1 SHA-256 evidence and mail_send fails closed without approval', async (t) => {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'dsh-mail-eml-'))
  t.after(() => rm(dir, { recursive: true, force: true }))

  const svc = new MailBridgeService({ readOnly: false, exportDir: dir })
  svc.seedMessage({
    id: 'msg-001',
    threadId: 'th-001',
    folder: 'INBOX',
    from: 'legal@corp.local',
    to: ['counsel@corp.local'],
    subject: 'Contract Notice',
    date: '2026-12-20T08:00:00Z',
    bodyText: 'Signed notice enclosed.',
    dkimPass: true,
    spfPass: true,
  })

  const eml = await svc.exportEml('msg-001')
  assert.equal(eml.schema, 'rep/v1')
  assert.equal(eml.dkimPass, true)
  assert.equal(eml.sha256.length, 64)

  await assert.rejects(
    () => svc.sendMail({ to: ['a@b.local'], subject: 'Hi', body: 'Hello' }),
    /E_MAIL_APPROVAL_REQUIRED/,
  )
})

test('readOnly mode hides mail_send at registration and blocks it in tools/pre-execute', async () => {
  const registered: Array<{ name: string }> = []
  let hook: ((exec: { name: string; arguments?: unknown }, next: () => Promise<{ kind: 'allow' }>) => unknown) | undefined
  await apply({
    get: () => undefined,
    tools: { register: (t: { name: string }) => registered.push(t) },
    on: (ev: string, fn: (...args: any[]) => unknown) => { if (ev === 'tools/pre-execute') hook = fn as typeof hook },
  } as never)
  assert.equal(registered.length, 6)
  assert.ok(!registered.some((t) => t.name === 'mail_send'))
  await assert.rejects(async () => await hook?.({ name: 'mail_send', arguments: {} }, async () => ({ kind: 'allow' as const })), /E_MAIL_PREEXEC_BLOCKED/)
})
