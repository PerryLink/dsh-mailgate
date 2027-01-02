<div align="center">

# dsh-mailgate

**DSH 向けマルチプロトコル IMAP/SMTP/JMAP メールブリッジ＆`.eml` 証跡アーカイバー：163/126/QQ ハンドシェイク、`dsh-mask` 検査、Fail-Closed 承認**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 対応 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-mail-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · **日本語** · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 主な特徴

- **マルチプロトコル＆163/126/QQ 対応**：IMAP・SMTP・JMAP に対応し、163/126/QQ の `IMAP ID` ハンドシェイクを標準搭載します。
- **既定読み取り専用＋送信二重ゲート**：既定 `readOnly: true` で `mail_send` を非表示・遮断し、書き込み有効時も `dsh-mask` 検査と宛先・CC・件名・添付を表示する Fail-Closed `ctx.approval` を必須とします。
- **`.eml` 証跡アーカイブ**：`mail_export_eml` が MIME ヘッダーと DKIM/SPF 要約を保持した SHA-256 REP v1 証跡ファイルを出力します。
- **ゼロ平文認証＆要約サイズ制限**：`dsh-keyseam`（`perrylinkSecret`）でホスト側認証を行い、要約を `maxSummaryBytes`（既定 `8192` バイト）以下に抑えます。

## クイックスタート

DSH プロファイルにプラグインを追加します：

```bash
dsh plugin --profile <name> add dsh-mailgate
```

導入直後の読み取り専用モードでは `mail_list_folders`、`mail_search`、`mail_read_thread`、`mail_download_attachment`、`mail_export_eml`、`mail_draft_create` が利用可能です。

## 組み込みツール

| ツール | 既定状態（`readOnly: true`） | 役割 |
| --- | --- | --- |
| `mail_list_folders` | 公開 | IMAP/JMAP フォルダーを一覧表示（163/126/QQ `IMAP ID` 対応）。 |
| `mail_search` | 公開 | 差出人・件名・日付・フォルダーでメールを検索。 |
| `mail_read_thread` | 公開 | `maxSummaryBytes` 以内のスレッド要約を取得。 |
| `mail_download_attachment` | 公開 | 添付ファイルをローカルワークスペースへ保存。 |
| `mail_export_eml` | 公開 | 完全な MIME ヘッダーと DKIM/SPF 要約付き `.eml`（SHA-256 REP v1）を出力。 |
| `mail_draft_create` | 公開 | 送信せずに下書きを作成。 |
| `mail_send` | 非表示（書き込み＋承認） | `dsh-mask` 検査と Fail-Closed `ctx.approval` 後に SMTP/JMAP で送信。 |

## 設定

| キー | 型 | デフォルト | 説明 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-mailgate` プラグインの有効／無効を切り替えます。 |
| `readOnly` | `boolean` | `true` | `mail_send` を隠し、ハンドラーと `tools/pre-execute` の両層で送信を遮断します。 |
| `requireMaskScanBeforeSend` | `boolean` | `true` | 送信前に `dsh-mask` による機密情報スキャンを必須にします。 |
| `maxSummaryBytes` | `number` | `8192` | モデルへ返すスレッド要約の最大バイト数。 |

詳細は [docs/configuration.md](docs/configuration.md) を参照してください。

## エコシステムとセキュリティ境界

- **認証とマスキング連携**：認証情報は `dsh-keyseam`（`perrylinkSecret`）でホスト側解決され、送信前に `dsh-mask` が機密漏えいを検知します。
- **SSRF 防御＆Fail-Closed**：メール接続に SSRF ガードを適用し、承認不可または拒否時は即座に送信を中断します。

## 開発とライセンス

```bash
pnpm run check
```

型チェック、ビルド、テスト、`G1–G8` ゲート、11 言語 README 同期チェックを実行します。[docs/MARKET-en.md](docs/MARKET-en.md) と [LICENSE](LICENSE) を参照してください。
