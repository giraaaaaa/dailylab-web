import { framing, projector } from './projector'

export function exhibit(root, rooms, initial, select) {
  const rail = root.querySelector('.ex-rail')
  const canvas = root.querySelector('canvas')
  const layers = root.querySelectorAll('.ex-layer')
  const slides = rooms.map((room, i) => {
    const layer = layers[i]
    return { ...room, layer, video: layer.querySelector('video'), poster: layer.querySelector('img') }
  })
  const last = rooms.length - 1
  const limit = (x) => Math.min(last, Math.max(0, x))
  const abort = new AbortController()
  const on = (el, type, fn, opts) => el.addEventListener(type, fn, { ...opts, signal: abort.signal })
  let gpu = projector(canvas)
  let current = initial,
    from = initial,
    to = initial,
    mix = 0,
    flight = null
  let stopped = true,
    reduced = false,
    modal = false,
    frame = 0,
    time = 0,
    prev = 0
  let mouse = [0, 0],
    pointer = [0, 0]
  function wake() {
    if (!frame && !document.hidden && !abort.signal.aborted) frame = requestAnimationFrame(draw)
  }
  function play() {
    for (const [i, s] of slides.entries()) {
      if (i !== current || stopped || document.hidden || modal) {
        s.video.pause()
      } else {
        if (!s.video.hasAttribute('src')) s.video.src = s.loop
        s.video.muted = true
        s.video.play().catch(() => {})
      }
    }
    wake()
  }
  function activate(index) {
    if (index === current) return
    current = index
    select(index)
    play()
  }
  function transition(end, duration) {
    flight = { start: performance.now(), duration, begin: mix, end }
    wake()
  }
  function jump(index) {
    const next = limit(index)
    rail.scrollTop = next * rail.clientHeight
    if (next === current && flight) return
    if (next === from || next === to) {
      if (from !== to) transition(Number(next === to), 670)
    } else {
      from = mix < 0.5 ? from : to
      to = next
      mix = 0
      transition(1, 940)
    }
    activate(next)
  }
  function resize() {
    const w = root.clientWidth,
      h = root.clientHeight
    if (!w || !h) return
    for (const s of slides) {
      Object.assign(s, framing(s.id, w / h))
      const [x, y, w1, h1] = s.rect
      Object.assign(s.layer.style, {
        left: x * 100 + '%',
        top: y * 100 + '%',
        width: w1 * 100 + '%',
        height: h1 * 100 + '%',
      })
    }
    gpu?.resize(w, h)
    rail.scrollTop = current * rail.clientHeight
    wake()
  }
  function draw(now) {
    frame = 0
    const elapsed = Math.min(64, now - prev)
    if (!flight && !stopped && from === to && elapsed < 31) {
      wake()
      return
    }
    prev = now
    if (!stopped && !modal) time += elapsed * 0.001
    pointer = pointer.map((p, i) => (stopped ? 0 : p + (mouse[i] - p) * (1 - Math.exp(-elapsed / 145))))
    if (flight) {
      const u = reduced ? 1 : Math.max(0, Math.min(1, (now - flight.start) / flight.duration))
      mix = flight.begin + (flight.end - flight.begin) * u * u * (3 - 2 * u)
      if (u === 1) {
        from = to = current
        mix = 0
        flight = null
      }
    }
    for (const [i, s] of slides.entries()) {
      const weight = i === from ? 1 - mix : i === to ? mix : 0
      if (weight !== s.weight) {
        s.layer.style.opacity = weight
        s.weight = weight
      }
      if (weight === 0) continue
      s.source =
        s.video.readyState >= 2 && s.video.videoWidth
          ? s.video
          : s.poster.complete && s.poster.naturalWidth
            ? s.poster
            : null
    }
    let painted = false
    if (gpu) {
      try {
        painted = gpu.draw(slides[from], slides[to], mix, pointer, time)
      } catch {
        gpu.dispose()
        gpu = null
      }
    }
    canvas.style.visibility = painted ? 'visible' : 'hidden'
    if (flight || (!stopped && !modal && gpu && !slides[current].video.paused)) wake()
  }
  for (const s of slides) {
    on(s.poster, 'load', wake)
    on(s.video, 'playing', wake)
    on(s.video, 'loadeddata', wake)
    on(s.video, 'seeked', wake)
  }
  on(canvas, 'webglcontextlost', (e) => {
    e.preventDefault()
    gpu = null
    wake()
  })
  on(canvas, 'webglcontextrestored', () => {
    gpu = projector(canvas)
    resize()
  })
  on(document, 'visibilitychange', play)
  on(root, 'pointermove', (e) => {
    if (e.pointerType === 'mouse')
      mouse = [e.clientX / root.clientWidth - 0.5, e.clientY / root.clientHeight - 0.5]
  })
  on(root, 'pointerleave', () => {
    mouse = [0, 0]
  })
  // Touch uses native scroll snap. Group trackpad inertia into one wheel gesture.

  on(rail, 'scroll', () => {
    const y = limit(rail.scrollTop / rail.clientHeight)
    const next = Math.round(y)
    if (Math.abs(y - next) < 0.001) {
      if (!flight || next !== current) {
        from = to = next
        mix = 0
        flight = null
      }
    } else {
      flight = null
      from = Math.floor(y)
      to = from + 1
      mix = y - from
      if (reduced) {
        from = to = next
        mix = 0
      }
    }
    activate(next)
    wake()
  })
  let previous = 0,
    sum = 0,
    locked = 0,
    direction = 0
  on(
    root,
    'wheel',
    (e) => {
      if (modal || e.ctrlKey || !e.deltaY) return
      e.preventDefault()
      const now = performance.now()
      const dy = e.deltaY * (e.deltaMode === 0 ? 1 : 36)
      if (now - previous > 150 || direction * dy < 0) {
        sum = 0
        locked = 0
      }
      previous = now
      sum += dy
      if (Math.abs(sum) < 24 || (locked && (now < locked || Math.abs(dy) < 18))) return
      direction = Math.sign(dy)
      jump(current + Math.sign(sum))
      locked = now + 570
      sum = 0
    },
    { passive: false },
  )
  on(window, 'keydown', (e) => {
    if (modal || e.ctrlKey || e.metaKey || e.altKey || e.defaultPrevented) return
    const actions = {
      Home: 0,
      End: last,
      ArrowUp: current - 1,
      ArrowDown: current + 1,
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      PageUp: current - 1,
      PageDown: current + 1,
    }
    if (e.key === ' ' && e.target === document.body) actions[' '] = current + (e.shiftKey ? -1 : 1)
    if (!(e.key in actions)) return
    e.preventDefault()
    jump(actions[e.key])
  })
  const observer = new ResizeObserver(resize)
  resize()
  observer.observe(root)
  return {
    jump,
    settings(pause, reduce, menu) {
      stopped = pause
      reduced = reduce
      modal = menu
      play()
    },
    dispose() {
      abort.abort()
      cancelAnimationFrame(frame)
      observer.disconnect()
      for (const s of slides) s.video.pause()
      gpu?.dispose()
    },
  }
}
