---
title: Pomelo 主题快速开始
date: 2026-08-24 12:30:00
categories:
  - 主题教程
  - 快速开始
tags:
  - Hexo
  - 配置
  - 入门
thumbnail: /images/post-cover.svg
---

Pomelo 是一个以深色亚克力和工业风配色为主调的 Hexo 主题：石墨炭黑、暖象牙白、工程琥珀与冷灰青。这篇文章从最短路径开始，带你确认站点、主题和本地预览都已经就绪。

> 建议先保留默认配置跑通一次，再逐项替换成自己的内容。主题的视觉效果来自一套统一 token，过早覆盖 CSS 往往会让层级感消失。

## 启动本地站点

在项目根目录运行下面的命令：

```bash
npm install
npm run server
```

浏览器打开终端显示的本地地址。修改文章或主题文件后，Hexo 会自动重建页面；遇到资源缓存时，可以手动执行一次完整生成：

```bash
npm run build
```

## 最小配置清单

站点级信息在根目录的 `_config.yml`，主题的观感和组件配置在 `themes/pomelo/_config.yml`。先从下面几项开始替换：

| 配置位置 | 用途 | 建议 |
| --- | --- | --- |
| `title` | 浏览器标题与站点名 | 使用简短、易记的名称 |
| `author` | 文章版权署名 | 填写作者或团队名称 |
| `github.username` | 首页 GitHub 贡献面板 | 填 GitHub 用户名 |
| `menu` | 顶部导航 | 保留常用页面，避免过长 |

```yaml
# themes/pomelo/_config.yml
github:
  username: your_github_username

menu:
  Home: /
  Archives: /archives/
  Gallery: /gallery/
```

## 首页 Hero、搜索与特效

首页顶部是一块 Hero 面板：站点标题、打字机文案、文章 / 分类 / 标签数量，以及右侧的终端卡片。打字机文案和终端内容都可以在主题配置里改：

```yaml
hero:
  enable: true
  eyebrow: "> hello, world"
  lines:
    - Code & Anime & Cyberpunk
    - 记录编程与技术学习
  terminal: [] # 留空则按站点数据自动生成
```

页头右侧有两个按钮：

- **搜索**（或按 `Ctrl K`、`/`）：打开本地搜索面板，输入关键词即可在标题、标签和正文中检索，按方向键切换、`Enter` 打开。索引文件 `search-index.json` 会在生成站点时自动产出。
- **特效开关**：一键关闭亚克力模糊、粒子、扫描线与环境光晕，状态会记住，下次打开仍然生效。设备开启「减少动态效果」时，粒子和入场动画会自动停用。

## 选择首页卡片样式

首页文章卡片支持图片型和纯文本型两种展示。默认样式在主题配置中设置：

```yaml
post:
  card_style: image # image 或 text
```

也可以在文章 Front Matter 中单独覆盖默认值：

```yaml
card_style: text
```

图片型适合有封面图的内容，纯文本型会突出分类、标题、摘要、阅读时间与标签，适合笔记和短文。

## 创建第一篇文章

新建 Markdown 文件，或使用 Hexo 命令：

```bash
npx hexo new "my-first-post"
```

文章开头的 Front Matter 用来控制标题、时间、分类、标签和卡片封面。`thumbnail` 或 `banner` 存在时，首页文章卡片会显示封面区域。

```yaml
---
title: 我的第一篇文章
categories:
  - 随笔
tags:
  - 生活
thumbnail: /images/cover.jpg
---
```

按下 <kbd>Ctrl</kbd> + <kbd>C</kbd> 结束本地服务，准备发布时再运行部署命令即可。下一篇会专门展示文章内容的排版效果。
