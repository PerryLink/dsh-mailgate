<div align="center">

# dsh-mailgate

**Multiprotokoll-E-Mail-Bridge (IMAP/SMTP/JMAP) & `.eml`-Beweisarchiv für DSH: 163/126/QQ-Handshake, `dsh-mask`-Scan & Fail-Closed-Freigabe**

> Entwickelt für Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-mail-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · **Deutsch** · [Русский](README-ru.md)

</div>

## Highlights

- **Multiprotokoll & 163/126/QQ-Kompatibilität**: Unterstützt IMAP, SMTP und JMAP inklusive integriertem `IMAP ID`-Handshake für 163-, 126- und QQ-Postfächer.
- **Standardmäßig schreibgeschützt & doppelte Versandkontrolle**: `readOnly: true` verbirgt und blockiert `mail_send`; im Schreibmodus sind weiterhin `dsh-mask`-Scan und Fail-Closed `ctx.approval` (Empfänger, CC, Betreff, Anhänge) erforderlich.
- **Forensisches `.eml`-Archiv**: `mail_export_eml` bewahrt vollständige MIME-Header und DKIM/SPF-Zusammenfassungen als SHA-256 REP-v1-Nachweis.
- **Klarschriftfreie Auth & begrenzte Zusammenfassungen**: Hostseitige Zugangsdaten via `dsh-keyseam` (`perrylinkSecret`) und Byte-Limit `maxSummaryBytes` (`8192` Bytes).

## Schnellstart

Installiere das Plugin in deinem DSH-Profil:

```bash
dsh plugin --profile <name> add dsh-mailgate
```

Im standardmäßigen Schreibschutzmodus stehen `mail_list_folders`, `mail_search`, `mail_read_thread`, `mail_download_attachment`, `mail_export_eml` und `mail_draft_create` sofort bereit.

## Enthaltene Werkzeuge

| Werkzeug | Standard (`readOnly: true`) | Zweck |
| --- | --- | --- |
| `mail_list_folders` | Aktiv | Listet IMAP/JMAP-Ordner auf (inkl. 163/126/QQ `IMAP ID`). |
| `mail_search` | Aktiv | Durchsucht Nachrichten nach Absender, Betreff, Datum oder Ordner. |
| `mail_read_thread` | Aktiv | Liest eine begrenzte Thread-Zusammenfassung (`<= maxSummaryBytes`). |
| `mail_download_attachment` | Aktiv | Lädt Anhänge in den lokalen Workspace herunter. |
| `mail_export_eml` | Aktiv | Exportiert `.eml` mit vollständigen MIME-Headern & DKIM/SPF (SHA-256 REP v1). |
| `mail_draft_create` | Aktiv | Erstellt einen Entwurf ohne Versand. |
| `mail_send` | Verborgen (Schreibmodus + Freigabe) | Sendet per SMTP/JMAP nach `dsh-mask`-Scan und Fail-Closed `ctx.approval`. |

## Konfiguration

| Schlüssel | Typ | Standard | Beschreibung |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Aktiviert oder deaktiviert das Plugin `dsh-mailgate`. |
| `readOnly` | `boolean` | `true` | Verbirgt `mail_send` und blockiert den Versand im Handler und in `tools/pre-execute`. |
| `requireMaskScanBeforeSend` | `boolean` | `true` | Erzwingt vor `mail_send` einen `dsh-mask`-Scan auf sensible Daten. |
| `maxSummaryBytes` | `number` | `8192` | Maximales Byte-Budget für an das Modell gelieferte Thread-Zusammenfassungen. |

Siehe [docs/configuration.md](docs/configuration.md) für Details.

## Ökosystem & Sicherheitsgrenze

- **Zugangsdaten & Schwärzung**: `dsh-keyseam` (`perrylinkSecret`) injiziert Geheimnisse hostseitig; `dsh-mask` prüft ausgehende Inhalte.
- **SSRF-Schutz & Fail-Closed**: Mail-Verbindungen sind SSRF-geschützt; jede fehlende oder abgelehnte Freigabe bricht den Versand ab.

## Entwicklung & Lizenz

```bash
pnpm run check
```

Führt Typprüfung, Build, Tests, `G1–G8`-Gates und die Synchronisationsprüfung aller 11 README-Dateien aus. Siehe [docs/MARKET-en.md](docs/MARKET-en.md) und [LICENSE](LICENSE).
