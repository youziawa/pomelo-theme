/**
 * Pomelo Theme — GitHub Status & Contribution Calendar
 * 使用 DOM API 构建节点，不把远端数据拼进 innerHTML；数据和贡献日历按配置缓存。
 */
;(function () {
  'use strict'

  const doc = document
  const lang = (doc.documentElement.lang || 'zh-CN').replace('_', '-')
  const pending = Object.create(null)

  function el (tag, className, text) {
    const node = doc.createElement(tag)
    if (className) node.className = className
    if (text !== undefined && text !== null) node.textContent = String(text)
    return node
  }

  function toCount (value) {
    const num = Number(value)
    return Number.isFinite(num) && num > 0 ? Math.floor(num) : 0
  }

  function pad2 (num) {
    return num < 10 ? '0' + num : String(num)
  }

  function isoDate (date) {
    return date.getUTCFullYear() + '-' + pad2(date.getUTCMonth() + 1) + '-' + pad2(date.getUTCDate())
  }

  function parseIsoDate (value) {
    return new Date(value + 'T00:00:00Z')
  }

  function dateLabel (iso, options) {
    try {
      return new Intl.DateTimeFormat(lang, Object.assign({ timeZone: 'UTC' }, options)).format(parseIsoDate(iso))
    } catch (err) {
      return iso
    }
  }

  function numberLabel (value) {
    try {
      return new Intl.NumberFormat(lang).format(value)
    } catch (err) {
      return String(value)
    }
  }

  function formatTemplate (template, value) {
    return String(template || '').replace('{count}', String(value)).replace('%d', String(value))
  }

  function readLabels (widget) {
    let parsed = {}
    try {
      parsed = JSON.parse(widget.dataset.i18n || '{}') || {}
    } catch (err) {}
    const base = (window.PT && window.PT.i18n) || {}
    return {
      repos: widget.dataset.labelRepos || parsed.repos || 'Repos',
      followers: widget.dataset.labelFollowers || parsed.followers || 'Followers',
      following: widget.dataset.labelFollowing || parsed.following || 'Following',
      gists: widget.dataset.labelGists || parsed.gists || 'Gists',
      lastYear: parsed.lastYear || 'Contributions in the last year',
      graph: parsed.graph || 'Contribution graph',
      less: parsed.less || 'Less',
      more: parsed.more || 'More',
      activeDays: parsed.activeDays || '{count} active days',
      longestStreak: parsed.longestStreak || 'Longest streak: {count} days',
      contributionUnit: parsed.contributionUnit || 'contributions',
      unavailable: parsed.unavailable || 'Contribution data is unavailable right now.',
      loadFailed: base.loadFailed || parsed.loadFailed || 'GitHub data is unavailable right now.',
      weekdayMon: parsed.weekdayMon || 'Mon',
      weekdayWed: parsed.weekdayWed || 'Wed',
      weekdayFri: parsed.weekdayFri || 'Fri',
      scrollHint: parsed.scrollHint || ''
    }
  }

  function sanitizeUser (raw) {
    if (!raw || typeof raw !== 'object') return null
    const avatar = typeof raw.avatar_url === 'string' && /^https:\/\//i.test(raw.avatar_url) ? raw.avatar_url : ''
    return {
      login: typeof raw.login === 'string' ? raw.login.slice(0, 80) : '',
      avatar_url: avatar,
      bio: typeof raw.bio === 'string' ? raw.bio.trim().slice(0, 160) : '',
      public_repos: toCount(raw.public_repos),
      followers: toCount(raw.followers),
      following: toCount(raw.following),
      public_gists: toCount(raw.public_gists)
    }
  }

  function normalizeContributions (payload) {
    if (!payload || !Array.isArray(payload.contributions)) return null
    const byDate = Object.create(null)

    payload.contributions.forEach(function (item) {
      if (!item || typeof item.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(item.date)) return
      if (byDate[item.date]) return
      const count = toCount(item.count)
      const level = Math.max(0, Math.min(4, Math.floor(Number(item.level) || 0)))
      byDate[item.date] = {
        date: item.date,
        count: count,
        level: count === 0 ? 0 : Math.max(1, level)
      }
    })

    const days = Object.keys(byDate).sort().map(function (key) { return byDate[key] })
    if (!days.length) return null

    let total = 0
    if (payload.total && typeof payload.total === 'object' && typeof payload.total.lastYear === 'number') {
      total = toCount(payload.total.lastYear)
    } else if (typeof payload.total === 'number') {
      total = toCount(payload.total)
    }
    if (!total) {
      total = days.reduce(function (sum, day) { return sum + day.count }, 0)
    }

    return { days: days, total: total }
  }

  function buildWeeks (days) {
    const byDate = Object.create(null)
    days.forEach(function (day) { byDate[day.date] = day })

    const first = parseIsoDate(days[0].date)
    const last = parseIsoDate(days[days.length - 1].date)
    const start = new Date(first.getTime())
    const end = new Date(last.getTime())
    start.setUTCDate(start.getUTCDate() - start.getUTCDay())
    end.setUTCDate(end.getUTCDate() + (6 - end.getUTCDay()))

    const weeks = []
    const cursor = new Date(start.getTime())
    while (cursor <= end) {
      const week = []
      for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
        const date = new Date(cursor.getTime())
        date.setUTCDate(date.getUTCDate() + dayIndex)
        week.push(byDate[isoDate(date)] || null)
      }
      weeks.push(week)
      cursor.setUTCDate(cursor.getUTCDate() + 7)
    }
    return weeks
  }

  function contributionStats (days) {
    let active = 0
    let longest = 0
    let run = 0
    days.forEach(function (day) {
      if (day.count > 0) {
        active += 1
        run += 1
        if (run > longest) longest = run
      } else {
        run = 0
      }
    })
    return { active: active, longest: longest }
  }

  function periodLabel (days) {
    const options = { year: 'numeric', month: 'short' }
    return dateLabel(days[0].date, options) + ' — ' + dateLabel(days[days.length - 1].date, options)
  }

  function readStored (username) {
    try {
      const raw = window.localStorage.getItem('pt-gh:v2:' + username)
      if (!raw) return null
      const parsed = JSON.parse(raw)
      if (!parsed || !parsed.t || !parsed.d || !parsed.d.user) return null
      return parsed
    } catch (err) {
      return null
    }
  }

  function writeStored (username, data) {
    try {
      window.localStorage.setItem('pt-gh:v2:' + username, JSON.stringify({ t: Date.now(), d: data }))
    } catch (err) {}
  }

  function fetchJson (url) {
    return window.fetch(url, {
      headers: { Accept: 'application/vnd.github+json' }
    }).then(function (res) {
      if (!res.ok) throw new Error('GitHub request failed: ' + res.status)
      return res.json()
    })
  }

  function loadData (username) {
    if (pending[username]) return pending[username]

    const userUrl = 'https://api.github.com/users/' + encodeURIComponent(username)
    const calendarUrl = 'https://github-contributions-api.jogruber.de/v4/' + encodeURIComponent(username) + '?y=last'

    pending[username] = Promise.allSettled([
      fetchJson(userUrl),
      fetchJson(calendarUrl)
    ]).then(function (results) {
      if (results[0].status !== 'fulfilled') throw new Error('GitHub profile request failed')
      const user = sanitizeUser(results[0].value)
      if (!user) throw new Error('GitHub profile response was invalid')
      const calendar = results[1].status === 'fulfilled'
        ? normalizeContributions(results[1].value)
        : null
      return { user: user, calendar: calendar }
    }).catch(function (err) {
      delete pending[username]
      throw err
    })

    return pending[username]
  }

  function buildProfile (user, fallbackLogin, calendar, labels) {
    const login = user.login || fallbackLogin || ''
    const profile = el('div', 'pt-gh__profile')
    const head = el('div', 'pt-gh__head')

    if (user.avatar_url) {
      const avatar = el('img', 'pt-gh__avatar')
      avatar.src = user.avatar_url
      avatar.alt = ''
      avatar.width = 52
      avatar.height = 52
      avatar.loading = 'eager'
      avatar.decoding = 'async'
      avatar.referrerPolicy = 'no-referrer'
      head.appendChild(avatar)
    } else {
      const fallback = el('span', 'pt-gh__avatar pt-gh__avatar--fallback', login.charAt(0).toUpperCase() || 'G')
      fallback.setAttribute('aria-hidden', 'true')
      head.appendChild(fallback)
    }

    const identity = el('div', 'pt-gh__id')
    const link = el('a', 'pt-gh__login')
    link.href = 'https://github.com/' + encodeURIComponent(login)
    link.target = '_blank'
    link.rel = 'noopener'
    link.appendChild(el('span', '', '@' + login))
    const arrow = el('span', 'pt-gh__arrow', '↗')
    arrow.setAttribute('aria-hidden', 'true')
    link.appendChild(arrow)
    identity.appendChild(link)

    if (user.bio) {
      identity.appendChild(el('p', 'pt-gh__bio', user.bio))
    }

    head.appendChild(identity)
    profile.appendChild(head)

    if (calendar) {
      const total = el('div', 'pt-gh__total')
      total.appendChild(el('strong', '', numberLabel(calendar.total)))
      total.appendChild(el('span', '', labels.lastYear))
      profile.appendChild(total)
    }

    const stats = el('div', 'pt-gh__stats')
    const entries = [
      [labels.repos, user.public_repos],
      [labels.followers, user.followers],
      [labels.following, user.following],
      [labels.gists, user.public_gists]
    ]
    entries.forEach(function (entry) {
      const stat = el('div', 'pt-gh__stat')
      stat.appendChild(el('strong', '', numberLabel(entry[1])))
      stat.appendChild(el('span', '', entry[0]))
      stats.appendChild(stat)
    })
    profile.appendChild(stats)

    return profile
  }

  function buildEmptyGraph (username, labels) {
    const graph = el('div', 'pt-gh__graph pt-gh__graph--empty')
    const state = el('div', 'pt-gh__state')
    state.appendChild(el('p', '', labels.unavailable))
    const link = el('a', 'pt-gh__state-link', 'GitHub ↗')
    link.href = 'https://github.com/' + encodeURIComponent(username) + '?tab=overview'
    link.target = '_blank'
    link.rel = 'noopener'
    state.appendChild(link)
    graph.appendChild(state)
    return graph
  }

  function buildGraph (calendar, username, labels) {
    const graph = el('div', 'pt-gh__graph')
    const graphHead = el('div', 'pt-gh__graph-head')
    graphHead.appendChild(el('span', 'pt-gh__range', periodLabel(calendar.days)))
    const graphTotal = el('span', 'pt-gh__graph-total', numberLabel(calendar.total) + ' ' + labels.contributionUnit)
    graphHead.appendChild(graphTotal)

    const weeks = buildWeeks(calendar.days)
    const scroll = el('div', 'pt-gh__calendar-scroll')
    const inner = el('div', 'pt-gh__calendar-inner')
    inner.style.setProperty('--pt-gh-weeks', String(weeks.length))

    // ── 月份标签：按「每周的周四」归属月份，避免月初标签挤压 ──
    const monthsRow = el('div', 'pt-gh__months-row')
    const spacer = el('span', 'pt-gh__months-spacer')
    spacer.setAttribute('aria-hidden', 'true')
    monthsRow.appendChild(spacer)
    const months = el('div', 'pt-gh__months')
    months.setAttribute('aria-hidden', 'true')

    // 月份标签直接落在「包含当月 1 号」的那一列上，和当月第一格严格对齐。
    // 之前按每周周四归属月份，月初落在周五/周六时（如 5 月、8 月）会整体右移一周。
    const monthEntries = []
    let lastMonth = -1
    weeks.forEach(function (week, weekIndex) {
      const datedDays = week.filter(Boolean)
      if (!datedDays.length) return
      let monthStart = null
      datedDays.forEach(function (day) {
        if (parseIsoDate(day.date).getUTCDate() === 1) monthStart = day
      })

      if (weekIndex === 0) {
        const reference = monthStart || datedDays[0]
        lastMonth = parseIsoDate(reference.date).getUTCMonth()
        monthEntries.push({ index: 0, date: reference.date })
        return
      }

      if (!monthStart) return
      const month = parseIsoDate(monthStart.date).getUTCMonth()
      if (month === lastMonth) return
      if (weeks.length - weekIndex >= 2) {
        monthEntries.push({ index: weekIndex, date: monthStart.date })
      }
      lastMonth = month
    })

    monthEntries.forEach(function (entry, entryIndex) {
      const nextIndex = entryIndex + 1 < monthEntries.length
        ? monthEntries[entryIndex + 1].index
        : weeks.length
      const span = Math.max(1, Math.min(4, nextIndex - entry.index, weeks.length - entry.index))
      const label = el('span', '', dateLabel(entry.date, { month: 'short' }))
      label.style.gridColumn = (entry.index + 1) + ' / span ' + span
      months.appendChild(label)
    })
    monthsRow.appendChild(months)

    // ── 星期标签 + 贡献格子 ──
    const calendarEl = el('div', 'pt-gh__calendar')
    const weekdays = el('div', 'pt-gh__weekdays')
    weekdays.setAttribute('aria-hidden', 'true')
    ;[[2, labels.weekdayMon], [4, labels.weekdayWed], [6, labels.weekdayFri]].forEach(function (item) {
      if (!item[1]) return
      const weekday = el('span', '', item[1])
      weekday.style.gridRow = String(item[0])
      weekdays.appendChild(weekday)
    })

    const grid = el('div', 'pt-gh__grid')
    grid.setAttribute('role', 'grid')
    grid.setAttribute('aria-label', labels.graph + ' — ' + numberLabel(calendar.total) + ' ' + labels.contributionUnit)
    grid.tabIndex = 0

    const cellsByPosition = []
    let firstFocusable = null

    weeks.forEach(function (week, weekIndex) {
      week.forEach(function (day, dayIndex) {
        const position = weekIndex * 7 + dayIndex
        if (!day) {
          const voidCell = el('span', 'pt-gh__cell pt-gh__cell--void')
          voidCell.setAttribute('aria-hidden', 'true')
          grid.appendChild(voidCell)
          return
        }
        const cell = el('span', 'pt-gh__cell pt-gh__cell--l' + day.level)
        const readableDate = dateLabel(day.date, { year: 'numeric', month: 'short', day: 'numeric', weekday: 'short' })
        const tip = readableDate + ' · ' + numberLabel(day.count) + ' ' + labels.contributionUnit
        cell.setAttribute('role', 'gridcell')
        cell.dataset.date = day.date
        cell.dataset.tip = tip
        cell.dataset.position = String(position)
        cell.setAttribute('aria-label', tip)
        cell.tabIndex = -1
        if (!firstFocusable) {
          cell.tabIndex = 0
          firstFocusable = cell
        }
        cellsByPosition[position] = cell
        grid.appendChild(cell)
      })
    })

    const tip = el('div', 'pt-gh__tip')
    tip.setAttribute('role', 'tooltip')
    tip.setAttribute('aria-hidden', 'true')

    function hideTip () {
      tip.classList.remove('is-visible')
    }

    function showTip (cell) {
      if (!cell || !cell.dataset.tip) return
      tip.textContent = cell.dataset.tip
      const graphRect = graph.getBoundingClientRect()
      const cellRect = cell.getBoundingClientRect()
      if (!graphRect.width) return
      const edge = Math.min(92, graphRect.width / 2 - 8)
      const rawLeft = cellRect.left - graphRect.left + cellRect.width / 2
      const left = Math.max(edge, Math.min(graphRect.width - edge, rawLeft))
      tip.style.left = left + 'px'
      tip.style.top = Math.max(0, cellRect.top - graphRect.top - 8) + 'px'
      tip.classList.add('is-visible')
    }

    grid.addEventListener('pointerover', function (event) {
      const cell = event.target && event.target.closest ? event.target.closest('.pt-gh__cell[data-date]') : null
      if (cell) showTip(cell)
    })
    grid.addEventListener('pointerleave', hideTip)
    grid.addEventListener('focusout', function (event) {
      if (!grid.contains(event.relatedTarget)) hideTip()
    })

    grid.addEventListener('keydown', function (event) {
      const current = event.target && event.target.closest ? event.target.closest('.pt-gh__cell[data-date]') : null
      if (!current) return
      const position = Number(current.dataset.position)
      const weekIndex = Math.floor(position / 7)
      const dayIndex = position % 7
      let next = -1

      if (event.key === 'ArrowLeft' && weekIndex > 0) next = position - 7
      else if (event.key === 'ArrowRight' && weekIndex < weeks.length - 1) next = position + 7
      else if (event.key === 'ArrowUp' && dayIndex > 0) next = position - 1
      else if (event.key === 'ArrowDown' && dayIndex < 6) next = position + 1
      else if (event.key === 'Home') {
        for (let i = 0; i < cellsByPosition.length; i++) {
          if (cellsByPosition[i]) { next = i; break }
        }
      } else if (event.key === 'End') {
        for (let i = cellsByPosition.length - 1; i >= 0; i--) {
          if (cellsByPosition[i]) { next = i; break }
        }
      }

      const target = next >= 0 ? cellsByPosition[next] : null
      if (!target) return
      event.preventDefault()
      grid.querySelectorAll('.pt-gh__cell[data-date]').forEach(function (cell) { cell.tabIndex = -1 })
      target.tabIndex = 0
      target.focus()
      showTip(target)
    })

    calendarEl.appendChild(weekdays)
    calendarEl.appendChild(grid)
    inner.appendChild(monthsRow)
    inner.appendChild(calendarEl)
    scroll.appendChild(inner)

    const stats = contributionStats(calendar.days)
    const footer = el('div', 'pt-gh__footer')
    const summary = el('span', 'pt-gh__summary')
    summary.textContent = formatTemplate(labels.activeDays, stats.active) + ' · ' + formatTemplate(labels.longestStreak, stats.longest)
    footer.appendChild(summary)

    const legend = el('div', 'pt-gh__legend')
    legend.setAttribute('aria-hidden', 'true')
    legend.appendChild(el('span', 'pt-gh__legend-label', labels.less))
    for (let level = 0; level <= 4; level++) {
      legend.appendChild(el('span', 'pt-gh__legend-cell pt-gh__legend-cell--l' + level))
    }
    legend.appendChild(el('span', 'pt-gh__legend-label', labels.more))
    footer.appendChild(legend)

    graph.appendChild(graphHead)
    graph.appendChild(scroll)
    if (labels.scrollHint) graph.appendChild(el('span', 'pt-gh__scroll-hint', labels.scrollHint))
    graph.appendChild(footer)
    graph.appendChild(tip)

    // 窄屏横向滑动时默认停在最近几周，用户可向左回看更早的贡献
    window.requestAnimationFrame(function () {
      if (scroll.scrollWidth > scroll.clientWidth + 1) scroll.scrollLeft = scroll.scrollWidth
    })

    return graph
  }

  function render (widget, content, labels, data, showHeatmap) {
    const isPanel = widget.dataset.variant === 'panel'
    const root = el(
      'div',
      'pt-gh' + (isPanel ? ' pt-gh--panel' : ' pt-gh--compact') + (!showHeatmap ? ' pt-gh--solo' : '')
    )
    const username = widget.dataset.githubUser || ''
    root.appendChild(buildProfile(data.user, username, data.calendar, labels))
    if (showHeatmap) {
      root.appendChild(data.calendar ? buildGraph(data.calendar, username, labels) : buildEmptyGraph(username, labels))
    }
    content.replaceChildren(root)
  }

  function renderError (content, labels, username) {
    const state = el('div', 'pt-gh__state')
    state.appendChild(el('p', '', labels.loadFailed))
    const link = el('a', 'pt-gh__state-link', 'GitHub ↗')
    link.href = 'https://github.com/' + encodeURIComponent(username)
    link.target = '_blank'
    link.rel = 'noopener'
    state.appendChild(link)
    content.replaceChildren(state)
  }

  function initWidget (widget) {
    const username = (widget.dataset.githubUser || '').trim()
    const content = widget.querySelector('.pt-widget__content')
    if (!username || !content) return

    const labels = readLabels(widget)
    const cacheMs = Math.max(5, Number(widget.dataset.cache) || 3600) * 1000
    const showHeatmap = widget.dataset.heatmap !== 'false'
    const stored = readStored(username)

    if (stored && Date.now() - stored.t < cacheMs) {
      render(widget, content, labels, stored.d, showHeatmap)
      return
    }

    loadData(username).then(function (data) {
      // 贡献接口临时失败时不写入缓存，下一次访问会立即重试
      if (data.calendar) writeStored(username, data)
      render(widget, content, labels, data, showHeatmap)
    }).catch(function () {
      if (stored && stored.d && stored.d.user) {
        render(widget, content, labels, stored.d, showHeatmap)
        return
      }
      renderError(content, labels, username)
    })
  }

  function initGitHub () {
    doc.querySelectorAll('.pt-widget--github').forEach(initWidget)
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', initGitHub)
  } else {
    initGitHub()
  }
})()
