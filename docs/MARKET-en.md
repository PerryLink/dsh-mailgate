# Mail Bridge (dsh-mailgate)

`dsh-mailgate` is a **multi-protocol IMAP/SMTP/JMAP email bridge and `.eml` evidence archiver** for Digital Staff Hub (DSH), registered under Cordis ID `perrylink-mail-bridge`. It keeps inbox triage, draft creation, outbound sending, and forensic `.eml` archiving inside a strict security boundary.

## Key Capabilities

- **Multi-Protocol & Domestic Mailbox Support**: Connects via IMAP, SMTP, and JMAP with built-in 163 / 126 / QQ `IMAP ID` handshake compatibility.
- **Read-Only Default & Dual Outbound Guard**: Defaults to `readOnly: true` (hiding and blocking `mail_send`). Even in write mode, `mail_send` requires `dsh-mask` sensitive-data scanning plus Fail-Closed `ctx.approval` displaying recipients, CC, subject, and attachments.
- **Verifiable `.eml` Evidence Archiving**: `mail_export_eml` preserves full MIME headers and DKIM/SPF summaries as SHA-256 REP v1 evidence files.
- **Zero-Plaintext Auth & Bounded Summaries**: Injects credentials host-side via `dsh-keyseam` (`perrylinkSecret`) and caps thread summaries at `maxSummaryBytes` (`8192` bytes by default).

## Ideal For

- Legal, finance, procurement, and support workflows that search threads, download attachments, and preserve tamper-evident `.eml` records.
- Teams drafting outbound replies with an agent while enforcing mandatory human sign-off before sending.

## Quick Install

```bash
dsh plugin --profile <name> add dsh-mailgate
```

Start with `mail_list_folders`, `mail_search`, `mail_read_thread`, `mail_download_attachment`, `mail_export_eml`, and `mail_draft_create` in safe read-only mode.
