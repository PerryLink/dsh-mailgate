# dsh-mailgate

[简体中文](README.md) · [English](README-en.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)


**面向 DeepSeek Harness 的多协议 IMAP/SMTP/JMAP 邮件桥与 `.eml` 证据归档插件：内置 163/126/QQ `IMAP ID` 握手、`dsh-keyseam` 凭证注入、`dsh-mask` 出站扫描与 Fail-Closed 发送审批。**

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · Apache-2.0 · 零运行时依赖
<!-- /automd:compat -->


### 装完后第一句试试

> 用 `mail_list_folders` 列出邮箱文件夹，并用 `mail_search` 检索最近 5 封未读邮件。

## 简介

`dsh-mailgate`为 DeepSeek Harness 提供 IMAP、SMTP 与 JMAP 邮箱接入能力，内置国内 163、126、QQ 邮箱所需的 `IMAP ID` 握手支持。`mail_export_eml` 可完整保留原始 MIME 头与 DKIM/SPF 验证摘要并输出 SHA-256 REP v1 证据文件；默认只读模式隐藏 `mail_send`，开启写模式后强制叠加 `dsh-mask` 出站扫描与 Fail-Closed `ctx.approval`。

## 快速上手

安装插件并在 Profile 中引入 `cordis.patch.yml`：

```bash
dsh plugin --profile <name> add dsh-mailgate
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

请先安装并配置 `dsh-keyseam` 注入邮箱认证凭据（163/126/QQ 邮箱需使用授权码）。默认即可使用 6 个非发送工具（例如直接发送：“列出邮箱文件夹并检索最近 5 封未读邮件”）；仅在需要外发邮件时再关闭只读并通过脱敏扫描与审批。


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **多协议邮箱接入**：原生支持 IMAP/SMTP/JMAP，并内置 163/126/QQ 邮箱 `IMAP ID` 握手逻辑。
- **取证级 `.eml` 归档（`mail_export_eml`）**：保留完整 MIME 头与 DKIM/SPF 校验摘要，生成带 SHA-256 的 REP v1 证据文件。
- **三层只读与发送审批**：默认 `readOnly: true` 隐藏 `mail_send` 并在 `tools/pre-execute` 阻断绕过；写模式下先经 `dsh-mask` 扫描出站内容，再弹出 Fail-Closed `ctx.approval` 完整展示收件人、抄送、主题与附件。
- **SSRF 防护与零明文凭证**：拦截内网与云元数据主机，认证凭证统一走 `dsh-keyseam`（`perrylinkSecret`）。

## 工作原理

读信与草稿操作通过 `dsh-keyseam` 申请绑定目标主机的凭证句柄，在 SSRF 校验后连接 IMAP/JMAP 服务器（对 163/126/QQ 自动完成 `IMAP ID` 握手），并按 `maxSummaryBytes` 裁剪线程摘要。`mail_export_eml` 输出带 SHA-256 的 REP v1 证据；`mail_send` 仅在 `readOnly: false` 时可见，且受 `requireMaskScanBeforeSend` 与 `ctx.approval` 双重门禁保护。

## 命令、工具与界面

| 工具 | 默认可见性（`readOnly: true`） | 用途 |
|---|---|---|
| `mail_list_folders` | 默认暴露 | 列出 IMAP/JMAP 邮箱文件夹 |
| `mail_search` | 默认暴露 | 按发件人、主题、目录或日期检索邮件 |
| `mail_read_thread` | 默认暴露 | 读取受控字节预算的邮件线程摘要（`<= maxSummaryBytes`） |
| `mail_download_attachment` | 默认暴露 | 下载邮件附件到本地工作区 |
| `mail_export_eml` | 默认暴露 | 导出保留 MIME 头与 DKIM/SPF 摘要的 `.eml` REP v1 证据 |
| `mail_draft_create` | 默认暴露 | 创建邮件草稿（不触发外发） |
| `mail_send` | 隐藏（写模式 + 脱敏扫描 + 审批） | 经 `dsh-mask` 扫描与 Fail-Closed `ctx.approval` 后发送邮件 |

## 配置

支持 `enabled`（`true`）、`readOnly`（`true`）、`requireMaskScanBeforeSend`（`true`）与 `maxSummaryBytes`（`8192`）。完整配置说明见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **三层发信门禁**：默认隐藏 `mail_send` 并阻断 `tools/pre-execute` 绕过；开启写模式后强制 `dsh-mask` 出站扫描与 Fail-Closed `ctx.approval`。
- **SSRF 与零明文认证**：阻断内网及云元数据目标，凭证仅由 `dsh-keyseam` 在宿主内存中注入。
- **输出字节预算**：邮件线程摘要默认上限 `8192` 字节。
- **证据完整性**：`.eml` 归档保留原始 MIME 头与 DKIM/SPF 摘要以便合规或司法取证核验。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（兼容 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`
- **对等依赖**：`@deepseek-ai/cordis ^4.3.0`、`@deepseek-ai/dsh-tools >=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0`
- **运行时依赖**：无（零依赖）

## 扩展与进阶

- **联动 `dsh-mask` 与 `dsh-keyseam`**：为全部邮箱账号建立“宿主零明文认证 + 出站敏感信息扫描 + 人工审批”闭环。
- **联动 `dsh-cal`**：将 `mail_download_attachment` 提取出的 `.ics` 会议邀请直接交由日历桥核对忙闲。

## FAQ

**支持国内 163、126、QQ 邮箱吗？**
支持。插件内置 `IMAP ID` 握手配置，可直接适配 163/126/QQ 邮箱的 IMAP 访问要求。

**模型能在未经我确认的情况下自动发邮件吗？**
不能。默认 `readOnly: true` 会隐藏 `mail_send`；即使关闭只读，每次发送都必须经过 `dsh-mask` 扫描并由你在 Fail-Closed `ctx.approval` 中确认收件人、抄送、主题和附件。

**`mail_export_eml` 会保留哪些取证字段？**
完整保留原始 MIME 头、DKIM/SPF 验证摘要，并生成 SHA-256 REP v1 证据哈希。

## 生态与互操作

`dsh-mailgate`（`perrylink-mail-bridge`）属于 PerryLink Wave 2 桥接套件，与 `dsh-keyseam`、`dsh-mask`、`dsh-cal` 原生协作。完整插件家族见 [docs/family.md](docs/family.md)。

## 开发与许可证

```bash
pnpm install
pnpm run check
```

基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
