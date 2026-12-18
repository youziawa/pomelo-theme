/**
 * Pomelo Theme — Particle Background
 * Canvas 粒子连线；尊重 reduced-motion、页面隐藏时暂停、可被特效开关关闭。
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
      const match = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(raw)
      if (match) {
        let hex = match[1]
        if (hex.length === 3) hex = hex.split('').map(function (ch) { return ch + ch }).join('')
        return [
          parseInt(hex.slice(0, 2), 16),
          parseInt(hex.slice(2, 4), 16),
          parseInt(hex.slice(4, 6), 16)
        ].join(', ')
      }
    } catch (err) {}
    return '0, 255, 200'
  }

  const canvas = doc.createElement('canvas')
  canvas.id = 'pt-particles'
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;z-index:-1;pointer-events:none;'
  doc.body.prepend(canvas)

  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const config = {
    count: 60,
    color: readPrimaryColor(),
    opacity: 0.3,
    lineWidth: 0.5,
    maxDist: 150,
    speed: 0.3,
    dotSize: 1.5
  }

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
    const count = width < 768 ? Math.round(config.count * 0.5) : config.count
    particles = []
    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * config.speed,
        vy: (Math.random() - 0.5) * config.speed
      })
    }
  }

  function draw (still) {
    ctx.clearRect(0, 0, width, height)

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i]

      if (!still) {
        p.x += p.vx
        p.y += p.vy
        if (p.x < 0) p.x = width
        if (p.x > width) p.x = 0
        if (p.y < 0) p.y = height
        if (p.y > height) p.y = 0
      }

      ctx.beginPath()
      ctx.arc(p.x, p.y, config.dotSize, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(' + config.color + ', ' + config.opacity + ')'
      ctx.fill()

      for (let j = i + 1; j < particles.length; j++) {
        const other = particles[j]
        const dx = p.x - other.x
        const dy = p.y - other.y
        const dist = Math.sqrt(dx * dx + dy * dy)

        if (dist < config.maxDist) {
          const alpha = (1 - dist / config.maxDist) * config.opacity * 0.4
          ctx.beginPath()
          ctx.moveTo(p.x, p.y)
          ctx.lineTo(other.x, other.y)
          ctx.strokeStyle = 'rgba(' + config.color + ', ' + alpha + ')'
          ctx.lineWidth = config.lineWidth
          ctx.stroke()
        }
      }
    }
  }

  function loop () {
    draw(false)
    animId = window.requestAnimationFrame(loop)
  }

  function start () {
    if (running || fxOff()) return
    running = true
    loop()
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
    draw(true)
  } else {
    start()
  }

  let resizeTimer = null
  window.addEventListener('resize', function () {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(function () {
      resize()
      create()
      if (!running && !fxOff()) draw(true)
    }, 200)
  })

  doc.addEventListener('visibilitychange', function () {
    if (doc.hidden) {
      stop()
    } else if (!reducedMotion()) {
      start()
    }
  })

  window.addEventListener('pt:fx', function (event) {
    const off = !!(event.detail && event.detail.off)
    if (off) {
      stop()
      clear()
    } else if (!reducedMotion()) {
      start()
    } else {
      draw(true)
    }
  })
})()
