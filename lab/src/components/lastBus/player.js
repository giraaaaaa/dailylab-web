import { advanceTrack, openingAmount, switchTrack, timeline } from './playback'
import { oceanSound } from './sound'

export function createPlayer(video, sources, onPhase, onHold, fail) {
  const narrow = matchMedia('(max-aspect-ratio: 1/1)')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const audio = oceanSound()
  let phase = 'idle',
    held = false,
    pointer = null,
    enabled = false,
    disposed = false
  let pending = 0,
    tickId,
    timer,
    generation = 0
  const native = typeof video.requestVideoFrameCallback === 'function'
  const time = () => pending ?? video.currentTime

  // Ignore a late play() rejection if a navigation, orientation change or
  // newer seek has already superseded it.
  function play() {
    if (video.readyState < 1 || document.hidden || reduced.matches || !video.paused || disposed) return
    const request = generation
    video.play().catch((e) => {
      if (disposed || generation !== request || e.name === 'AbortError') return
      if (e.name !== 'NotAllowedError' || held) fail()
    })
  }
  function seek(at) {
    pending = at
    if (video.readyState >= 1) {
      video.currentTime = at
      pending = null
    }
  }
  function apply(change) {
    if (!change) return
    if (change.phase !== phase) {
      phase = change.phase
      onPhase(phase)
      audio.event(phase)
    }
    if (change.at != null) seek(change.at)
    if (!reduced.matches) play()
  }
  function still() {
    clearTimeout(timer)
    video.pause()
    if (held) {
      apply({ phase: 'opening', at: 0 })
      timer = setTimeout(() => apply({ phase: 'arrived', at: timeline.stop }), 5000)
    } else {
      const departing = phase === 'arrived'
      apply({ phase: departing ? 'leaving' : 'idle', at: 0 })
      if (departing) timer = setTimeout(() => apply({ phase: 'idle', at: 0 }), 800)
    }
  }
  function wait(down, latch = false) {
    if (held === down) return
    held = down
    onHold(down, down && latch)
    if (down) audio.start()
    if (reduced.matches) still()
    else apply(switchTrack(phase, down, time()))
  }
  function frame(now, meta) {
    if (disposed) return
    if (!video.seeking && video.readyState >= 2 && !document.hidden) {
      const at = meta?.mediaTime ?? video.currentTime
      if (!reduced.matches) apply(advanceTrack(phase, at, held))
      if (enabled) audio.tick({ open: openingAmount(phase, at) }, now / 1000)
    }
    schedule()
  }
  function schedule() {
    tickId = native ? video.requestVideoFrameCallback(frame) : requestAnimationFrame(frame)
  }
  // Some static servers ignore Range, making currentTime snap to zero.
  // Reuse that full response as a seekable local file. On range-capable
  // servers let the native player stream and seek without waiting for EOF.
  let download, localUrl
  function releaseSource() {
    download?.abort()
    if (localUrl) URL.revokeObjectURL(localUrl)
    localUrl = null
  }
  async function load() {
    const current = ++generation
    pending = time()
    releaseSource()
    video.pause()
    video.removeAttribute('src')
    video.load()
    const source = narrow.matches ? sources.tall : sources.wide
    video.poster = source.poster
    download = new AbortController()
    let url = source.url
    try {
      const response = await fetch(url, { headers: { Range: 'bytes=0-1' }, signal: download.signal })
      if (response.status === 200) {
        const data = await response.blob()
        if (current !== generation || disposed) return
        localUrl = URL.createObjectURL(data)
        url = localUrl
      } else {
        await response.body?.cancel()
      }
    } catch (e) {
      if (e.name === 'AbortError') return
    }
    if (disposed || current !== generation) return
    video.src = url
    video.load()
  }
  function ready() {
    if (pending != null) seek(pending)
    play()
  }
  function reset() {
    pointer = null
    wait(false)
  }
  function visibility() {
    if (document.hidden) {
      reset()
      video.pause()
      audio.set(false)
    } else {
      audio.set(enabled)
      play()
    }
  }
  function down(e) {
    if (!e.isPrimary || e.button !== 0) return
    video.setPointerCapture(e.pointerId)
    pointer = e.pointerId
    wait(true)
  }
  function up(e) {
    if (e.pointerId === pointer) reset()
  }
  function key(e) {
    if (e.code !== 'Space' || (e.target !== video && e.target !== document.body)) return
    e.preventDefault()
    if (!e.repeat) wait(e.type === 'keydown')
  }
  function motionChanged() {
    clearTimeout(timer)
    if (reduced.matches) still()
    else apply(held ? { phase: 'opening', at: timeline.open } : { phase: 'idle', at: 0 })
  }
  const handlers = [
    [video, 'loadedmetadata', ready],
    [video, 'ended', () => apply(advanceTrack(phase, timeline.end, held))],
    [video, 'error', fail],
    [video, 'pointerdown', down],
    [video, 'pointerup', up],
    [video, 'pointercancel', up],
    [video, 'lostpointercapture', up],
    [window, 'blur', reset],
    [window, 'keydown', key],
    [window, 'keyup', key],
    [document, 'visibilitychange', visibility],
    [narrow, 'change', load],
    [reduced, 'change', motionChanged],
  ]
  for (const [target, event, fn] of handlers) target.addEventListener(event, fn)
  load()
  schedule()
  return {
    wait,
    setSound(value, start = false) {
      enabled = value
      audio.set(value && !document.hidden)
      if (start && value) audio.start()
    },
    dispose() {
      disposed = true
      releaseSource()
      clearTimeout(timer)
      for (const [target, event, fn] of handlers) target.removeEventListener(event, fn)
      if (native) video.cancelVideoFrameCallback(tickId)
      else cancelAnimationFrame(tickId)
      video.pause()
      video.removeAttribute('src')
      video.load()
      audio.close()
    },
  }
}
