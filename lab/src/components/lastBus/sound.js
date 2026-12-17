// Two filtered surf bands, descending call and a tuned two-note departure bell.
export function oceanSound() {
  let ctx,
    master,
    roar,
    wind,
    enabled = false
  function start() {
    if (!enabled || !window.AudioContext) return
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {})
      return
    }
    ctx = new AudioContext()
    master = ctx.createGain()
    master.gain.value = 0.48
    master.connect(ctx.destination)
    const b = ctx.createBuffer(2, ctx.sampleRate * 4, ctx.sampleRate)
    for (let i = 0; i < 2; i++) {
      const channel = b.getChannelData(i)
      for (let k = 0; k < channel.length; k++) channel[k] = 2 * Math.random() - 1
    }
    function band(freq) {
      const sound = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        volume = ctx.createGain()
      sound.buffer = b
      sound.loop = true
      filter.type = 'lowpass'
      filter.frequency.value = freq
      volume.gain.value = 0
      sound.connect(filter).connect(volume).connect(master)
      sound.start()
      return volume.gain
    }
    roar = band(118)
    wind = band(1850)
  }
  function tone(f, end, g, length, delay = 0) {
    if (!ctx || !enabled) return
    const t = ctx.currentTime + delay
    const osc = ctx.createOscillator(),
      level = ctx.createGain()
    osc.frequency.setValueAtTime(f, t)
    osc.frequency.exponentialRampToValueAtTime(end, t + length)
    level.gain.setValueAtTime(0, t)
    level.gain.linearRampToValueAtTime(g, t + Math.min(length * 0.22, 0.35))
    level.gain.exponentialRampToValueAtTime(0.0001, t + length)
    osc.connect(level).connect(master)
    osc.start(t)
    osc.stop(t + length + 0.03)
  }
  return {
    start,
    set(on) {
      enabled = on
      if (ctx) master.gain.setTargetAtTime(on ? 0.48 : 0, ctx.currentTime, 0.045)
    },
    tick(s, t) {
      if (!ctx || !enabled) return
      roar.setTargetAtTime(0.38 + s.open * 1.54, ctx.currentTime, 0.2)
      wind.setTargetAtTime(0.09 + 0.04 * Math.sin(t) + 0.4 * Math.sin(s.open * Math.PI), ctx.currentTime, 0.16)
    },
    event(phase) {
      if (phase === 'opening') tone(100, 32, 0.21, 3)
      if (phase === 'arrived') {
        tone(165, 55, 0.19, 3)
        tone(239, 82, 0.054, 2.4)
        if (ctx && enabled) wind.setValueAtTime(0.57, ctx.currentTime)
      }
      if (phase === 'leaving') {
        tone(830, 830, 0.17, 0.72)
        tone(622, 622, 0.15, 1.24, 0.22)
      }
    },
    close() {
      ctx?.close()
    },
  }
}
