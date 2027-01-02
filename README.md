<div align="center">

# dsh-mailgate

**DSH 多协议邮件桥与 `.eml` 证据归档：IMAP/SMTP/JMAP、163/126/QQ 握手兼容、外发脱敏与 Fail-Closed 审批**

> 适用于 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-mail-bridge`

**简体中文** · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心亮点

- **多协议与国内邮箱握手兼容**：支持 IMAP、SMTP、JMAP，并内置 163 / 126 / QQ 邮箱 `IMAP ID` 握手，无需额外代理即可直连。
- **默认只读 + 外发双重闸门**：默认 `readOnly: true` 隐藏并拦截 `mail_send`；开启写模式后仍强制经过 `dsh-mask` 出站脱敏扫描与 Fail-Closed `ctx.approval`（完整展示收件人、抄送、主题与附件）。
- **`.eml` 证据链归档**：`mail_export_eml` 保留完整 MIME 头与 DKIM/SPF 摘要，输出带 SHA-256 校验值的 REP v1 证据文件。
- **零明文凭据与摘要限流**：通过 `dsh-keyseam`（`perrylinkSecret`）宿主侧注入凭据；线程摘要受 `maxSummaryBytes`（默认 `8192` 字节）硬上限约束。

## 快速开始

在目标 DSH Profile 中安装插件：

```bash
dsh plugin --profile <name> add dsh-mailgate
```

安装后即可在默认只读模式下使用 `mail_list_folders`、`mail_search`、`mail_read_thread`、`mail_download_attachment`、`mail_export_eml` 与 `mail_draft_create`。

## 内置工具

| 工具名 | 默认状态（`readOnly: true`） | 说明 |
| --- | --- | --- |
| `mail_list_folders` | 开放 | 列出 IMAP/JMAP 邮箱文件夹（含 163/126/QQ `IMAP ID` 握手）。 |
| `mail_search` | 开放 | 按发件人、主题、日期或文件夹检索邮件。 |
| `mail_read_thread` | 开放 | 读取不超过 `maxSummaryBytes` 的有界线程摘要。 |
| `mail_download_attachment` | 开放 | 将邮件附件下载到本地工作区。 |
| `mail_export_eml` | 开放 | 导出保留完整 MIME 头与 DKIM/SPF 摘要的 `.eml`（SHA-256 REP v1 证据）。 |
| `mail_draft_create` | 开放 | 仅创建邮件草稿，不执行外发。 |
| `mail_send` | 隐藏（需写模式 + 审批） | 经 `dsh-mask` 扫描与 Fail-Closed `ctx.approval` 后通过 SMTP/JMAP 发送。 |

## 配置说明

| 键 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 是否启用 `dsh-mailgate` 插件。 |
| `readOnly` | `boolean` | `true` | 隐藏 `mail_send` 并在处理器与 `tools/pre-execute` 双层拦截外发。 |
| `requireMaskScanBeforeSend` | `boolean` | `true` | 发送前是否强制调用 `dsh-mask` 扫描出站敏感信息。 |
| `maxSummaryBytes` | `number` | `8192` | 返回给模型的线程摘要最大字节上限。 |

完整配置与协议适配说明见 [docs/configuration.md](docs/configuration.md)。

## 生态协同与安全边界

- **凭证与脱敏联动**：邮箱凭据统一由 `dsh-keyseam`（`perrylinkSecret`）在宿主侧解析，绝不以明文进入上下文；外发前联动 `dsh-mask` 阻断敏感字段泄露。
- **SSRF 防护与失败即拒**：邮件服务器连接内置 SSRF 守卫，任何审批不可用或被拒场景均按 Fail-Closed 中止外发。

## 开发校验与许可证

```bash
pnpm run check
```

串联执行类型检查、构建、单元测试、`G1–G8` 门禁与 11 语 README 同步校验。市场页见 [docs/MARKET-zh.md](docs/MARKET-zh.md)，许可协议见 [LICENSE](LICENSE)。
