<div align="center">

# dsh-mailgate

**Ponte de e-mail IMAP/SMTP/JMAP e arquivador `.eml` para DSH: handshake 163/126/QQ, varredura `dsh-mask` e aprovação Fail-Closed**

> Desenvolvido para Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-mail-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · **Português** · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Destaques

- **Multiprotocolo e compatibilidade 163/126/QQ**: suporta IMAP, SMTP e JMAP com handshake `IMAP ID` integrado para caixas 163, 126 e QQ.
- **Somente leitura por padrão e dupla barreira de envio**: `readOnly: true` oculta e bloqueia `mail_send`; no modo escrita, ainda exige varredura `dsh-mask` e `ctx.approval` Fail-Closed (destinatários, CC, assunto e anexos).
- **Arquivamento forense `.eml`**: `mail_export_eml` preserva cabeçalhos MIME completos e resumo DKIM/SPF como evidência REP v1 com SHA-256.
- **Autenticação sem texto simples e resumos limitados**: usa `dsh-keyseam` (`perrylinkSecret`) no host e limita resumos a `maxSummaryBytes` (`8192` bytes).

## Início rápido

Instale o plugin no seu perfil DSH:

```bash
dsh plugin --profile <name> add dsh-mailgate
```

No modo somente leitura padrão, utilize `mail_list_folders`, `mail_search`, `mail_read_thread`, `mail_download_attachment`, `mail_export_eml` e `mail_draft_create`.

## Ferramentas incluídas

| Ferramenta | Padrão (`readOnly: true`) | Finalidade |
| --- | --- | --- |
| `mail_list_folders` | Exposta | Lista pastas IMAP/JMAP (com handshake `IMAP ID` 163/126/QQ). |
| `mail_search` | Exposta | Pesquisa mensagens por remetente, assunto, data ou pasta. |
| `mail_read_thread` | Exposta | Lê um resumo limitado do encadeamento (`<= maxSummaryBytes`). |
| `mail_download_attachment` | Exposta | Baixa anexos para o workspace local. |
| `mail_export_eml` | Exposta | Exporta `.eml` com cabeçalhos MIME e DKIM/SPF como evidência SHA-256 REP v1. |
| `mail_draft_create` | Exposta | Cria rascunho sem enviar. |
| `mail_send` | Oculta (escrita + aprovação) | Envia via SMTP/JMAP após varredura `dsh-mask` e `ctx.approval` Fail-Closed. |

## Configuração

| Chave | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Ativa ou desativa o plugin `dsh-mailgate`. |
| `readOnly` | `boolean` | `true` | Oculta `mail_send` e bloqueia envios no handler e em `tools/pre-execute`. |
| `requireMaskScanBeforeSend` | `boolean` | `true` | Exige varredura de dados sensíveis via `dsh-mask` antes de `mail_send`. |
| `maxSummaryBytes` | `number` | `8192` | Limite máximo em bytes para resumos de threads devolvidos ao modelo. |

Consulte [docs/configuration.md](docs/configuration.md) para detalhes completos.

## Ecossistema e fronteira de segurança

- **Credenciais e mascaramento**: credenciais resolvidas via `dsh-keyseam` (`perrylinkSecret`) no host e saída auditada por `dsh-mask`.
- **Proteção SSRF e Fail-Closed**: conexões de e-mail aplicam guardas SSRF e qualquer recusa de aprovação aborta o envio.

## Desenvolvimento e licença

```bash
pnpm run check
```

Executa checagem de tipos, build, testes, portões `G1–G8` e sincronização dos 11 README. Veja [docs/MARKET-en.md](docs/MARKET-en.md) e [LICENSE](LICENSE).
