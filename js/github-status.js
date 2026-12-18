/**
 * Pomelo Theme — GitHub Status Widget
 * 使用 DOM API 构建节点（不拼接用户数据到 innerHTML），并按配置做浏览器缓存。
 */
;(function () {
  'use strict'

  const doc = document

  function el (tag, className) {
    const node = doc.createElement(tag)
    if (className) node.className = className
    return node
  }

  function initGitHub () {
    const widget = doc.querySelector('.pt-widget--github')
    if (!widget) return

    const username = widget.dataset.githubUser
    const content = widget.querySelector('.pt-widget__content')
    if (!username || !content) return

    const i18n = (window.PT && window.PT.i18n) || {}
    const cacheMs = (Number(widget.dataset.cache) || 3600) * 1000
    const storageKey = 'pt-gh:' + username

    function render (user) {
      content.replaceChildren()

      const wrap = el('div', 'pt-gh')
      const head = el('div', 'pt-gh__head')

      const avatar = el('img', 'pt-gh__avatar')
      avatar.src = typeof user.avatar_url === 'string' && /^https:\/\//.test(user.avatar_url) ? user.avatar_url : ''
      avatar.alt = ''
      avatar.loading = 'lazy'
      avatar.width = 48
      avatar.height = 48

      const id = el('div', 'pt-gh__id')
      const login = el('a', 'pt-gh__login')
      login.href = 'https://github.com/' + encodeURIComponent(user.login || username)
      login.target = '_blank'
      login.rel = 'noopener'
      login.textContent = '@' + (user.login || username)
      id.appendChild(login)

      if (user.bio) {
        const bio = el('p', 'pt-gh__bio')
        bio.textContent = user.bio
        id.appendChild(bio)
      }

      head.appendChild(avatar)
      head.appendChild(id)

      const stats = el('div', 'pt-gh__stats')
      const entries = [
        [widget.dataset.labelRepos || 'Repos', user.public_repos],
        [widget.dataset.labelFollowers || 'Followers', user.followers],
        [widget.dataset.labelFollowing || 'Following', user.following],
        [widget.dataset.labelGists || 'Gists', user.public_gists]
      ]

      entries.forEach(function (entry) {
        const stat = el('div', 'pt-gh__stat')
        const strong = el('strong')
        strong.textContent = String(entry[1] || 0)
        const span = el('span')
        span.textContent = entry[0]
        stat.appendChild(strong)
        stat.appendChild(span)
        stats.appendChild(stat)
      })

      wrap.appendChild(head)
      wrap.appendChild(stats)
      content.appendChild(wrap)
    }

    function showMessage (className, text) {
      content.replaceChildren()
      const p = el('p', className)
      p.textContent = text
      content.appendChild(p)
    }

    // 命中缓存直接渲染
    try {
      const raw = window.localStorage.getItem(storageKey)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed && parsed.t && parsed.d && Date.now() - parsed.t < cacheMs) {
          render(parsed.d)
          return
        }
      }
    } catch (err) {}

    showMessage('pt-gh__loading', i18n.loading || 'Loading…')

    window.fetch('https://api.github.com/users/' + encodeURIComponent(username), {
      headers: { Accept: 'application/vnd.github+json' }
    })
      .then(function (res) {
        if (!res.ok) throw new Error('GitHub API ' + res.status)
        return res.json()
      })
      .then(function (user) {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify({ t: Date.now(), d: user }))
        } catch (err) {}
        render(user)
      })
      .catch(function () {
        showMessage('pt-gh__error', i18n.loadFailed || 'Could not load GitHub data.')
      })
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', initGitHub)
  } else {
    initGitHub()
  }
})()
