const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const N = 64
export function view(aspect) {
  const tilt = clamp((1.12 - aspect) * 3, 0, 1)
  const angle = -1.12 * tilt
  const scale = Math.min(1, aspect / (1.17 - .31 * tilt), .95 - .24 * tilt)
  return { aspect, scale, c: Math.cos(angle), s: Math.sin(angle) }
}

export function world(v, x, y) {
  const a = (x * 2 - 1) * v.aspect / v.scale
  const b = (1 - y * 2) / v.scale
  return [a * v.c + b * v.s, b * v.c - a * v.s]
}

export function surface(x) {
  return Math.sqrt(2.875 ** 2 - (x + .77) ** 2) - 2.95
}

export function spine(t) {
  const h = Math.sin(t * Math.PI)
  const u = .5 - .5 * Math.cos(t * Math.PI)
  return [-1.08 + 1.69 * u + .12 * h, surface(-1.08) * (1-u) + surface(.61) * u + .976 * h]
}

// The two ends stay pinned. Each node stores displacement and a travelling heat pulse.
export function magneticLoop() {
  const field = new Float32Array(4 * (N+1))
  const velocity = new Float32Array(field.length)
  const rest = Array.from({length:N+1}, (_, i) => spine(i/N))
  let hand = null, age = 10, time = 0, cut = .5, energy = 0, heat = 0
  let origin = [0,0], direction = [0,1], pulse = .5, since = 10
  function press(x, y, clock) {
    let nearest = Infinity, at = 0
    for (let i = 5; i <= N-5; i++) {
      const dx = rest[i][0] + field[i*4] - x
      const dy = rest[i][1] + field[i*4+1] - y
      if (dx*dx+dy*dy < nearest) {
        at = i
        nearest = dx*dx+dy*dy
      }
    }
    pulse = at/N
    since = 0
    hand = { at, x, y, startX:x, startY:y, reach:0, history:[[x,y,clock]] }
  }
  function move(x, y, clock) {
    if (!hand) return
    const { history, startX, startY } = hand
    hand.x = x
    hand.y = y
    hand.reach = Math.max(hand.reach, Math.hypot(x-startX,y-startY))
    while (history.length > 1 && history[1][2] <= clock-.11) history.shift()
    // A held pointer generates no events. Ignore that idle time before a flick.
    if (history.length === 1) history[0][2] = Math.max(history[0][2], clock-.11)
    history.push([x,y,clock])
  }
  function release(clock, cancel=false) {
    if (!hand) return false
    const { at, x, y, reach, history } = hand
    move(x,y,clock)
    hand = null
    const [a,b,start] = history[0]
    const dx = x-a, dy = y-b
    const distance = Math.hypot(dx,dy)
    const speed = distance / Math.max(.035,clock-start)
    pulse = at/N
    since = 0
    if (cancel || reach < .135 || distance < .092 || speed < 1.32) {
      for (let j=1;j<N;j++) velocity[j*4+1] += (reach < .08 ? 2 : .52) * Math.exp(-(((at-j)/4)**2))
      return false
    }
    age = 0
    cut = pulse
    energy = clamp(.53 + speed*.085,.62,1.36)
    direction = [dx/distance, dy/distance]
    origin = [0,1].map(k => rest[at][k]+field[at*4+k])
    return true
  }

  function integrate(dt) {
    time += dt
    age += dt
    since += dt
    heat *= Math.exp(-dt*4)
    const target = hand ? [hand.x-rest[hand.at][0],hand.y-rest[hand.at][1]] : [0,0]
    for (let i=1;i<N;i++) {
      const k = i*4
      const d = i/N - pulse
      const follow = hand ? Math.exp(-d*d*37) : 0
      const weight = 1 - Math.exp(-Math.min(i,N-i)*.43)
      for (let j=0;j<2;j++) {
        const idx = k+j
        const u = field[idx]
        const tension = field[idx+4]+field[idx-4]-2*u
        const strength = 2050*follow*follow
        const force = 1750*tension - 65*u + strength*(target[j]*weight*(.55+.45*follow)-u)
        velocity[idx] = (velocity[idx]+dt*force)/(1+dt*(5.1+72*follow))
      }
      field[k+2] = Math.exp(-((Math.abs(d)-since*.91)**2)*490-2.5*since) + follow
      field[k+3] = Math.min(1,Math.hypot(velocity[k],velocity[k+1])*.24)
      heat = Math.max(heat,field[k+3],follow*Math.min(1,Math.hypot(field[k],field[k+1])))
    }
    for (let i=4;i<N*4;i+=4) {
      field[i] += dt*velocity[i]
      field[i+1] += dt*velocity[i+1]
      const x = clamp(rest[i/4][0]+field[i],-3.5,2)
      field[i+1] = Math.max(field[i+1],surface(x)-rest[i/4][1]+.01)
    }
  }
  return {
    press, move, release, field,
    advance(dt) {
      const count = Math.ceil(dt*150)
      for(let i=0;i<count;i++) integrate(dt/count)
    },
    get state() { return { time, age, cut, direction, energy, origin, heat, held:!!hand, since, pulse } },
  }
}
// Keyboard shortcuts inject pointer positions. Both gestures use release() unchanged.
export function gesture(sim, fast, flip = 1) {
  let t = 0
  const [x,y] = spine(flip>0 ? .345 : .665)
  sim.press(x,y,t)
  return dt => {
    t = Math.min(t+dt,fast ? .94 : 1.32)
    const hold = Math.min(1,t/.84)
    const pull = hold*hold*(3-2*hold)
    const flick = fast ? Math.max(0,(t-.79)/.15)**2 : 0
    sim.move(x+flip*(.64*pull+.43*flick),y-.38*pull+.20*flick,t)
    if (t < (fast ? .94 : 1.32)) return 'moving'
    return sim.release(t) ? 'burst' : 'return'
  }
}
