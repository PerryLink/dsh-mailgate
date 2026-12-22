# Configuration — dsh-mailgate (`perrylink-mail-bridge`)

This document describes the configuration schema and registered tools for `dsh-mailgate` (Cordis Row ID: `perrylink-mail-bridge`).

## Profile Configuration (`cordis.patch.yml`)

```yaml
- insert:
    - id: perrylink-mail-bridge
      name: 'dsh-mailgate'
      config:
        enabled: true
        readOnly: true
        requireMaskScanBeforeSend: true
        maxSummaryBytes: 8192
```

## Parameters

| Key | Type | Default | Description |
|---|---|---|---|
| `enabled` | `boolean` | `true` | Enable or disable the multi-protocol email bridge plugin. |
| `readOnly` | `boolean` | `true` | Hides `mail_send` and blocks outbound sending at both handler and `tools/pre-execute` layers. When set to `false`, `mail_send` still requires Fail-Closed `ctx.approval` displaying recipients, CC, subject, and attachments. |
| `requireMaskScanBeforeSend` | `boolean` | `true` | Requires `dsh-mask` outbound sensitive-data scanning before `mail_send` can proceed. |
| `maxSummaryBytes` | `number` | `8192` | Maximum byte budget for thread summaries returned to the model. |

## Registered Tools

| Tool | Default Visibility (`readOnly: true`) | Purpose |
|---|---|---|
| `mail_list_folders` | Exposed | List mailbox folders via IMAP or JMAP (including built-in 163/126/QQ `IMAP ID` handshake). |
| `mail_search` | Exposed | Search messages by sender, subject, date, or folder. |
| `mail_read_thread` | Exposed | Read a bounded summary of an email thread (`<= maxSummaryBytes`). |
| `mail_download_attachment` | Exposed | Download an email attachment into the local workspace. |
| `mail_export_eml` | Exposed | Export an email as `.eml` preserving full MIME headers and DKIM/SPF summary as a SHA-256 REP v1 evidence file. |
| `mail_draft_create` | Exposed | Create a draft message without sending. |
| `mail_send` | Hidden (write mode + approval) | Send an email via SMTP/JMAP after `dsh-mask` scan and Fail-Closed `ctx.approval`. |
