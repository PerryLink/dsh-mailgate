# dsh-mailgate

[简体中文](README.md) · [English](README-en.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

English | [简体中文](README-zh.md)

**Multi-protocol IMAP/SMTP/JMAP email bridge and `.eml` REP v1 evidence archiver for DeepSeek Harness — built-in 163/126/QQ `IMAP ID` handshake, `dsh-keyseam` auth, `dsh-mask` outbound scanning, and Fail-Closed `mail_send` approval.**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `>=24.9.0 <25 || >=26.13.1` · Apache-2.0 · Zero runtime dependencies
<!-- /automd:compat -->

## Overview

`dsh-mailgate` bridges IMAP, SMTP, and JMAP mailboxes into DeepSeek Harness, including built-in `IMAP ID` handshake support for Chinese providers (163, 126, QQ Mail). It archives complete `.eml` files with full MIME headers, DKIM/SPF verification summaries, and SHA-256 REP v1 evidence hashes, while keeping `mail_send` hidden in default read-only mode and gating outbound delivery behind `dsh-mask` scanning and Fail-Closed `ctx.approval`.

## Quick Start

> **Before You Start**: Store your IMAP/SMTP/JMAP password or app token in `dsh-keyseam` (`perrylinkSecret`) first. Defaults to `readOnly: true` (`mail_send` stays hidden until `readOnly: false`).

Install the plugin and add its profile patch (`cordis.patch.yml`):

```bash
dsh plugin --profile <name> add dsh-mailgate
# Replace <name> with `desktop` (DSH Desktop) or `web` (CLI/Web)
```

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

**First prompt to try**: `List my mailbox folders and summarize the 5 most recent unread emails` (uses `mail_list_folders`, `mail_search`, `mail_read_thread` in default read-only mode; set `readOnly: false` only when you need approval-gated `mail_send`).

## Core Capabilities

- **Multi-protocol mailbox access**: Supports IMAP, SMTP, and JMAP with built-in 163/126/QQ `IMAP ID` handshake handling.
- **Forensic `.eml` evidence archiving (`mail_export_eml`)**: Preserves full MIME headers and DKIM/SPF verification summaries in SHA-256 REP v1 evidence bundles.
- **Three-layer read-only & outbound approval**: Defaults to `readOnly: true`, hiding `mail_send` and blocking bypasses at `tools/pre-execute`; when write mode is enabled, `mail_send` runs `dsh-mask` sensitive-data scanning and requires Fail-Closed `ctx.approval` displaying recipients, CC, subject, and attachments.
- **SSRF & zero-plaintext auth**: Blocks internal/metadata hosts and resolves mailbox credentials through `dsh-keyseam` (`perrylinkSecret`).

## How It Works

Read and draft operations authenticate via host-bound leases from `dsh-keyseam`, connect over SSRF-guarded IMAP/JMAP endpoints (performing `IMAP ID` handshake for 163/126/QQ when required), and cap thread summaries at `maxSummaryBytes`. Exporting via `mail_export_eml` saves raw MIME plus DKIM/SPF metadata and SHA-256 digests. Outbound `mail_send` is only exposed when `readOnly: false`, runs `dsh-mask` scanning if `requireMaskScanBeforeSend: true`, and requires explicit Fail-Closed `ctx.approval`.

## Commands, Tools & UI

| Tool | Default Visibility (`readOnly: true`) | Purpose |
|---|---|---|
| `mail_list_folders` | Exposed | List mailbox folders via IMAP or JMAP |
| `mail_search` | Exposed | Search emails by sender, subject, folder, or date |
| `mail_read_thread` | Exposed | Read a bounded thread summary (`<= maxSummaryBytes`) |
| `mail_download_attachment` | Exposed | Save an email attachment into the local workspace |
| `mail_export_eml` | Exposed | Export `.eml` with MIME headers, DKIM/SPF summary, and SHA-256 REP v1 hash |
| `mail_draft_create` | Exposed | Create an email draft without sending |
| `mail_send` | Hidden (write mode + mask + approval) | Send via SMTP/JMAP after `dsh-mask` scan and Fail-Closed `ctx.approval` |

## Configuration

Configurable options are `enabled` (`true`), `readOnly` (`true`), `requireMaskScanBeforeSend` (`true`), and `maxSummaryBytes` (`8192`). See [docs/configuration.md](docs/configuration.md) for the complete schema.

## Security Boundaries, Permissions & Known Limitations

- **Three-layer send guard**: `mail_send` is hidden in `readOnly: true` mode and blocked at `tools/pre-execute`; even in write mode it requires `dsh-mask` scanning (by default) and Fail-Closed `ctx.approval` showing recipients, CC, subject, and attachments.
- **SSRF & zero-plaintext credentials**: Blocks internal and cloud-metadata hosts; credentials are injected solely by `dsh-keyseam`.
- **Context budget**: Thread summaries are bounded by `maxSummaryBytes` (`8192` bytes by default).
- **Evidence integrity**: `.eml` exports retain original MIME headers and DKIM/SPF results for downstream verification.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Peer dependencies**: `@deepseek-ai/cordis ^4.2.1`, `@deepseek-ai/dsh-tools >=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`
- **Runtime dependencies**: None (zero dependencies)

## Extensions & Advanced Usage

- **Pair with `dsh-mask` and `dsh-keyseam`**: Enforce outbound PII redaction checks and host-bound credential leases across all mail accounts.
- **Pair with `dsh-cal`**: Cross-check `.ics` calendar attachments extracted via `mail_download_attachment`.

## FAQ

**Does `dsh-mailgate` work with 163, 126, and QQ Mail?**
Yes. It includes built-in `IMAP ID` handshake support required by 163, 126, and QQ IMAP servers.

**Can the model send an email without my approval?**
No. `mail_send` is hidden by default (`readOnly: true`), and when write mode is enabled it requires both `dsh-mask` scanning and Fail-Closed `ctx.approval` showing all recipients, CC, subject, and attachments.

**What does `mail_export_eml` preserve?**
Full raw MIME headers, DKIM/SPF verification summaries, and a SHA-256 REP v1 evidence hash.

## Ecosystem & Interoperability

`dsh-mailgate` (`perrylink-mail-bridge`) integrates with `dsh-keyseam`, `dsh-mask`, and `dsh-cal` in the PerryLink Wave 2 bridge suite. Browse the full catalog in [docs/family.md](docs/family.md).

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the [Apache-2.0](LICENSE) license.

<!-- automd:footer -->
<!-- /automd:footer -->
