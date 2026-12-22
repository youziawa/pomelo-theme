/**
 * Pomelo Theme — Core Script
 * Namespace: window.PT
 */
;(function () {
  'use strict'

  const doc = document
  const root = doc.documentElement
  let isLeaving = false

  function reducedMotion () {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }

  function readI18n () {
    const el = doc.getElementById('pt-i18n')
    if (!el) return {}
    try {
      return JSON.parse(el.textContent) || {}
    } catch (err) {
      return {}
    }
  }

  function copyText (text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true }).catch(function () {
        return legacyCopy(text)
      })
    }
    return Promise.resolve(legacyCopy(text))
  }

  function legacyCopy (text) {
    try {
      const area = doc.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.cssText = 'position:fixed;top:-9999px;left:-9999px;opacity:0'
      doc.body.appendChild(area)
      area.select()
      const ok = doc.execCommand('copy')
      doc.body.removeChild(area)
      return ok
    } catch (err) {
      return false
    }
  }

  const PT = {
    i18n: {},
    util: { copyText: copyText, reducedMotion: reducedMotion },

    init () {
      this.i18n = readI18n()
      this.scroll = this.initScroll()

      // 逐个模块隔离执行：任何一个模块出错都不应影响其余功能
      const self = this
      const modules = [
        'initHeader',
        'initMobileMenu',
        'initCodeBlocks',
        'initReadingProgress',
        'initBackToTop',
        'initFooterRuntime',
        'initEffectsToggle',
        'initSpotlight',
        'initTypewriter',
        'initReveal',
        'initTocSpy',
        'initPageTransition'
      ]

      modules.forEach(function (name) {
        try {
          self[name]()
        } catch (err) {
          if (window.console) console.error('[Pomelo] ' + name + ' failed:', err)
        }
      })
    },

    // ── 统一的滚动调度：单个 passive 监听 + rAF 节流 ──
    initScroll () {
      const handlers = []
      let ticking = false

      function flush () {
        ticking = false
        for (let i = 0; i < handlers.length; i++) handlers[i]()
      }

      function onScroll () {
        if (ticking) return
        ticking = true
        window.requestAnimationFrame(flush)
      }

      window.addEventListener('scroll', onScroll, { passive: true })
      window.addEventListener('resize', onScroll, { passive: true })

      return {
        add: function (fn) {
          handlers.push(fn)
          fn()
        }
      }
    },

    scrollProgress: function () {
      const scrollTop = window.scrollY || root.scrollTop || 0
      const scrollable = root.scrollHeight - window.innerHeight
      if (scrollable <= 0) return 0
      return Math.min(1, Math.max(0, scrollTop / scrollable))
    },

    // ── 页头滚动状态 ──
    initHeader () {
      const header = doc.getElementById('pt-header')
      if (!header) return
      this.scroll.add(function () {
        header.classList.toggle('is-scrolled', (window.scrollY || 0) > 12)
      })
    },

    // ── 移动端菜单 ──
    initMobileMenu () {
      const btn = doc.getElementById('pt-menu-btn')
      const nav = doc.getElementById('pt-mobile-nav')
      if (!btn || !nav) return

      function setOpen (open) {
        btn.setAttribute('aria-expanded', String(open))
        nav.setAttribute('aria-hidden', String(!open))
        doc.body.classList.toggle('pt-scroll-lock', open)
      }

      function isOpen () {
        return btn.getAttribute('aria-expanded') === 'true'
      }

      btn.addEventListener('click', function () { setOpen(!isOpen()) })

      nav.querySelectorAll('a').forEach(function (link) {
        link.addEventListener('click', function () { setOpen(false) })
      })

      doc.addEventListener('click', function (event) {
        if (!isOpen()) return
        if (nav.contains(event.target) || btn.contains(event.target)) return
        setOpen(false)
      })

      doc.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && isOpen()) {
          setOpen(false)
          btn.focus()
        }
      })

      window.addEventListener('resize', function () {
        if (isOpen() && window.innerWidth > 768) setOpen(false)
      })
    },

    // ── 代码块：工具栏（语言标识 / 复制 / 折叠） ──
    initCodeBlocks () {
      const i18n = this.i18n

      doc.querySelectorAll('.pt-post__content').forEach(function (content) {
        const config = {
          copy: content.dataset.copy !== 'false',
          lang: content.dataset.lang !== 'false',
          mac: content.dataset.mac !== 'false'
        }

        // 注意：' > pre' 这类前导组合符必须写成 :scope > pre，否则 querySelectorAll 会抛异常
        content.querySelectorAll(':scope > pre, .highlight').forEach(function (block) {
          if (block.dataset.ptCode) return
          block.dataset.ptCode = '1'
          block.classList.add('pt-code')

          const body = doc.createElement('div')
          body.className = 'pt-code__body'
          while (block.firstChild) body.appendChild(block.firstChild)

          const bar = doc.createElement('div')
          bar.className = 'pt-code__bar'

          if (config.mac) {
            const dots = doc.createElement('span')
            dots.className = 'pt-code__dots'
            dots.innerHTML = '<i></i><i></i><i></i>'
            bar.appendChild(dots)
          }

          if (config.lang) {
            const lang = detectLang(block, body)
            if (lang) {
              const label = doc.createElement('span')
              label.className = 'pt-code__lang'
              label.textContent = lang
              bar.appendChild(label)
            }
          }

          const spacer = doc.createElement('span')
          spacer.className = 'pt-code__spacer'
          bar.appendChild(spacer)

          if (config.copy) {
            const copyBtn = doc.createElement('button')
            copyBtn.type = 'button'
            copyBtn.className = 'pt-code__btn pt-code__btn--copy'
            copyBtn.textContent = i18n.copy || 'Copy'
            copyBtn.setAttribute('aria-label', i18n.copy || 'Copy')
            copyBtn.addEventListener('click', function () {
              copyText(extractCode(body)).then(function (ok) {
                if (!ok) return
                copyBtn.textContent = i18n.copied || 'Copied'
                copyBtn.classList.add('is-copied')
                window.setTimeout(function () {
                  copyBtn.textContent = i18n.copy || 'Copy'
                  copyBtn.classList.remove('is-copied')
                }, 1800)
              })
            })
            bar.appendChild(copyBtn)
          }

          const collapseBtn = doc.createElement('button')
          collapseBtn.type = 'button'
          collapseBtn.className = 'pt-code__btn pt-code__btn--collapse'
          collapseBtn.setAttribute('aria-expanded', 'true')
          collapseBtn.setAttribute('aria-label', i18n.collapse || 'Collapse code')
          collapseBtn.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"></path></svg>'
          collapseBtn.addEventListener('click', function () {
            const collapsed = block.classList.toggle('is-collapsed')
            collapseBtn.classList.toggle('is-collapsed', collapsed)
            collapseBtn.setAttribute('aria-expanded', String(!collapsed))
            collapseBtn.setAttribute('aria-label', collapsed ? (i18n.expand || 'Expand code') : (i18n.collapse || 'Collapse code'))
          })
          bar.appendChild(collapseBtn)

          block.appendChild(bar)
          block.appendChild(body)
        })
      })

      function detectLang (block, body) {
        const blockClass = block.className || ''
        const highlightMatch = /(?:^|\s)highlight\s+([\w+#.-]+)/.exec(blockClass)
        if (highlightMatch) return highlightMatch[1]

        const codeEl = body.querySelector('code')
        if (codeEl) {
          const langMatch = /(?:^|\s)(?:language|lang)-([\w+#.-]+)/.exec(codeEl.className || '')
          if (langMatch) return langMatch[1]
        }
        return ''
      }

      function extractCode (body) {
        const codeEl = body.querySelector('.code pre') || body.querySelector('code')
        if (codeEl && codeEl.innerText) return codeEl.innerText
        const lines = body.querySelectorAll('.line')
        if (lines.length) {
          return Array.prototype.map.call(lines, function (line) { return line.textContent }).join('\n')
        }
        return body.innerText || ''
      }
    },

    // ── 阅读进度条 ──
    initReadingProgress () {
      if (!doc.getElementById('pt-content') && !doc.querySelector('.pt-post__content')) return
      const bar = doc.createElement('div')
      bar.className = 'pt-progress-bar'
      bar.setAttribute('aria-hidden', 'true')
      doc.body.appendChild(bar)

      const self = this
      this.scroll.add(function () {
        bar.style.transform = 'scaleX(' + self.scrollProgress().toFixed(4) + ')'
      })
    },

    // ── 回到顶部：悬浮胶囊 + 外轮廓进度环 ──
    initBackToTop () {
      const i18n = this.i18n
      const btn = doc.createElement('button')
      const label = i18n.backToTop || 'Back to top'
      btn.type = 'button'
      btn.className = 'pt-back-to-top'
      btn.setAttribute('aria-label', label)
      btn.title = label
      btn.innerHTML =
        '<svg class="pt-back-to-top__ring" aria-hidden="true">' +
          '<rect class="pt-back-to-top__ring-track"></rect>' +
          '<rect class="pt-back-to-top__ring-value" pathLength="100"></rect>' +
        '</svg>' +
        '<span class="pt-back-to-top__icon" aria-hidden="true">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5"></path><path d="m5.5 11.5 6.5-6.5 6.5 6.5"></path></svg>' +
        '</span>' +
        '<span class="pt-back-to-top__label" aria-hidden="true"></span>'
      btn.querySelector('.pt-back-to-top__label').textContent = label
      doc.body.appendChild(btn)

      const ring = btn.querySelector('.pt-back-to-top__ring')
      const ringTrack = btn.querySelector('.pt-back-to-top__ring-track')
      const ringValue = btn.querySelector('.pt-back-to-top__ring-value')
      let currentProgress = 0

      function setProgress (value) {
        currentProgress = Math.min(1, Math.max(0, value))
        if (ringValue) {
          ringValue.style.strokeDashoffset = String(100 * (1 - currentProgress))
        }
      }

      // 让圆角矩形进度环始终贴合胶囊（桌面）或圆钮（手机）的真实尺寸
      function syncRing () {
        const width = btn.offsetWidth
        const height = btn.offsetHeight
        if (!ring || !width || !height) return
        ring.setAttribute('viewBox', '0 0 ' + width + ' ' + height)
        const inset = 1
        const rectWidth = width - inset * 2
        const rectHeight = height - inset * 2
        const radius = rectHeight / 2
        ;[ringTrack, ringValue].forEach(function (rect) {
          if (!rect) return
          rect.setAttribute('x', String(inset))
          rect.setAttribute('y', String(inset))
          rect.setAttribute('width', String(rectWidth))
          rect.setAttribute('height', String(rectHeight))
          rect.setAttribute('rx', String(radius))
          rect.setAttribute('ry', String(radius))
        })
        setProgress(currentProgress)
      }

      syncRing()
      if ('ResizeObserver' in window && ring) {
        try {
          new window.ResizeObserver(syncRing).observe(btn)
        } catch (err) {}
      }

      const self = this
      this.scroll.add(function () {
        btn.classList.toggle('is-visible', (window.scrollY || 0) > 360)
        setProgress(self.scrollProgress())
      })

      btn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reducedMotion() ? 'auto' : 'smooth' })
      })
    },

    // ── 跟随鼠标的背景柔光（特效开启时生效） ──
    initSpotlight () {
      if (!doc.querySelector('.pt-ambient') || reducedMotion()) return
      let frame = null
      let pointerX = 0
      let pointerY = 0

      function apply () {
        frame = null
        if (root.classList.contains('pt-fx-off')) return
        root.style.setProperty('--pt-pointer-x', pointerX + 'px')
        root.style.setProperty('--pt-pointer-y', pointerY + 'px')
      }

      window.addEventListener('pointermove', function (event) {
        if (event.pointerType === 'touch') return
        pointerX = event.clientX
        pointerY = event.clientY
        if (!frame) frame = window.requestAnimationFrame(apply)
      }, { passive: true })

      window.addEventListener('blur', function () {
        root.style.removeProperty('--pt-pointer-x')
        root.style.removeProperty('--pt-pointer-y')
      })
    },

    // ── 页脚运行时间 ──
    initFooterRuntime () {
      const el = doc.getElementById('pt-runtime')
      if (!el || !el.dataset.since) return

      const since = new Date(el.dataset.since)
      if (isNaN(since.getTime())) return

      const label = this.i18n.runtime || 'Running'

      function update () {
        const diff = Math.max(0, Math.floor((Date.now() - since.getTime()) / 1000))
        const days = Math.floor(diff / 86400)
        const hours = Math.floor((diff % 86400) / 3600)
        const minutes = Math.floor((diff % 3600) / 60)
        const seconds = diff % 60
        el.textContent = label + ' ' + days + 'd ' + hours + 'h ' + minutes + 'm ' + seconds + 's'
      }

      update()
      window.setInterval(update, 1000)
    },

    // ── 特效开关（亚克力 / 粒子 / 扫描线） ──
    initEffectsToggle () {
      const btn = doc.getElementById('pt-fx-toggle')
      if (!btn) return

      const KEY = 'pt-fx'
      const i18n = this.i18n

      function apply (off, persist) {
        root.classList.toggle('pt-fx-off', off)
        btn.setAttribute('aria-pressed', String(!off))
        const label = off ? (i18n.effectsOff || '') : (i18n.effectsOn || '')
        if (label) btn.title = label
        if (persist) {
          try {
            window.localStorage.setItem(KEY, off ? 'off' : 'on')
          } catch (err) {}
        }
        window.dispatchEvent(new CustomEvent('pt:fx', { detail: { off: off } }))
      }

      let off = false
      try {
        off = window.localStorage.getItem(KEY) === 'off'
      } catch (err) {}

      apply(off, false)

      btn.addEventListener('click', function () {
        apply(!root.classList.contains('pt-fx-off'), true)
      })
    },

    // ── 首页打字机 ──
    initTypewriter () {
      const el = doc.getElementById('pt-typed')
      const data = doc.getElementById('pt-hero-lines')
      if (!el || !data || el.classList.contains('is-static')) return

      let lines = []
      try {
        lines = JSON.parse(data.textContent) || []
      } catch (err) {
        lines = []
      }
      if (!lines.length) return
      if (reducedMotion()) {
        el.textContent = lines[0]
        return
      }

      let lineIndex = 0
      let charIndex = 0
      let deleting = false

      function tick () {
        const current = lines[lineIndex]
        if (!deleting) {
          charIndex += 1
          el.textContent = current.slice(0, charIndex)
          if (charIndex >= current.length) {
            deleting = true
            return window.setTimeout(tick, 2200)
          }
          return window.setTimeout(tick, 70)
        }

        charIndex -= 1
        el.textContent = current.slice(0, Math.max(0, charIndex))
        if (charIndex <= 0) {
          deleting = false
          lineIndex = (lineIndex + 1) % lines.length
          return window.setTimeout(tick, 320)
        }
        return window.setTimeout(tick, 34)
      }

      tick()
    },

    // ── 滚动入场动画 ──
    initReveal () {
      const targets = Array.prototype.slice.call(
        doc.querySelectorAll('.pt-post-card, .pt-widget, .pt-hero, .pt-article, .pt-friend-card, .pt-category-card')
      )
      if (!targets.length) return
      if (reducedMotion() || !('IntersectionObserver' in window)) return

      let observer
      try {
        observer = new window.IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return
            entry.target.classList.add('is-visible')
            observer.unobserve(entry.target)
          })
        }, { rootMargin: '0px 0px -40px 0px', threshold: 0.05 })
      } catch (err) {
        return
      }

      targets.forEach(function (el) {
        el.classList.add('pt-reveal')
        observer.observe(el)

        // 兜底：首屏元素立即入场，避免观察器回调延迟时内容不可见
        const rect = el.getBoundingClientRect()
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          window.requestAnimationFrame(function () {
            el.classList.add('is-visible')
          })
        }
      })
    },

    // ── 目录高亮当前章节 ──
    initTocSpy () {
      const navs = Array.prototype.slice.call(doc.querySelectorAll('.pt-toc__nav'))
      if (!navs.length) return

      const groups = []
      navs.forEach(function (nav) {
        const map = new Map()
        nav.querySelectorAll('a[href^="#"]').forEach(function (link) {
          const href = link.getAttribute('href')
          if (!href || href.length < 2) return
          let id = href.slice(1)
          try {
            id = decodeURIComponent(id)
          } catch (err) {}
          const heading = doc.getElementById(id)
          if (heading) map.set(heading, link)
        })
        if (map.size) groups.push(map)
      })
      if (!groups.length) return

      const headings = Array.from(groups[0].keys())
      const header = doc.getElementById('pt-header')
      const offset = (header ? header.offsetHeight : 60) + 28

      this.scroll.add(function () {
        let current = headings[0]
        for (let i = 0; i < headings.length; i++) {
          if (headings[i].getBoundingClientRect().top <= offset) current = headings[i]
          else break
        }
        groups.forEach(function (map) {
          map.forEach(function (link, heading) {
            link.classList.toggle('is-active', heading === current)
          })
        })
      })
    },

    // ── 页面切换：站内链接先淡出再跳转，配合遮罩层避免闪白 ──
    initPageTransition () {
      if (reducedMotion()) return

      // 加载与滚动恢复期间关闭平滑滚动，避免回退时出现滚动动画
      const previousBehavior = root.style.scrollBehavior
      root.style.scrollBehavior = 'auto'
      window.requestAnimationFrame(function () {
        window.setTimeout(function () {
          root.style.scrollBehavior = previousBehavior
        }, 260)
      })

      doc.addEventListener('click', function (event) {
        if (isLeaving || event.defaultPrevented) return
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

        const link = event.target && event.target.closest ? event.target.closest('a[href]') : null
        if (!link) return
        if (link.target && link.target !== '_self') return
        if (link.hasAttribute('download')) return

        const rawHref = link.getAttribute('href') || ''
        if (!rawHref || rawHref.charAt(0) === '#') return

        let url
        try {
          url = new URL(link.href, window.location.href)
        } catch (err) {
          return
        }

        if (url.origin !== window.location.origin) return
        // 同一页面（含锚点）交给浏览器默认行为
        if (url.pathname === window.location.pathname && url.search === window.location.search) return
        // 非页面资源直接放行
        if (/\.(png|jpe?g|gif|svg|webp|avif|ico|pdf|zip|rar|7z|mp[34]|json|xml|txt|js|css)$/i.test(url.pathname)) return

        event.preventDefault()
        PT.leave(url.href)
      })

      // 从 bfcache 恢复时清除离场状态
      window.addEventListener('pageshow', function (event) {
        if (!event.persisted) return
        isLeaving = false
        root.classList.remove('pt-leaving')
      })
    },

    // 统一的离场入口（搜索面板的回车跳转也走这里）
    leave (url) {
      if (isLeaving) return
      isLeaving = true
      root.classList.add('pt-leaving')
      window.setTimeout(function () {
        window.location.href = url
      }, 150)
    }
  }

  // ── Boot ──
  function boot () {
    try {
      PT.init()
    } catch (err) {
      // 任何模块出错都不应该让页面不可用：移除入场动画的隐藏状态
      doc.querySelectorAll('.pt-reveal').forEach(function (el) {
        el.classList.add('is-visible')
      })
      if (window.console) console.error('[Pomelo] init failed:', err)
    }
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', boot)
  } else {
    boot()
  }

  window.PT = PT
})()
