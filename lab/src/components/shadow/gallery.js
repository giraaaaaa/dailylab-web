import * as T from 'three'
import { sliceProfiles, sculpture } from './shape'

const PI=Math.PI
const radius=4.19
function shadowTexture(){
  const plate=document.createElement('canvas')
  plate.width=1500;plate.height=880
  const ctx=plate.getContext('2d')
  const texture=new T.CanvasTexture(plate)
  texture.generateMipmaps=false
  texture.minFilter=T.LinearFilter
  const paint=(lines,cos,sin)=>{
    // The support interval of each XZ rectangle projects along the ray.
    // Diffuse only the edges using the same optics for every light angle.
    ctx.clearRect(0,0,1500,880)
    const scale=1500/4.64
    ctx.fillStyle='white'
    for(let i=0;i<lines.length;i++){
      for(const [a,b,c,d] of lines[i]){
        const lo=Math.floor(750+scale*(a*sin-d*cos))
        const hi=Math.ceil(750+scale*(b*sin-c*cos))
        ctx.fillRect(lo,i*2,hi-lo,2)
      }
    }
    texture.needsUpdate=true
  }
  return {texture,paint}
}
const roomVertex=`
 varying vec3 P;
 void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`
const roomFragment=`
 varying vec3 P;
 uniform vec2 sun;
 uniform sampler2D castMap;
 uniform float floorPlane;
 float shade(vec2 uv){
   if(uv.x<=0.01||uv.x>=.99||uv.y<-.02||uv.y>1.02)return 0.;
   vec2 s=vec2(.00086,.0017);
   float a=0.;
   for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
     vec2 n=vec2(float(i),float(j));
     vec2 point=uv+s*n;
     if(point.y>=0.&&point.y<=1.)a+=texture2D(castMap,point).a*(3.-abs(n.x))*(3.-abs(n.y));
   }
   return a/81.;
 }
 void main(){
   vec2 w=P.xz;
   float wall=min(P.x,P.z)+4.19;
   float d=max(P.x,P.z)+4.19;
   float h=max(P.y+1.54,0.);
   float facing=P.x<P.z?sun.x:sun.y;
   float cone=dot(vec2(sun.y,-sun.x),w);
   float rad=length(vec2(cone,P.y)*vec2(.55,.75));
   float ambient=.76+.09*smoothstep(0.,3.,h)-.12*exp(-1.82*d)-.23*exp(-6.*h);
   float direct=pow(max(.0,1.-rad*.27),2.)*facing;
   vec3 col=vec3(.935,.89,.818)*ambient+vec3(.27,.25,.20)*direct;
   col+=vec3(.045,.035,.018)*smoothstep(-.1,1.3,cone*.45+h*.94);
   col-=.023*exp(-abs(mod(d,4.19)-.01)*180.);
   float occluded=shade(vec2(cone/4.64,P.y/2.24)+.5)*smoothstep(.0,.4,-dot(w,sun));
   col=mix(col,vec3(.19,.153,.139)*ambient+.047*direct,occluded*.977);
   if(floorPlane>.5){
     vec2 q=w+sun*.36;
     float r=length(w);
     col=vec3(.898,.85,.774)*(.98-.19*exp(-5.*wall)-.04*exp(-.3*wall));
     col*=1.-.24*exp(-dot(q,q)*.56)-.44*exp(-22.*abs(r-1.03));
     col+=vec3(.10,.025,.005)*exp(-r*r*.3);
     col*=1.-.032*exp(-abs(mod(P.x-P.z+2.,3.)-1.5)*195.);
   }
   float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
   gl_FragColor=vec4(col+(noise-.5)*.029,1.);
 }`

const lacquer=`
 varying vec3 P;
 uniform vec2 sun;
 void main(){
   vec3 n=normalize(cross(dFdx(P),dFdy(P)));
   vec3 l=normalize(vec3(sun.x,1.1,sun.y));
   float key=max(.0,dot(n,l));
   float edge=pow(max(.0,dot(n,normalize(vec3(.28,.82,.41)))),4.);
   float brush=sin(P.y*618.)*.5+.5;
   float gleam=sin(P.z*2.67+P.x*1.93+P.y*4.46)*.5+.5;
   float occlusion=smoothstep(.05,1.8,abs(P.x)+abs(P.z)*.51+P.y*.38+.14);
   vec3 dark=vec3(.51,.032,.009);
   vec3 bright=vec3(1.,.315,.07);
   vec3 c=mix(dark,bright,clamp(key*.9+edge*.32+occlusion*.28+n.y*.26,.0,1.));
   c+=vec3(.074,.038,.01)*brush+vec3(.13,.062,.02)*n.y;
   c+=vec3(.12,.06,.03)*smoothstep(.61,.85,abs(P.z));
   c*=.62+.19*smoothstep(-1.13,.93,P.y)+.28*gleam;
   c+=vec3(.13,.081,.025)*pow(gleam,6.)*key;
   gl_FragColor=vec4(c,1.);
 }`
export function gallery(canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'low-power'})
  const camera=new T.OrthographicCamera(-1,1,1,-1,.1,80)
  const scene=new T.Scene()
  scene.background=new T.Color(0xe7decd)
  const sun={value:new T.Vector2(1,0)}
  const lines=sliceProfiles()
  const cast=shadowTexture()
  const add=(geo,mat,x=0,y=0,z=0)=>{
    const item=new T.Mesh(geo,mat)
    item.position.set(x,y,z)
    scene.add(item)
    return item
  }
  const wall=(isFloor)=>new T.ShaderMaterial({
    vertexShader:roomVertex,fragmentShader:roomFragment,side:T.DoubleSide,
    uniforms:{sun,castMap:{value:cast.texture},floorPlane:{value:isFloor?1:0}}
  })
  const plaster=wall(false)
  add(new T.PlaneGeometry(34,28),plaster,17-radius,12.46,-radius)
  add(new T.PlaneGeometry(34,28),plaster,-radius,12.46,17-radius).rotation.y=PI/2
  add(new T.PlaneGeometry(34,34),wall(true),17-radius,-1.54,17-radius).rotation.x=-PI/2
  add(sculpture(lines),new T.ShaderMaterial({vertexShader:roomVertex,fragmentShader:lacquer,side:T.DoubleSide,uniforms:{sun}}))
  const material=new T.MeshStandardMaterial({color:0xfbf6eb,roughness:.7})
  add(new T.CylinderGeometry(1.06,1.06,.39,100),material,0,-1.315,0)
  add(new T.CylinderGeometry(.985,.985,.04,96),new T.MeshStandardMaterial({color:0x8c7864}),0,-1.52,0)
  scene.add(new T.HemisphereLight(0xfffafa,0xe9bda8,1.55))
  const key=new T.DirectionalLight(0xfff7e1,2.2)
  scene.add(key)
  let width,height
  function draw(t){
    const ar=width/height
    const a=PI*.5*t
    const cos=Math.cos(a),sin=Math.sin(a)
    sun.value.set(cos,sin)
    key.position.set(cos,1.8,sin)
    cast.paint(lines,cos,sin)
    const portrait=1-T.MathUtils.smoothstep(ar,.66,1.17)
    const side=1-2*t
    const yaw=PI/4-side*(.048+.59*portrait-(1.-portrait)*t*.145)
    const tilt=.164+.593*portrait
    const len=Math.max(4.42,(6.91-2.73*portrait+.31*t)/ar)
    const cx=-(1.24+.34*t)*side*(1-.88*portrait)
    const cy=.158+1.00*portrait-(ar<1.33?.36:0.)
    camera.left=cx-ar*len/2;camera.right=cx+ar*len/2
    camera.top=cy+len/2;camera.bottom=cy-len/2
    camera.position.set(Math.cos(yaw)*Math.cos(tilt),Math.sin(tilt),Math.sin(yaw)*Math.cos(tilt)).multiplyScalar(16)
    camera.lookAt(0,0,0)
    camera.updateProjectionMatrix()
    renderer.render(scene,camera)
  }
  function resize(){
    width=Math.max(1,canvas.clientWidth)
    height=Math.max(1,canvas.clientHeight)
    renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(3000000/width/height)))
    renderer.setSize(width,height,false)
  }
  resize()
  function dispose(){
    scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
    cast.texture.dispose()
    const gl=renderer.getContext()
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false)
    renderer.dispose()
  }
  return {draw,resize,dispose}
}
