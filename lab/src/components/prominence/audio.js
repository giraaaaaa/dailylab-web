// Procedural sound design. Nothing starts until a user gesture unlocks audio.
export function resonance() {
  let context, master, hum, filter, hiss, tone
  function unlock() {
    if (!window.AudioContext) return
    if (context) {
      context.resume().catch(() => {})
      return
    }
    context = new AudioContext()
    master = context.createGain()
    master.gain.value = .46
    master.connect(context.destination)
    hum = context.createGain()
    hum.gain.value = 0
    hum.connect(master)
    for (const frequency of [55,55.36,110.1,165.4]) {
      tone = context.createOscillator()
      tone.frequency.value = frequency
      tone.connect(hum)
      tone.start()
    }
    const buffer = context.createBuffer(1,context.sampleRate*3,context.sampleRate)
    const data = buffer.getChannelData(0)
    for(let i=0;i<data.length;i++) data[i] = Math.random()*2-1
    const wind = context.createBufferSource()
    wind.buffer = buffer
    wind.loop = true
    filter = context.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 280
    hiss = context.createGain()
    hiss.gain.value = 0
    wind.connect(filter).connect(hiss).connect(master)
    wind.start()
  }
  function tick(state) {
    if (!context) return
    const t = context.currentTime
    const lift = state.heat + (state.held ? .18 : 0)
    const blast = state.energy*Math.exp(-state.age*2.5)
    hum.gain.setTargetAtTime(.034+lift*.048,t,.08)
    tone.frequency.setTargetAtTime(165.4+lift*55,t,.09)
    filter.frequency.setTargetAtTime(270+lift*640+blast*3600,t,.053)
    hiss.gain.setTargetAtTime(.13+lift*.19+blast*.69,t,.062)
  }
  function strike(burst) {
    if (!context) return
    const t = context.currentTime
    const source = context.createOscillator()
    const gain = context.createGain()
    source.frequency.setValueAtTime(burst?155:285,t)
    source.frequency.exponentialRampToValueAtTime(burst?39:110,t+(burst?.23:.52))
    gain.gain.value = 0
    gain.gain.linearRampToValueAtTime(burst?.64:.084,t+.025)
    gain.gain.exponentialRampToValueAtTime(.0001,t+(burst?2.8:1.1))
    source.connect(gain).connect(master)
    source.start(t)
    source.stop(t+3)
  }
  return {
    unlock, tick, strike,
    pause() { context?.suspend().catch(() => {}) },
    close() { context?.close().catch(() => {}); context = null },
  }
}
