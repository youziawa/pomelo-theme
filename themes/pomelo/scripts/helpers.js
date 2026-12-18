/**
 * Pomelo Theme — Hexo Helpers
 */
'use strict'

const { countWords, readingMinutes, excerptOf, plainText } = require('./utils')

// 文章字数（中文按字、英文按词）
hexo.extend.helper.register('wordcount', function (content) {
  return countWords(content)
})

// 预计阅读时长（分钟）
hexo.extend.helper.register('reading_time', function (content) {
  const wordsPerMinute = (this.theme && this.theme.post && this.theme.post.words_per_minute) || 300
  return readingMinutes(content, wordsPerMinute)
})

// 卡片摘要：优先 description → excerpt → 正文开头
hexo.extend.helper.register('pt_excerpt', function (post, max) {
  return excerptOf(post, max || 160)
})

// 封面图：thumbnail → banner → cover
hexo.extend.helper.register('pt_cover', function (post) {
  if (!post) return ''
  return post.thumbnail || post.banner || post.cover || ''
})

// 纯文本内容（搜索索引、摘要兜底用）
hexo.extend.helper.register('pt_plain', function (content) {
  return plainText(content)
})

// 相关文章：按共同标签（2 分）与共同分类（1 分）打分
hexo.extend.helper.register('pt_related_posts', function (post, limit) {
  const max = Number(limit) > 0 ? Number(limit) : 3
  const site = this.site
  if (!site || !site.posts || !post) return []

  const tagNames = new Set((post.tags || []).map(tag => tag.name))
  const catNames = new Set((post.categories || []).map(cat => cat.name))

  const scored = []
  site.posts.forEach(candidate => {
    if (candidate._id === post._id || candidate.path === post.path) return
    let score = 0
    ;(candidate.tags || []).forEach(tag => { if (tagNames.has(tag.name)) score += 2 })
    ;(candidate.categories || []).forEach(cat => { if (catNames.has(cat.name)) score += 1 })
    if (score > 0) scored.push({ post: candidate, score: score })
  })

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return (b.post.date ? b.post.date.valueOf() : 0) - (a.post.date ? a.post.date.valueOf() : 0)
  })

  return scored.slice(0, max).map(item => item.post)
})
