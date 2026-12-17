// All sound is generated on demand, with no microphone or audio downloads.
export function transducer() {
  let context, bus
  function note(from, to, delay, duration, gain, pan = 0) {
    const at = context.currentTime + delay
    const wave = context.createOscillator()
    const level = context.createGain()
    const spatial = context.createStereoPanner()
    spatial.pan.value = pan
    wave.frequency.setValueAtTime(from, at)
    wave.frequency.exponentialRampToValueAtTime(to, at + duration)
    level.gain.setValueAtTime(0, at)
    level.gain.linearRampToValueAtTime(gain, at + Math.min(.11, duration * .08))
    level.gain.exponentialRampToValueAtTime(.00005, at + duration)
    wave.connect(level).connect(spatial).connect(bus)
    wave.start(at)
    wave.stop(at + duration + .04)
    wave.onended = () => { wave.disconnect(); level.disconnect(); spatial.disconnect() }
  }
  function play({ x, y, kind, step = 0 }) {
    if (!window.AudioContext) return
    if (!context) {
      context = new AudioContext()
      bus = context.createGain()
      bus.gain.value = .48
      bus.connect(context.destination)
    }
    if (context.state === 'suspended') context.resume().catch(() => {})
    const f = 816 + 104 * y
    if (kind === 'answer') {
      const pan = .87 - .19 * step
      const gain = 1 + .54 * step
      note(f / 2, f * .473, 0, .83, .17 * gain, pan)
      note(f * .25, f * .186, .02, .81, .102 * gain, pan)
      note(82, 41, 0, 1.12, .168 * gain)
      return
    }
    if (kind === 'blink') {
      note(122, 53, .04, .68, .29, x * .6)
      return
    }
    note(f, f * .97, 0, .78, .24, x * .63)
    note(114, 60, 0, .52, .23)
    note(f * .99, f * .92, .19 + .18 * Math.abs(x), 1.14, .045, -x * .45)
    if (kind === 'open') {
      for (let i = 0; i < 7; i++) {
        note(91 + i * 1.6, 42 + i * 1.2,  .52 + i * .15, 3.8, .063, i * .17 - .51)
        note(185 + i * 4, 90 + i * 2.2, 1.14 + i * .17, 2.36, .017)
      }
    }
  }
  function stop() {
    if (!context) return
    bus.disconnect()
    context.close().catch(() => {})
    context = null
  }
  return { play, stop }
}
