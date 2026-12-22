# Pomelo Theme

Pomelo 是一个面向技术博客的 Hexo 主题：参考终末地式工业美学的石墨炭黑基底、暖象牙白文字、工程琥珀强调色与冷灰青信息色。
它提供首页 Hero、GitHub 贡献热力图、文章卡片、侧边栏资料卡、本地搜索、相册灯箱、友链、标签云，以及一整套文章阅读增强功能。

## 本地运行

```bash
npm install
npm run server   # 本地预览
npm run build    # 生成静态文件
npm run deploy   # 部署（hexo-deployer-git）
```

主题的主要配置文件位于 `themes/pomelo/_config.yml`，所有选项都有中文注释。

## 功能一览

| 区域 | 功能 |
|------|------|
| 全局 | 亚克力材质系统、工业石墨 + 琥珀配色、环境光晕、粒子连线、鼠标追光、主次工程网格、噪点 |
| 页头 | 工业面板式导航高亮、搜索按钮（`Ctrl K` / `/`）、特效开关、移动端抽屉菜单 |
| 首页 | Hero（打字机、站点统计、终端卡片）、GitHub 贡献热力图、头条大卡片、双列文章卡片 |
| 侧边栏 | 资料卡、GitHub 状态（可切换贡献热力图，带缓存）、最新文章、标签云、分类列表 |
| 文章页 | 面包屑、封面、吸顶目录（滚动高亮）、代码块工具栏、版权声明、上下篇、相关文章 |
| 页面 | 归档时间轴、分类、标签、友链、相册（筛选 / 搜索 / 灯箱）、关于、404 |
| 其他 | 本地搜索索引、阅读进度条、回到顶部、页脚运行时间、评论（Waline） |

## 主题配置要点

```yaml
# 颜色与亚克力：构建期注入 CSS，改完重新生成即可生效
theme_color:
  primary: "#E8A33D"   # 工程琥珀 — 强调、交互、热力图
  accent: "#C96F45"    # 氧化铜橙 — 次强调
  info: "#8FA8A3"      # 冷灰青 — 信息与辅助氛围
  background: "#121413" # 石墨炭黑
  acrylic_surface: "#1D201E"
  on_primary: "#15130E"
acrylic:
  card_blur: 18        # 模糊度 (px)
  card_opacity: 0.86   # 面板不透明度
  saturation: 110
  noise_texture: true
  edge_highlight: true

effects:               # 每一项都真实生效
  particles: true      # 单色粒子连线，会轻微避让鼠标
  ambient: true        # 环境光晕 + 跟随鼠标的柔光
  grid_lines: true
  scanline: false
  noise_bg: true
  neon_glow: false
  typing_effect: true
  glassmorphism: true  # 关闭后退化为纯色面板

footer:                # 页脚
  since: 2024
  powered_by: true
  theme_name: true
  runtime: true
  icp: ""              # ICP 备案号，留空不显示
  beian:
    icp_link: "https://beian.miit.gov.cn/"
    police: ""         # 公安备案号，留空不显示
    police_link: ""    # 留空使用默认地址
    police_icon: ""    # 可选图标路径，留空使用内置图标

github:                # GitHub 状态与贡献热力图
  enable: true         # 总开关
  username: youziawa
  cache_time: 3600     # 浏览器缓存时间（秒）
  show_heatmap: true   # 显示贡献热力图；关闭后只显示头像与统计
  home_panel: true     # 首页全宽面板
  sidebar_card: false  # 侧栏紧凑卡片，默认关闭，只在首页显示全宽面板

hero:                  # 首页 Hero
  enable: true
  lines:               # 打字机轮播文案
    - Code & Anime & Cyberpunk
  terminal: []         # 右侧终端卡片内容，留空则按站点数据自动生成

profile:               # 侧边栏资料卡
  enable: true
  name: Pomelo
  links:
    github: https://github.com/youziawa

search:                # 本地搜索（生成 search-index.json）
  enable: true

post:
  toc: true
  related_posts: true
  card_style: image    # 首页卡片默认样式：image / text
  featured: true       # 首页第一篇使用横跨整行的大卡片

code_highlight:
  copy_button: true
  lang_label: true
  mac_style: true
```

页头的「特效开关」会把当前状态写入 `localStorage`，一键关闭亚克力模糊、粒子、扫描线等效果；
系统开启「减少动态效果」时，粒子与入场动画会自动停用。

## 首页文章卡片

在主题配置中选择默认卡片样式：

```yaml
post:
  card_style: image # image 或 text
```

文章也可以在 Front Matter 中单独指定：

```yaml
thumbnail: /images/cover.jpg
card_style: text
```

`image` 会展示封面图；`text` 则强调分类、标题、摘要、日期、阅读时间与标签。

## 友链

在 `themes/pomelo/_config.yml` 的 `friends` 中添加站点：

```yaml
friends:
  - name: 柚子小栈
    url: https://www.youziawa.top
    avatar: https://www.youziawa.top/favicon.ico
    description: 记录编程与技术学习的个人笔记。
```

重新生成后，友链会显示在 `/friends/` 页面。

## Gallery

在 `gallery.images` 中配置图片，可为每张图片设置标题、描述、分类和日期。Gallery 页面支持分类筛选、关键词搜索和大图查看。

```yaml
gallery:
  images:
    - src: /images/gallery/example.jpg
      title: 示例图片
      category: 日常
      date: 2026-08-24
```

## 文档

- `source/_posts/pomelo-quick-start.md`：主题快速开始与首页卡片配置。
- `source/_posts/pomelo-pages-and-components.md`：Gallery、友链与侧边栏组件配置。
- `source/_posts/pomelo-customization.md`：用设计 Token 与主题配置定制视觉。
- `PLAN.md`：主题的视觉与工程规范。
