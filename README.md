# dsh-mailgate（多协议邮件桥与 .eml 证据归档）

> **npm 包名**：`dsh-mailgate` · **Cordis Row ID**：`perrylink-mail-bridge` · **Wave 2 (P1)**

## 能力边界与安全模型
- 支持 IMAP/SMTP/JMAP，内置国内 163/126/QQ 邮箱 `IMAP ID` 握手配置。
- `mail_export_eml` 保留完整 MIME 头与 DKIM/SPF 验证摘要，输出 REP v1 SHA-256 证据文件。
- **三层只读防绕过（G5）**：默认 `readOnly: true` 下隐藏 `mail_send`；开启写模式后强制触发 Fail-Closed `ctx.approval`（展示收件人/抄送/主题/附件），并联动 `dsh-mask` 扫描出站内容。
- **SSRF 防护 & 零明文凭证（G5/G6）**：拦截内网/元数据主机，认证走 `dsh-keyseam`。

## 工具清单（7 个，只读默认暴露 6 个）
`mail_list_folders` · `mail_search` · `mail_read_thread` · `mail_download_attachment` · `mail_export_eml` · `mail_draft_create` · `mail_send`
