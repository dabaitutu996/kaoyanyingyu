# Codex 执行指令（全自动模式）

> 这是给 codex 的执行手册。codex 启动时只需读这一个文件 + 4 份 plan，按规则全自动跑完 M1→M2→M3→M4，最后输出 `REPORT.md`。

## 当前状态

- 分支：`m1-foundation`
- 已完成：M1 Task 1（备份 `src/App.tsx`）
- 从 **M1 Task 2** 接着做

## 四份 plan（必须按顺序）

1. `docs/superpowers/plans/2026-05-21-m1-foundation.md`
2. `docs/superpowers/plans/2026-05-21-m2-question-types-and-upload.md`
3. `docs/superpowers/plans/2026-05-21-m3-membership-ai-checkin.md`
4. `docs/superpowers/plans/2026-05-21-m4-polish-and-launch.md`

每份 plan 内按 task 顺序，每 task 单独 commit。完成一份 plan 后 `git checkout main && git merge --no-ff` 该分支，然后切到下一份 plan 的新分支继续。

## 可用环境变量

- `DATABASE_URL`（Neon Postgres）
- `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`（M2 自动建 R2 bucket）
- `R2_BUCKET=exam-reader-uploads`

## 缺凭证 stub 规则（不要停下问，按这里处理）

| 凭证 | 缺时怎么办 |
|------|-----------|
| `ALIYUN_SMS_*` | `sms.ts` 的 `sendSmsCode` 改为 `console.log("[DEV SMS] phone=xxx code=xxx")` 后 return。验证码仍写入数据库。 |
| `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY` | `r2.ts` 正常写，调用时 `throw new Error('r2_credentials_not_configured')`。上传 API try/catch 返回 503 + "文件存储未配置"。 |
| `BAIDU_OCR_*` | `ocr.ts` 的 `ocrImage` 直接 throw。`extract-text.ts` 让解析任务标记 failed。 |
| `DEEPSEEK_API_KEY` / `WECHAT_PAY_*` | M3 plan 已改为 UI 壳，不需要凭证。按 plan 现状执行即可。 |
| `SENTRY_DSN` | 跳过 wizard，创建空 `sentry.client.config.ts` + `sentry.server.config.ts` 占位文件即可。 |

## 必须跳过的任务

- **M1 Phase 4（Task 24-26）微信登录**：整体跳过，不创建任何 wechat 文件，完成 Task 23 后直接进 Task 27。
- **M2 Task 30** 录入其他 19 份真题：只做模板 + 1 份示例（2024 英语一），其余在 REPORT 标"待人工录入"。
- **M4 Task 18 ICP 备案 / Task 19 部署验证 / Task 20 打 tag**：只生成文档/脚本文件，不实际部署，不打 v1.0.0 tag。

## 必须插入的额外任务（M1 Task 15 之后）

创建 `src/app/api/dev/login/route.ts`：
- 仅 `NODE_ENV !== 'production'` 时启用
- POST `{ phone: "13800000000" }` 直接创建用户 + 发 session cookie
- 生产环境返回 404
- Commit message: `feat: dev-only quick login bypass`

## 不要做的事

- 不要把 `.env.local` 或 `secrets/` 提交到 git
- 不要因缺凭证停下问问题
- 不要乱填假凭证去测试
- 不要中途偏离 plan 自由发挥

## 全部完成后

在仓库根目录创建 `REPORT.md`：

```markdown
# V1 实施报告

## 完成情况
- M1: x/41 任务完成
- M2: x/33 任务完成
- M3: x/26 任务完成
- M4: x/20 任务完成

## 因缺凭证 stub 的列表
（用户补这些后能激活对应功能）
- ALIYUN_SMS_* → 真实手机短信登录
- R2_ACCESS_KEY_ID + R2_SECRET_ACCESS_KEY → 文件上传
- BAIDU_OCR_* → 扫描件 OCR
- ...

## 现在能跑的
（列出已可用的页面/功能）

## 现在是 UI 壳的
（列出按钮可点但功能未启用的）

## 待人工补的清单
- 录入 19 份真题 JSON
- 申请微信支付商户号（V2）
- ICP 备案
- ...
```

写完 REPORT.md 后停下，不做任何额外动作。
