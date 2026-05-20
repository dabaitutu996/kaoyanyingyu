# V1 实施报告

## 完成情况
- M1: 40/41 任务完成
- M2: 32/33 任务完成
- M3: 26/26 任务完成
- M4: 18/20 任务完成

说明：
- M1 未按 plan 执行分支合并收尾；代码与页面已落地。
- M2 的 `r2:setup` 脚本已创建，但当前 `.env.local` 中缺少 `CLOUDFLARE_ACCOUNT_ID` / `CLOUDFLARE_API_TOKEN`，因此无法自动建 bucket。
- M4 的 ICP / 生产 smoke test / 正式 tag 按总控要求只保留资料或待人工执行，没有实际部署和打 tag。

## 因缺凭证 stub 的列表
- `ALIYUN_SMS_*` → 真实手机短信登录；当前缺失时会打印 `[DEV SMS]`
- `R2_ACCESS_KEY_ID` + `R2_SECRET_ACCESS_KEY` → 文件上传写入 R2；当前缺失时上传接口返回 `503 文件存储未配置`
- `BAIDU_OCR_API_KEY` + `BAIDU_OCR_SECRET_KEY` → 扫描件 OCR；当前缺失时解析任务会标记 failed
- `CLOUDFLARE_ACCOUNT_ID` + `CLOUDFLARE_API_TOKEN` → `npm run r2:setup` 自动建 bucket
- `BETTER_AUTH_SECRET` → better-auth 生产可用配置；当前 build 可过，但会输出默认 secret 警告

## 现在能跑的
- `npm run dev` 单进程启动 Next.js
- `/login` 手机号登录页，`/api/dev/login` 开发态快速登录
- `/` 试卷库首页，按英语一/英语二拉官方 papers
- `/reader/2024/english-1/reading_text_1` 真实示例真题 reader，可交卷并写入 `attempt_sessions` / `attempts`
- `/upload` 上传与解析 UI、解析状态轮询、人工 JSON 编辑
- `/library` 我的上传列表
- `/checkin` 打卡中心
- `/history` 答题历史页
- `/wordbook` 生词本页与 TXT/CSV 导出接口
- `/pricing` 定价页 UI
- `/membership` 会员中心 UI
- `deploy/` 下的部署说明、Nginx、PM2、服务器初始化脚本

## 现在是 UI 壳的
- 会员购买与微信支付
- AI 洗稿
- 段落翻译
- 深度词义面板
- 分享卡片图片导出
- 生产部署、ICP备案、正式上线验证

## 已验证
- `npm run lint`
- `npm run build`
- `npm run db:apply-v1` 成功把 schema 建进 Neon
- `npm run papers:seed` 成功插入 2020-2024 官方 section 占位 paper
- `npm run papers:import` 成功导入 `2024-english-1-reading_text_1.json`
- `GET /api/papers?exam_type=english_1` 返回 5 年 * 8 section
- `GET /api/papers/<2024-text1-id>/questions` 返回 5 道样例题
- `POST /api/attempts/submit` 返回 `correct=5 wrong=0 total=5`
- `/checkin` `/history` `/wordbook` `/pricing` 页面返回 `200`

## 待人工补的清单
- 录入其余 19 份官方真题 JSON
- 在 `.env.local` 补 Cloudflare API 与 R2 运行时凭证
- 补阿里云短信正式凭证
- 补百度 OCR 正式凭证
- 补 `BETTER_AUTH_SECRET`
- 真实接入微信支付商户号与支付证书
- ICP 备案
- 生产部署 smoke test
