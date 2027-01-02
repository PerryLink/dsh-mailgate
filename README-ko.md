<div align="center">

# dsh-mailgate

**DSH 멀티 프로토콜 IMAP/SMTP/JMAP 메일 브리지 & `.eml` 증적 아카이버: 163/126/QQ 핸드셰이크, `dsh-mask` 검사, Fail-Closed 승인**

> Digital Staff Hub (DSH) `0.3.x / 0.4.x` 지원 · Node `^24.22.3 || >=26.13.1` · Cordis ID `perrylink-mail-bridge`

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · **한국어** · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

## 주요 특징

- **멀티 프로토콜 및 163/126/QQ 호환**: IMAP, SMTP, JMAP을 지원하며 163/126/QQ `IMAP ID` 핸드셰이크를 내장했습니다.
- **기본 읽기 전용 + 발송 이중 게이트**: 기본 `readOnly: true`에서 `mail_send`를 숨기고 차단하며, 쓰기 모드에서도 `dsh-mask` 아웃바운드 검사와 수신자·CC·제목·첨부를 표시하는 Fail-Closed `ctx.approval`이 필수입니다.
- **`.eml` 증적 아카이빙**: `mail_export_eml`이 전체 MIME 헤더와 DKIM/SPF 요약을 보존해 SHA-256 REP v1 증적 파일로 저장합니다.
- **제로 평문 인증 및 요약 제한**: `dsh-keyseam`(`perrylinkSecret`)으로 호스트 측 인증을 주입하고 스레드 요약을 `maxSummaryBytes`(기본 `8192`바이트)로 제한합니다.

## 빠른 시작

DSH 프로필에 플러그인을 설치합니다:

```bash
dsh plugin --profile <name> add dsh-mailgate
```

기본 읽기 전용 모드에서 `mail_list_folders`, `mail_search`, `mail_read_thread`, `mail_download_attachment`, `mail_export_eml`, `mail_draft_create`를 바로 사용할 수 있습니다.

## 내장 도구

| 도구 | 기본 상태(`readOnly: true`) | 설명 |
| --- | --- | --- |
| `mail_list_folders` | 공개 | IMAP/JMAP 메일함 폴더 목록 조회(163/126/QQ `IMAP ID` 지원). |
| `mail_search` | 공개 | 발신자, 제목, 날짜 또는 폴더별 메일 검색. |
| `mail_read_thread` | 공개 | `maxSummaryBytes` 이하로 제한된 스레드 요약 읽기. |
| `mail_download_attachment` | 공개 | 첨부 파일을 로컬 워크스페이스로 다운로드. |
| `mail_export_eml` | 공개 | 전체 MIME 헤더와 DKIM/SPF 요약이 포함된 `.eml`(SHA-256 REP v1) 내보내기. |
| `mail_draft_create` | 공개 | 발송 없이 초안만 생성. |
| `mail_send` | 숨김(쓰기 모드 + 승인) | `dsh-mask` 검사 및 Fail-Closed `ctx.approval` 후 SMTP/JMAP 발송. |

## 설정

| 키 | 타입 | 기본값 | 설명 |
| --- | --- | --- | --- |
| `enabled` | `boolean` | `true` | `dsh-mailgate` 플러그인 활성화 여부입니다. |
| `readOnly` | `boolean` | `true` | `mail_send`를 숨기고 핸들러와 `tools/pre-execute` 양 계층에서 발송을 차단합니다. |
| `requireMaskScanBeforeSend` | `boolean` | `true` | 발송 전 `dsh-mask` 민감 정보 스캔을 강제합니다. |
| `maxSummaryBytes` | `number` | `8192` | 모델에 반환할 스레드 요약의 최대 바이트 한도입니다. |

자세한 옵션은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

## 생태계 연동 및 보안 경계

- **자격 증명 및 마스킹 연동**: 자격 증명은 `dsh-keyseam`(`perrylinkSecret`)을 통해 호스트 측에서 주입되며, 발송 전 `dsh-mask`로 민감 정보 유출을 차단합니다.
- **SSRF 방어 및 Fail-Closed**: 메일 서버 연결에 SSRF 검사를 적용하며, 승인이 거부되거나 불가하면 발송을 즉시 중단합니다.

## 개발 및 라이선스

```bash
pnpm run check
```

타입 검사, 빌드, 단위 테스트, `G1–G8` 게이트 및 11개 언어 README 동기화 검사를 실행합니다. [docs/MARKET-en.md](docs/MARKET-en.md)와 [LICENSE](LICENSE)를 참고하세요.
