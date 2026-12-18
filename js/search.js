/**
 * Pomelo Theme — Local Search
 * 依赖 main.js 提供的 window.PT.i18n；索引由 scripts/generators.js 生成。
 */
;(function () {
  'use strict'

  const doc = document

  function escapeHtml (value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]
    })
  }

  function escapeRegExp (value) {
    return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  }

  function initSearch () {
    const panel = doc.getElementById('pt-search')
    const input = doc.getElementById('pt-search-input')
    const results = doc.getElementById('pt-search-results')
    if (!panel || !input || !results) return

    const i18n = (window.PT && window.PT.i18n) || {}
    const indexUrl = panel.dataset.index
    const maxResults = Number(panel.dataset.max) || 8

    let items = null
    let loading = null
    let current = []
    let activeIndex = -1
    let lastOpener = null

    function loadIndex () {
      if (items) return Promise.resolve(items)
      if (loading) return loading
      loading = window.fetch(indexUrl, { credentials: 'same-origin' })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status)
          return res.json()
        })
        .then(function (data) {
          items = (data && data.items) || []
          return items
        })
        .catch(function (err) {
          loading = null
          throw err
        })
      return loading
    }

    function highlight (text, terms) {
      let safe = escapeHtml(text)
      terms.forEach(function (term) {
        if (!term) return
        const pattern = escapeRegExp(escapeHtml(term))
        if (!pattern) return
        safe = safe.replace(new RegExp('(' + pattern + ')', 'ig'), '<mark>$1</mark>')
      })
      return safe
    }

    function snippet (item, terms) {
      const content = item.content || item.excerpt || ''
      if (!content) return ''
      const lower = content.toLowerCase()
      let index = -1
      terms.forEach(function (term) {
        if (index === -1) index = lower.indexOf(term)
      })
      if (index === -1) return item.excerpt || content.slice(0, 120)
      const start = Math.max(0, index - 50)
      return (start > 0 ? '…' : '') + content.slice(start, start + 130) + '…'
    }

    function search (query) {
      const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
      if (!terms.length || !items) return []

      const scored = []
      items.forEach(function (item) {
        const title = (item.title || '').toLowerCase()
        const tags = (item.tags || []).join(' ').toLowerCase()
        const categories = (item.categories || []).join(' ').toLowerCase()
        const content = (item.content || '').toLowerCase()
        const haystack = title + ' ' + tags + ' ' + categories + ' ' + content

        const matchedAll = terms.every(function (term) { return haystack.indexOf(term) !== -1 })
        if (!matchedAll) return

        let score = 0
        terms.forEach(function (term) {
          if (title.indexOf(term) !== -1) score += 10
          if (tags.indexOf(term) !== -1) score += 5
          if (categories.indexOf(term) !== -1) score += 3
          if (content.indexOf(term) !== -1) score += 1
        })
        scored.push({ item: item, score: score })
      })

      scored.sort(function (a, b) { return b.score - a.score })
      return scored.slice(0, maxResults).map(function (entry) { return entry.item })
    }

    function setActive (index) {
      const nodes = results.querySelectorAll('.pt-search__item')
      if (!nodes.length) {
        activeIndex = -1
        return
      }
      activeIndex = (index + nodes.length) % nodes.length
      nodes.forEach(function (node, i) {
        node.classList.toggle('is-active', i === activeIndex)
        if (i === activeIndex && node.scrollIntoView) {
          node.scrollIntoView({ block: 'nearest' })
        }
      })
    }

    function render (list, query) {
      current = list
      const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean)

      if (!terms.length) {
        results.innerHTML = ''
        activeIndex = -1
        return
      }

      if (!list.length) {
        results.innerHTML = '<p class="pt-search__empty">' + escapeHtml(i18n.searchNoResults || 'No results') + '</p>'
        activeIndex = -1
        return
      }

      results.innerHTML = list.map(function (item, index) {
        const meta = [item.date].concat(item.categories || []).filter(Boolean).map(function (value) {
          return '<span>' + escapeHtml(value) + '</span>'
        }).join('')

        return (
          '<a class="pt-search__item' + (index === 0 ? ' is-active' : '') + '" role="option" href="' + escapeHtml(item.url) + '">' +
            '<div class="pt-search__item-title">' + highlight(item.title, terms) + '</div>' +
            '<div class="pt-search__item-excerpt">' + highlight(snippet(item, terms), terms) + '</div>' +
            '<div class="pt-search__item-meta">' + meta + '</div>' +
          '</a>'
        )
      }).join('')

      activeIndex = 0
    }

    function update () {
      const query = input.value
      if (!query.trim()) {
        render([], '')
        return
      }
      if (!items) {
        results.innerHTML = '<p class="pt-search__empty">' + escapeHtml(i18n.searchLoading || 'Loading…') + '</p>'
        return
      }
      render(search(query), query)
    }

    function open (opener) {
      if (panel.getAttribute('aria-hidden') === 'false') return
      lastOpener = opener || doc.activeElement
      panel.setAttribute('aria-hidden', 'false')
      doc.body.classList.add('pt-scroll-lock')
      window.setTimeout(function () { input.focus() }, 0)

      if (!items) {
        results.innerHTML = '<p class="pt-search__empty">' + escapeHtml(i18n.searchLoading || 'Loading…') + '</p>'
        loadIndex().then(update).catch(function () {
          results.innerHTML = '<p class="pt-search__empty">' + escapeHtml(i18n.searchError || 'Failed to load index') + '</p>'
        })
      } else {
        update()
      }
    }

    function close () {
      if (panel.getAttribute('aria-hidden') === 'true') return
      panel.setAttribute('aria-hidden', 'true')
      doc.body.classList.remove('pt-scroll-lock')
      if (lastOpener && lastOpener.focus) lastOpener.focus()
    }

    function isOpen () {
      return panel.getAttribute('aria-hidden') === 'false'
    }

    doc.querySelectorAll('[data-search-open]').forEach(function (button) {
      button.addEventListener('click', function () { open(button) })
    })

    doc.querySelectorAll('[data-search-close]').forEach(function (node) {
      node.addEventListener('click', close)
    })

    input.addEventListener('input', update)

    doc.addEventListener('keydown', function (event) {
      const key = event.key

      if ((event.ctrlKey || event.metaKey) && (key === 'k' || key === 'K')) {
        event.preventDefault()
        if (isOpen()) close()
        else open(doc.activeElement)
        return
      }

      if (!isOpen()) {
        if (key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test((event.target && event.target.tagName) || '') && !event.target.isContentEditable) {
          event.preventDefault()
          open(doc.activeElement)
        }
        return
      }

      if (key === 'Escape') {
        event.preventDefault()
        close()
      } else if (key === 'ArrowDown') {
        event.preventDefault()
        setActive(activeIndex + 1)
      } else if (key === 'ArrowUp') {
        event.preventDefault()
        setActive(activeIndex - 1)
      } else if (key === 'Enter') {
        const nodes = results.querySelectorAll('.pt-search__item')
        const node = nodes[activeIndex] || nodes[0]
        if (node) {
          event.preventDefault()
          const href = node.getAttribute('href')
          if (window.PT && typeof window.PT.leave === 'function') {
            window.PT.leave(href)
          } else {
            window.location.href = href
          }
        }
      }
    })
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', initSearch)
  } else {
    initSearch()
  }
})()
