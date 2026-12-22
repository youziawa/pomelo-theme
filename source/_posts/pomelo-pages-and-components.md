---
title: 配置 Gallery、友链与侧边栏组件
date: 2026-08-24 12:32:00
categories:
  - 主题教程
  - 页面组件
tags:
  - Gallery
  - 友链
  - 侧边栏
thumbnail: /images/post-cover.svg
---

除了文章列表，Pomelo 还提供相册、友链、归档、分类和标签页面。它们共享同一套亚克力面板、间距和交互状态，因此配置时更像是在补充内容，而不是重新搭一个页面。

## Gallery 相册

在主题配置的 `gallery.images` 中添加图片。旧配置只写 `src` 和 `caption` 也能正常显示；补充分类、地点和描述后，相册会自动提供筛选、搜索和详情信息。

```yaml
gallery:
  enable: true
  title: 相册
  images:
    - src: /images/gallery/night-terminal.jpg
      title: 深夜终端
      category: 桌面
      date: 2026-08-24
      location: Hangzhou
      description: 编译完成后，屏幕留下的一点安静亮光。
      featured: true
```

点击图片会进入预览。可以使用左右方向键、滑动手势、<kbd>Esc</kbd> 或关闭按钮浏览和退出；详情面板还能打开原图或复制图片链接。

## 友链卡片

友链按数组顺序展示，适合把长期关注的站点整理成一面简洁的卡片墙：

```yaml
friends:
  - name: 柚子小栈
    url: https://www.youziawa.top
    avatar: https://www.youziawa.top/favicon.ico
    description: 记录编程与技术学习的个人笔记。
```

头像和说明不宜过长。卡片的重点是名称、识别图和一句准确的描述，链接会在新标签页打开。保存配置并重新生成站点后，就能在 `/friends/` 页面看到新增的卡片。

## 调整侧边栏

侧边栏组件通过 `sidebar.widgets` 排序。推荐从最有信息价值的组件开始：

```yaml
sidebar:
  position: right # left / right
  widgets:
    - profile
    - recent-posts
    - tag-cloud
    - category-list
```

`profile` 是资料卡：头像、昵称、简介、文章 / 分类 / 标签数量与社交链接，内容来自 `profile` 配置：

```yaml
profile:
  enable: true
  name: Pomelo
  bio: Code & Anime & Cyberpunk
  links:
    github: https://github.com/youziawa
    email: ""
```

`sidebar.position` 决定侧边栏在左还是在右；桌面端侧边栏会随页面吸顶，窄屏下自动排到内容下方，不会挤压文章和相册网格。页面保持一列时，图片卡片也会随可用宽度调整展示面积。

GitHub 面板只在首页展示，不参与其他页面的侧边栏渲染。

## 文章页目录

文章页右侧是吸顶目录，会随阅读进度高亮当前章节；窄屏下目录会折叠到正文顶部，点开即可查看。目录由文章标题自动生成，无需额外配置：

```yaml
post:
  toc: true
  related_posts: true # 文章底部按共同标签与分类推荐相关文章
```
