// A call has three beats. Long pauses are shortened together so the rhythm survives.
export function answerTimes(beats) {
  const scale = Math.min(1, 3.6 / (beats[2].start - beats[0].start))
  return beats.map(b => beats[2].start + .88 + (b.start - beats[0].start) * scale)
}

export function survey() {
  let beats, answers, heard, revealed, flinch, extra
  function reset() {
    beats = []
    answers = []
    heard = 0
    revealed = null
    flinch = -20
    extra = []
  }
  reset()
  function phase(t) {
    if (revealed !== null) return t - revealed < 1.82 ? 'opening' : 'watching'
    if (beats.length < 3) return 'send'
    return t < answers[2] + .66 ? 'listen' : 'ready'
  }
  function emit(x, y, time) {
    const current = phase(time)
    const event = { x, y, start: time }
    if (current === 'send') {
      if (beats.length && time - beats.at(-1).start < .145) return null
      beats.push(event)
      if (beats.length === 3) answers = answerTimes(beats)
      return { ...event, kind: 'ping' }
    }
    if (current === 'ready') {
      revealed = time
      extra.push(event)
      return { ...event, kind: 'open' }
    }
    if (current === 'watching' && time - flinch > .66) {
      flinch = time
      extra = [event]
      return { ...event, kind: 'blink' }
    }
    return null
  }
  function sample(t, gaze = [0, 0], reduced = false) {
    const audio = []
    while (heard < answers.length && answers[heard] <= t) {
      audio.push({ ...beats[heard], kind: 'answer', start: answers[heard], step: heard })
      heard++
    }
    const reply = heard ? t - answers[heard-1] : -10
    const fronts = [0,1,2].map(i => i < heard ? (reduced ? .34 : t-answers[i]) : -10)
    const reveal = revealed === null ? -10 : t - revealed
    const signals = [...beats, ...extra].filter(b => t - b.start < 4.2)
    const stage = phase(t)
    const replyGlow = Math.exp(-Math.max(0,reply) * 2.9) * heard / 3
    const active = stage === 'listen' || stage === 'opening' || stage === 'watching'
      || (signals.length > 0 && t - signals.at(-1).start < 3.2)
    return {
      signals: reduced ? signals.slice(-1).map(b => ({ ...b, start:t-.34 })) : signals,
      stage, count: beats.length, heard, audio, active, fronts,
      reveal: reduced && revealed !== null ? 3 : reveal,
      gaze, impact: replyGlow + (reveal > 0 ? Math.exp(-reveal * 1.5) : 0),
      flinch: reduced ? 10 : t - flinch,
      breath: { age: heard ? (reduced ? 2 : t - answers[0] + .32) : 10, index: 5 }
    }
  }
  return { emit, sample, reset }
}
