# 考研英语真题阅读器

Next.js 15 + React 19 + Drizzle ORM 的全栈考研英语阅读器原型，当前已具备：

- 手机号登录与开发态快速登录
- 官方试卷库与示例真题 reader
- 上传/解析页面与 R2/OCR stub
- 会员、定价、打卡、历史、生词本等 V1 壳层页面

## 运行方式

第一次运行：

```bash
npm install
```

开发：

```bash
npm run dev
```

然后打开 `http://localhost:3000`。

构建检查：

```bash
npm run lint
npm run build
```

## 环境变量

复制 `.env.example` 为 `.env.local`，至少配置：

- `DATABASE_URL`
- `BETTER_AUTH_SECRET`
- `BETTER_AUTH_URL`

按功能启用再补：

- `ALIYUN_SMS_*`
- `R2_ACCOUNT_ID` / `R2_ACCESS_KEY_ID` / `R2_SECRET_ACCESS_KEY`
- `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_API_TOKEN`
- `BAIDU_OCR_API_KEY` / `BAIDU_OCR_SECRET_KEY`

## 常用脚本

```bash
npm run db:apply-v1
npm run papers:seed
npm run papers:import
npm run r2:setup
```

## 目录概览

```text
src/
  app/
    (app)/                登录后页面：试卷库、reader、upload、checkin、history、wordbook
    (marketing)/          登录前/营销页面：login、pricing
    api/                  auth、papers、upload、parse、membership、checkin、history、wordbook
  components/
    auth/                 手机号登录
    home/                 试卷库首页
    reader/               reader 与题型分发
    upload/               上传与解析编辑
    membership/           定价与升级提示
    checkin/              打卡 UI
    history/              历史 UI
    wordbook/             生词本 UI
  db/                     Drizzle client/schema/migrations
  lib/                    session、membership、parser、r2、quota 等

scripts/
  apply-v1-schema.mjs
  seed-official-papers.mjs
  import-official-papers/
  setup-r2-bucket.mjs

deploy/
  README.md
  nginx.conf.example
  ecosystem.config.js
  setup-server.sh
```

## 当前说明

- `pricing`、`membership`、AI 洗稿、段落翻译、深度词义目前是 V1 UI 壳。
- 上传接口在缺少 R2 运行时凭证时会返回“文件存储未配置”。
- OCR 在缺少百度凭证时会按计划标记失败。
- `scripts/import-official-papers/data/` 目前只内置了 `2024 英语一 Text 1` 样例，其余真题待人工补录。
