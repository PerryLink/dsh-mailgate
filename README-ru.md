<div align="center">

# dsh-mailgate

**Мультипротокольный почтовый шлюз IMAP/SMTP/JMAP и архиватор `.eml` для DSH: рукопожатие 163/126/QQ, проверка `dsh-mask` и Fail-Closed подтверждение**

> Создан для Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-mail-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · **Русский**

</div>

## Ключевые особенности

- **Мультипротокол и совместимость с 163/126/QQ**: поддержка IMAP, SMTP и JMAP со встроенным рукопожатием `IMAP ID` для почты 163, 126 и QQ.
- **Только чтение по умолчанию и двойная защита отправки**: `readOnly: true` скрывает и блокирует `mail_send`; в режиме записи отправка всё равно требует сканирования `dsh-mask` и Fail-Closed `ctx.approval` (получатели, копия, тема и вложения).
- **Доказательное архивирование `.eml`**: `mail_export_eml` сохраняет полные MIME-заголовки и сводку DKIM/SPF как свидетельство REP v1 с SHA-256.
- **Аутентификация без открытого текста и лимит сводок**: учётные данные подставляются на стороне хоста через `dsh-keyseam` (`perrylinkSecret`), а сводка ограничена `maxSummaryBytes` (`8192` байт).

## Быстрый старт

Установите плагин в ваш профиль DSH:

```bash
dsh plugin --profile <name> add dsh-mailgate
```

В режиме «только чтение» по умолчанию доступны `mail_list_folders`, `mail_search`, `mail_read_thread`, `mail_download_attachment`, `mail_export_eml` и `mail_draft_create`.

## Инструменты

| Инструмент | По умолчанию (`readOnly: true`) | Назначение |
| --- | --- | --- |
| `mail_list_folders` | Доступен | Список папок IMAP/JMAP (включая `IMAP ID` 163/126/QQ). |
| `mail_search` | Доступен | Поиск писем по отправителю, теме, дате или папке. |
| `mail_read_thread` | Доступен | Чтение ограниченной сводки цепочки (`<= maxSummaryBytes`). |
| `mail_download_attachment` | Доступен | Загрузка вложений в локальное рабочее пространство. |
| `mail_export_eml` | Доступен | Экспорт `.eml` с MIME-заголовками и DKIM/SPF (SHA-256 REP v1). |
| `mail_draft_create` | Доступен | Создание черновика без отправки. |
| `mail_send` | Скрыт (запись + одобрение) | Отправка через SMTP/JMAP после проверки `dsh-mask` и Fail-Closed `ctx.approval`. |

## Конфигурация

| Ключ | Тип | По умолчанию | Описание |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Включает или отключает плагин `dsh-mailgate`. |
| `readOnly` | `boolean` | `true` | Скрывает `mail_send` и блокирует отправку в обработчике и `tools/pre-execute`. |
| `requireMaskScanBeforeSend` | `boolean` | `true` | Требует сканирование `dsh-mask` перед вызовом `mail_send`. |
| `maxSummaryBytes` | `number` | `8192` | Максимальный размер сводки цепочки писем для модели (в байтах). |

Подробности см. в [docs/configuration.md](docs/configuration.md).

## Экосистема и границы безопасности

- **Секреты и маскирование**: `dsh-keyseam` (`perrylinkSecret`) хранит секреты на хосте, а `dsh-mask` проверяет исходящие письма.
- **Защита от SSRF и Fail-Closed**: почтовые соединения защищены от SSRF, а отказ или сбой подтверждения немедленно отменяет отправку.

## Разработка и лицензия

```bash
pnpm run check
```

Запускает проверку типов, сборку, тесты, проверки `G1–G8` и синхронизацию 11 файлов README. См. [docs/MARKET-en.md](docs/MARKET-en.md) и [LICENSE](LICENSE).
