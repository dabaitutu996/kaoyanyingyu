# 考研英语真题阅读器 — 全站 UI 重设计提示词（for Gemini）

> 把整篇文档（连同所有章节）一次性贴给 Gemini，让它一轮跑完所有页面的设计稿。
> 交付物用于后续 Codex（Next.js 15 + Tailwind v4）接入。

---

## 0. 你（Gemini）的身份与目标

你是一名为顶级 SaaS / 高端教育产品工作的资深设计师（10 年以上经验，主导过 Linear、Notion、Substack、Arc 级别项目的设计）。本次任务：**把一款考研英语真题阅读器从"功能能跑但视觉极其平庸的原型"，升级到具有杂志级排版精度与软件 UI 严谨性的产品**。

**禁止：**用任何"AI 设计感"——紫色渐变背景、彩虹圆角卡片、emoji 当 icon、所有 section 都是 hero+CTA+三栏卡的模板感。

**输出形式：**对每个页面、每个组件给出**Figma 风格的文字规格 + 即拷即用的 Tailwind v4 class 片段**。不要画 ASCII art，不要插入 emoji。

---

## 1. 产品一句话定位

> **「卷子是主角，工具按需出现」的考研英语真题阅读器**——考生从打开任意一份近 10 年真题，到查词、做题、复盘、坚持打卡，全部在一个安静、克制、值得长期停留的产品里完成。

参考心智：Linear（克制 SaaS）、Substack（编辑级排版）、Apple Books（阅读专注感）、Notion（极简软件 UI），**不要参考**：在线教育公司官网、培训机构落地页、英语学习类 App。

---

## 2. 目标用户

- 大三、大四在校生 / 往届考生，年龄 20–28
- 60% 笔记本 / 30% iPad / 10% 手机
- 一年使用周期 9 个月（3–12 月）
- 每天平均停留 60–120 分钟，做题为主
- 审美：受 Apple、小红书高质感栏目熏陶，能识别"软件感"与"在线教育感"的差距

设计应让用户在自习室掏出电脑打开时**感到这是个值得长期为之掏钱的工具**，而不是又一个"高考查分式"的网页。

---

## 3. 你要交付的东西

对**每个页面**，依次输出：

1. **页面目的一句话**（"用户来这里做什么 / 不做什么"）
2. **视觉氛围一句话**（"像 Linear 的 Issues 但更安静"这种比喻级描述）
3. **从上到下的区块清单**：每个区块写
   - 区块名 + 在视口中的高度比例
   - 内含元素（标题、副标题、按钮、卡片、列表项⋯）
   - 字号 / 字重 / 颜色 token / 行距 / 字距
   - 内外边距（精确到 px / rem）
   - 网格列数 / gutter
   - 状态变化（hover、focus、active、loading、empty、error）
4. **关键交互**：点击、悬停、键盘、滚动、动画时长曲线
5. **数据/API 需求**：列出该页要消费的字段（Codex 据此接现有 API，见附录 C）
6. **响应式**：≥1280 / 1024–1279 / 768–1023 / <768 的 layout 变化
7. **Tailwind v4 class 片段**：核心组件给出可直接拷贝的 className（不要写完整 JSX，写 div 骨架 + class 即可）
8. **该页独有的"杀手细节"**：1–3 个让人眼前一亮的设计决策（举例：阅读器顶栏在用户滚动 80px 后从 64px 缩到 48px 并增加 blur）

---

## 4. 设计禁区（违反任意一条＝交付失败）

> 这是你最容易踩的坑。把它们当成硬规则。

| 禁区 | 替代做法 |
|---|---|
| 紫蓝粉渐变背景、玻璃拟态卡 | 纯净中性底 + 一抹品牌色作 accent，仅在按钮 / 高亮 / 焦点态使用 |
| 把 emoji 当 icon（🔥📚✨） | 一律 lucide-react，描边 1.5px，size 14–18，颜色继承文字 |
| 圆角全部 12–16px、阴影全部 `shadow-lg` | 圆角分级（按钮 8、卡片 12、容器 16、对话框 20），阴影只在浮层用，常驻元素只用 1px border + 微弱底色 |
| 所有 section 都是 hero + 三栏卡 + CTA | 用编辑级布局：不对称、留白大、文本块 + 图 + 数据并置，每个 section 视觉节奏不同 |
| 大标题居中 + 两个按钮的 hero | hero 用左对齐大标题 + 富信息副文 + 一个主 CTA + 一个次要文字链接，配右侧产品截图或图形元素 |
| 卡片堆叠如表单 | 卡片之间留白 ≥ 32px，重要卡片用 1.5× 高度 / 跨列处理，破除"九宫格感" |
| 所有按钮 fill + 主色 | 按钮三档：primary（实心，全站每屏 ≤ 2 个）/ secondary（描边）/ ghost（仅文字 + 下划线 hover），主 CTA 永远比次 CTA 视觉重 |
| 通篇 system font / Inter | 中文用 `"PingFang SC", "Noto Sans SC", "HarmonyOS Sans SC"`；英文 UI 用 `Inter`；展示标题（hero、数字）用衬线 `"Source Han Serif SC", "EB Garamond"`；等宽用 `"JetBrains Mono"` |
| 微动效全用 ease-in-out 200ms | 进入动效用 `cubic-bezier(0.16, 1, 0.3, 1)` 400–600ms；hover 用 150ms ease-out；滚动入场用 `cubic-bezier(0.22, 1, 0.36, 1)` 800ms + 透明度 + 16px 位移 |
| 用 placeholder 文字（"标题"、"描述"） | 必须填写真实文案——你要替项目想出符合"考研真题阅读器"语境的真实标题、副标题、按钮、提示、空状态文案 |
| 图标 + 文字组合中图标和文字同色同号 | 图标比文字小一档 + 颜色透明度 0.7，hover 时回到 1.0 |
| 移动端只是把桌面缩小 | 阅读器、打卡、首页都给出**真正为手机重新设计**的版式，不是简单堆叠 |

---

## 5. 设计目标（验收时按这 8 条打分）

1. **卷子优先**：阅读器内任何工具的视觉权重 < 试卷正文
2. **默认收起**：浮层、抽屉、菜单默认不展开
3. **不跳转**：查词、翻译、答案、解析全部在原页上下文内呈现
4. **少用色块**：色块只在 accent / 状态色 / 错对反馈出现，常驻 UI 用边框 + 透明度
5. **入口清楚但不吵**：副入口 ≤ 主入口 60% 视觉权重
6. **付费提示讲场景价值**：会员功能在用户触发时再说服，不进门就推
7. **桌面用浮层 / 轻侧栏；移动端用底部抽屉 / sheet**
8. **形成「读 → 查 → 答 → 复盘 → 坚持」闭环，每页都能引导到下一步**

---

## 6. 技术与品牌约束

### 6.1 技术栈（必须遵守）
- Next.js 15 App Router + React 19
- Tailwind CSS v4（`@theme` 配色 token，不要写 `tailwind.config.js`，所有 token 写在 `globals.css` 的 `@theme` 块）
- shadcn-style 组件命名（Button、Card、Dialog、Popover、Sheet、Tabs、Badge、Separator）
- 图标库：`lucide-react`
- 全部静态字符串用简体中文，**禁止使用任何 emoji**（包括 🔥📚✨🎉 等）

### 6.2 品牌色与中性色（你来定义并输出 token）

设计一套**温暖、克制、略带学院气**的配色：
- 1 个主品牌色（accent）：建议是低饱和的陶土橙 / 墨绿 / 普鲁士蓝之一，避免品牌色 = 互联网蓝
- 中性色 9 级（neutral-50 至 neutral-950），底色用 `neutral-50`（建议比纯白略暖，如 `#FAFAF7`）
- 4 个语义色：success / warning / danger / info（饱和度比主流方案再低 10–15%）
- 高亮三色（黄 / 绿 / 粉）：用于阅读器划重点，需要在纸色底上柔和、不刺眼

最终在文档开头给出 `@theme` 完整定义。色彩命名遵循 `--color-{role}-{tone}`。

### 6.3 字体系统

```
--font-display: "Source Han Serif SC", "EB Garamond", "Iowan Old Style", serif
--font-sans:    "Inter", "PingFang SC", "HarmonyOS Sans SC", "Noto Sans SC", sans-serif
--font-mono:    "JetBrains Mono", "SF Mono", "Cascadia Code", monospace
--font-serif-zh: "Source Han Serif SC", "Songti SC", serif   /* 试卷正文中文 */
```

字号阶（rem，基准 16px）：
```
xs   12 / 16    用于角标、辅助标签
sm   14 / 20    次要文本、按钮、icon 旁字
base 15 / 24    UI 正文
md   16 / 26    阅读器正文（英语原文）
lg   18 / 30    小节标题
xl   22 / 32    页内标题
2xl  28 / 36    section 标题
3xl  36 / 44    页面主标题
4xl  48 / 56    展示标题
5xl  64 / 72    营销首页 hero
display 80–112 / 0.95  营销首页超大编辑式标题（仅首屏）
```

字重：常用 400 / 500 / 600；展示标题用 600；正文 400；avoid 700 except numerals。
字距：展示 `-0.04em`；标题 `-0.02em`；正文 `0`；全大写小标签 `+0.12em`。
行距：UI 1.4；正文中文 1.75；正文英文 1.65。

### 6.4 间距与圆角

间距 token（4px 基线）：`1=4 / 2=8 / 3=12 / 4=16 / 5=20 / 6=24 / 8=32 / 10=40 / 12=48 / 16=64 / 20=80 / 24=96 / 32=128 / 40=160`。
- 区块之间：≥ 80（移动端 ≥ 48）
- 卡片内 padding：24–32
- 文本块之间：12–16
- icon 与文字：8

圆角：`button 8 / input 10 / chip 999 / card 14 / container 18 / dialog 22 / image 12`。

### 6.5 阴影

```
shadow-none   常驻容器、卡片
shadow-xs     hover 微提升        0 1px 2px rgba(20,15,10,.04)
shadow-sm     浮动按钮、tooltip   0 4px 12px rgba(20,15,10,.06)
shadow-md     popover、dropdown   0 10px 24px rgba(20,15,10,.08)
shadow-lg     dialog、sheet       0 24px 60px rgba(20,15,10,.14)
shadow-glow   focus ring          0 0 0 4px {accent}/14%
```

> 常驻 UI 不要带阴影，靠 1px border + 微弱底色区分层次。

### 6.6 动画

| 触发 | 时长 | 缓动 | 位移 |
|---|---|---|---|
| hover（按钮、卡片） | 150ms | ease-out | translateY(-1px) |
| focus 环 | 120ms | ease-out | 0 |
| popover / dropdown 出现 | 180ms | ease-out | 8px+opacity |
| dialog / sheet 出现 | 320ms | cubic-bezier(0.32, 0.72, 0, 1) | 16px+opacity |
| 滚动入场（hero、section） | 700ms | cubic-bezier(0.22, 1, 0.36, 1) | 24px+blur(8px→0)+opacity |
| 页面跳转 | 240ms | ease-in-out | opacity only |
| 数字滚动（打卡天数） | 900ms | cubic-bezier(0.16, 1, 0.3, 1) | counter |

---

## 7. 全站共享组件（请先输出这一节，再开始单页）

### 7.1 TopNav（应用内顶栏，常驻）

- 高度 56（桌面）/ 52（移动）；背景 `bg-neutral-50/80 backdrop-blur-xl`；底边 `border-b border-neutral-200/60`
- 左：品牌字标（衬线，14px，色 `text-neutral-900`），点击回首页
- 中：当前模块面包屑（仅在 reader、upload、checkin 三处出现），格式：`2024 · 英语一 · 阅读 Text 1`，每段可独立点击跳转
- 右（从右到左）：会员标识 chip → 打卡火苗 icon + 当日累计数字 → 头像下拉
- 滚动 > 80px 时高度收到 48px，品牌色变淡 40%，加深 blur

输出此组件的 Tailwind class 片段。

### 7.2 BottomBar（移动端常驻）

- 仅移动端出现，高度 64，背景同 TopNav
- 5 个 tab：首页 / 上传 / 打卡 / 生词本 / 我的
- icon 上、文字下；激活时 icon 描边 1.75px + accent 色，文字 600 字重

### 7.3 通用按钮（请输出 5 个 variant 的 class）

| variant | 用途 | 视觉 |
|---|---|---|
| primary | 主 CTA，每屏 ≤ 2 个 | accent 实心，白字，高 40，rounded-lg，hover translateY-1px |
| secondary | 次 CTA | 描边 1px + 浅底，hover 加深底色 |
| ghost | 三档按钮 | 仅文字，hover 下划线 + 轻底 |
| destructive | 删除、退会 | danger 描边 + danger 文字，hover 转 fill |
| link | 文末链接 | 文字 + 永远显示的下虚线，hover 变实线 |

按钮三档高度：sm 32 / md 40 / lg 48。

### 7.4 Input / Textarea / Select

- 高 40，圆角 10，padding 12，1px border，focus 加 4px glow ring + accent border
- label 12sm + 0.04em + 半透明 0.7
- 错误态：danger 红 border + 下方 12sm 错误文字 + 左侧 alert icon

### 7.5 Card

- 默认无阴影，1px border + 略带暖意的底色 `bg-neutral-50`
- hover 时：border 加深 + translateY(-2px) + shadow-xs
- 内边距 24（移动）/ 28（桌面）
- 顶部如有图片，圆角与外层连续

### 7.6 Dialog / Sheet / Popover / Toast

- Dialog：宽度 480 / 640 / 800 三档，圆角 22，shadow-lg，遮罩 `bg-neutral-950/40 backdrop-blur-sm`，顶部 28px 紧凑标题 + 关闭 icon，底部按钮右对齐
- Sheet：右出 480 宽（桌面），下出全宽（移动），同 Dialog 阴影
- Popover：宽 280–360，圆角 14，shadow-md
- Toast：右下角 stack，宽 320，圆角 12，3 秒自动关，状态色窄边条左侧

### 7.7 Badge / Chip

- 高 22，圆角 999，padding 8/0，12sm 字重 500
- 5 种语义：neutral / success / warning / danger / accent

### 7.8 Tabs

- 下划线式（不要 pill 式）
- 激活：accent 色 2px 下划线 + 文字 600
- 切换动画 240ms ease-out + 内容 fade

### 7.9 Skeleton / Loading

- 不用旋转 spinner（除非操作 > 2s）
- 列表用 skeleton block，圆角同实体，底色 `neutral-100` + shimmer 1.4s

### 7.10 EmptyState

- 居中、上下 padding 80
- 顶部一个低饱和插画或线性 icon（48px，neutral-400）
- 标题 18md，副文 14sm + neutral-500
- 一个主 CTA + 一个次链接

---

## 8. 页面清单（按用户旅程顺序）

> **完整覆盖以下 12 个页面**，缺一不可。每页按第 3 章的 8 个维度交付。

| 序号 | 路径 | 页面 | 登录态 |
|---|---|---|---|
| 1 | `/` | 营销首页 | 未登录 |
| 2 | `/pricing` | 定价页 | 任意 |
| 3 | `/login` | 登录 / 短信验证码 | 未登录 |
| 4 | `/onboarding` | 注册后引导（选英语一/二） | 登录 |
| 5 | `/` | 试卷库首页（登录后版本） | 登录 |
| 6 | `/reader/[year]/[exam]/[section]` | 阅读器（核心） | 登录 |
| 7 | `/upload` | 上传 + 解析编辑器 | 登录 |
| 8 | `/library` | 个人试卷库 | 登录 |
| 9 | `/wordbook` | 生词本 | 登录 |
| 10 | `/history` | 答题历史 / 错题本 | 登录 |
| 11 | `/checkin` | 打卡中心 | 登录 |
| 12 | `/membership` | 会员中心 | 登录 |

---

## 9. 各页面详细规格要求

### 9.1 营销首页 `/`（未登录）

**目的**：让目标考生在 6 秒内理解"这是一款能让我安静、高效刷完十年真题的工具"，并愿意注册。

**氛围**：像 Substack / Notion 首页，编辑式排版，留白巨大，文字优先于图，禁止任何"打折促销"感。

**必含区块**（顺序固定，每块给出文案、布局、字号、动效）：
1. **顶部导航**（透明 → 滚动后加 blur）：左品牌字标，中三个锚点链接（特性 / 真题 / 定价），右"登录"链接 + "开始练习"主按钮
2. **Hero**（最少 720 高）：左对齐衬线大标题（72–96px，2–3 行），副文 18md（neutral-600，1–2 行），主 CTA + 文字次链接，右侧放一个**精心设计的产品截图卡**——阅读器内一页真题的局部视图，带浮起的阴影与轻倾斜，**不要用 mockup 套壳**
3. **价值证明带**（一行 4 个数据 / chips）：近 10 年真题、72 万词条词典、长难句标注、云端同步——每个数据上方一个小线性 icon，下方 12sm 标签
4. **特性 1：克制的阅读器**：左大段说明文字 + 一行 chip 列出（查词 / 长难句 / 高亮 / 计时），右产品截图（reader 的局部）；**不要居中标题 + 三栏卡**
5. **特性 2：上传你的资料即可练习**：右文字左图（构图反向避免节奏雷同）；图是 upload 解析编辑器的截图
6. **特性 3：打卡到考研日**：用一张大型日历热力图作背景元素，前景大数字 "距 2026 考研 N 天"
7. **真实使用场景**：3 段考生短引文（虚构但写得像真人，不要"超棒！"这种），每段 70–90 字，带学校 + 用途 tag
8. **定价 teaser**：紧凑的两张卡（月度 / 年度），底下"V1 不开放付费，先用免费版"小字 — 真实写出
9. **FAQ**：6–8 条，accordion，仅展开 1 条；问题用 16md，答案用 14sm + neutral-600
10. **页脚**：四列（产品 / 资源 / 法务 / 联系），底栏 12xs neutral-500，含 ICP 占位

**杀手细节示例**（你需要再想 1–2 个）：
- Hero 副文里的关键词用 `text-accent` 着色，但只着 1 个词，不要全段都彩
- 滚到第 4 块时，产品截图随鼠标 X 轴轻微视差（< 12px）

**响应式**：≥1280 左右双栏；1024–1279 缩窄；<1024 单列、hero 副文转为图下方、产品截图全宽。

**数据/API**：纯静态，无 API。

---

### 9.2 定价页 `/pricing`

**目的**：让用户理解"V1 现在免费可用，付费功能稍后开放；提前看到付费能拿到什么"。

**氛围**：克制，不卖货。像 Linear 的 pricing，不像在线教育的促销页。

**必含**：
1. 顶部小标题：`定价` + 副文一句话 "考研周期内一次性投入，少于一杯星巴克"
2. 三档卡（免费 / 月度 ¥19.9 / 年度 ¥99），年度卡略放大 1.08× 并加 1px accent 描边，顶端标 "推荐"
   - 每卡：套餐名 18lg + 价格大数字 48 + 单位小字 + 描述 14sm + 权益列表（√ 用 lucide check 不用 emoji） + CTA
   - 主 CTA："立即开通"，点击弹 Dialog："付费功能开发中，敬请期待"
3. 权益对照表：横向 3 列 vs 12 行权益（按 PRD 3.6 表），每行 hover 浅底
4. FAQ 6 条（退款、发票、能否中途升级、数据保留等）

**响应式**：<1024 三卡纵堆 + 横向滚动表。

**数据/API**：无（V1 不接支付）。

---

### 9.3 登录页 `/login`

**目的**：60 秒内完成手机号 + 验证码登录。

**氛围**：极简，像 Linear 的登录页：左侧大留白 + 品牌字 + 一句话定位，右侧表单卡。

**必含**：
1. 左半边（≥1024 时）：占视口 50%，背景 `neutral-100`，正中放品牌字标 + 一段编辑式文案：「在自习室、在图书馆，让真题安静地陪你到考研日。」
2. 右半边：居中卡，宽 400
   - 标题 24xl "登录"
   - 副文 14sm "未注册手机号将自动创建账号"
   - 手机号 input（11 位，带 +86 前缀 chip）
   - 获取验证码按钮（60 秒倒计时 disabled 态）
   - 验证码 input（6 位，居中大字 26 + 字距 0.4em）
   - 主按钮 "登录"
   - 分隔 "或" + 微信二维码按钮（V1 可暂仅展示「微信登录开发中」）
   - 协议勾选 + 用户协议 / 隐私政策链接
3. 错误态：input 下方 12sm danger 红 + alert icon
4. 成功态：右侧表单卡 fade，左侧文案换成 "正在为你准备阅读器⋯"

**响应式**：<1024 取消左半边，整页只剩居中表单卡，背景换成 neutral-50。

**数据/API**：
- `POST /api/auth/sms/send`
- `POST /api/auth/sms/verify`

---

### 9.4 注册引导 `/onboarding`

**目的**：5 秒内让新用户选好 `target_exam`（英语一 / 英语二）+ 目标年份。

**氛围**：单步、轻、像 Notion 的 first-time setup。

**必含**：
1. 顶部 "欢迎，让我们为你定制" 衬线 36xl
2. 大型二选一卡片（左英一 / 右英二），每卡内部包含：标题 + 副文（一句话说明该卷的特点）+ 当前年份新真题角标
3. 选中后下方淡入：目标年份选择（chips：2026 / 2027）
4. 底部主按钮 "进入试卷库"
5. 顶右角 "跳过" 文字链接，跳过默认英一 + 当年

**响应式**：<768 卡片纵堆。

**数据/API**：`PATCH /api/users/me`（target_exam + target_year）

---

### 9.5 试卷库首页 `/`（登录态）

**目的**：让用户 3 秒内点到「想做的那一篇」。

**氛围**：像 Apple Books 的图书馆，不像表格列表。

**必含**：
1. TopNav（含面包屑此处不显示，仅显示品牌）
2. 顶部一段编辑式问候："早上好，离 2026 考研还有 213 天"——数字用衬线 48 + tabular-nums；底下细线
3. **"继续上次"卡片**（仅当存在 in_progress attempt 时显示）：
   - 宽满 / 高 144
   - 左侧大年份数字 80 衬线 + 上方小标 "继续做"
   - 中间：试卷标题 + 上次做到第 X 题 + 时间戳
   - 右侧主按钮 "继续" + 次按钮 "重新开始"
   - 边框 1.5px accent 半透明，底色 accent/4%
4. **Tab：英语一 / 英语二**（下划线式，默认 = users.target_exam）
5. 年份分组列表（从最新到 2015）：
   - 每年是一个**容器卡**，宽满，圆角 18，1px border，padding 32
   - 容器内：左上年份 32xl 衬线 + "新" 角标（30 天内发布的）
   - 容器内：8 个小节卡按 4 列网格排列（reading_text_1–4 / cloze / new_question / translation / writing）——translation 和 writing 显示为锁定灰阶（"仅展示"）
   - 每小节卡：高 84，1px border，hover 加深 + 升起 2px
     - 左侧进度图标（lucide circle / dot / check，颜色按 ◯ neutral-300 / • accent-500 / ✓ success-500）
     - 中间小节名 15base + 已做题数 12xs
     - 右侧 chevron-right icon
6. 年份之间间距 48
7. 底部最后一条 "你已浏览到 2015 年，更早真题敬请期待"

**响应式**：
- ≥1280：小节卡 4 列
- 1024–1279：3 列
- 768–1023：2 列
- <768：2 列 + 容器卡 padding 减到 20

**数据/API**：
- `GET /api/papers?exam_type=english_1` 列表
- `GET /api/attempts/in-progress` 继续上次

---

### 9.6 阅读器 `/reader/[year]/[exam]/[section]` ⭐ 核心

**目的**：让用户从打开到交卷的全过程，**只感受到卷子，工具按需才出现**。

**氛围**：Apple Books + iA Writer 的合体——一张纸浮在桌面上。

#### 9.6.1 整体布局

```
┌─────────────────── TopBar 52 ───────────────────┐
│  品牌 │ 面包屑 │             计时 │ 历史 │ 更多 │
├──────────────────────────────────────────────────┤
│                                                  │
│         A4 试卷区（max-w 720，居中）              │
│         背景 paper 色，shadow 极轻               │
│         padding 64 顶 / 96 两侧                 │
│                                                  │
├──────────────────────────────────────────────────┤
│   BottomTray（浮动，距底 24，圆角 999）          │
└──────────────────────────────────────────────────┘
```

#### 9.6.2 TopBar（阅读器版，覆盖全站 TopNav）

- 高 52，背景 `bg-paper/80 backdrop-blur-2xl`，底边 1px 透明
- 左：品牌字标 + 当前面包屑（year › exam › section）；每段独立可点跳到对应层级
- 中：练习 / 考试模式切换（segmented control，下划线式，36 高）
- 右：计时器（mono 字 + tabular-nums，无背景）→ 历史 icon → 更多菜单 icon

#### 9.6.3 试卷正文区

- 最大宽 720（72ch），居中，padding 顶 80 / 侧 48 / 底 160
- 背景：温暖纸色（你来定 token，建议 `#FBF6EE`），无阴影或极轻 `0 1px 0 rgba(0,0,0,.02)`
- 段落标题 22lg 衬线 + 上边距 56
- 段落正文：英文 17md + serif-en 字体（"Iowan Old Style" 或 "EB Garamond"）+ 行距 1.7 + 段间距 24，中文衬线 16md
- 题目区与正文之间用 96px 留白 + 一条 1px 60% 透明 divider
- 题目编号 16md mono 字 + neutral-500，紧贴题干右侧
- 题干 16md + 段落式（非卡片），上下边距 24
- 选项 ABCD：4 个 button-like row，高 56，圆角 12，1px border + hover 加深，选中态 accent border + accent/6% 底色
  - 选项内：字母圆角方块 28×28 + 8 间距 + 文本
  - 不要在选项卡上显示对错——交卷后才出现
- 正文段落 hover 时左侧出现一条 2px 60% accent 浅条提示"可点击查段落翻译"（会员功能，未会员点击触发 upsell popover）

#### 9.6.4 单词点击（核心交互）

- 任何英文 token hover 时下划线 0.5px dotted + cursor pointer
- 点击：弹 Popover（不要 Dialog），最大宽 320
  - 单词（22xl mono）
  - 音标（13sm mono + neutral-500）
  - 中文翻译（16md 主色 600）
  - 一行英文释义（13sm neutral-500，省略 ≤ 2 行）
  - 下方一条窄分隔
  - "深度释义（会员）" 一行 chevron-right link
- 点击外部自动关闭，无关闭按钮
- 自动加入生词本，右下角同时显示 Toast "已加入生词本"

#### 9.6.5 长难句点击

- 句子带可点击标志（句末一个 0.5px 16x4 的微小 underline 提示）
- 点击：句子**原地变成彩色标注**（不是弹另一个框）
  - 主语 `bg-rose-100/60 border-l-2 border-rose-400`
  - 谓语 `bg-blue-100/60 border-l-2 border-blue-400`
  - 宾语 `bg-orange-100/60 border-l-2 border-orange-400`
  - 从句 / 状语 `bg-emerald-100/60 border-l-2 border-emerald-400`
  - 修饰 灰色 + dashed underline
- 句子下方淡入一行：中文翻译（15sm neutral-700）+ "详细解析" 文字链接
- 再次点击该句：恢复无标注；点击其它句：上一句恢复

#### 9.6.6 BottomTray（浮动答题托盘）

- 距底 24，居中，max-w 720，宽自适应（≥ 内容）
- 高 56，圆角 999，背景 `bg-paper/85 backdrop-blur-xl`，shadow-sm
- 内部：题号小圆 28×28 横向排列；已答的圆内加字母 + 主色边框；未答仅数字 + neutral border
- 最右一个 "交卷" primary 按钮 36 高，圆角 999

#### 9.6.7 历史抽屉

- 右出 Sheet，宽 480
- 顶部"提交历史"标题 + 切换"本试卷套 / 全部"
- 列表项：时间 + 试卷套 + 各模块对错聚合（按 PRD 3.2）
- 点击展开看小节级，**不显示分数**

#### 9.6.8 更多菜单

dropdown，含：
- 高亮工具（黄 / 绿 / 粉 / 清除）— 4 个色块按钮
- 缩放（A- / A / A+）— 三档
- 切换 模式（练习 / 考试）
- 清除当前答题
- 下载 PDF（disabled，"V2 启用"小字）

#### 9.6.9 结果对话框（交卷后）

- Dialog 宽 640
- 顶部大数字：用时 + 正确数 / 题总
- 下方两个小区：
  - 错题列表（仅显示题号 + 你的答案 / 正确答案，不显示解析）
  - 推荐生词（自动加入生词本的本次新词，最多 6 个 chip）
- 底部主按钮 "下一节" + 次按钮 "回到首页"

**响应式**：
- ≥1280：保持上述布局
- 768–1279：试卷宽 100% - 80 边距
- <768：
  - TopBar 高 48；面包屑只保留最后两层
  - 段落字号降到 15md
  - 选项高 52
  - BottomTray 改为底部固定全宽（非浮动）
  - 历史抽屉改 BottomSheet
  - 词典 Popover 改 BottomSheet

**数据/API**：
- `GET /api/papers/[id]` 试卷正文 + questions
- `POST /api/dictionary/batch` 查词
- `POST /api/attempts/session` 创建/恢复 session
- `POST /api/attempts/submit` 交卷

---

### 9.7 上传 / 解析编辑器 `/upload`

**目的**：让用户在 30 秒内把一份 Word/PDF/图片 转成可阅读的试卷。

**氛围**：左右双栏的"原稿 ↔ 结构预览"工作台，像 iA Writer 的实时预览。

**必含**：
1. 顶部进度条横线（上传 → 解析 → 编辑 → 完成 4 段）
2. **未上传态**：居中大型 Dropzone
   - 高 360，1.5px 虚线 border，圆角 22
   - 中间一个 lucide upload-cloud icon（48）+ "拖拽文件到此处" 18lg
   - 副文 "支持 .docx / .pdf / .jpg / .png，单文件 ≤ 30MB"
   - 主按钮 "或选择文件"
   - 下方一行小字：配额提示
3. **上传中态**：Dropzone 内嵌进度条 + 文件名 + 取消按钮
4. **解析中态**：左侧显示原文文本流（mono 13sm），右侧 skeleton 卡片
5. **解析完成 / 编辑态**（核心）：
   - 左侧 50%：原始文本，可滚动；左侧每段前一个小拖把 icon 表示可调整归属
   - 右侧 50%：结构化预览
     - 文章段落组（可拖拽合并 / 拆分）
     - 题目组（题号 + 题干 + 选项 + 正确答案下拉）
     - 每一项右上角 lucide more-horizontal 弹微操作菜单
   - 顶部一栏 chip："识别置信度 72%" + 状态色
   - 若 < 70%：紧挨一个 secondary 按钮 "AI 洗稿（会员）"，点击触发 upsell 或调用
   - 底部：左 "放弃"，中 "保存草稿"，右主按钮 "保存到我的试卷库"
6. **完成态**：Toast + 跳转到 `/library`

**响应式**：<1024 隐藏左侧原文，仅显示右侧结构预览，加一个 toggle 切换看原文。

**数据/API**：
- `POST /api/upload`
- `GET /api/papers/[id]/status` 轮询
- `PATCH /api/papers/[id]` 保存编辑
- `POST /api/parse/polish` AI 洗稿

---

### 9.8 个人试卷库 `/library`

**目的**：管理用户上传的试卷。

**氛围**：像 Notion 的数据库视图，安静、克制。

**必含**：
1. 顶部 "我的试卷" 28xl + 副文当前份数 / 配额（如 "3 / 5 份"）
2. 右侧主按钮 "上传新试卷"
3. 列表（不是卡片网格，是表格风）：列：缩略 / 标题 / 上传时间 / 解析状态 chip / 操作（继续编辑 / 进入阅读 / 删除）
4. 每行高 64，hover 浅底
5. 空状态：插画 + 一句话 + 主按钮 "上传第一份试卷"

**响应式**：<768 转为卡片堆叠。

**数据/API**：`GET /api/papers?owner=me`、`DELETE /api/papers/[id]`

---

### 9.9 生词本 `/wordbook`

**目的**：查看 / 导出 / 删除自动沉淀的生词。

**氛围**：像 Kindle 的 Vocabulary Builder，安静、列表式。

**必含**：
1. 顶部标题 + 右侧操作（搜索 input / 批量导出 / 排序下拉）
2. 上方筛选 chips：全部 / 近 7 天 / 来自某试卷
3. 列表：每条 80 高
   - 左：单词 18md 衬线 + 音标 13sm
   - 中：中文释义 14sm + neutral-600（≤ 1 行省略）
   - 右上：来源 chip "2024 英语一 Text 1"
   - 右下：上次查询时间
   - 行首一个 checkbox 用于批量
4. 选中后浮出底部批量栏：N 条已选 / 导出 / 删除
5. 导出 Dialog：格式（TXT / CSV）+ 是否含中文释义 + 下载

**数据/API**：`GET /api/wordbook`、`POST /api/wordbook/export`、`DELETE /api/wordbook/batch`

---

### 9.10 答题历史 / 错题本 `/history`

**目的**：让用户**直观感受到自己刷过多少卷**，并能跳回任意一次复盘。

**氛围**：时间线 + 数据卡，像 Linear 的 Activity 但更克制。

**必含**：
1. 顶部 3 张数据卡：累计提交次数 / 累计错题 / 平均用时——大数字 48 衬线 + 12xs 标签
2. 主体：按试卷套分组（如 "2024 英语一" 一组）
   - 组标题 22lg + 一行 chip 显示该套总错率（不显示分数）
   - 组内按时间倒序，每条 attempt 一张卡
     - 卡内：时间戳 + 各模块对错聚合表
     - 阅读 4 文细分对错
     - 不显示解析、不显示分数
   - 卡可点击进入对应小节"对错速览"页（V1 仅展示对错）
3. 空状态：插画 + "做完第一份试卷会出现在这里" + 主按钮 "去试卷库"

**响应式**：<768 数据卡纵堆，时间线收紧。

**数据/API**：`GET /api/attempts?group_by=exam_set`

---

### 9.11 打卡中心 `/checkin` ⭐ 增长核心

**目的**：让用户为之**截图发朋友圈**——打卡分享卡片是产品增长漏斗。

**氛围**：编辑式 + 数据美学，像 GitHub Contribution 但比它更高级、更有"个人成就感"。

**必含**：
1. **顶部巨数字 + 倒计时**：
   - 一行衬线 80–96：`213` + 小字 "距 2026 考研日"
   - 数字下方一行 16md：`已连续打卡 14 天 · 总打卡 87 天 · 最长 32 天`
   - 不要彩色背景，纯文字
2. **当日进度条**：横向 4px 极细线 + accent 填充，下方 12xs 文字 "今日 1 / 1 篇 已完成"
3. **日历热力图**（GitHub-like 但更精致）：
   - 53 周 × 7 天网格，每格 14×14 圆角 3
   - 颜色阶：0 = neutral-100 / 1 = accent/15% / 2 = accent/35% / 3 = accent/60% / 4 = accent/85%
   - 月份标签 12xs neutral-500 顶部
   - 鼠标 hover 某天显示 popover：日期 + 完成数
   - 整块容器无边框，留白 32
4. **三组统计卡**（横向 3 卡）：连续 / 历史最长 / 总天数；每卡 1px border + padding 28，大数字 36 衬线 + 12xs 标签
5. **设置入口卡片**：日目标 + 目标日期 + 挑战名，每个可点击右侧 edit icon 弹 Dialog
6. **打卡分享卡片入口**（关键增长点）：
   - 一个"生成分享图"主按钮
   - 点击弹 Dialog：
     - 预览一张正方形分享卡（你来设计：包含累计天数 / 倒计时 / 一句励志短文 / 产品 logo + 邀请二维码）
     - 下载 PNG / 复制链接
   - 分享图本身要**真正能打动 20 岁考研生**：建议主体大数字 + 衬线，下方一行"我已为 2026 考研坚持 87 天"，右下角小 logo
7. **挑战完成态**：到达目标日后整页变庆祝模式——大型"挑战完成"标题 + 累计统计 + 主按钮"开启新挑战"

**响应式**：<768 热力图横向滚动，三组统计卡纵堆。

**杀手细节**：
- 顶部大数字 "213" 在页面加载时从 0 滚动到 213，900ms cubic-bezier(0.16, 1, 0.3, 1)
- 热力图加载时按"行"波纹式淡入（每行 30ms 错峰）

**数据/API**：
- `GET /api/checkin/settings`
- `GET /api/checkin/heatmap?range=365d`
- `POST /api/checkin/share-card` 生成分享图

---

### 9.12 会员中心 `/membership`

**目的**：让用户看到当前状态 + 知道会员能解锁什么 + 未来如何升级。

**氛围**：像 Apple One 的订阅页，克制不卖货。

**必含**：
1. 顶部当前会员卡：左侧"当前：免费用户"24xl + 副文"V1 暂未开放付费"，右主按钮 "了解会员"（跳 /pricing）
2. **权益清单**：用左右双栏 article 风排版，每项一段：
   - 左侧 icon（lucide 描边）+ 权益名 18lg
   - 右侧 14sm 描述（2–3 行讲场景）
   - 8 条权益按 PRD 3.6 列
3. **使用统计**：今日 / 本周 / 本月查词数 + 上传份数 + 配额状态
4. **账户设置入口**：手机号 / 微信绑定 / 退出登录

**响应式**：<768 权益单列。

**数据/API**：`GET /api/membership/me`、`GET /api/usage/me`

---

## 10. 响应式与可访问性

- 断点：`xs <480`、`sm 480–767`、`md 768–1023`、`lg 1024–1279`、`xl 1280–1535`、`2xl ≥1536`
- 触控目标 ≥ 44×44
- 所有交互元素 :focus-visible 显示 4px accent/14% 光环
- 颜色对比度 ≥ WCAG AA（正文 4.5:1，大字 3:1）
- 阅读器支持快捷键：`←/→` 跳题、`A/B/C/D` 答题、`H` 高亮、`/` 查词、`Esc` 关闭浮层——交付时把快捷键列在阅读器更多菜单底部

---

## 11. 输出交付格式（严格遵守）

请按以下结构组织你的回复（Markdown）：

```
# 全站设计交付

## 一、设计系统 token（@theme 完整定义）
（粘贴完整 @theme 块，包含色、字、空、影、圆角、动画）

## 二、共享组件（按 7.1–7.10 顺序）
对每个组件：
- 用途
- 视觉描述（不超过 80 字）
- Tailwind class 片段（HTML 骨架，关键属性齐全）
- 状态变化

## 三、各页面设计稿（按 9.1–9.12 顺序）
每页严格按第 3 章 8 个维度输出，子标题统一：
### 1) 页面目的
### 2) 视觉氛围
### 3) 区块清单（从上到下）
### 4) 关键交互
### 5) 数据/API 需求
### 6) 响应式
### 7) Tailwind class 片段（核心组件）
### 8) 杀手细节

## 四、跨页一致性检查表
列 10–15 条全站需要复用的微规范（如"所有 chip 高 22"、"所有空状态居中且上下 80 留白"）
```

---

## 12. 验收清单（你交付前自检）

- [ ] 全文未出现任何 emoji
- [ ] 全文未出现"圆角全用 lg / 阴影全用 shadow-md / 按钮全 fill 主色"
- [ ] hero 不是居中标题 + 两个按钮
- [ ] 至少 3 个页面采用非对称 / 编辑级排版
- [ ] 阅读器内任何工具的视觉权重 < 试卷正文
- [ ] 所有空状态、错误状态都写了真实中文文案
- [ ] 12 个页面全部覆盖
- [ ] 字体系统给了中英文 + 衬线 + 等宽 4 套
- [ ] 间距 token 在文档开头明确列出，正文里用 token 名而不是裸数字
- [ ] 给出了至少 8 个"杀手细节"
- [ ] 移动端不是简单缩小，至少为 reader / checkin / home 三页给出真正的移动版排版
- [ ] 主品牌色不是互联网蓝 / 紫色渐变
- [ ] 所有按钮明确写了 hover / focus / active / disabled 四种态
- [ ] 数据/API 字段写齐，便于后续工程接入

---

## 附录 A：禁用与必用清单（速查）

**禁用**
- emoji、stock photo、purple gradient、glassmorphism 主体卡、彩虹按钮、AI 字样
- 文案出现："超棒"、"惊艳"、"全新升级"、"焕新登场"、"打造极致体验"

**必用**
- lucide-react 描边图标
- Tailwind v4 `@theme` token
- 中英衬线 + 中英无衬线四套字体
- 1px border 分隔层次（而非阴影）
- 真实文案（写到位、像真人写的）

---

## 附录 B：现有路由（Codex 接入时不要改）

```
/                                        登录前=营销首页 / 登录后=试卷库
/login
/onboarding
/pricing
/library                                 个人试卷库
/upload                                  上传 + 编辑
/reader/[year]/[exam]/[section]          阅读器
/wordbook                                生词本
/history                                 答题历史
/checkin                                 打卡中心
/membership                              会员中心
```

## 附录 C：现有 API（你可在「数据/API 需求」中引用）

```
POST   /api/auth/sms/send
POST   /api/auth/sms/verify
GET    /api/papers?exam_type=...&year=...
GET    /api/papers/[id]
GET    /api/papers/[id]/status
PATCH  /api/papers/[id]
POST   /api/dictionary/batch
POST   /api/upload
POST   /api/parse/polish
GET    /api/attempts/in-progress
POST   /api/attempts/session
POST   /api/attempts/submit
GET    /api/attempts?group_by=exam_set
GET    /api/wordbook
DELETE /api/wordbook/batch
POST   /api/wordbook/export
GET    /api/checkin/settings
PATCH  /api/checkin/settings
GET    /api/checkin/heatmap
POST   /api/checkin/share-card
GET    /api/membership/me
GET    /api/usage/me
PATCH  /api/users/me
```

## 附录 D：现有数据模型关键字段（设计稿要照顾的真实形态）

- `papers`：id, year, exam_type(english_1/english_2), section(reading_text_1..4/cloze/new_question/translation/writing), is_interactive, parse_status(pending/parsing/ready/failed), parse_method
- `questions`：question_type(single_choice/cloze_blank/seven_choose_five/ordering/title_matching), stem, options(JSON), correct_answer
- `attempt_sessions`：status(in_progress/submitted), started_at, submitted_at, total/correct/wrong, duration
- `attempts`：question_id, selected_answer(JSON), is_correct, duration_seconds
- `wordbook_entries`：word, source_paper_id, source_context, note
- `checkin_settings`：daily_target_count, target_date, challenge_name
- `checkins`：date, completed_articles, completed_papers
- `memberships`：tier(free/monthly/yearly), expires_at

---

## 最后的话

我们已经厌倦了"AI 设计感"。这次你要做的不是"把功能可视化"，而是**把这个产品做成一个真正值得考研生在自习室掏出电脑、并且愿意付钱、并且愿意截图发朋友圈的工具**。

每一个像素的存在都要有理由。
每一次留白都比你想的还要再大一点。
每一行字都要像编辑写的，而不是产品经理写的。

开始吧。
