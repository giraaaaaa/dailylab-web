import surfaceShader from './surface.glsl?raw'
import thread from './thread.glsl?raw'
import compose from './compose.glsl?raw'

const triangle = `#version 300 es
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`
const light = `#version 300 es
precision highp float;
in vec3 radiance;
out vec4 color;
void main(){ color=vec4(radiance,1.); }`

export function createSun(canvas) {
  const gl = canvas.getContext('webgl2', { alpha:false, antialias:false, depth:false })
  if (!gl) throw Error('WebGL2 unavailable')
  const release = []
  function program(vertex, fragment) {
    const id = gl.createProgram()
    release.push(() => gl.deleteProgram(id))
    for (const [type, code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader,code)
      gl.compileShader(shader)
      gl.attachShader(id,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(id)
    if (!gl.getProgramParameter(id,gl.LINK_STATUS)) {
      throw Error(gl.getAttachedShaders(id).map(s => gl.getShaderInfoLog(s)).join(' ') + gl.getProgramInfoLog(id))
    }
    const uniforms = new Map()
    return name => {
      if (!name) return gl.useProgram(id)
      if (!uniforms.has(name)) uniforms.set(name,gl.getUniformLocation(id,name))
      return uniforms.get(name)
    }
  }
  const bake = program(triangle,surfaceShader)
  const loop = program(thread,light)
  const blend = program(triangle,compose)
  const fbo = gl.createFramebuffer()
  const [base,fire] = [gl.createTexture(),gl.createTexture()]
  let width, height, camera
  function target(tex) {
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
  }
  function use(prog) {
    prog()
    gl.uniform3f(prog('lens'),camera.c,camera.s,camera.scale)
    gl.uniform2f(prog('res'),width,height)
  }
  function resize(w,h,v) {
    width = canvas.width = w
    height = canvas.height = h
    camera = v
    gl.viewport(0,0,w,h)
    for(const tex of [base,fire]){
      gl.bindTexture(gl.TEXTURE_2D,tex)
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,tex===fire ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    }
    target(base)
    use(bake)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
  function draw(sim, quality=1) {
    const state = sim.state
    function common(prog) {
      use(prog)
      for(const name of ['age','cut','energy','time','heat']) gl.uniform1f(prog(name),state[name])
      gl.uniform2fv(prog('origin'),state.origin)
    }
    const count = Math.round(1430*quality)
    const steps = Math.round(172*Math.sqrt(quality))
    target(fire)
    gl.clear(gl.COLOR_BUFFER_BIT)
    common(loop)
    gl.uniform1f(loop('aspect'),camera.aspect)
    gl.uniform1f(loop('detail'),steps)
    gl.uniform1f(loop('density'),height*camera.scale/805/quality)
    gl.uniform2fv(loop('direction'),state.direction)
    gl.uniform4fv(loop('field[0]'),sim.field)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE)
    gl.uniform1i(loop('pass'),0)
    gl.drawArraysInstanced(gl.LINE_STRIP,0,steps+1,count)
    gl.uniform1i(loop('pass'),1)
    gl.drawArraysInstanced(gl.LINE_STRIP,0,steps+1,Math.floor(count*.14))
    if(state.age<2.1){
      gl.uniform1i(loop('pass'),2)
      gl.drawArraysInstanced(gl.LINES,0,2,Math.floor(3850*quality))
    }
    gl.disable(gl.BLEND)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    common(blend)
    gl.uniform1f(blend('bloom'),Math.max(.85,2.1+Math.log2(height*camera.scale/800)))
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D,base)
    gl.uniform1i(blend('base'),0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D,fire)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.uniform1i(blend('fire'),1)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
  return { resize, draw, dispose() {
    release.forEach(fn => fn())
    gl.deleteTexture(base)
    gl.deleteTexture(fire)
    gl.deleteFramebuffer(fbo)
  } }
}
