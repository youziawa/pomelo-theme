/**
 * Pomelo Theme — Stylus 配置桥接
 *
 * 把主题 _config.yml 注入 Stylus，让 theme_color / acrylic 等配置真正驱动样式：
 *
 *   $clr-primary = pt-color('theme_color.primary', '#00FFC8')   // → 颜色节点
 *   $blur-card   = pt-px('acrylic.card_blur', 20)               // → 28px
 *   $opacity     = pt-num('acrylic.card_opacity', 0.8)          // → 0.8
 *   $saturate    = pt-percent('acrylic.saturation', 130)        // → 130%
 *   $noise       = pt-bool('acrylic.noise_texture', true)       // → true / false
 *   $font        = pt-str('font.body', 'sans-serif')            // → 原始字符串
 *
 * 配置缺失或格式不合法时回退到第二个参数（默认值），因此删除配置项也不会破坏构建。
 */
'use strict'

function readPath (obj, path) {
  if (!obj || !path) return undefined
  const keys = String(path)
    .replace(/\[(\w+)\]/g, '.$1')
    .replace(/^\./, '')
    .split('.')
  let current = obj
  for (const key of keys) {
    if (current == null || typeof current !== 'object') return undefined
    if (!Object.prototype.hasOwnProperty.call(current, key)) return undefined
    current = current[key]
  }
  return current
}

function parseColor (value) {
  if (value == null || value === '') return null
  const match = /^#?([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(String(value).trim())
  if (!match) return null
  let hex = match[1]
  if (hex.length === 3) hex = hex.split('').map(ch => ch + ch).join('')
  return {
    r: parseInt(hex.slice(0, 2), 16),
    g: parseInt(hex.slice(2, 4), 16),
    b: parseInt(hex.slice(4, 6), 16),
    a: hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1
  }
}

// Stylus 节点统一通过 .val 取值
function nodeValue (node) {
  return node && node.val !== undefined ? node.val : node
}

function isEmpty (value) {
  return value === undefined || value === null || value === ''
}

hexo.extend.filter.register('stylus:renderer', function (style) {
  let nodes
  try {
    nodes = require('stylus').nodes
  } catch (err) {
    // 拿不到 stylus 时保持原样，样式回退到 _variables.styl 里的硬编码默认值
    return style
  }

  const config = (hexo.theme && hexo.theme.config) || {}
  const read = node => readPath(config, nodeValue(node))
  const pick = (pathNode, fallbackNode) => {
    const value = read(pathNode)
    return isEmpty(value) ? nodeValue(fallbackNode) : value
  }

  style.define('pt-color', function (pathNode, fallbackNode) {
    const parsed = parseColor(read(pathNode)) || parseColor(nodeValue(fallbackNode))
    return parsed
      ? new nodes.RGBA(parsed.r, parsed.g, parsed.b, parsed.a)
      : new nodes.Literal('transparent')
  })

  style.define('pt-px', function (pathNode, fallbackNode) {
    const num = Number(pick(pathNode, fallbackNode))
    return new nodes.Literal((Number.isFinite(num) ? num : 0) + 'px')
  })

  style.define('pt-percent', function (pathNode, fallbackNode) {
    const num = Number(pick(pathNode, fallbackNode))
    return new nodes.Literal((Number.isFinite(num) ? num : 0) + '%')
  })

  style.define('pt-num', function (pathNode, fallbackNode) {
    const num = Number(pick(pathNode, fallbackNode))
    return Number.isFinite(num) ? num : 0
  })

  style.define('pt-bool', function (pathNode, fallbackNode) {
    const value = pick(pathNode, fallbackNode)
    return new nodes.Boolean(value === true || value === 'true' || value === 1 || value === '1')
  })

  style.define('pt-str', function (pathNode, fallbackNode) {
    return new nodes.Literal(String(pick(pathNode, fallbackNode)))
  })

  return style
})
