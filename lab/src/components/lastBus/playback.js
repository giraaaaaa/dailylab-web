// Time in seconds on the baked, forward-only video track.
export const timeline = Object.freeze({ open: 3, stop: 8, leave: 12, reverse: 16.5, end: 21.5, fps: 30 })

// The return leg is pre-encoded in reverse frame order. Mapping the timestamp
// once on a change of mind lets the browser keep decoding forwards at 1x.
export function switchTrack(phase, down, at) {
  const { open, stop, leave, reverse, end, fps } = timeline
  if (down) {
    if (phase === 'idle') return { phase: 'opening', at: open }
    if (phase === 'missed') return { phase: 'opening', at: open + Math.min(end - reverse, Math.max(0, end - at)) }
  } else {
    if (phase === 'arrived' || (phase === 'opening' && at >= stop)) return { phase: 'leaving', at: leave }
    if (phase === 'opening') {
      if (at <= open + 1 / fps) return { phase: 'idle', at: 0 }
      return { phase: 'missed', at: reverse + stop - at }
    }
  }
  return null
}

export function advanceTrack(phase, at, down) {
  const { open, stop, leave, reverse, end, fps } = timeline
  const boundary = at + 0.5 / fps
  if (phase === 'idle' && boundary >= open) return { phase: 'idle', at: 0 }
  if (phase === 'opening' && boundary >= stop) return { phase: 'arrived' }
  if (phase === 'arrived' && boundary >= leave) return { phase: 'arrived', at: stop }
  if ((phase === 'leaving' && boundary >= reverse) || (phase === 'missed' && boundary >= end))
    return down ? { phase: 'opening', at: open } : { phase: 'idle', at: 0 }
  return null
}
export function openingAmount(phase, at) {
  const { open, leave, end } = timeline
  const seconds =
    phase === 'opening'
      ? at - open
      : phase === 'missed'
        ? end - at
        : phase === 'idle'
          ? 0
          : phase === 'leaving'
            ? 2.95 * (1 - (at - leave - 1.29) / 2.76)
            : 3
  return Math.max(0, Math.min(1, seconds / 2.95))
}
