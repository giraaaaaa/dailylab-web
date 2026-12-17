export const clamp = (x) => Math.max(0, Math.min(1, x))
export function ease(a, b, x) {
  const u = clamp((x - a) / (b - a))
  return u * u * (3 - 2 * u)
}

export function newTrip() {
  return { open: 0, backwash: 0, elapsed: 0, held: false, leave: 0, phase: 'idle', startZ: 0 }
}

// The water and the whale run on separate clocks. Letting go never reverses the animal.
export function travel(s) {
  if (s.phase === 'leaving' || s.phase === 'missed') {
    return s.startZ - (s.phase === 'missed' ? 13 : 1) * s.leave - 5 * s.leave ** 2
  }
  return 34 * (1 - ease(1.14, 5, s.elapsed))
}
export function hold(s, down) {
  if (s.held === down) return
  s.held = down
  if (down && (s.phase === 'idle' || (s.phase === 'missed' && travel(s) > 20))) {
    Object.assign(s, newTrip(), {
      held: true,
      phase: 'opening',
      open: s.open,
      backwash: s.backwash,
      elapsed: s.open * 2.95,
    })
  }
  if (!down && (s.phase === 'opening' || s.phase === 'arrived')) {
    s.startZ = travel(s)
    s.leave = 0
    s.phase = s.phase === 'arrived' ? 'leaving' : 'missed'
  }
}
export function step(s, dt) {
  if (s.phase === 'idle') return
  s.backwash += ((s.held ? 0 : 1) - s.backwash) * (1 - Math.exp(-dt * 5))
  if (s.phase === 'opening' || s.phase === 'arrived') {
    s.elapsed += dt
    s.open = clamp(s.open + dt / 2.95)
    if (s.elapsed >= 5) s.phase = 'arrived'
  } else {
    s.leave += dt
    if (s.held) s.open = clamp(s.open + dt / 2.95)
    else if (s.leave > (s.phase === 'leaving' ? 1.29 : s.elapsed > 2 ? 0.49 : 0)) {
      s.open = clamp(s.open - dt / 2.76)
    }
    if (!s.open || (s.held && travel(s) < -47)) {
      const { held, open } = s
      Object.assign(s, newTrip(), {
        open,
        held,
        backwash: held ? s.backwash : 0,
        phase: held ? 'opening' : 'idle',
      })
    }
  }
}
