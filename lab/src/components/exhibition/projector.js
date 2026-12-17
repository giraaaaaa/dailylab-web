import fragment from './lens.glsl?raw'

const vertex = `#version 300 es
out vec2 uv;
void main(){
  vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(2.*q-1.,0.,1.);
  uv=vec2(q.x,1.-q.y);
}`

// The CSS fallback uses these same camera positions. Units are viewport fractions.
export function framing(id, aspect) {
  const portrait = aspect <= 0.88
  const square = Math.max(0, Math.min(1, (1.56 - aspect) / 0.64))
  // [film aspect, focus X and Y, view width, source X and Y]
  const crops = portrait
    ? {
        sol: [1.2, 0.63, 0.279, Math.min(1.53, 0.842 / aspect), 0.5967, 0.565],
        horizon: [1.6, 0.53, 0.295, Math.min(2.15, 1.18 / aspect)],
        sounding: [1.6, 0.47, 0.31, Math.min(2.16, 1.36 / aspect), 0.356, 0.45],
        glass: [1.6, 0.5, 0.292, 1.384],
        city: [16 / 9, 0.5, 0.28, Math.max(1.38, 1.62 / aspect)],
      }
    : {
        sol: [1.2, 0.8 + 0.08 * square, 0.527, 1.018 + 0.25 * square, 0.5967, 0.565],
        horizon: [1.6, 0.754, 0.49, 1.14 + 0.16 * square],
        sounding: [1.6, 0.59, 0.49, Math.max(1.18, 1.99 / aspect), 0.39, 0.45],
        glass: [1.6, 0.726, 0.49, 0.816],
        city: [16 / 9, 0.55, 0.437, Math.max(1.37, 2.35 / aspect)],
      }
  const [ratio, x, y, w, cx = 0.5, cy = 0.5] = crops[id]
  const h = (w * aspect) / ratio
  return { rect: [x - w * cx, y - h * cy, w, h], focus: [x, y] }
}

export function projector(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha: false,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, src)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  gl.useProgram(program)
  const uniform = (name) => gl.getUniformLocation(program, name)
  const loc = Object.fromEntries(
    ['res', 'progress', 'focus', 'pointer', 'time', 'tint', 'sky', 'first', 'second'].map((name) => [
      name,
      uniform(name),
    ]),
  )
  const slots = ['outgoing', 'incoming'].map((name, i) => {
    gl.uniform1i(uniform(name), i)
    const tex = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    return { tex }
  })
  function bind(unit, frame) {
    const slot = slots[unit]
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, slot.tex)
    if (!frame) return
    const stamp = frame.currentTime
    if (slot.frame === frame && stamp === slot.stamp) return
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, frame)
    slot.frame = frame
    slot.stamp = stamp
  }
  return {
    resize(w, h) {
      const scale = Math.min(window.devicePixelRatio, 2, Math.sqrt(2250000 / (w * h)))
      canvas.width = Math.round(w * scale)
      canvas.height = Math.round(h * scale)
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(loc.res, w, h)
    },
    draw(a, b, t, pointer, time) {
      if (!a.source || (t > 0 && !b.source)) return false
      bind(0, a.source)
      if (t > 0) bind(1, b.source)
      gl.uniform4fv(loc.first, a.rect)
      gl.uniform4fv(loc.second, b.rect)
      gl.uniform1f(loc.progress, t)
      gl.uniform2fv(
        loc.focus,
        a.focus.map((x, i) => x + (b.focus[i] - x) * t),
      )
      gl.uniform2fv(loc.pointer, pointer)
      gl.uniform3fv(loc.tint, a.tint)
      gl.uniform1f(loc.sky, a.sky + (b.sky - a.sky) * t)
      gl.uniform1f(loc.time, time)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      return true
    },
    dispose() {
      for (const { tex } of slots) gl.deleteTexture(tex)
      gl.deleteProgram(program)
    },
  }
}
