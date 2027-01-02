<div align="center">

# dsh-mailgate

**Multi-protocol IMAP/SMTP/JMAP email bridge & `.eml` evidence archiver for DSH: 163/126/QQ handshake, `dsh-mask` scan, Fail-Closed approval**

> Built for Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-mail-bridge`

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Highlights

- **Multi-Protocol & Domestic Mailbox Compatibility**: Supports IMAP, SMTP, and JMAP with built-in 163 / 126 / QQ `IMAP ID` handshake.
- **Read-Only Default & Dual Outbound Gate**: Defaults to `readOnly: true`, hiding and blocking `mail_send`. In write mode, `mail_send` still requires `dsh-mask` outbound scanning and Fail-Closed `ctx.approval` displaying recipients, CC, subject, and attachments.
- **`.eml` Forensic Evidence Archiving**: `mail_export_eml` preserves full MIME headers and DKIM/SPF summaries as SHA-256 REP v1 evidence files.
- **Zero-Plaintext Auth & Bounded Summaries**: Resolves credentials host-side via `dsh-keyseam` (`perrylinkSecret`) and caps model-facing thread summaries at `maxSummaryBytes` (`8192` bytes).

## Quick Start

Install the plugin into your DSH profile:

```bash
dsh plugin --profile <name> add dsh-mailgate
```

Out of the box in read-only mode, use `mail_list_folders`, `mail_search`, `mail_read_thread`, `mail_download_attachment`, `mail_export_eml`, and `mail_draft_create`.

## Built-in Tools

| Tool | Default (`readOnly: true`) | Purpose |
| --- | --- | --- |
| `mail_list_folders` | Exposed | List IMAP/JMAP mailbox folders (with 163/126/QQ `IMAP ID` handshake). |
| `mail_search` | Exposed | Search messages by sender, subject, date, or folder. |
| `mail_read_thread` | Exposed | Read a bounded thread summary (`<= maxSummaryBytes`). |
| `mail_download_attachment` | Exposed | Download an attachment into the local workspace. |
| `mail_export_eml` | Exposed | Export `.eml` with full MIME headers and DKIM/SPF summary as SHA-256 REP v1 evidence. |
| `mail_draft_create` | Exposed | Create a draft message without sending. |
| `mail_send` | Hidden (write mode + approval) | Send via SMTP/JMAP after `dsh-mask` scan and Fail-Closed `ctx.approval`. |

## Configuration

| Key | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Enable or disable the `dsh-mailgate` plugin. |
| `readOnly` | `boolean` | `true` | Hides `mail_send` and blocks outbound sending at both handler and `tools/pre-execute` layers. |
| `requireMaskScanBeforeSend` | `boolean` | `true` | Requires `dsh-mask` outbound sensitive-data scanning before `mail_send`. |
| `maxSummaryBytes` | `number` | `8192` | Maximum byte budget for thread summaries returned to the model. |

See [docs/configuration.md](docs/configuration.md) for full configuration details.

## Ecosystem & Security Boundary

- **Credential & Redaction Synergy**: Credentials are injected host-side via `dsh-keyseam` (`perrylinkSecret`) with zero plaintext in model context, and `dsh-mask` scans outbound payloads before send.
- **SSRF Guard & Fail-Closed**: Mail connections enforce SSRF checks, and any unavailable or denied approval immediately aborts `mail_send`.

## Development & License

```bash
pnpm run check
```

Runs typecheck, build, unit tests, `G1–G8` gates, and 11-language README sync checks. See [docs/MARKET-en.md](docs/MARKET-en.md) and [LICENSE](LICENSE).
