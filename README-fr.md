<div align="center">

# dsh-mailgate

**Passerelle e-mail IMAP/SMTP/JMAP et archiveur `.eml` pour DSH : poignée de main 163/126/QQ, contrôle `dsh-mask` et approbation Fail-Closed**

> Conçu pour Digital Staff Hub (DSH) `0.3.x / 0.4.x` · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-mail-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · **Français** · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## Points forts

- **Multiprotocole et compatibilité 163/126/QQ** : prend en charge IMAP, SMTP et JMAP avec poignée de main `IMAP ID` intégrée pour 163, 126 et QQ.
- **Lecture seule par défaut et double garde d'envoi** : `readOnly: true` masque et bloque `mail_send` ; en mode écriture, `mail_send` impose un contrôle `dsh-mask` et une approbation Fail-Closed `ctx.approval` (destinataires, CC, objet et pièces jointes).
- **Archivage probant `.eml`** : `mail_export_eml` conserve les en-têtes MIME complets et le résumé DKIM/SPF sous forme de preuve REP v1 SHA-256.
- **Auth sans texte clair et résumés bornés** : identifiants injectés côté hôte via `dsh-keyseam` (`perrylinkSecret`) et résumés plafonnés à `maxSummaryBytes` (`8192` octets).

## Démarrage rapide

Installez le plugin dans votre profil DSH :

```bash
dsh plugin --profile <name> add dsh-mailgate
```

En mode lecture seule par défaut, utilisez `mail_list_folders`, `mail_search`, `mail_read_thread`, `mail_download_attachment`, `mail_export_eml` et `mail_draft_create`.

## Outils fournis

| Outil | État par défaut (`readOnly: true`) | Rôle |
| --- | --- | --- |
| `mail_list_folders` | Exposé | Liste les dossiers IMAP/JMAP (avec `IMAP ID` 163/126/QQ). |
| `mail_search` | Exposé | Recherche par expéditeur, objet, date ou dossier. |
| `mail_read_thread` | Exposé | Lit un résumé borné du fil (`<= maxSummaryBytes`). |
| `mail_download_attachment` | Exposé | Télécharge une pièce jointe dans l'espace local. |
| `mail_export_eml` | Exposé | Exporte un `.eml` avec en-têtes MIME et DKIM/SPF en preuve SHA-256 REP v1. |
| `mail_draft_create` | Exposé | Crée un brouillon sans l'envoyer. |
| `mail_send` | Masqué (écriture + approbation) | Envoie via SMTP/JMAP après contrôle `dsh-mask` et `ctx.approval` Fail-Closed. |

## Configuration

| Clé | Type | Valeur par défaut | Description |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | Active ou désactive le plugin `dsh-mailgate`. |
| `readOnly` | `boolean` | `true` | Masque `mail_send` et bloque l'envoi au niveau du gestionnaire et de `tools/pre-execute`. |
| `requireMaskScanBeforeSend` | `boolean` | `true` | Impose une analyse `dsh-mask` des données sensibles avant `mail_send`. |
| `maxSummaryBytes` | `number` | `8192` | Plafond en octets des résumés de fils renvoyés au modèle. |

Voir [docs/configuration.md](docs/configuration.md) pour tous les paramètres.

## Écosystème et frontière de sécurité

- **Identifiants et masquage** : `dsh-keyseam` (`perrylinkSecret`) gère les secrets côté hôte et `dsh-mask` contrôle les envois sortants.
- **Protection SSRF et Fail-Closed** : garde SSRF sur les connexions mail et annulation immédiate si l'approbation échoue ou est refusée.

## Développement et licence

```bash
pnpm run check
```

Exécute la vérification des types, le build, les tests, les portes `G1–G8` et la synchronisation des 11 README. Voir [docs/MARKET-en.md](docs/MARKET-en.md) et [LICENSE](LICENSE).
