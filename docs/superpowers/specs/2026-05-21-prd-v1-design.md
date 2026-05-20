# 考研英语真题阅读器 V1 PRD

| 字段 | 值 |
|------|-----|
| 文档版本 | v1.0 (Draft) |
| 创建日期 | 2026-05-21 |
| 文档类型 | 产品需求文档 + 架构设计 |
| 当前状态 | 待评审 |

---

## 1. 产品背景与目标

### 1.1 问题陈述

考研英语阅读备考存在以下痛点：

- 现有真题阅读站要么把页面做成"信息密集的在线教育首页"，要么把试卷做成简单的文章渲染，**没有一款产品同时具备"克制阅读器交互 + 实时查词 + 长难句拆解"**。
- 考生收集的真题/模拟题来源多样（学校发的 PDF、网上找的 Word、扫描件），**缺乏一个能把任意格式资料转换成"可点击查词的标准试卷"的工具**。
- 主流查词工具（有道、欧路）查的是单词，**没有把"查词、答题、笔记、错题"整合在一个连续学习流里**。

### 1.2 产品定位

**面向考研英语考生的"克制型真题阅读器"**：

- 卷子永远是主角，工具按需出现
- 一站完成：阅读 → 答题 → 查词 → 标注 → 复盘
- 用户可以上传自己的试卷资料，自动转成可交互的阅读卷

参考但不复制 `https://zhenti.burningvocabulary.cn/kaoyan` 的功能层级与克制原则（详见 `docs/reference-reader-layout-report.md`）。

### 1.3 V1 成功指标

| 指标 | 目标 |
|------|------|
| 注册转化（访问 → 注册） | ≥ 15% |
| D7 留存 | ≥ 30% |
| 单用户日均查词次数 | ≥ 20 |
| 上传成功且可阅读率 | ≥ 85% |
| 免费转付费转化率 | ≥ 2% |
| 设置打卡目标用户占比 | ≥ 40% |
| 打卡用户周连续打卡 ≥ 4 天比例 | ≥ 50% |

---

## 2. 目标用户与场景

### 2.1 用户画像

**主用户：考研英语备考学生**

- 大三、大四在校生或往届考生
- 时间集中在每年 3 月-12 月
- 设备：60% 笔记本 / 30% 平板 / 10% 手机
- 学习地点：自习室、图书馆、宿舍
- 已有学习方法：刷真题、背单词、看长难句解析
- 痛点：真题 PDF 查词不便、笔记散在各处、错题难复盘

### 2.2 核心使用场景

**场景 A：刷真题（高频）**
> 小李在自习室打开网站，进入"2024 英语一 Text 1"，开始计时做题。
> 遇到生词点一下显示中文释义，遇到长句点一下显示主谓宾结构，做完看对错。
> 错题自动进错题本，重要生词自动进生词本。

**场景 B：上传自己的模拟题（中频）**
> 老师发了一份 PDF 模拟题。小李上传 → 系统解析出文章和题目 →
> 直接当真题刷，所有查词/答题能力都有。

**场景 C：跨设备复习（中频）**
> 小李平板做题、回宿舍用笔记本看错题本和生词本，
> 数据自动同步，不丢笔记不丢进度。

**场景 D：长期坚持（核心激励）**
> 小李在设置里把目标日期定为 2026-12-20（考研日），每日目标设为"完成 1 篇文章"。
> 此后每天进入网站，顶栏图标提示"今天还差 1 篇"，
> 做完一篇自动打卡。打卡满 21 天他截图分享朋友圈，带产品链接。
> 打卡中心的日历热力图让他直观看到自己已经坚持了多久。

---

## 3. 功能需求

### 3.1 首页与试卷库（新增）

**核心设计原则**：考生只考英语一**或**英语二，不会同时考两科。所以首页用 **Tab 切换** 让用户只看自己关心的科目，整页注意力不分散。

**布局结构**：

```text
┌──────────────────────────────────────┐
│       [英语一]  英语二                 │  顶部 Tab（按 users.target_exam 默认）
├──────────────────────────────────────┤
│ 🔥 继续上次                            │
│ ┌──────────────────────────────────┐ │
│ │ 2023 英语一 · Text 3 第 12 题     │ │
│ │ 上次做到这里 · 距打卡还差 1 篇     │ │
│ └──────────────────────────────────┘ │
│                                       │
│ 📚 2024 真题 🆕                        │
│ ┌──────────────────────────────────┐ │
│ │ ✓ Text 1   • Text 2   • Text 3   │ │
│ │ • Text 4   • 完形     • 新题型    │ │
│ │ ◯ 翻译     ◯ 写作                  │ │
│ └──────────────────────────────────┘ │
│                                       │
│ 📚 2023 真题                           │
│ ...                                   │
│ 📚 2015 真题                           │  ← 近 10 年完整覆盖
└──────────────────────────────────────┘
```

**首次进入引导**：

- 新用户注册成功后，弹引导卡：选择英语一 / 英语二，写入 `users.target_exam`
- 已登录用户进入首页：Tab 默认显示 `target_exam`
- 未登录用户：Tab 默认英语一，可手动切换

**Tab 切换行为**：

- 切换瞬时无刷新，列表 fade 替换
- 切换状态记到 localStorage（覆盖默认值）
- 切换不会改写 `users.target_exam`（只是临时浏览）

**真题覆盖范围**（V1）：

- **近 10 年（2015-2024）英语一 + 英语二真题全套**
- 包含：4 篇阅读 + 完形 + 新题型 + 翻译 + 写作
- 数据由项目方提前录入官方真题为系统资产，用户上传归"个人试卷库"

**进度角标系统**：

| 图标 | 含义 |
|------|------|
| ◯ | 未开始 |
| • | 进行中（部分题做了，未交卷） |
| ✓ | 已完成（至少交卷一次） |

**响应式**：

- 桌面端（≥ 1024px）：年份卡片一行多列网格
- 平板（768-1024px）：年份卡片单列，内部 3 列
- 手机（< 768px）：年份卡片单列，内部 2 列

**新增能力**：

- "继续上次"卡片：从最近一次 attempt 推断，未交卷时显示
- "新"标识：当前年份发布时间在 30 天内自动加 🆕
- 进度卡片可点击直接跳到对应小节

---

### 3.2 试卷阅读与答题模块（继承并扩展）

V1 在已有"阅读器原型"基础上扩展为支持多题型的"试卷工作台"。

**支持题型**：

| 题型 | 交互 | 数据来源 |
|------|------|---------|
| 阅读 Text 1-4 | 单选 ABCD + 查词 + 长难句 + 高亮 + 计时 | 官方真题预录入 / 用户上传 |
| 完形填空 | 20 道单选（嵌入文中下拉/弹窗）+ 查词 | 官方真题预录入 |
| 新题型（七选五 / 排序 / 标题匹配）| 选择 + 拖拽（V1 可降级为选择）+ 查词 | 官方真题预录入 |
| 翻译 | 只展示原文 + 参考译文（点开） | 官方真题预录入 |
| 写作 | 只展示题目 + 参考范文（点开） | 官方真题预录入 |

**已实现，需保留并按调研报告优化**：

| 子功能 | 现状 | V1 优化方向 |
|--------|------|------------|
| 单栏试卷布局 | ✅ | 顶栏改半透明浅色，降低存在感 |
| 试卷切换 | ✅ | 改为顶栏面包屑：年份 → 题型 → 小节 |
| 练习/考试模式 | ✅ | 保持 |
| 计时器 | ✅ | 按题型可设建议时间 |
| 底部答题条 | ✅ | 改成"低饱和悬浮托盘" |
| 单词点击查词 | ✅ | 保持，会员看更多字段 |
| 长难句标注 | ✅ | 解析弹窗默认折叠详解 |
| 高亮工具 | ✅ | 保持 |
| 缩放 | ✅ | 保持 |

**V1 新增的阅读器能力**：

- **多题型路由**：URL 形如 `/reader/2024/english-1/reading/text-1`，可直接深链
- **查词面板会员升级**：免费看中文释义+音标；会员看例句、考研本义、词根词缀、本文译文
- **段落级翻译**（会员）：点击段落显示中文翻译，不打断阅读
- **答题卡跨题导航**：底部答题条点击题号跳转
- **结果页**：交卷后展示对错、用时、推荐再看的生词
- **小节切换**：完成一节后底部出现"下一节 完形"按钮，鼓励连续学习

**答题状态与提交规则**：

- **提交一次 = 一条记录**：用户做完一个小节点"交卷"即写入历史，不去重
- **进入默认全新**：再次打开同一小节，默认是空白状态（不堆叠上次答题）
- **未提交可恢复**：上次中途退出未提交的会话，下次进入时弹小卡询问"是否恢复上次答题"
- **清除当前答题按钮**：阅读器右上角辅助菜单内提供，一键重置当前未提交的答题
- **不做"二刷/三刷"专门按钮**：用户想再做直接进入即可，每次提交都是独立历史记录

**侧边栏历史抽屉**：

- 阅读器右上角"历史"图标，点击向右展开侧边抽屉
- 当前试卷套（如 2024 英语一）的提交记录按时间倒序
- 每条记录展示**三个题型模块**的对错聚合：

```text
2026-05-19 18:30   2024 英语一
─────────────────────────────
📖 阅读        错 6 / 共 20
   Text 1     对 4 / 错 1
   Text 2     对 3 / 错 2
   Text 3     对 5 / 错 0
   Text 4     对 2 / 错 3
✏️ 完形        错 5 / 共 20
🧩 新题型      错 1 / 共 5
─────────────────────────────
总计：错 12 / 共 45
```

- **不显示分数**（每年计分方式不同，避免误导）
- **不显示错误原因/解析**（V1 不做错题分析）
- 点击某条历史可跳转到对应小节的对错详情（仍只展示对/错，不展示为什么）

### 3.3 用户体系模块（新增）

**注册/登录方式**：

- **手机号 + 短信验证码**（主路径）
- **微信登录**：
  - PC 端：微信开放平台"网站应用"扫码登录
  - H5 端：微信公众号"网页授权"（依赖服务号 + 接口权限，资质审核期长，若 M1 内拿不到则 H5 用户先用手机号登录）

**用户资料**：

- 必填：手机号
- 可选：昵称、头像、备考目标（英语一/英语二）、目标年份

**会员状态**：

- 免费用户 / 月度会员 / 年度会员
- 会员有效期、自动续费状态

**账号安全**：

- 短信验证码登录无密码
- 微信绑定后可作为备用登录
- 一个手机号一个账号，微信可绑定到已注册手机号

### 3.4 文件上传与解析模块（新增）

**支持上传格式**：

| 格式 | 支持 | 说明 |
|------|------|------|
| Word `.docx和doc` | ✅ | 直接提取文本 |
| PDF（含文本层） | ✅ | 用 `pdf-parse` 提取 |
| PDF（扫描件/图片型） | ✅ | 走百度 OCR 通用版 |
| 图片 `.jpg/.png` | ✅ | 走百度 OCR |

**单文件限制**：

- 最大 30MB
- 单次上传 5 个文件
- 免费用户 5 份配额，会员不限

**解析流水线**：

```text
上传文件
   ↓
判断格式
   ├─ Word/有文本层 PDF → 直接提取文本
   └─ 扫描件 PDF / 图片 → 百度 OCR
   ↓
得到纯文本
   ↓
正则结构识别
   ├─ 题号: ^\d+[\.\、]
   ├─ 选项: ^[A-D][\)\.]
   └─ 文章段落: 题目前的连续段落
   ↓
得到结构化 JSON
   ↓
[识别失败或置信度低]
   ├─ 免费用户 → 提示"识别不全，可手动编辑"
   └─ 会员 → "AI 洗稿"按钮，调用 DeepSeek 重新解析
   ↓
渲染为可阅读试卷
```

**手动编辑**：

- 解析后用户可在编辑器中调整段落归属、合并/拆分题目、修正选项
- 编辑器实时预览
- 保存后入"个人试卷库"

### 3.5 用户数据持久化模块（新增）

**存储范围**（V1 全部覆盖）：

| 数据类型 | 免费用户 | 会员 |
|---------|---------|------|
| 答题记录 / 错题本 | 本地 IndexedDB | 云同步 |
| 生词本 | 本地 IndexedDB | 云同步 |
| 标注/笔记 | 本地 IndexedDB | 云同步 |
| 个人试卷库 | 服务端（用云盘配额） | 服务端 |
| 用户配置（模式、字号） | 本地 + 云 | 本地 + 云 |

**同步策略**：

- 会员升级时，本地数据合并上云
- 会员到期后，云端数据保留 90 天，期间降级为只读
- 多端同步采用 last-write-wins，冲突情况在 UI 提示

**答题历史（错题本）**：

- 一次"交卷"= 一条历史记录，**不去重**（用户多刷会有多条）
- 历史记录字段：提交日期 + 试卷套（年份+科目）+ 三个模块对错聚合（阅读/完形/新题型，阅读细分 Text 1-4）+ 总对错
- **不存"为什么错"分析**，V1 只看对错
- **不显示分数**（每年计分方式不同）
- 用户中心 → 历史页：按试卷套分组，可展开看每次提交
- 阅读器内：右上角抽屉显示当前试卷套历史

**生词本**：

- **自动记录**：用户点击查词时自动加入生词本（无需手动收藏）
- **去重**：同一单词只一条
- **批量操作**：勾选 → 批量删除 / 批量导出
- **导出格式**：
  - 文件类型：可选 **TXT** 或 **CSV**
  - 排版：每行一个单词
  - 内容：必含英文单词，**是否包含中文释义用户可勾选**（部分用户只要英文列表自己默写）
  - 不做花哨排版，A4 打印友好，用户自己排版
- 示例 TXT（含中文）：
  ```text
  obsolete    adj. 过时的, 废弃的
  substantial adj. 大量的, 实质的
  library     n. 图书馆
  ```
- 示例 TXT（仅英文）：
  ```text
  obsolete
  substantial
  library
  ```

**个人试卷库**：

- 用户上传的试卷可下载原始文件
- 支持删除（彻底删除原始文件 + 解析数据）

### 3.6 会员体系模块（V1 仅 UI 占位，付费暂未开放）

**V1 重要决策**：由于微信支付商户号需要企业资质暂未办理，**V1 上线时付费功能整体不开放**。但代码框架、UI、数据库表全部建好，等微信支付商户号到位后只要打开 `ENABLE_PAID_TIER=true` 环境变量并补上微信支付凭证即可启用。

**当前用户看到的体验**：

- 顶栏/侧栏有"会员"入口
- 点进 `/pricing` 看到月度/年度卡片
- 点"立即开通"按钮 → 弹窗 `付费功能开发中，敬请期待`（不接微信支付 SDK）
- 所有会员独享功能（AI 洗稿、段落翻译、查词深度信息）的按钮保留，点击时弹同样的提示

**会员权益清单**（设计稿，V1 仅 UI，付费体系上线后启用）：

| 权益 | 免费 | 会员 |
|------|------|------|
| 阅读官方真题（近 10 年英语一+英语二全题型） | ✅ | ✅ |
| 基础查词 | ✅ | ✅ |
| 长难句标注 | ✅ | ✅ |
| 计时答题 | ✅ | ✅ |
| 学习打卡（含分享卡片、多挑战、云同步） | ✅ | ✅ |
| 上传配额 | 5/月 | 无限 |
| AI 洗稿 | ❌ | ✅（V1 UI 占位） |
| 段落翻译 | ❌ | ✅（V1 UI 占位） |
| 查词深度信息（例句/词根/考研本义） | ❌ | ✅（V1 UI 占位） |
| 生词本/答题记录云同步 | ❌ | ✅（V1 UI 占位） |
| 多设备访问 | ❌ | ✅（V1 UI 占位） |
| 数据导出 | ❌ | ✅（V1 UI 占位） |

**为什么这样做**：
1. 不耽误网站上线
2. UI 一旦做好就不用重做，未来 1 天接微信支付就能启用付费
3. 用户能直观看到"未来有什么"，作为价值信号
4. 数据库表（memberships、orders）建好，未来不用迁移

**定价**（V1 仅在 /pricing 展示，不可实际购买）：

- 月度会员：¥19.9/月
- 年度会员：¥99/年
- V2 启用：微信支付（Native + JSAPI）

**未来启用付费的最小改动清单**：
1. 申请到微信支付商户号 + 证书
2. 补 `.env.local` 中的 `WECHAT_PAY_*` 凭证
3. 设 `ENABLE_PAID_TIER=true`
4. 把"暂未开放"提示组件改为真实的微信支付二维码组件
5. 启用 webhook 路由

### 3.7 学习打卡模块（新增，全员免费）

考研是一场以"考试日"为终点的长期战。打卡功能不分会员，全员免费——它是核心激励循环，门槛越低参与度越高，反而能撑起整个学习粘性。

**核心规则**：

- **任务型打卡**：完成当日设定的学习目标 → 当天自动打卡
- **每日目标可自定义**：完成 X 篇文章 或 X 张试卷（X = 1, 2, 3...）
- **挑战期限按日期窗口设置**：用户在日历选目标日期（如自己的考研日 2026-12-20），系统自动算出"距目标 N 天"
- **不预设整月/整年选项**：因为现实里用户的目标日期不是整数天——大多数考研学生会选考试当天，2026 考研在 12 月 20 日附近，距今天 213 天，不是整月也不是整年

**统计维度**（中断不清零）：

- 总打卡天数
- 当前连续天数
- 历史最长连续天数
- 当前挑战进度：已打卡 X / 期限总 N 天
- 距目标日期：N 天

**触发时机**：

- 用户点击"交卷"完成一次完整答题 → 系统记录"完成 1 篇/张"
- 当日完成数 ≥ 设定目标 → 自动写入 `checkins` 表 → 顶栏图标变彩色
- 完成瞬间右上角弹轻量 toast：`今天已打卡 · 累计 X 天`

**UI 呈现**：

- **顶栏右上角**：今日已打卡（彩色火苗图标 + 数字）/ 未打卡（灰色）
- **未打卡提示**：登录后在底部右下角小气泡显示 `今天还差 1 篇文章打卡`，不强弹、可关闭
- **打卡中心页**（`/checkin`）：
  - 顶部大数字：距目标日 N 天 + 已打卡 X 天
  - 日历热力图（类 GitHub 贡献图）显示历史打卡密度
  - 下方：当前连续 / 历史最长 / 总打卡天数
  - 设置入口：调整每日目标、调整目标日期
- **挑战完成**（到达目标日）：全屏弹窗祝贺 + 提示"再设新挑战"或"看下成绩单"（不做学习报告，只展示累计天数和打卡日历）

**功能分层（全部免费）**：

| 能力 | 免费 | 会员 |
|------|------|------|
| 设置每日目标 | ✅ | ✅ |
| 设置目标日期 | ✅ | ✅ |
| 日历热力图 | ✅ | ✅ |
| 打卡数据云同步 | ✅ | ✅ |
| 打卡分享卡片（带产品 logo + 邀请链接） | ✅ | ✅ |
| 多挑战并行（如同时备考一战二战） | ✅ | ✅ |

打卡分享卡片走"用户主动炫耀 → 朋友圈/微信群 → 自然获客"的路径，免费开放反而是产品级增长漏斗。

**数据模型**（见 4.4）：

- `checkin_settings`：用户的打卡偏好（每日目标、目标日期）
- `checkins`：每日打卡记录（按 user_id + date 唯一）

---

## 4. 技术架构

### 4.1 整体架构图

```text
┌────────────────────────────────────────────────────────────┐
│                       浏览器                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Next.js App (React 19 + Tailwind v4)               │   │
│  │  - 阅读器、上传、用户中心                            │   │
│  │  - IndexedDB（免费用户本地数据）                     │   │
│  └────────────────────┬────────────────────────────────┘   │
└───────────────────────┼─────────────────────────────────────┘
                        │ HTTPS
            ┌───────────▼────────────┐
            │  Next.js Server        │
            │  (部署在阿里云 ECS)    │
            │                        │
            │  Route Handlers (API): │
            │  /api/auth/*           │
            │  /api/dictionary/*     │
            │  /api/papers/*         │
            │  /api/upload           │
            │  /api/parse            │
            │  /api/wordbook/*       │
            │  /api/attempts/*       │
            │  /api/checkin/*        │
            │  /api/membership/*     │
            └────┬──────┬──────┬─────┘
                 │      │      │
       ┌─────────┘      │      └─────────────┐
       │                │                    │
       ▼                ▼                    ▼
┌────────────┐  ┌─────────────────┐  ┌──────────────┐
│ Neon       │  │ Cloudflare R2   │  │ 第三方服务   │
│ Postgres   │  │ - 用户上传原件  │  │ - 阿里云 SMS │
│ - 词典 77w │  │ - 解析后 JSON   │  │ - 微信开放平台│
│ - 用户数据 │  │ - 用户头像      │  │ - 百度 OCR   │
│            │  │                 │  │ - DeepSeek   │
└────────────┘  └─────────────────┘  │ - 微信支付（V2）│
                                     └──────────────┘
```

### 4.2 前端结构

继承现有 `src/components/` 组织方式，迁移到 Next.js App Router：

```text
app/
  (marketing)/
    page.tsx                          营销首页（未登录）
    pricing/page.tsx                  定价页
  (app)/
    layout.tsx                        需要登录的布局
    page.tsx                          试卷库首页（Tab 英语一/二 + 年份卡片）
    reader/[year]/[exam]/[section]/page.tsx 试卷阅读器（深链）
    library/page.tsx                  个人试卷库（用户上传）
    upload/page.tsx                   上传/解析编辑器
    wordbook/page.tsx                 生词本
    history/page.tsx                  答题历史/错题本
    checkin/page.tsx                  打卡中心
    settings/page.tsx                 用户设置（含 target_exam 切换）
  api/
    auth/[...]/route.ts               better-auth handler
    dictionary/batch/route.ts         词典批量
    papers/route.ts                   官方真题列表（按 exam_type + year 过滤）
    papers/[id]/route.ts              试卷读写
    questions/[paperId]/route.ts      试卷题目
    upload/route.ts                   文件上传
    parse/route.ts                    解析触发
    wordbook/route.ts                 生词本
    attempts/route.ts                 答题记录
    checkin/route.ts                  打卡设置 + 当日聚合
    membership/route.ts               会员状态/订单
    webhook/wechat-pay/route.ts       微信支付回调

components/                   继承现有 UI 组件
  ui/
  reader/    (CommandBar, ReadingSurface, BottomAnswerBar, ...)
  upload/    (FileDropzone, ParseEditor)
  auth/      (PhoneLogin, WechatLogin)

lib/
  db/        Drizzle ORM schema 和 client
  parser/    正则解析器
  ai/        DeepSeek 调用封装
  ocr/       百度 OCR 封装
  storage/   Cloudflare R2 封装（S3 兼容 API）
  auth/      better-auth 配置
  payment/   微信支付封装
```

### 4.3 后端结构

**核心服务模块**：

| 模块 | 职责 | 依赖 |
|------|------|------|
| Auth Service | 短信验证码、微信扫码、会话管理 | better-auth, Aliyun SMS |
| Dictionary Service | 批量查词、单词兜底 | Neon |
| Paper Service | 试卷 CRUD、官方真题、个人试卷库 | Neon, R2 |
| Upload Service | 接收文件、存 R2、触发解析 | R2 |
| Parse Service | 规则解析、OCR、AI 洗稿 | 百度 OCR, DeepSeek |
| Wordbook Service | 生词本读写、同步 | Neon |
| Attempt Service | 答题记录、错题本、统计 | Neon |
| Checkin Service | 打卡设置、当日聚合、热力图数据 | Neon |
| Membership Service | 会员状态、订单、配额（V1 仅 UI 占位） | Neon |

**解析任务异步化**：

- 上传后立即返回 paperId 和 "parsing" 状态
- 解析在后台 worker 执行（V1 用 Next.js 进程内异步队列；进程重启会重置 pending 状态，超时未完成的任务标记 failed 让用户重试。后续如并发量大可换 BullMQ + Redis）
- 前端轮询 `/api/papers/:id/status` 或 WebSocket（V2）

### 4.4 数据库设计

**核心表**（基于现有 `dictionary_entries` 扩展）：

```sql
-- 既有
dictionary_entries (word PK, phonetic, translation_zh, ...)

-- 新增

users (
  id UUID PK,
  phone VARCHAR(20) UNIQUE,
  wechat_openid VARCHAR(64) UNIQUE,
  wechat_unionid VARCHAR(64),
  nickname VARCHAR(50),
  avatar_url TEXT,
  target_exam VARCHAR(10),       -- english_1 / english_2
  target_year INT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
)

sessions (
  id UUID PK,
  user_id UUID FK,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ
)

memberships (
  id UUID PK,
  user_id UUID FK UNIQUE,
  tier VARCHAR(20),              -- free / monthly / yearly
  expires_at TIMESTAMPTZ,
  auto_renew BOOLEAN,
  created_at TIMESTAMPTZ
)

orders (
  id UUID PK,
  user_id UUID FK,
  amount_cents INT,
  tier VARCHAR(20),
  wechat_transaction_id VARCHAR(64),
  status VARCHAR(20),            -- pending / paid / refunded
  created_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ
)

papers (
  id UUID PK,
  owner_user_id UUID FK NULLABLE, -- NULL 表示官方真题
  source VARCHAR(20),            -- official / user_upload
  title VARCHAR(200),
  year INT NULLABLE,             -- 真题年份（如 2024）
  exam_type VARCHAR(10) NULLABLE,-- english_1 / english_2
  section VARCHAR(20) NULLABLE,  -- reading_text_1..4 / cloze / new_question / translation / writing
  original_file_url TEXT NULLABLE,
  parsed_data JSONB,             -- 文章+题目结构化数据（保留兼容字段）
  parse_status VARCHAR(20),      -- pending / parsing / ready / failed
  parse_method VARCHAR(20),      -- rule / ocr_rule / ai_polished / manual_seed
  is_interactive BOOLEAN,        -- true=可答题（阅读/完形/新题型），false=只展示（翻译/写作）
  published_at TIMESTAMPTZ,      -- 官方真题用于"新"标识判断
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  INDEX (year, exam_type, section)
)

questions (
  id UUID PK,
  paper_id UUID FK,
  question_number INT,           -- 1, 2, 3...（试卷内顺序）
  question_type VARCHAR(20),     -- single_choice / cloze_blank / seven_choose_five / ordering / title_matching
  stem TEXT,                     -- 题干
  options JSONB,                 -- { "A": "...", "B": "...", ... } 或新题型的备选项数组
  correct_answer JSONB,          -- "B" 或 ["A","C","E","G","F"]（七选五）
  explanation TEXT,              -- 答案解析（V2 内容来源）
  position_anchor JSONB,         -- 在原文中的位置锚点（完形空、对应段落）
  created_at TIMESTAMPTZ,
  UNIQUE(paper_id, question_number)
)

wordbook_entries (
  id UUID PK,
  user_id UUID FK,
  word VARCHAR(100),
  source_paper_id UUID FK NULLABLE,
  source_context TEXT,           -- 句子上下文
  note TEXT,
  created_at TIMESTAMPTZ,
  UNIQUE(user_id, word)
)

attempt_sessions (
  id UUID PK,
  user_id UUID FK,
  paper_id UUID FK,                -- 当前会话所在 section 试卷
  exam_set_key VARCHAR(50),        -- "2024_english_1" 便于按"套"聚合历史
  status VARCHAR(20),              -- in_progress / submitted
  started_at TIMESTAMPTZ,
  submitted_at TIMESTAMPTZ NULLABLE,
  total_questions INT NULLABLE,
  correct_count INT NULLABLE,
  wrong_count INT NULLABLE,
  duration_seconds INT NULLABLE,
  INDEX (user_id, exam_set_key, submitted_at)
)
-- 一个用户对同一 paper 可有多条 attempt_sessions（多次提交不去重）
-- 每个 paper 至多一条 status=in_progress 的会话（用于"恢复未完成"判断）

attempts (
  id UUID PK,
  session_id UUID FK,              -- 指向 attempt_sessions.id
  user_id UUID FK,
  paper_id UUID FK,
  question_id UUID FK,             -- 指向 questions.id
  selected_answer JSONB,           -- "B" 或 ["A","C","E","G","F"]（多题型通用）
  is_correct BOOLEAN,
  duration_seconds INT,
  attempted_at TIMESTAMPTZ
)

annotations (
  id UUID PK,
  user_id UUID FK,
  paper_id UUID FK,
  type VARCHAR(20),              -- highlight / note / handwriting
  anchor JSONB,                  -- 锚点位置（段落 id + 起止 offset）
  content TEXT,
  created_at TIMESTAMPTZ
)

upload_quota_log (
  id UUID PK,
  user_id UUID FK,
  paper_id UUID FK,
  month VARCHAR(7),              -- YYYY-MM
  created_at TIMESTAMPTZ
)

checkin_settings (
  id UUID PK,
  user_id UUID FK,
  daily_target_type VARCHAR(20),    -- article / paper
  daily_target_count INT,           -- 每日完成多少篇/张
  target_date DATE,                 -- 用户选的目标日期（如考研日）
  challenge_name VARCHAR(50),       -- 用户自定义挑战名，如"2026 考研冲刺"
  enabled BOOLEAN,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ
  -- 同一用户可有多个挑战并行，故无 UNIQUE
)

checkins (
  id UUID PK,
  user_id UUID FK,
  date DATE,
  completed_articles INT,           -- 当日完成文章数
  completed_papers INT,             -- 当日完成试卷数
  trigger_paper_id UUID FK NULLABLE,-- 触发打卡的试卷
  created_at TIMESTAMPTZ,
  UNIQUE(user_id, date)
)
```

**ORM**：Drizzle ORM（TypeScript 友好、和 Neon 适配好）

### 4.5 第三方服务清单

| 服务 | 用途 | 计费 |
|------|------|------|
| Neon Postgres | 数据库 | 免费版起步，按 compute 用量计费 |
| Cloudflare R2 | 文件存储 | 存储 $0.015/GB·月，**下载流量免费**，前 10GB 免费 |
| 阿里云 SMS | 短信验证码 | 0.045 元/条 |
| 百度 OCR 通用版 | 扫描件识别 | 每月 1000 次免费，超出 0.015 元/次 |
| DeepSeek API | AI 洗稿 | 输入 ¥1/百万 token，输出 ¥2/百万 token |
| 微信开放平台 | 微信登录 | 网站应用免费 |
| 微信支付（JSAPI/Native） | 支付 | **V2 启用**，需企业资质，费率 0.6% |
| 阿里云 ECS | 服务器 | ¥100/月（2 核 4G） |
| ICP 备案 | 合规 | 一次性 |

### 4.6 文件上传与解析流水线（详）

**Step 1: 上传**

```text
前端 → POST /api/upload (multipart)
  → 校验：登录态、文件大小、格式、月配额
  → 上传到 R2 (路径: papers/{userId}/{uuid}.{ext})
  → 插入 papers 记录 (status=pending)
  → 写 upload_quota_log
  → 返回 paperId
```

**Step 2: 异步解析**

```text
后台 worker 取 pending 任务
  → 下载 R2 文件到临时目录
  → 判断类型:
      - .docx → mammoth 提取
      - PDF + 有文本层 → pdf-parse
      - PDF + 无文本层 / 图片 → 转图片 → 百度 OCR
  → 得到纯文本
  → 正则解析 (lib/parser/regex-parser.ts)
      - 匹配题号、选项、文章段落
      - 输出 ParsedPaper JSON
      - 输出 confidence (0-1)
  → 写回 papers.parsed_data, status=ready
  → 若 confidence < 0.7，标记 needs_polish=true
```

**Step 3: AI 洗稿（按需，会员）**

```text
用户在编辑器点 "AI 洗稿"
  → POST /api/parse/polish
  → 校验会员
  → 调 DeepSeek，prompt: "把以下文本整理成考研英语阅读题结构 JSON..."
  → 替换 parsed_data
```

**Step 4: 手动编辑**

```text
用户在 ParseEditor 中调整
  → PATCH /api/papers/:id (parsed_data 字段)
  → 保存到 papers.parsed_data
```

---

## 5. 数据流（关键链路）

**查词链路**：

```text
点击单词 → App.tsx 检查内存 Map → 未命中则 POST /api/dictionary/batch
  → 服务端查 dictionary_entries → 返回 → 写回 Map
```

**答题链路**：

```text
选择选项 → 本地 state
  → 免费用户: IndexedDB.put(attempt)
  → 会员: POST /api/attempts (异步)
```

**会员升级链路**：

```text
点击升级 → 弹"付费功能开发中" 提示（V1 不接入真实支付）
（V2 启用时：→ POST /api/membership/order → 返回微信支付二维码/JSAPI 参数）
  → 用户支付 → 微信回调 /api/webhook/wechat-pay
  → 校验签名 → 更新 orders.status=paid, memberships.expires_at
  → 前端轮询订单状态 → 升级成功 UI
```

---

## 6. 非功能需求

### 6.1 性能

- 阅读器首屏 < 2s（已是静态资源 + CDN）
- 查词单次响应 < 200ms
- 文件解析（不含 OCR）< 5s
- 文件解析（含 OCR）< 30s
- 系统支撑 1000 DAU 不卡

### 6.2 安全

- 所有 API 走 HTTPS
- 短信验证码 60 秒频控、单手机号每日 10 次
- 文件上传校验 MIME + 扩展名 + 大小
- R2 文件路径用户隔离，预签名 URL 短时效，禁止越权访问
- SQL 全部用 Drizzle ORM，无字符串拼接
- XSS 防护：用户输入（笔记、昵称）escape
- 上传内容仅个人可见（V1 不做公开分享）

### 6.3 合规

- ICP 备案（域名）
- 用户协议、隐私政策
- 上传内容版权声明（用户保证不上传侵权内容）
- 网信办算法备案（V2 视情况，V1 LLM 调用走第三方合规模型）

### 6.4 可观测性

- 服务端日志：pino + 阿里云 SLS
- 前端错误：Sentry
- 关键链路埋点：注册、上传、解析、答题、付费、打卡

### 6.5 浏览器兼容

- Chrome / Edge / Safari 最近 2 个版本
- iOS Safari 14+
- 微信内置浏览器
- 不支持 IE

---

## 7. UI/UX 准则（继承调研报告）

详见 `docs/reference-reader-layout-report.md`，关键点：

1. 卷子优先，工具靠边
2. 默认收起，触发后展开
3. 不跳转，不打断上下文
4. 少用重色块，多用边框、透明度和轻阴影
5. 功能入口要清楚，但不要吵
6. 会员提示讲场景价值，不粗暴打断
7. 移动端用底部抽屉，桌面端用轻侧栏或浮层
8. 做题、查词、解析、复盘形成闭环

**新模块 UI 原则**：

- 上传编辑器：左原文 / 右结构预览，所见即所得
- 用户中心：顶部 Tab（生词本/错题本/试卷库/打卡/会员）
- 打卡中心：顶部目标日期倒计时 + 当前进度 + 日历热力图，整体克制不浮夸
- 顶栏右上角"今日打卡"图标：未打卡灰、已打卡彩色火苗 + 累计天数
- 会员转化弹窗：触发功能时出现，说明价值 + 试用一次 + 升级入口

---

## 8. 里程碑

### M1：用户体系 + 数据库迁移 + 试卷库首页（2.5 周）

- Next.js 迁移现有阅读器
- Neon 加用户/会员/订单/试卷/题目/生词/答题/标注/打卡表
- better-auth 接入手机号短信
- 微信登录（PC 扫码）
- 用户中心基础页面
- **试卷库首页**：英语一/二 Tab 切换、年份大卡片、进度角标、"继续上次"
- 注册引导：选择英语一/英语二

**交付物**：现有阅读器在 Next.js 下能跑、用户能注册登录、首页已具备试卷库面貌、生词本/答题可云同步

### M2：多题型支持 + 文件上传与解析（3 周）

- **多题型扩展**：
  - 完形填空 UI（嵌入文中下拉/弹窗）
  - 新题型 UI（七选五选择，V1 不做拖拽）
  - 翻译/写作只读展示页
  - 多题型 attempts 改造（selected_answer JSONB）
- **官方真题导入**：近 10 年（2015-2024）英语一+英语二全部题型种子数据
- 上传 API + R2 接入
- 正则解析器（Word / 有文本层 PDF）
- 百度 OCR 接入
- 解析编辑器（手动调整）
- 个人试卷库

**交付物**：近 10 年官方真题全题型可做；用户能上传 Word/PDF，看到解析结果，编辑后入库

### M3：会员体系 + AI 洗稿 + 打卡（2 周）

- 微信支付（**V2 启用**，需企业资质）
- 会员状态校验、配额计算
- DeepSeek AI 洗稿
- 段落翻译、查词深度信息
- 定价页 + 升级弹窗
- 打卡功能：设置（每日目标 + 目标日期）、自动触发、顶栏图标、打卡中心页（日历热力图）、分享卡片

**交付物**：用户能付费成为会员、解锁会员功能；全员可用打卡激励循环

### M4：阅读器优化 + 上线（1.5 周）

- 按调研报告优化顶栏、答题条、阅读区视觉
- 多设备同步冲突 UI
- 数据导出
- 营销首页
- ICP 备案、HTTPS、监控接入

**交付物**：V1 公开上线

**总工期估算**：约 9 周（1 人全职）

---

## 9. 风险与依赖

| 风险 | 概率 | 影响 | 应对 |
|------|------|------|------|
| 微信开放平台资质审核慢 | 高 | 中 | M1 立刻开始注册流程 |
| ICP 备案周期长（10-20 工作日） | 高 | 高 | M1 开始备案，M4 前完成 |
| 百度 OCR 准确率不达预期 | 中 | 中 | 准备腾讯云 OCR 作为备选 |
| AI 洗稿成本失控 | 低 | 中 | 严格按会员才能用 + 单用户日上限 |
| DeepSeek API 限流/不稳定 | 中 | 中 | 抽象 LLM 接口，备选豆包/通义 |
| Next.js 迁移阻塞 | 中 | 高 | M1 第一周做迁移 POC |
| ~~微信支付商户号申请慢~~ | ~~V1 不做真实支付~~ | ~~高~~ | 推迟到 V2，需企业资质 |
| **近 10 年真题人工录入工作量大** | **高** | **高** | M1 同步开始录入；翻译/写作只展示原文不要交互，降低复杂度；可考虑外包给学生兼职 |
| **完形填空 / 新题型 UI 复杂度高** | 中 | 中 | M2 单独做组件原型，先支持最常见交互 |

---

## 10. 暂不在 V1 范围（V2 候选）

- 题库分类、推荐学习路径
- 题路精讲（AI 详细解析、错题原因分析）
- 学习计划与提醒
- 学习报告（周报/月报，**用户明确不做**）
- 难度标签（**用户明确不做**）
- 社区/分享（用户公开自己的笔记/试卷）
- 微信小程序版
- 手写标注（平板）
- 听力模块
- 排行榜、积分激励
- 团队/班级版本

---

## 11. 待定事项

| 编号 | 项 | 备注 |
|------|----|------|
| TBD-1 | 定价具体金额 | 月 ¥19.9 / 年 ¥99 为草案，需小范围测试 |
| TBD-2 | 免费上传配额 | 5 份/月为初定，根据真实成本调整 |
| TBD-3 | 域名 | 待选定 |
| TBD-4 | 品牌名 | 待选定 |
| TBD-5 | 异步解析是否需要 Redis 队列 | 看 V1 实际并发 |
| TBD-6 | 数据导出格式细节 | M4 前确认 |
| TBD-7 | 会员到期后云端数据保留时长 | 草案 90 天 |

---

## 附录 A：相关文档

- `README.md` — 项目说明与现状
- `docs/reference-reader-layout-report.md` — 竞品调研与设计原则
- `docs/superpowers/specs/2026-05-21-prd-v1-design.md` — 本文档
