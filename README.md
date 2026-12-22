# Pomelo Theme

Pomelo 是一个面向技术博客与个人站点的 Hexo 主题，视觉上采用克制的工业风：石墨炭黑基底、暖象牙白文字、工程琥珀强调色与冷灰青信息色。

主题提供首页 Hero、GitHub 贡献热力图、文章卡片、侧边栏组件、本地搜索、相册灯箱、友链、评论、代码块工具栏、阅读进度与返回顶部等完整功能。

## 项目结构

```text
pomelo-theme/
├── source/                    # 站点内容
│   ├── _posts/                # 博客文章
│   ├── about/                 # 关于页
│   ├── archives/              # 归档页
│   ├── categories/            # 分类页
│   ├── tags/                  # 标签页
│   ├── friends/               # 友链页
│   ├── gallery/               # 相册页
│   └── images/                # 站点图片与封面
├── themes/pomelo/             # 主题源码
│   ├── _config.yml            # 主题配置
│   ├── layout/                # EJS 模板
│   ├── languages/             # 中 / 英 / 日文案
│   ├── scripts/               # Hexo 生成器与辅助函数
│   └── source/                # 主题 CSS / JS / 图标资源
├── _config.yml                # Hexo 站点配置（标题、URL、链接格式、部署等）
├── package.json               # 构建与部署命令
└── public/                    # 生成的静态文件（不纳入 Git）
```

## 环境与本地运行

需要 Node.js 与 npm。在项目根目录执行：

```bash
npm install
npm run server   # 启动本地预览
npm run build    # 生成静态文件到 public/
npm run clean    # 清理 Hexo 缓存与 public/
npm run deploy   # 生成并部署到 GitHub Pages
```

主题的主要配置文件是 `themes/pomelo/_config.yml`，站点级配置位于根目录 `_config.yml`。修改配置后重新运行 `npm run build` 即可生效。

## 功能一览

| 区域 | 当前功能 |
|------|----------|
| 全局 | 工业石墨 + 琥珀配色、亚克力材质、环境光晕、粒子连线、鼠标追光、主次工程网格、噪点、页面切换遮罩 |
| 页头 | 吸顶页头、工业面板式导航高亮、搜索按钮（`Ctrl K` / `/`）、特效开关、移动端抽屉菜单 |
| 首页 | Hero（标题、打字机轮播、站点统计、终端卡片）、GitHub 贡献热力图、头条文章卡片、双列文章卡片 |
| 侧边栏 | 资料卡、最新文章、标签云、分类列表；GitHub 紧凑卡片可选 |
| 文章页 | 面包屑、封面、吸顶目录（滚动高亮）、阅读时间、字数统计、代码块工具栏、版权声明、上下篇、相关文章 |
| 页面 | 归档时间轴、分类、标签、友链、相册（筛选 / 搜索 / 灯箱）、关于、404 |
| 搜索 | 构建时生成本地 JSON 索引，支持标题、正文、分类、标签关键词匹配 |
| 页脚 | 站点信息、运行时间、Powered by Hexo、主题名称、可配置 ICP 备案与公安备案 |
| 其他 | 阅读进度条、返回顶部悬浮胶囊与轮廓进度环、页脚运行时间、Waline 评论（可选） |

## 主题配置

### 基础信息与首页 Hero

```yaml
avatar: /images/favicon.svg
favicon: /images/favicon.svg
logo: /images/favicon.svg

hero:
  enable: true
  eyebrow: "> hello, world"
  title: ""            # 留空使用站点标题
  lines:               # 打字机轮播文案；留空使用站点副标题
    - Code & Anime & Cyberpunk
    - 记录编程与技术学习的个人笔记
  primary_url: /archives/
  primary_label: ""    # 留空使用语言文件中的默认文案
  secondary_url: https://github.com/youziawa
  secondary_label: GitHub
  terminal_title: ""   # 留空使用站点标题
  terminal: []         # 右侧终端内容；留空按站点数据自动生成
```

`hero.terminal` 每项格式为 `{ type: cmd | out, text: 文本 }`。

### 色彩与亚克力材质

```yaml
theme_color:
  primary: "#E8A33D"            # 工程琥珀：主强调、交互、热力图
  accent: "#C96F45"             # 氧化铜橙：次强调
  highlight: "#EEE8D8"          # 暖象牙白：高亮文字
  terminal_green: "#B3C2A7"     # 工业灰绿：终端与运行状态
  warning: "#C96F45"
  info: "#8FA8A3"               # 冷灰青：信息与辅助氛围光
  background: "#121413"         # 石墨炭黑基底
  background_elevated: "#181B19"
  text: "#ECE8DF"
  text_secondary: "#A6ABA1"
  text_disabled: "#6D7169"
  acrylic_surface: "#1D201E"
  acrylic_header: "#151816"
  acrylic_modal: "#0F1110"
  on_primary: "#15130E"         # 琥珀按钮上的深色文字

acrylic:
  card_blur: 18
  header_blur: 24
  drawer_blur: 32
  modal_blur: 40
  card_opacity: 0.86
  header_opacity: 0.86
  modal_opacity: 0.94
  saturation: 110
  noise_texture: true
  edge_highlight: true
```

### 视觉效果与特效开关

```yaml
effects:
  particles: true       # 单色粒子连线，鼠标靠近轻微避让
  ambient: true         # 环境光晕 + 跟随鼠标的柔光
  grid_lines: true      # 主次工程网格背景
  scanline: false       # 扫描线纹理
  noise_bg: true        # 背景噪点
  neon_glow: false      # 标题发光文字
  typing_effect: true   # 首页打字机轮播
  glassmorphism: true   # 全局毛玻璃；关闭后使用纯色面板

effects_toggle: true    # 是否在页头显示特效开关按钮
```

页头的特效开关会记住状态（`localStorage`），一键关闭亚克力模糊、粒子、环境光、网格、扫描线与噪点。系统开启“减少动态效果”时，粒子与入场动画会自动停用。

### 导航与侧边栏

```yaml
menu:
  Home: /
  Archives: /archives/
  Categories: /categories/
  Tags: /tags/
  Friends: /friends/
  Gallery: /gallery/
  About: /about/

sidebar:
  position: right       # left / right
  widgets:
    - profile
    - github-status
    - recent-posts
    - tag-cloud
    - category-list
```

资料卡内容与社交链接：

```yaml
profile:
  name: Pomelo
  bio: Code & Anime & Cyberpunk
  location: ""
  links:
    github: https://github.com/youziawa
    email: ""
    rss: ""
    bilibili: ""
    twitter: ""
```

资料卡显示与否由 `sidebar.widgets` 中是否保留 `profile` 决定。

### GitHub 状态与贡献热力图

```yaml
github:
  enable: true          # 总开关
  username: youziawa
  cache_time: 3600      # 浏览器缓存时间（秒）
  show_heatmap: true    # 是否显示贡献热力图
  home_panel: true      # 首页全宽 GitHub 面板
  sidebar_card: false   # 其他页面侧栏紧凑卡片
```

- 默认只在首页显示全宽面板，包含头像、简介、近一年贡献总数、仓库 / 关注数据与 53 周贡献热力图。
- 热力图支持五级贡献颜色、悬浮日期与次数提示、方向键和 `Home` / `End` 键浏览；窄屏下可横向滑动查看全年。
- `show_heatmap: false` 时关闭热力图，仅保留头像、贡献总数与统计信息。
- 用户资料来自 GitHub API，贡献日历来自 `github-contributions-api.jogruber.de`。
- 数据按 `cache_time` 缓存到 `localStorage`；接口异常时优先回退缓存，否则显示降级提示与 GitHub 跳转链接。
- 需要侧栏卡片时，将 `sidebar_card` 设为 `true`；首页是否显示全宽面板由 `home_panel` 控制。

### 页脚与备案号

```yaml
footer:
  since: 2024
  powered_by: true
  theme_name: true
  runtime: true
  icp: ""                    # ICP 备案号，留空不显示
  beian:
    icp_link: "https://beian.miit.gov.cn/"
    police: ""               # 公安备案号，留空不显示
    police_link: ""          # 留空使用默认公安备案地址
    police_icon: ""          # 可选图标路径，留空使用内置图标
```

备案号填写后会显示在页脚底部独立一行，并自动生成外链与图标；未填写的条目自动隐藏。外链带 `noopener nofollow`，非 `http(s)` 链接会回退到默认地址。

### 本地搜索

```yaml
search:
  enable: true
  path: search-index.json
  max_results: 8
  content_length: 3000
```

`content_length` 控制每篇文章进入搜索索引的纯文本长度。搜索按钮支持 `Ctrl K`（macOS 为 `Cmd K`）与 `/` 快捷键。

### 文章与代码高亮

```yaml
post:
  toc: true
  copyright: true
  related_posts: true
  reading_time: true
  word_count: true
  words_per_minute: 300
  cover: true
  featured: true
  card_style: image    # image / text

code_highlight:
  line_number: true
  copy_button: true
  lang_label: true
  mac_style: true
```

- `post.featured` 控制首页第一篇文章是否使用横跨整行的头条卡片。
- `post.card_style` 控制首页文章卡片默认样式，单篇文章可在 Front Matter 中使用 `card_style` 覆盖。
- 隐藏代码行号时，需要同时关闭根目录 `_config.yml` 中的 `highlight.line_number`。

文章 Front Matter 示例：

```yaml
title: 示例文章
thumbnail: /images/cover.jpg
card_style: text
```

`image` 会展示封面图；`text` 则强调分类、标题、摘要、日期、阅读时间与标签。

### 相册

在 `gallery.images` 中添加图片，支持分类筛选、关键词搜索和全屏灯箱预览：

```yaml
gallery:
  title: 相册
  images:
    - src: /images/gallery/example.jpg
      title: 示例图片
      caption: 简短说明
      category: 日常
      date: 2026-08-24
      location: ""
      description: 灯箱中显示的详细介绍
      featured: false
```

| 字段 | 说明 |
|------|------|
| `src` | 图片地址，必填 |
| `title` | 标题，未填时使用 `caption` |
| `caption` | 简要说明 |
| `category` | 分类，用于筛选按钮 |
| `date` | 日期 |
| `location` | 地点 |
| `description` | 详细描述，在灯箱中展示 |
| `featured` | 是否在桌面网格中占用更大面积 |

当前相册使用自适应网格布局。

### 友链

在 `friends` 中添加站点：

```yaml
friends:
  - name: 柚子小栈
    url: https://www.youziawa.top
    avatar: https://www.youziawa.top/favicon.ico
    description: 记录编程与技术学习的个人笔记。
```

重新生成后会显示在 `/friends/` 页面。

### 评论

当前仅实现 Waline，其他评论系统为预留项：

```yaml
comments:
  enable: true
  type: waline
  waline:
    serverURL: "https://your-waline.example.com"
    lang: zh-CN
    dark: true
```

`serverURL` 为空时不加载评论模块。`waline.lang` 控制界面语言，`waline.dark` 可按需设置，省略时使用模板默认值。

### 关于页

```yaml
about:
  skills:
    - name: JavaScript
      level: 80
    - name: CSS
      level: 90
```

`level` 取值范围为 0–100；`skills` 留空时只渲染该页面的 Markdown 内容。

### 自定义注入

```yaml
custom:
  css: ""    # 注入 <head> 的样式：文件路径或 <style> 内容
  js: ""     # 注入 </body> 前的脚本：文件路径或 <script> 内容
  head: ""   # 注入 <head> 的任意 HTML
```

## 当前预留项

主题配置中标注为「预留」的选项暂不生效：`theme_color.acrylic_tint`、`effects.neon_cursor`、`effects.sakura_fall`、`github.show_pinned`、`gallery.layout`、`comments.type` 中的 `twikoo` 与 `gitalk`、`code_highlight.theme`、`anime` 模块、`cdn`、`pjax`。此外，`profile.enable` 与 `gallery.enable` 当前没有被模板读取，分别通过 `sidebar.widgets` 与 `gallery.images` 控制显示内容。

## 文档

- `source/_posts/pomelo-quick-start.md`：主题快速开始与本地运行。
- `source/_posts/pomelo-pages-and-components.md`：Gallery、友链与侧边栏组件配置。
- `source/_posts/pomelo-customization.md`：用设计 Token 与主题配置定制视觉。
- `source/_posts/pomelo-writing-guide.md`：Markdown 写作与排版示例。
