/**
 * Pomelo Theme — Particle Constellation
 * 单色粒子 + 细连线，轻微趋避鼠标；尊重 reduced-motion、页面隐藏时暂停、可被特效开关关闭。
 */
;(function () {
  'use strict'

  const doc = document
  const root = doc.documentElement

  function reducedMotion () {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }

  function readPrimaryColor () {
    try {
      const raw = window.getComputedStyle(root).getPropertyValue('--pt-primary').trim()
      const hex = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(raw)
      if (hex) {
        let value = hex[1]
        if (value.length === 3) value = value.split('').map(function (ch) { return ch + ch }).join('')
        return [
          parseInt(value.slice(0, 2), 16),
          parseInt(value.slice(2, 4), 16),
          parseInt(value.slice(4, 6), 16)
        ].join(', ')
      }
      const rgb = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(raw)
      if (rgb) return rgb[1] + ', ' + rgb[2] + ', ' + rgb[3]
    } catch (err) {}
    return '232, 163, 61'
  }

  const canvas = doc.createElement('canvas')
  canvas.id = 'pt-particles'
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:1;pointer-events:none;'
  doc.body.prepend(canvas)

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const config = {
    count: 58,
    color: readPrimaryColor(),
    opacity: 0.46,
    lineWidth: 0.6,
    maxDist: 142,
    speed: 0.26,
    pointerRadius: 130
  }

  const pointer = { x: 0, y: 0, active: false }
  let width = 0
  let height = 0
  let particles = []
  let animId = null
  let running = false

  function fxOff () {
    return root.classList.contains('pt-fx-off')
  }

  function resize () {
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    width = window.innerWidth
    height = window.innerHeight
    canvas.width = Math.floor(width * dpr)
    canvas.height = Math.floor(height * dpr)
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  function create () {
    const count = width < 768 ? Math.round(config.count * 0.48) : config.count
    particles = []
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * config.speed,
        vy: (Math.random() - 0.5) * config.speed,
        size: 1 + Math.random() * 1.35,
        alpha: 0.55 + Math.random() * 0.45,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.65 + Math.random() * 0.7
      })
    }
  }

  function wrap (particle) {
    if (particle.x < -8) particle.x = width + 8
    if (particle.x > width + 8) particle.x = -8
    if (particle.y < -8) particle.y = height + 8
    if (particle.y > height + 8) particle.y = -8
  }

  function draw (time, still) {
    ctx.clearRect(0, 0, width, height)

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]

      if (!still) {
        p.x += p.vx
        p.y += p.vy

        // 鼠标附近的粒子被轻轻推开，形成可交互的呼吸感
        if (pointer.active && !fxOff()) {
          const mdx = p.x - pointer.x
          const mdy = p.y - pointer.y
          const mdist = Math.sqrt(mdx * mdx + mdy * mdy)
          if (mdist > 0.1 && mdist < config.pointerRadius) {
            const force = (1 - mdist / config.pointerRadius) * 0.5
            p.x += (mdx / mdist) * force
            p.y += (mdy / mdist) * force
          }
        }
        wrap(p)
      }

      const pulse = 0.74 + Math.sin(time * 0.0011 * p.twinkle + p.phase) * 0.26
      const alpha = config.opacity * p.alpha * pulse

      // 粒子间细连线
      for (let j = i + 1; j < particles.length; j++) {
        const other = particles[j]
        const dx = p.x - other.x
        const dy = p.y - other.y
        const dist = Math.sqrt(dx * dx + dy * dy)
        if (dist < config.maxDist) {
          const ratio = 1 - dist / config.maxDist
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(other.x, other.y)
          ctx.strokeStyle = 'rgba(' + config.color + ', ' + (ratio * ratio * config.opacity * 0.34).toFixed(3) + ')'
          ctx.lineWidth = config.lineWidth
          ctx.stroke()
        }
      }

      // 鼠标与附近粒子的少量连线，让追光不只是孤立的光斑
      if (pointer.active && !still) {
        const pdx = p.x - pointer.x
        const pdy = p.y - pointer.y
        const pdist = Math.sqrt(pdx * pdx + pdy * pdy)
        if (pdist < config.maxDist * 1.15) {
          const ratio = 1 - pdist / (config.maxDist * 1.15)
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(pointer.x, pointer.y)
          ctx.strokeStyle = 'rgba(' + config.color + ', ' + (ratio * config.opacity * 0.2).toFixed(3) + ')'
          ctx.lineWidth = config.lineWidth
          ctx.stroke()
        }
      }

      // 粒子本体（带极轻的呼吸闪烁）
      const radius = p.size * (0.88 + pulse * 0.14)
      ctx.beginPath()
      ctx.arc(p.x, p.y, radius, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(' + config.color + ', ' + alpha.toFixed(3) + ')'
      ctx.fill()
    }
  }

  function loop (time) {
    if (!running) return
    draw(time || 0, false)
    animId = window.requestAnimationFrame(loop)
  }

  function start () {
    if (running || fxOff() || reducedMotion() || doc.hidden) return
    running = true
    animId = window.requestAnimationFrame(loop)
  }

  function stop () {
    running = false
    if (animId) {
      window.cancelAnimationFrame(animId)
      animId = null
    }
  }

  function clear () {
    ctx.clearRect(0, 0, width, height)
  }

  resize()
  create()

  if (fxOff()) {
    clear()
  } else if (reducedMotion()) {
    draw(0, true)
  } else {
    start()
  }

  window.addEventListener('pointermove', function (event) {
    if (event.pointerType === 'touch' || fxOff()) return
    pointer.x = event.clientX
    pointer.y = event.clientY
    pointer.active = true
  }, { passive: true })

  window.addEventListener('pointerout', function (event) {
    if (!event.relatedTarget) pointer.active = false
  })

  window.addEventListener('blur', function () {
    pointer.active = false
  })

  let resizeTimer = null
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(function () {
      resize()
      create()
      if (!running && !fxOff()) draw(performance.now(), reducedMotion())
    }, 200)
  })

  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) {
      stop()
    } else if (!fxOff()) {
      if (reducedMotion()) draw(0, true)
      else start()
    }
  })

  window.addEventListener('pt:fx', function (event) {
    const off = !!(event.detail && event.detail.off)
    pointer.active = false
    if (off) {
      stop()
      clear()
    } else if (reducedMotion()) {
      draw(0, true)
    } else {
      start()
    }
  })
})()
