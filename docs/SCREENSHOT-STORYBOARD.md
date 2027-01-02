# dsh-mailgate 截图分镜与采集计划（Screenshot Storyboard）

> 状态：待真实采集（未生成 1440×900 实拍图前，严禁在 11 语 README 中嵌入占位 `<img>`）。
> 采集落盘目录：`C:\dshcap\dsh-mailgate\`（脱敏复核后再拷贝至 `docs/assets/` 并统一回填 11 语 README）。

## 统一视觉规范

- 画布尺寸：`1440×900` PNG，与 DSH 0.4.x 官方控制台主题一致。
- 脱敏要求：严禁出现真实邮箱地址、授权码、客户姓名或真实业务附件；统一使用 `ops@example.com`、`vendor@example.org` 等合成样例。

## 分镜清单

| 编号 | 目标文件名 | 场景与画面焦点 | 预期传达卖点 |
| --- | --- | --- | --- |
| Shot 1 | `mailgate-thread-search.png` | `mail_search` + `mail_read_thread` 返回的 8KB 截断线程摘要卡片与文件夹列表 | 展示多协议检索与上下文字节上限保护 |
| Shot 2 | `mailgate-eml-evidence.png` | `mail_export_eml` 导出 `.eml` 后的 SHA-256 与 DKIM/SPF 校验摘要结果 | 展示不可篡改邮件证据归档能力 |
| Shot 3 | `mailgate-send-approval.png` | `mail_send` 触发 `dsh-mask` 扫描与 Fail-Closed `ctx.approval` 确认卡（收件人/抄送/主题/附件清单） | 展示外发双闸防护，杜绝误发与泄密 |
