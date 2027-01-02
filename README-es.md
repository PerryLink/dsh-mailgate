<div align="center">

# dsh-mailgate

**Puente de correo IMAP/SMTP/JMAP y archivador `.eml` para DSH: compatibilidad 163/126/QQ, escaneo `dsh-mask` y aprobación Fail-Closed**

> Diseñado para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-mail-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · **Español** · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Aspectos destacados

- **Multiprotocolo y compatibilidad 163/126/QQ**: admite IMAP, SMTP y JMAP, incluyendo el saludo `IMAP ID` para buzones 163, 126 y QQ.
- **Solo lectura por defecto y doble puerta de salida**: `readOnly: true` oculta y bloquea `mail_send`; en modo escritura, `mail_send` sigue exigiendo escaneo `dsh-mask` y aprobación Fail-Closed `ctx.approval` (destinatarios, CC, asunto y adjuntos).
- **Archivo forense `.eml`**: `mail_export_eml` conserva cabeceras MIME completas y resumen DKIM/SPF como evidencia REP v1 con SHA-256.
- **Autenticación sin texto plano y resúmenes acotados**: inyecta credenciales vía `dsh-keyseam` (`perrylinkSecret`) y limita los resúmenes a `maxSummaryBytes` (`8192` bytes por defecto).

## Inicio rápido

Instala el plugin en tu perfil de DSH:

```bash
dsh plugin --profile <name> add dsh-mailgate
```

En el modo solo lectura predeterminado puedes usar `mail_list_folders`, `mail_search`, `mail_read_thread`, `mail_download_attachment`, `mail_export_eml` y `mail_draft_create`.

## Herramientas integradas

| Herramienta | Estado predeterminado (`readOnly: true`) | Función |
| --- | --- | --- |
| `mail_list_folders` | Expuesta | Lista carpetas IMAP/JMAP (con saludo `IMAP ID` 163/126/QQ). |
| `mail_search` | Expuesta | Busca mensajes por remitente, asunto, fecha o carpeta. |
| `mail_read_thread` | Expuesta | Lee un resumen acotado del hilo (`<= maxSummaryBytes`). |
| `mail_download_attachment` | Expuesta | Descarga adjuntos al espacio de trabajo local. |
| `mail_export_eml` | Expuesta | Exporta `.eml` con cabeceras MIME y DKIM/SPF como evidencia SHA-256 REP v1. |
| `mail_draft_create` | Expuesta | Crea un borrador sin enviarlo. |
| `mail_send` | Oculta (escritura + aprobación) | Envía vía SMTP/JMAP tras escaneo `dsh-mask` y `ctx.approval` Fail-Closed. |

## Configuración

| Clave | Tipo | Valor predeterminado | Descripción |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Habilita o deshabilita el plugin `dsh-mailgate`. |
| `readOnly` | `boolean` | `true` | Oculta `mail_send` y bloquea el envío tanto en el manejador como en `tools/pre-execute`. |
| `requireMaskScanBeforeSend` | `boolean` | `true` | Exige escaneo de datos sensibles con `dsh-mask` antes de `mail_send`. |
| `maxSummaryBytes` | `number` | `8192` | Límite máximo en bytes del resumen de hilos devuelto al modelo. |

Consulta [docs/configuration.md](docs/configuration.md) para más detalles.

## Ecosistema y frontera de seguridad

- **Credenciales y redacción**: `dsh-keyseam` (`perrylinkSecret`) gestiona las credenciales en el host y `dsh-mask` audita el contenido saliente.
- **Protección SSRF y Fail-Closed**: las conexiones de correo aplican control SSRF y cualquier rechazo o fallo de aprobación aborta el envío.

## Desarrollo y licencia

```bash
pnpm run check
```

Ejecuta verificación de tipos, compilación, pruebas, puertas `G1–G8` y sincronización de los 11 README. Ver [docs/MARKET-en.md](docs/MARKET-en.md) y [LICENSE](LICENSE).
