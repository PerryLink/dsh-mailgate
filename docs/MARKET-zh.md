# 多协议邮件桥与证据归档（dsh-mailgate）

`dsh-mailgate` 是面向 Digital Staff Hub（DSH）的**多协议 IMAP/SMTP/JMAP 邮件桥与 `.eml` 证据归档插件**（Cordis ID `perrylink-mail-bridge`）。它把邮箱读取、草稿起草、合规外发与原始邮件存证收拢在同一套可控边界内，避免 Agent 误发邮件或泄露邮箱凭据。

## 核心能力

- **国内主流与标准协议全覆盖**：支持 IMAP、SMTP 与 JMAP，并内置 163 / 126 / QQ 邮箱 `IMAP ID` 握手兼容。
- **只读默认 + 外发双重保险**：默认 `readOnly: true` 隐藏并拦截 `mail_send`；开启写模式后仍需先通过 `dsh-mask` 出站敏感信息扫描，并走 Fail-Closed `ctx.approval`（完整展示收件人、抄送、主题与附件）。
- **`.eml` 证据链归档**：`mail_export_eml` 完整保留原始 MIME 头与 DKIM/SPF 摘要，输出带 SHA-256 校验值的 REP v1 证据文件。
- **零明文凭据与上下文防爆**：通过 `dsh-keyseam`（`perrylinkSecret`）在宿主侧注入凭据；会话摘要受 `maxSummaryBytes`（默认 `8192` 字节）硬上限约束。

## 适用场景

- 客服、法务、采购或财务团队在 DSH 内检索邮件线程、提取附件并留存不可篡改 `.eml` 证据。
- 需要由 Agent 撰写邮件草稿、经人工审批确认后再外发的日常办公流程。

## 快速安装

```bash
dsh plugin --profile <name> add dsh-mailgate
```

安装后即可使用 `mail_list_folders`、`mail_search`、`mail_read_thread`、`mail_download_attachment`、`mail_export_eml` 与 `mail_draft_create`；如需启用外发，请显式将 `readOnly` 设为 `false`。
