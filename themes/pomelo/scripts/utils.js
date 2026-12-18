/**
 * Pomelo Theme — 文本工具
 * helpers.js / generators.js 共用，不依赖 Hexo 运行时。
 */
'use strict'

const NAMED_ENTITIES = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  copy: '©',
  hellip: '…',
  mdash: '—',
  ndash: '–',
  laquo: '«',
  raquo: '»'
}

// 中日韩表意文字与假名：按字计数
const CJK_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff]/g
// 拉丁词：按词计数
const WORD_RE = /[A-Za-z0-9_]+(?:['’-][A-Za-z0-9_]+)*/g

function safeChar (code, fallback) {
  return Number.isFinite(code) && code > 0 && code <= 0x10ffff
    ? String.fromCodePoint(code)
    : fallback
}

function decodeEntities (input) {
  return String(input == null ? '' : input)
    .replace(/&([a-z]+);/gi, (match, name) => NAMED_ENTITIES[name.toLowerCase()] || match)
    .replace(/&#(\d+);/g, (match, code) => safeChar(Number(code), match))
    .replace(/&#x([0-9a-f]+);/gi, (match, code) => safeChar(parseInt(code, 16), match))
}

function stripTags (html) {
  return String(html == null ? '' : html)
    .replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]*>/g, ' ')
}

function plainText (html) {
  return decodeEntities(stripTags(html)).replace(/\s+/g, ' ').trim()
}

function countWords (html) {
  const text = plainText(html)
  const cjk = (text.match(CJK_RE) || []).length
  const latin = (text.match(WORD_RE) || []).length
  return cjk + latin
}

function readingMinutes (html, wordsPerMinute) {
  const wpm = Number(wordsPerMinute) > 0 ? Number(wordsPerMinute) : 300
  return Math.max(1, Math.ceil(countWords(html) / wpm))
}

function truncate (text, max) {
  const str = String(text == null ? '' : text).trim()
  const limit = Number(max) > 0 ? Number(max) : 160
  if (str.length <= limit) return str
  return str.slice(0, limit).replace(/\s+\S*$/, '').trim() + '…'
}

function excerptOf (post, max) {
  if (!post) return ''
  if (post.description) return truncate(plainText(post.description), max)
  if (post.excerpt) return truncate(plainText(post.excerpt), max)
  return truncate(plainText(post.content), max)
}

module.exports = {
  decodeEntities,
  stripTags,
  plainText,
  countWords,
  readingMinutes,
  truncate,
  excerptOf
}
