<div align="center">

# dsh-mailgate

**DSH 多協定郵件橋與 `.eml` 證據歸檔：IMAP/SMTP/JMAP、163/126/QQ 握手相容、外發脫敏與 Fail-Closed 審批**

> 適用於 Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-mail-bridge`

[简体中文](README.md) · [English](README-en.md) · **繁體中文** · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 核心亮點

- **多協定與主流信箱相容**：支援 IMAP、SMTP、JMAP，並內建 163 / 126 / QQ 信箱 `IMAP ID` 握手。
- **預設唯讀 + 外發雙重閘門**：預設 `readOnly: true` 隱藏並攔截 `mail_send`；開啟寫入模式後仍強制執行 `dsh-mask` 出站脫敏掃描與 Fail-Closed `ctx.approval`（完整顯示收件人、副本、主旨與附件）。
- **`.eml` 證據鏈歸檔**：`mail_export_eml` 保留完整 MIME 標頭與 DKIM/SPF 摘要，輸出附 SHA-256 的 REP v1 證據檔。
- **零明文憑證與摘要限流**：透過 `dsh-keyseam`（`perrylinkSecret`）於宿主側注入憑證，摘要受 `maxSummaryBytes`（預設 `8192` 位元組）上限約束。

## 快速開始

於目標 DSH Profile 安裝外掛：

```bash
dsh plugin --profile <name> add dsh-mailgate
```

安裝後即可於預設唯讀模式下使用 `mail_list_folders`、`mail_search`、`mail_read_thread`、`mail_download_attachment`、`mail_export_eml` 與 `mail_draft_create`。

## 內建工具

| 工具名 | 預設狀態（`readOnly: true`） | 說明 |
| --- | --- | --- |
| `mail_list_folders` | 開放 | 列出 IMAP/JMAP 信箱資料夾（含 163/126/QQ `IMAP ID` 握手）。 |
| `mail_search` | 開放 | 依寄件人、主旨、日期或資料夾檢索郵件。 |
| `mail_read_thread` | 開放 | 讀取不超過 `maxSummaryBytes` 的有界討論串摘要。 |
| `mail_download_attachment` | 開放 | 將郵件附件下載至本地工作區。 |
| `mail_export_eml` | 開放 | 匯出保留完整 MIME 標頭與 DKIM/SPF 摘要的 `.eml`（SHA-256 REP v1 證據）。 |
| `mail_draft_create` | 開放 | 僅建立郵件草稿，不執行寄送。 |
| `mail_send` | 隱藏（需寫入模式 + 審批） | 經 `dsh-mask` 掃描與 Fail-Closed `ctx.approval` 後透過 SMTP/JMAP 寄出。 |

## 配置說明

| 鍵 | 型別 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | 是否啟用 `dsh-mailgate` 外掛。 |
| `readOnly` | `boolean` | `true` | 隱藏 `mail_send` 並於處理器與 `tools/pre-execute` 雙層攔截寄送。 |
| `requireMaskScanBeforeSend` | `boolean` | `true` | 寄送前是否強制呼叫 `dsh-mask` 掃描出站敏感資訊。 |
| `maxSummaryBytes` | `number` | `8192` | 回傳給模型的討論串摘要最大位元組上限。 |

完整配置請參閱 [docs/configuration.md](docs/configuration.md)。

## 生態協同與安全邊界

- **憑證與脫敏聯動**：信箱憑證由 `dsh-keyseam`（`perrylinkSecret`）於宿主側注入，絕不明文入模；外發前聯動 `dsh-mask` 阻斷敏感資訊外洩。
- **SSRF 防護與失敗即拒**：郵件連線內建 SSRF 守衛，任何審批不可用或遭拒情境皆依 Fail-Closed 中止外發。

## 開發校驗與授權條款

```bash
pnpm run check
```

依序執行型別檢查、建置、單元測試、`G1–G8` 門禁與 11 語 README 同步校驗。市場簡介見 [docs/MARKET-zh.md](docs/MARKET-zh.md)，授權條款見 [LICENSE](LICENSE)。
