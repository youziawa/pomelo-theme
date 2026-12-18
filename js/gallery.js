/**
 * Pomelo Theme — Gallery Lightbox
 */
;(function () {
  'use strict'

  const doc = document

  function copyText (text) {
    if (window.PT && window.PT.util && window.PT.util.copyText) {
      return window.PT.util.copyText(text)
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true }).catch(function () { return false })
    }
    return Promise.resolve(false)
  }

  function initGallery () {
    const lightbox = doc.getElementById('pt-lightbox')
    const img = doc.getElementById('pt-lightbox-img')
    if (!lightbox || !img) return

    const prevBtn = lightbox.querySelector('.pt-lightbox__prev')
    const nextBtn = lightbox.querySelector('.pt-lightbox__next')
    const closeBtn = lightbox.querySelector('.pt-lightbox__close')
    const titleEl = doc.getElementById('pt-lightbox-title')
    const categoryEl = doc.getElementById('pt-lightbox-category')
    const descEl = doc.getElementById('pt-lightbox-description')
    const metaEl = doc.getElementById('pt-lightbox-meta')
    const counterEl = doc.getElementById('pt-lightbox-counter')
    const originalEl = doc.getElementById('pt-lightbox-original')
    const copyBtn = doc.getElementById('pt-lightbox-copy')
    const search = doc.getElementById('pt-gallery-search')
    const results = doc.getElementById('pt-gallery-results')
    const empty = doc.getElementById('pt-gallery-empty')

    const allItems = Array.prototype.slice.call(doc.querySelectorAll('[data-gallery-item]'))
    const filters = Array.prototype.slice.call(doc.querySelectorAll('[data-gallery-filter]'))

    let visible = []
    let currentIndex = 0
    let lastTrigger = null
    let activeCategory = 'all'
    let touchStartX = 0
    let isOpen = false
    let pushedState = false

    function visibleItems () {
      return allItems.filter(function (item) { return !item.hidden })
    }

    function updateResults (count, filtered) {
      if (empty) empty.hidden = count !== 0
      if (!results) return
      if (!filtered) {
        results.textContent = results.dataset.showingAll || ''
        return
      }
      const label = results.dataset.showingFiltered || ''
      results.textContent = (label ? label + ' · ' : '') + count + ' / ' + allItems.length
    }

    function filterItems () {
      const query = search ? search.value.trim().toLowerCase() : ''
      allItems.forEach(function (item) {
        const matchesCategory = activeCategory === 'all' || item.dataset.category === activeCategory
        const matchesSearch = !query || (item.dataset.search || '').indexOf(query) !== -1
        item.hidden = !(matchesCategory && matchesSearch)
      })
      visible = visibleItems()
      updateResults(visible.length, activeCategory !== 'all' || !!query)
    }

    function show (index) {
      visible = visibleItems()
      if (!visible.length) return

      currentIndex = (index + visible.length) % visible.length
      const item = visible[currentIndex]

      img.src = item.getAttribute('href') || ''
      img.alt = item.dataset.title || ''
      if (titleEl) titleEl.textContent = item.dataset.title || ''
      if (categoryEl) categoryEl.textContent = item.dataset.category || ''
      if (descEl) descEl.textContent = item.dataset.description || item.dataset.caption || ''

      if (metaEl) {
        metaEl.replaceChildren()
        ;[item.dataset.date, item.dataset.location].filter(Boolean).forEach(function (value) {
          const tag = doc.createElement('span')
          tag.textContent = value
          metaEl.appendChild(tag)
        })
      }

      if (counterEl) counterEl.textContent = (currentIndex + 1) + ' / ' + visible.length
      if (originalEl) {
        originalEl.href = item.getAttribute('href') || ''
        originalEl.textContent = lightbox.dataset.originalLabel || ''
      }
      if (copyBtn) copyBtn.textContent = lightbox.dataset.copyLabel || ''

      if (!isOpen) {
        isOpen = true
        lightbox.setAttribute('aria-hidden', 'false')
        doc.body.classList.add('pt-scroll-lock')
        if (window.history && window.history.pushState) {
          window.history.pushState({ ptLightbox: true }, '', window.location.href)
          pushedState = true
        }
        if (closeBtn) closeBtn.focus()
      }
    }

    function hide () {
      if (!isOpen) return
      isOpen = false
      lightbox.setAttribute('aria-hidden', 'true')
      doc.body.classList.remove('pt-scroll-lock')
      if (lastTrigger && lastTrigger.focus) lastTrigger.focus()
    }

    function close () {
      if (!isOpen) return
      hide()
      if (pushedState) {
        pushedState = false
        window.history.back()
      }
    }

    filterItems()

    allItems.forEach(function (item) {
      item.addEventListener('click', function (event) {
        event.preventDefault()
        lastTrigger = item
        show(visibleItems().indexOf(item))
      })
    })

    filters.forEach(function (filter) {
      filter.addEventListener('click', function () {
        activeCategory = filter.dataset.galleryFilter
        filters.forEach(function (button) {
          const isActive = button === filter
          button.classList.toggle('is-active', isActive)
          button.setAttribute('aria-pressed', String(isActive))
        })
        filterItems()
      })
    })

    if (search) search.addEventListener('input', filterItems)
    if (closeBtn) closeBtn.addEventListener('click', close)

    if (prevBtn) {
      prevBtn.addEventListener('click', function (event) {
        event.stopPropagation()
        show(currentIndex - 1)
      })
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function (event) {
        event.stopPropagation()
        show(currentIndex + 1)
      })
    }

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) close()
    })

    doc.addEventListener('keydown', function (event) {
      if (!isOpen) return

      if (event.key === 'Escape') {
        event.preventDefault()
        close()
        return
      }

      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        show(currentIndex - 1)
        return
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault()
        show(currentIndex + 1)
        return
      }

      if (event.key === 'Tab') {
        const focusables = Array.prototype.slice
          .call(lightbox.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])'))
          .filter(function (node) { return !node.disabled && node.offsetParent !== null })
        if (!focusables.length) return
        const first = focusables[0]
        const last = focusables[focusables.length - 1]
        if (event.shiftKey && doc.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && doc.activeElement === last) {
          event.preventDefault()
          first.focus()
        }
      }
    })

    window.addEventListener('popstate', function () {
      if (!isOpen) return
      pushedState = false
      hide()
    })

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        const source = img.src
        if (!source) return
        copyText(source).then(function (ok) {
          if (!ok) return
          copyBtn.textContent = lightbox.dataset.copiedLabel || ''
          window.setTimeout(function () {
            copyBtn.textContent = lightbox.dataset.copyLabel || ''
          }, 1600)
        })
      })
    }

    lightbox.addEventListener('touchstart', function (event) {
      touchStartX = event.changedTouches[0].screenX
    }, { passive: true })

    lightbox.addEventListener('touchend', function (event) {
      if (!isOpen) return
      const distance = event.changedTouches[0].screenX - touchStartX
      if (Math.abs(distance) < 48) return
      show(currentIndex + (distance > 0 ? -1 : 1))
    }, { passive: true })
  }

  if (doc.readyState === 'loading') {
    doc.addEventListener('DOMContentLoaded', initGallery)
  } else {
    initGallery()
  }
})()
