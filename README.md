# 考研英语真题阅读器

这是一个面向考研英语阅读练习的网页项目，目标是做成“像真题试卷一样”的阅读器，而不是普通文章阅读页。

当前项目已经独立迁移到桌面目录下：

```text
/Users/mima1234/Desktop/考研英语网站/exam-reader-prototype
```

## 运行方式

```bash
npm install
npm run dev
```

然后打开终端里显示的本地地址，通常是：

```text
http://localhost:5173
```

## 构建

```bash
npm run build
npm run preview
```

## 功能

- **单栏试卷布局**：顶部控制栏 + 中间试卷 + 底部答题条，没有左右侧栏
- **试卷切换**：顶部下拉切换 Text 1 / Text 2
- **练习 / 考试模式**：练习时可直接看对错，考试时不显示反馈
- **计时器**：开始 / 暂停 / 重置
- **底部答题条**：显示题号和已选答案，支持交卷
- **单词点击查词**：点击英文单词后显示词义、音标和中文解释
- **长难句标注**：点击句子后，原句直接高亮显示主语、谓语、宾语、从句等结构
- **高亮工具**：可对选中文本做高亮
- **缩放**：支持 A- / A+ 放大缩小，方便近视用户阅读

## 技术栈

- Vite
- React 19
- TypeScript
- Tailwind CSS v4
- 本地 shadcn 风格 UI 组件

## 项目结构

```text
src/
  components/
    ui/                基础 UI 组件
    CommandBar.tsx     顶部控制栏
    PaperSelector.tsx  试卷切换下拉
    MoreMenu.tsx       更多菜单
    ReadingSurface.tsx 试卷阅读区
    BottomAnswerBar.tsx 底部答题条
    ResultsDialog.tsx   结果弹窗
  data/
    sample-data.ts     示例试卷数据
  hooks/
    use-timer.ts       计时器
    use-mobile.ts      移动端判断
  lib/
    dictionary.ts      词典查询 + 中文翻译
    utils.ts           工具函数
  App.tsx             主入口
  main.tsx            页面入口
  index.css           全局样式和字体设置
```

## 词典接口

项目会同时使用两个免费接口：

```text
https://api.dictionaryapi.dev/api/v2/entries/en/<word>
https://api.mymemory.translated.net/get?q=<word>&langpair=en|zh-CN
```

如果网络没有返回结果，项目会使用本地兜底词库，保证基础查词可用。

## 说明

- 这个项目和 `game-video` 是独立的，不要混在一起。
- 当前重点是：真题阅读 + 直观标注 + 简洁布局 + 中文查词。
