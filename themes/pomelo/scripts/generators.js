/**
 * Pomelo Theme — 页面生成器
 * 生成前端本地搜索用的 JSON 索引。
 */
'use strict'

const { plainText, truncate } = require('./utils')

hexo.extend.generator.register('search-index', function (locals) {
  const theme = hexo.theme.config || {}
  const search = theme.search || {}
  if (search.enable === false) return []

  const root = hexo.config.root || '/'
  const contentLimit = Number(search.content_length) > 0 ? Number(search.content_length) : 3000

  const items = locals.posts
    .sort('-date')
    .filter(post => post.indexing !== false)
    .map(post => {
      const text = plainText(post.content)
      return {
        title: post.title || '',
        url: root + String(post.path || '').replace(/^\//, ''),
        date: post.date ? post.date.format('YYYY-MM-DD') : '',
        categories: (post.categories || []).map(cat => cat.name),
        tags: (post.tags || []).map(tag => tag.name),
        excerpt: truncate(text, 160),
        content: text.slice(0, contentLimit)
      }
    })

  return {
    path: search.path || 'search-index.json',
    data: JSON.stringify({ items: items })
  }
})
