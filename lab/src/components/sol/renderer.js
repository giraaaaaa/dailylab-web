import sparks from './sparks.glsl?raw'
import tile from './tile.glsl?raw'
import disc from './disc.glsl?raw'

export function telescope(canvas) {
  const gl = canvas.getContext('webgl2', { alpha:false, depth:false, antialias:false })
  if (!gl) throw Error('WebGL2 unavailable')
  function compile(code, customVertex) {
    const program = gl.createProgram()
    const vertex = `#version 300 es
    void main(){
      vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(p*2.-1.,0.,1.);
    }`
    for (const [type,src] of [[gl.VERTEX_SHADER,customVertex || vertex],[gl.FRAGMENT_SHADER,code]]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader,src)
      gl.compileShader(shader)
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
      const log=gl.getAttachedShaders(program).map(s=>gl.getShaderInfoLog(s)).join(' ')
      throw Error(log+gl.getProgramInfoLog(program))
    }
    return program
  }
  const bake=compile(tile), sun=compile(disc)
  const noise=gl.createTexture()
  gl.bindTexture(gl.TEXTURE_3D,noise)
  gl.texStorage3D(gl.TEXTURE_3D,1,gl.RGBA8,128,128,128)
  gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_3D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
  const target=gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER,target)
  gl.useProgram(bake)
  gl.viewport(0,0,128,128)
  const layer=gl.getUniformLocation(bake,'layer')
  for(let i=0;i<128;i++){
    gl.framebufferTextureLayer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,noise,0,i)
    gl.uniform1f(layer,i)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  gl.deleteFramebuffer(target)
  gl.deleteProgram(bake)
  const particles=compile(`#version 300 es
    precision highp float;
    in vec3 light;
    out vec4 color;
    void main(){color=vec4(light,1.);}`,sparks)
  function locations(program){
    const loc = {}
    const count=gl.getProgramParameter(program,gl.ACTIVE_UNIFORMS)
    for(let i=0;i<count;i++){
      const key=gl.getActiveUniform(program,i).name
      loc[key]=gl.getUniformLocation(program,key)
    }
    return loc
  }
  const surface=locations(sun), debris=locations(particles)
  function upload(program,loc,state){
    gl.useProgram(program)
    gl.uniform2f(loc.res,canvas.width,canvas.height)
    for(const key of Object.keys(state)){
      if (key in loc && typeof state[key]==='number') gl.uniform1f(loc[key],state[key])
    }
    gl.uniform2fv(loc.offset,state.offset)
    gl.uniform3fv(loc.launch,state.launch)
  }
  return {
    resize(w,h) {
      canvas.width=w
      canvas.height=h
      gl.viewport(0,0,w,h)
    },
    draw(state) {
      upload(sun,surface,state)
      gl.uniform4fv(surface['sites[0]'],state.sites)
      gl.drawArrays(gl.TRIANGLES,0,3)
      const {collapse,eruption}=state
      if((collapse<0 && eruption>.64 && eruption<9.6) ||
        (collapse>1.78 && collapse<14.66)){
        upload(particles,debris,state)
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE,gl.ONE)
        gl.drawArrays(gl.LINES,0,collapse>0 ? 34000 : 25600)
        gl.disable(gl.BLEND)
      }
    },
    dispose() {
      gl.deleteTexture(noise)
      gl.deleteProgram(particles)
      gl.deleteProgram(sun)
    },
  }
}
