(() => {
'use strict'
// One parameter along a fibre, one around the bundle. The same surface
// carries the highlights, so the wave and the tunnel share a silhouette.
const field = `#version 300 es
precision highp float;
uniform vec4 frame; // progress, time, aspect, pixel height
uniform vec3 mouse;
uniform float quality;
out vec3 rgb;
out vec2 streak;
const float TAU=6.2831853;
float hash(float x) {
  vec3 p=fract(x*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
vec3 spectrum(float t){
  vec3 c=mix(vec3(1.,.54,.065),vec3(1.,.068,.009),smoothstep(.04,.30,t));
  c=mix(c,vec3(1.,.018,.31),smoothstep(.27,.48,t));
  c=mix(c,vec3(.35,.039,1.),smoothstep(.48,.68,t));
  c=mix(c,vec3(.025,.22,1.),smoothstep(.64,.81,t));
  return mix(c,vec3(.02,.90,1.),smoothstep(.77,.99,t));
}
#ifdef SPARK
layout(location=0) in vec4 particle;
#else
uniform vec2 grid;
#endif
void main(){
  float p=frame.x, clock=frame.y, aspect=frame.z;
  float portrait=1.-smoothstep(.52,1.32,aspect);
  float tunnel=smoothstep(.064,.388,p);
  float crush=smoothstep(.46,.558,p);
  float boom=smoothstep(.54,.68,p);
  float phase=p*7.1;
  float drift=sin(clock*.41)*.23+sin(clock*.26)*.12;
  vec2 fit=vec2(min(1.,1./aspect),min(1.,aspect));
  vec2 full=vec2(max(1.,1./aspect),max(1.,aspect));
  #ifdef SPARK
    float seed=particle.z, row=particle.w, extra=hash(seed*710.);
    float t=fract(extra+.031*clock);
  #else
    float seed=hash(float(gl_InstanceID)+17.);
    float row=float(gl_InstanceID)/grid.x;
    float t=float(gl_VertexID)/grid.y;
  #endif
  float a=row*TAU, x=2.*t-1.;
  float b=a+.32*sin(3.*a+drift)+.38*phase+.13*clock;
  float f=phase+drift;
  float y=.268*sin(x*3.4+f+.69)+.3*cos(x*4.3+b+f)
          +.118*sin(x*6.1-b*2.-f*1.6)+.055*sin(x*7.+2.*b+2.*f)
          +.022*sin(4.*a+seed*.18+clock*.34)-.13*x;
  vec2 wave=vec2(1.13*x,y*mix(1.,.78,portrait)-.238);
  // Keep the crest clear of the wordmark even as the phase drifts.
  float ceiling=.32+.022*portrait;
  wave.y-=smoothstep(ceiling-.06,ceiling+.075,wave.y)*(wave.y-ceiling+.034)*.79*(1.-smoothstep(.0,.12,p));
  wave.y+=.17*smoothstep(0.,.26,p);
  wave*=1.+vec2(.25,.8)*sin(3.14159*tunnel);
  float theta=a+.245*sin(4.*a+2.2*t)+4.35*log(.115+t)+phase*1.82+
              .17*sin(8.*t+3.*a+drift)+.19*clock;
  float r=(.044+2.15*t*t*t)*(1.+.148*sin(3.*theta+4.*t-drift)+.115*cos(5.*theta-7.*t+phase));
  vec2 core=vec2(.125*sin(phase+4.*t),.13*cos(phase+6.*t))*(1.-t);
  vec2 cone=(r*vec2(cos(theta),sin(theta))+core)*full;
  vec2 pos=mix(wave,cone,tunnel);
  float hue=mix(t+.063*sin(a*2.+phase),.495+.48*sin(a+1.3*t+phase),tunnel);
  vec3 ink=spectrum(hue);
  float rot=crush*(1.12+.68*t);
  pos=mat2(cos(rot),sin(rot),-sin(rot),cos(rot))*pos*(1.-crush*.98);
  vec2 offset=(pos-mouse.xy)/fit;
  float proximity=mouse.z*exp(-dot(offset,offset)*6.)*(1.-crush);
  pos+=fit*proximity*(.38*offset+vec2(.05*cos(b),.16*sin(a*2.+x*3.)));
  ink+=vec3(.18,.13,.22)*proximity;
  float spec=pow(.5+.5*cos(12.*t+a*2.+phase-1.65*clock),12.);
  float light=.147+.73*pow(seed,5.)+.14*spec;
  float feather=mix(1.,smoothstep(0.,.146,t)*smoothstep(0.,.146,1.-t),smoothstep(.024,.21,tunnel)*(1.-smoothstep(.79,1.,tunnel)));
  float mist=feather*mix(1.,.32+.68*smoothstep(.05,.51,t),tunnel);
  #ifndef SPARK
    float exposure=(.29+.56*tunnel)*clamp(frame.w/980.,.62,1.6)/quality;
    rgb=(ink+.03*spec)*light*mist*exposure*(1.-smoothstep(.514,.565,p));
    streak=vec2(0.);
  #else
    // A luminous shell moving past the lens. Projecting with depth
    // separates near fast trails from slow points behind the shock.
    float fire=smoothstep(.535+.043*extra,.684+.044*extra,p);
    float depth=seed*2.-1.;
    float angle=a+fire*.68+drift;
    vec2 dir=vec2(cos(angle),sin(angle));
    float distanceFromCore=fire*(.012+2.06*pow(extra,1.54))*sqrt(1.-depth*depth);
    float lens=1./(1.-.84*depth*fire);
    vec2 burst=dir*distanceFromCore*lens*fit;
    burst+=dir*fit*.038*fire*fire;
    burst+=fit*fire*.06*vec2(sin(clock+87.*seed),cos(clock*.6+21.*extra));
    float lift=smoothstep(.505,.556,p);
    pos=mix(pos,burst,lift);
    float order=particle.x*.5+.5;
    float settle=smoothstep(.656+.111*order+.065*seed,.856+.067*order+.07*seed,p);
    vec2 goal=particle.xy*vec2(.79,.79*aspect)*min(1.,2.6/aspect);
    vec2 d=(goal-mouse.xy)/fit;
    float pull=mouse.z*exp(-dot(d,d)*14.);
    goal+=fit*pull*(.32*d+vec2(.013*sin(a),.019*cos(a)));
    float sweep=sin(settle*3.14159);
    pos=mix(pos,goal,settle)+sweep*fit*vec2(-dir.y,dir.x)*(.12+.65*seed);
    // Release the very same letter particles into the incoming gold surface.
    float release=smoothstep(1.035+.05*seed,1.165+.065*extra,p);
    pos+=release*(.8+extra)*fit*vec2(.5*dir.x,dir.y+.48)
         +release*goal*.42;
    ink=mix(ink,vec3(1.,.43,.04),release);
    float twinkle=.68+.32*sin(17.*a+clock*1.8);
    float spark=pow(seed,12.)*twinkle;
    float roll=smoothstep(.53,.61,p)*(1.-smoothstep(.669,.824,p));
    float px=clamp(min(frame.w*aspect/1350.,frame.w/720.),.48,2.3);
    float size=mix(1.1+2.35*spark,1.36+min(lens,3.)*(.38+1.75*spark),lift);
    size=mix(size,2.8+1.32*spark,settle);
    float tail=roll*max(.0,depth)*(.31+extra)*1.08;
    streak=dir*min(tail,.96);
    gl_PointSize=max(1.25,px*size)*(1.+tail*5.3+(.39+.36*spark)*lift*(1.-settle));
    float flash=.22*pow(twinkle,7.)+.22*spark;
    float energy=mix(.032+.43*spark,.59+.85*spark+.34*flash,smoothstep(.52,.616,p));
    energy=mix(energy,1.03+flash,settle);
    vec3 glow=mix(ink,spectrum(.5+.49*sin(a+1.4)),lift);
    glow=mix(glow,spectrum(order)+.065+.24*pull,settle);
    glow=mix(glow,vec3(1.,.45,.035),release);
    rgb=energy*(glow+flash*vec3(.42,.5,.62)+.085*lift*(1.-settle))*(1.-.84*smoothstep(.48,.552,p)*(1.-boom));
  #endif
  gl_Position=vec4(pos,0.,1.);
}`;

const light = `#version 300 es
precision highp float;
in vec3 rgb;
in vec2 streak;
out vec4 color;
void main(){
  vec3 c=rgb;
  #ifdef SPARK
    vec2 q=gl_PointCoord-.5;
    q.y=-q.y;
    q+=vec2(streak.y,-streak.x)*dot(q,vec2(streak.y,-streak.x))*7.;
    c*=exp(-15.*dot(q,q));
  #endif
  color=vec4(c,1.);
}`;

const screen = `#version 300 es
out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`;

const composite = `#version 300 es
precision highp float;
in vec2 uv;
uniform sampler2D source;
uniform vec4 frame;
out vec4 color;
void main(){
  float p=frame.x;
  vec2 c=uv*2.-1.;
  c.x*=frame.z;
  float r=length(c);
  float level=clamp(log2(frame.w/780.),-.7,1.);
  vec3 ink=textureLod(source,uv,0.).rgb;
  vec3 nearGlow=textureLod(source,uv,2.3+level).rgb;
  vec3 haze=textureLod(source,uv,4.8+level).rgb;
  vec3 farGlow=textureLod(source,uv,6.5+level).rgb;
  vec3 radiance=ink+.54*nearGlow+.63*haze+.58*farGlow;
  float flash=exp(-pow(abs(p-.556)*50.,2.));
  float radius=max(0.,p-.543)*11.;
  float shock=exp(-abs(r-radius)*24.)*(1.-smoothstep(.55,.67,p))*smoothstep(.54,.568,p);
  radiance+=vec3(.76,.56,1.)*(flash*(.21/(.018+4.*r*r)+.75*exp(-abs(c.y)*156.-abs(c.x)*2.))+shock*.73);
  float star=smoothstep(.56,.624,p)*(1.-smoothstep(.648,.815,p));
  radiance+=star*vec3(.27,.175,.4)*(exp(-r*4.)+.056/(r*r+.018)+.72*exp(-abs(c.y)*142.-abs(c.x)*2.7));
  vec3 col=1.-exp(-radiance*1.29);
  col+=.024*pow(max(0.,1.-.45*r),3.)*vec3(.4,.34,1.);
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
  color=vec4(col+vec3(.011,.01,.027)+.009*(grain-.5),1.);
}`;
function makeType(){
  const el=document.createElement('canvas')
  el.width=1200
  el.height=300
  const ctx=el.getContext('2d')
  ctx.font='900 246px Weave, Arial, sans-serif'
  ctx.textAlign='center'
  ctx.fillText('Daily Lab',600,225,1170)
  const data=ctx.getImageData(0,0,1200,300).data
  let seed=71
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const points=[]
  for(let y=0;y<300;y+=2)for(let x=0;x<1200;x+=2){
    if(data[(y*1200+x)*4+3]<125)continue
    points.push((x+2*random()-600)/600,(150-y-2*random())/600,random(),random())
  }
  return new Float32Array(points)
}

function renderer(gl){
  function shader(type,src){
    const s=gl.createShader(type)
    gl.shaderSource(s,src)
    gl.compileShader(s)
    if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
    return s
  }
  function program(vertex,fragment,particles=false){
    const define=src=>particles?src.replace('\n','\n#define SPARK\n'):src
    const pr=gl.createProgram()
    for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const s=shader(kind,define(src))
      gl.attachShader(pr,s)
      gl.deleteShader(s)
    }
    gl.linkProgram(pr)
    if(!gl.getProgramParameter(pr,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(pr))
    const loc=name=>gl.getUniformLocation(pr,name)
    return {pr,frame:loc('frame'),mouse:loc('mouse'),grid:loc('grid'),quality:loc('quality')}
  }
  const wave=program(field,light)
  const dust=program(field,light,true)
  const finish=program(screen,composite)
  const vertices=makeType()
  const vao=gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0,4,gl.FLOAT,false,0,0)
  gl.bindVertexArray(null)
  const fbo=gl.createFramebuffer()
  let tex,width,height,lines,steps
  function resize(w,h,scale){
    const ratio=Math.min(2,devicePixelRatio,Math.sqrt(2730000/(w*h)))*scale
    width=gl.canvas.width=Math.round(w*ratio)
    height=gl.canvas.height=Math.round(h*ratio)
    lines=Math.round((w<700?700:1080)*scale)
    steps=Math.round((w<700?166:248)*scale)
    gl.viewport(0,0,width,height)
    if(tex)gl.deleteTexture(tex)
    tex=gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,tex)
    gl.texStorage2D(gl.TEXTURE_2D,1+Math.floor(Math.log2(Math.max(width,height))),gl.RGBA8,width,height)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete color buffer')
  }
  gl.disable(gl.DEPTH_TEST)
  gl.blendFunc(gl.ONE,gl.ONE)
  function draw(p,time,cursor){
    const bind=pass=>{
      gl.useProgram(pass.pr)
      gl.uniform4f(pass.frame,p,time,width/height,height)
      if(pass.mouse)gl.uniform3fv(pass.mouse,cursor)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,fbo)
    gl.bindTexture(gl.TEXTURE_2D,null)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    if(p<.565){
      bind(wave)
      gl.uniform2f(wave.grid,lines,steps)
      gl.uniform1f(wave.quality,lines/1080)
      gl.drawArraysInstanced(gl.LINE_STRIP,0,steps+1,lines)
    }
    bind(dust)
    gl.bindVertexArray(vao)
    gl.drawArrays(gl.POINTS,0,vertices.length/4)
    gl.bindVertexArray(null)
    gl.disable(gl.BLEND)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.bindTexture(gl.TEXTURE_2D,tex)
    gl.generateMipmap(gl.TEXTURE_2D)
    bind(finish)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
  return {draw,resize}
}
const canvas=document.querySelector('canvas')
const heading=document.querySelector('h1')
const nav=Array.from(document.querySelectorAll('footer nav button'))
const pause=document.querySelector('.pause')
const jump=document.querySelector('.jump')
const media=matchMedia('(prefers-reduced-motion: reduce)')
const marks=[0,.418,.655,1]
const smooth=(a,b,x)=>{
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
let previousFade=-1,engine,request=0,paused=media.matches,active=-1,atEnd=false
let phase=0,clock=0,last=0,quality=1,slow=0
const cursor=new Float32Array(3),destination=[0,0,0]
const stage=document.querySelector('.stage')
let tour,range=1
const scrollPhase=()=>Math.max(0,scrollY/range)+(engine?0:1)
function paint(p,time,point){
  const fade=smooth(.015,.16,p)
  if(fade!==previousFade){
    heading.style.opacity=1-fade
    heading.style.transform='translate(-50%,'+(-50-44*fade)+'%) scale('+(1+.12*fade)+')'
    previousFade=fade
  }
  engine.draw(p,time,point)
  const index=p<.24?0:p<.544?1:p<.835?2:3
  if(index!==active){
    active=index
    nav.forEach((button,i)=>{
      if(i===index)button.setAttribute('aria-current','step')
      else button.removeAttribute('aria-current')
    })
  }
  if(atEnd!==(p>.98)){
    atEnd=p>.98
    jump.setAttribute('aria-label',atEnd?'프로젝트 보기':'다음 장면')
    jump.querySelector('span').textContent=atEnd?'PROJECTS':'SCROLL'
  }
}
function wake(){
  if(!request&&tour&&!document.hidden)request=requestAnimationFrame(tick)
}
function tick(now){
  request=0
  if(!innerWidth||!innerHeight)return
  const gap=now-last
  const target=scrollPhase()
  const dt=Math.min(52,gap)
  const scrolling=Math.abs(target-phase)>.00012
  let moving=false
  if(!paused){
    const ease=1-Math.exp(-Math.min(20,dt)/95)
    cursor.forEach((v,i)=>{
      cursor[i]+=(destination[i]-v)*ease
      if(Math.abs(destination[i]-cursor[i])>.002)moving=true
    })
    if(!scrolling&&!moving&&gap<30&&last>0){wake();return}
    clock+=dt/1000
    // Reduce the strand count and framebuffer only after sustained slow frames.
    slow=gap>46&&gap<180?slow+1:Math.max(0,slow-1)
    if(engine&&phase<1.28&&slow>24&&quality>.74){
      quality*=.84
      slow=0
      engine.resize(innerWidth,innerHeight,quality)
    }
  }
  last=now
  phase=scrolling&&!paused?phase+(target-phase)*(1-Math.exp(-dt/65)):target
  const reduced=paused&&media.matches
  const at=reduced?marks[phase<.22?0:phase<.54?1:phase<.83?2:3]:phase
  if(!engine){
    heading.style.opacity=1-smooth(1,1.17,phase)
  }else if(phase<1.28)paint(at,clock,cursor)
  else if(previousFade!==1){heading.style.opacity=0;previousFade=1}
  tour.draw(phase,clock,cursor,dt,paused,reduced)
  if(!paused)wake()
}
function resize(event){
  if(!tour||!innerWidth||!innerHeight)return
  const previous=range
  range=engine?document.querySelector(".stops").offsetTop:(document.documentElement.scrollHeight-innerHeight)*4.5/6.38
  if(event?.type==='resize' && previous>1 && range!==previous){
    scrollTo({top:Math.max(0,phase-(engine?0:1))*range,behavior:'instant'})
  }
  engine?.resize(innerWidth,innerHeight,quality)
  last=0
  wake()
}
function setPaused(value){
  paused=value
  pause.classList.toggle('paused',paused)
  pause.setAttribute('aria-label',paused?'자동 움직임 재생':'자동 움직임 멈추기')
  if(paused&&media.matches){cursor.fill(0);destination.fill(0)}
  wake()
}
function seek(p){
  scrollTo({top:(p-(engine?0:1))*range,behavior:paused?'instant':'smooth'})
}
nav.forEach((button,i)=>button.addEventListener('click',()=>seek(marks[i])))
document.querySelector('.emblem').addEventListener('click',e=>{e.preventDefault();seek(0)})
jump.addEventListener('click',()=>{
  if(!engine||atEnd) tour.go(0)
  else seek(paused&&media.matches?marks[active+1]:(marks.find(v=>v>phase+.025)??1))
})
stage.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]')
  if(!link || e.defaultPrevented || e.metaKey || e.ctrlKey)return
  const target=tour?document.querySelector(link.hash):document.querySelector('.pocket')
  if(!target)return
  e.preventDefault()
  target.scrollIntoView({behavior:paused?'instant':'smooth'})
})
pause.addEventListener('click',()=>setPaused(!paused))
media.addEventListener('change',()=>setPaused(media.matches))
window.addEventListener('pointermove',e=>{
  if(paused||e.pointerType==='touch')return
  destination[0]=2*e.clientX/innerWidth-1
  destination[1]=1-2*e.clientY/innerHeight
  destination[2]=1
},{passive:true})
document.documentElement.addEventListener('pointerleave',()=>{destination[2]=0})
window.addEventListener('scroll',wake,{passive:true})
window.addEventListener('resize',resize)
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){cancelAnimationFrame(request);request=0}
  else {last=performance.now();wake()}
})
function init(){
  // A newly opened or restored tab can briefly have a zero-size viewport.
  if(!innerWidth||!innerHeight){
    window.addEventListener('resize',init,{once:true})
    return
  }
  const restoring=!!tour
  const y=scrollPhase()
  try{
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false})
    engine=gl&&!gl.isContextLost()?renderer(gl):null
  }catch(e){console.warn(e);engine=null}
  tour ??= createTour(stage,seek)
  document.documentElement.classList.add('live')
  document.documentElement.classList.toggle('poster',!engine)
  previousFade=-1
  resize()
  if(restoring){
    scrollTo({top:Math.max(0,y-(engine?0:1))*range,behavior:'instant'})
  }else if(location.hash){
    const anchor=document.getElementById(location.hash.slice(1))
    if(anchor?.parentElement.classList.contains('stops'))anchor.scrollIntoView()
  }
  phase=scrollPhase()
  setPaused(paused)
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();init()})
canvas.addEventListener('webglcontextrestored',init)
document.fonts.load('900 246px Weave','Daily Lab').then(init,init)
})()
