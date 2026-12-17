import{r as P,j as _}from"./index-BqFW0_lU.js";import{R as C}from"./Room-LdkHhi1b.js";import{u as B}from"./sound-7WMsE5id.js";import"./rooms-BF5JmXqa.js";const G=`#version 300 es
precision highp float;
out vec4 color;
uniform vec2 res;
uniform vec3 lens;
const float pi=3.14159265;
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float n(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float fb(vec2 p){
 float f=0.,w=.53;
 for(int i=0;i<7;i++){f+=n(p)*w;p=rot(.56)*p*2.12+14.;w*=.51;}
 return f;
}
float bell(float x){return exp(-x*x);}
float stars(vec2 q){
 vec2 i=floor(q); vec2 f=fract(q)-.5;
 float t=hash(i*2.33);
 return pow(t,43.)*(.29*bell(length(f)*11.)+.042*bell(length(f)*3.));
}
void main(){
 vec2 p=(gl_FragCoord.xy*2.-res)/res.y;
 p=mat2(lens.x,-lens.y,lens.y,lens.x)*p/lens.z;
 float g=hash(gl_FragCoord.xy);
 vec3 c=vec3(.003,.006,.016);
 float dust=stars(p*65.)+stars(p*20.)+stars(p*123.);
 c+=dust*vec3(.95,.91,.84);
 vec2 d=p-vec2(-.77,-2.95);
 float rad=2.875;
 float r=length(d)-rad;
 vec2 sphere=vec2(atan(d.x,d.y)*rad,sqrt(abs(r)+.0001)*1.93);
 float swirl=fb(p*4.7);
 float plume=fb(p*vec2(8.,2.)+2.8*swirl);
 float knot=fb(vec2(sphere.x*11.,r*6.)+plume*1.7);
 float spicules=fb(vec2(sphere.x*113.,r*7.));
 float diff=r-.022*(swirl-.46)-.028*pow(spicules,3.);
 float rim=exp(-32.*abs(diff));
 float corona=exp(-4.2*abs(diff))*(.58+.85*knot+1.47*plume);
 c+=vec3(1.,.127,.014)*(.52*rim+.235*corona);
 c+=vec3(.88,.24,.016)*exp(-abs(r)*10.)*pow(max(.01,spicules*1.7),5.)*.48;
 if(diff<0.){
   vec2 uv=sphere*4.;
   uv+=.86*vec2(fb(uv),fb(uv+32.));
   float cell=fb(uv*4.7);
   float flow=fb(uv*vec2(13.,17.)+vec2(cell,swirl)*3.6);
   float b=fb(uv*13.+flow*3.);
   float grains=.18+1.56*flow*b+.44*cell;
   grains*=.4+1.8*pow(cell,3.)+.9*knot;
   float hot=pow(max(0.,grains),3.);
   vec3 fire=vec3(.24,.009,.0005)+vec3(.86,.123,.008)*grains+vec3(.36,.23,.07)*hot;
   c=fire*(.12+1.03*exp(3.*diff))*(.72+.38*g)+vec3(.82,.35,.115)*rim;
 }
 c+=vec3(2.,1.2,.57)*bell(220.*diff);
 c*=1.-.36*smoothstep(.8,1.9,length(p));

 color=vec4(1.-exp(-c*1.32)+.014*(g-.5),1.);
}
`,O=`#version 300 es
precision highp float;
uniform vec3 lens;
uniform float aspect, time, age, cut, energy, density, detail;
uniform vec2 direction, origin;
uniform vec4 field[65];
uniform int pass;
out vec3 radiance;
const float pi=3.14159265;

float hash(float a){
  vec3 p=fract(vec3(a)*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float height(float x){return sqrt(2.875*2.875-(x+.77)*(x+.77))-2.95;}

float pulse(float x){return exp(-x*x);}
vec4 sampleLoop(float t){
  float k=t*64.;
  int i=min(63,int(k));
  return mix(field[i],field[i+1],fract(k)+step(64.,k));
}
void emitLight(vec2 p,float amount,float white){
  vec2 q=mat2(lens.x,lens.y,-lens.y,lens.x)*p*lens.z;
  gl_Position=vec4(q.x/aspect,q.y,0,1);
  radiance=mix(vec3(.92,.212,.021),vec3(1.,.65,.29),white)*max(0.,amount);
}

void main(){
  float id=float(gl_InstanceID)+1.;
  float a=hash(id), b=hash(id+8.31), f=hash(id+67.23), phase=hash(id+21.8)*6.283;
  float q=2.*b-1., z=2.*f-1.;
  float clock=time*.69;
  vec2 side=vec2(-direction.y,direction.x);
  float life=min(3.,age);
  if(pass==2){
    // Independent hot fragments launched through the cut and along the curved limb.
    float t=max(0.,life-.14*a);
    float flight=t*(1.68-.32*t);
    vec2 ray=direction*(.17+f*1.88)+side*(q*(1.23-.72*a)+.21*sin(phase));
    vec2 anchor=origin;
    if(a<.43){
      float x=mix(-1.08,.61,cut)+.21*cos(phase);
      anchor=vec2(x,height(x));
      ray=vec2(q*1.51,.16+f*1.46+.24*sin(phase));
    }
    vec2 p=anchor+.042*vec2(q,z)+ray*energy*(flight-.004*(1.+b*2.)*float(gl_VertexID))
            + vec2(.06*sin(phase+t*5.),-.46*t*t);
    emitLight(p, (.22+.93*hash(id+16.))*exp(-t*(1.24+a*1.9))*step(.001,t),f);
    return;
  }

  float kind=hash(id+991.);
  bool mainArc=kind<.72;
  bool core=kind<.32;
  float u=float(gl_VertexID)/detail;
  float t=u, l=-1.08, r=.61;
  float h=.79+.324*a+.066*z;
  float shear=.12, intensity=.029, radius=1.;
  if(core){
    h=.974+q*.078+.039*sin(phase);
    intensity=.099;
  }else if(kind>.91){
    bool left=kind>.953;
    l=left?-1.86:.48;
    r=left?-1.05:1.31;
    h=.18+.17*a+.08*z;
    shear=left?-.13:.12;
    intensity=.027;
    radius=.64;
  }else if(!mainArc){
    l=-.96;
    r=.33+.24*b;
    h=.21+.55*a;
    intensity=.021;
    radius=.88;
  }

  // Each torn strand either coils back to a foot or leaves as a detached loop.
  if(kind>=.72 && kind<.91){
    float fresh=smoothstep(0.,.27,life)*(1.-smoothstep(.65,1.97,life));
    r+=fresh*.24;
    l-=fresh*.09;
    h=mix(h,.18+.22*a+.096*z,fresh);
    intensity+=fresh*.164;
  }
  float rip=mainArc?smoothstep(.0,.37,life)*(1.-smoothstep(.64,2.65,life)):0.;
  float split=clamp(cut+.065*z,.11,.89);
  float visible=1.;
  bool shell=mainArc && kind>.39;
  if(mainArc && !shell && rip>0.){
    float end=u<split?0.:1.;
    visible=mix(1.,smoothstep(.004,.025,abs(u-split)),smoothstep(.01,.09,life)*smoothstep(.0,.18,rip));
    if(abs(u-split)<1.3/detail) visible*=1.-smoothstep(.0,.024,rip);
    t=mix(u,end,rip*(.67+.32*b));
  }

  float chord=sin(t*pi), w=.5-.5*cos(t*pi);
  vec4 hand=sampleLoop(t);
  float twist=phase+t*11.+.93*sin(t*6.)+clock;
  vec2 p=vec2(mix(l,r,w)+shear*chord,mix(height(l),height(r),w)+h*chord);
  float loose=.3+.70*chord;
  vec2 coils;
  if(core){
    float coil=t*13.+.92*sin(6.*t)+z*.81+q*.17+.27+clock*.68;
    coil+=.59*sin(phase)*sin(4.*t+clock*.4);
    coils=(.032+.117*chord)*vec2(sin(coil),cos(coil))*z;
    coils+=vec2(.032*q+.019*sin(22.*t+z*3.+clock),.027*q+.038*sin(16.*t+clock));
  }else{
    float coil=t*14.+a*4.+q-clock*.32;
    coils=vec2(mix(q,z,w)*.099+chord*(.084*z+.048*sin(16.*t+a*2.+q+clock)),.035*sin(t*9.+a*3.+z+clock)*chord);
    coils+=vec2(sin(coil)*.066,cos(coil)*.046);
  }
  // Twisting bands move at different speeds through the same curved field.
  vec2 curl=vec2(sin(47.*t+z+clock*1.8),cos(42.*t+b*4.-clock));
  vec2 braid=vec2(sin(81.*t+phase-clock*3.),cos(65.*t+phase+clock*2.6));
  float noise=hash(id*.13+float(gl_VertexID)*.071)-.5;
  p+=radius*(coils+.012*curl+.008*braid+.007*vec2(noise,hash(id*.157+u)-.5));
  float grip=mainArc?(core?.98+.06*z:.75+.27*q):(kind>.91?0.:a*.41);
  p+=hand.xy*grip+loose*hand.w*(.03*curl+.055*braid*z)*grip;
  if(mainArc && life<2.65){
    if(shell && life<1.03){
      float carry=life*energy*(1.42+.3*b);
      float gap=smoothstep(0.,.41,life);
      p+=gap*(p-origin)*(.21+.33*z)+direction*carry+side*q*life*.39;
      p+=gap*(.073*curl+.22*vec2(sin(t*13.+a*4.),cos(t*9.+b*3.)));
      visible=(1.-smoothstep(.23,1.02,life))*(1.+gap*.48);
    }else if(shell){
      p.y-=.41*rip*chord;
      visible=smoothstep(1.03,2.54,life);
    }else{
      float flare=rip*chord;
      p+=flare*(direction*(.39+.17*z)+vec2(sign(u-split)*(.74+.38*q),.71+.42*b));
      p+=flare*(.032*curl+.046*braid+.14*vec2(sin(15.*u+z*2.1+clock),cos(11.*u+q*2.1-clock)));
    }
  }
  float flow=.5+.5*sin(t*25.+phase+3.*sin(9.*t+z)+clock*(b>.5?4.:-4.));
  float shiver=.5+.5*sin(t*86.+phase-clock*6.);
  float strand=.48+.70*pow(.5+.5*cos(phase*4.+twist+clock),2.);
  float light=strand*intensity*(.32+.85*f+.68*flow*flow)*(.68+.6*shiver);
  float white=step(.929,hash(id+47.3));
  light*=1.+white*3.27+grip*(hand.z*1.21+hand.w*.61)+rip*.68;
  if(pass==1){
    // Short incandescent knots ride along a strand.
    light*=7.*pulse(25.*(fract(t+phase+time*(.18+.16*b))-.5));
    white=.87;
  }
  light*=smoothstep(-.036,.008,length(p-vec2(-.77,-2.95))-2.875);
  emitLight(p,light*visible*density,white);
}
`,V=`#version 300 es
precision highp float;
uniform sampler2D base, fire;
uniform vec2 res, origin;
uniform vec3 lens;
uniform float time, age, cut, energy, heat, bloom;
out vec4 color;
float bell(float x){return exp(-x*x);}
float foot(float x){return sqrt(2.875*2.875-(x+.77)*(x+.77))-2.95;}
vec3 spot(vec2 p,float x){
  float d=distance(p,vec2(x,foot(x)));
  return vec3(.95,.089,.005)*bell(5.*d)+vec3(2.,.86,.11)*bell(14.*d)+vec3(3.,2.,1.34)*bell(31.*d);
}
void main(){
  vec2 uv=gl_FragCoord.xy/res;
  vec2 p=mat2(lens.x,-lens.y,lens.y,lens.x)*(gl_FragCoord.xy*2.-res)/res.y/lens.z;
  vec2 d=p-vec2(-.77,-2.95);
  float r=length(d)-2.875;
  vec2 flow=sin(p.yx*57.+time+sin(p*31.-.7*time))*cos(p*92.+time*.47);
  vec2 advect=.00084*flow+sin(p.yx*22.+time*.47+flow*.6)*.0014;
  vec3 c=texture(base,uv+advect*vec2(res.y/res.x,1.)*(1.-smoothstep(.0,.25,r))).rgb;
  c*=1.+.063*flow.x*(1.-smoothstep(0.,.17,r));
  float x=mix(-1.08,.61,cut);
  float flash=energy*exp(-3.45*age);
  float wave=bell((p.x-x+sin(13.*r)*.023)*7.-age*8.)+bell((p.x-x)*7.+age*8.);
  float light=flash*(1.6*bell((p.x-x)*2.)+.63*wave);
  vec3 flame=(spot(p,-1.08)+spot(p,.61))*(1.04+.23*heat+.1*flow.y+flash);
  flame+=vec3(1.,.36,.071)*light*(3.1*bell(r*11.)+.76*bell(r*2.));
  vec3 filaments=textureLod(fire,uv,0.).rgb;
  vec3 halo=.52*textureLod(fire,uv,bloom).rgb+.54*textureLod(fire,uv,bloom+2.).rgb
          +.56*textureLod(fire,uv,bloom+4.).rgb;
  flame+=flash*spot(p,x);
  if(age<2.1){
    vec2 eject=p-origin;
    float spark=bell(12.*length(eject));
    flame+=vec3(3.6,1.9,.8)*spark*flash*exp(-10.*age);
    // A hot band runs over the reconnected low arcade, lighting the thin corona.
    float front=p.x-x-.26*(age-.35);
    float ribbon=r-.093-.058*bell(front*3.)+.024*sin(p.x*8.+time*3.)+.011*flow.y;
    float crest=bell(ribbon*29.)+.52*bell(ribbon*9.)+.48*bell(ribbon*73.);
    float power=energy*bell((age-.31)*3.22)*bell(front*2.33);
    flame+=vec3(2.45,1.4,.36)*crest*power*(.18+halo.r+.63*filaments.r);
    flame+=vec3(1.3,.66,.18)*power*bell(r*4.);
  }
  flame+=vec3(1.42,.48,.09)*flash*bell((p.y-foot(x))*104.)*bell((p.x-x)*1.7);

  vec3 glow=flame+vec3(1.36,.47,.28)*halo;
  vec3 threads=filaments*vec3(1.54,1.02,.91);
  float planet=length(p-vec2(.947,-.57))-.103;
  float lit=clamp(dot(normalize(p-vec2(.947,-.57)),vec2(-.84,.54)),0.,1.);
  float mask=smoothstep(-.001,.001,planet);
  c=mix(vec3(.006,.007,.021),c,mask);
  glow=glow*mask+vec3(1.3,.46,.135)*lit*(bell(planet*530.)+.11*bell(planet*95.));
  color=vec4(1.-(1.-c)*exp(-glow-threads)*max(vec3(0.),1.-filaments*.42),1.);
}
`,X=`#version 300 es
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`,H=`#version 300 es
precision highp float;
in vec3 radiance;
out vec4 color;
void main(){ color=vec4(radiance,1.); }`;function W(n){const e=n.getContext("webgl2",{alpha:!1,antialias:!1,depth:!1});if(!e)throw Error("WebGL2 unavailable");const a=[];function t(r,h){const o=e.createProgram();a.push(()=>e.deleteProgram(o));for(const[m,v]of[[e.VERTEX_SHADER,r],[e.FRAGMENT_SHADER,h]]){const w=e.createShader(m);e.shaderSource(w,v),e.compileShader(w),e.attachShader(o,w),e.deleteShader(w)}if(e.linkProgram(o),!e.getProgramParameter(o,e.LINK_STATUS))throw Error(e.getAttachedShaders(o).map(m=>e.getShaderInfoLog(m)).join(" ")+e.getProgramInfoLog(o));const l=new Map;return m=>m?(l.has(m)||l.set(m,e.getUniformLocation(o,m)),l.get(m)):e.useProgram(o)}const d=t(X,G),u=t(O,H),g=t(X,V),x=e.createFramebuffer(),[b,c]=[e.createTexture(),e.createTexture()];let p,f,s;function q(r){e.bindFramebuffer(e.FRAMEBUFFER,x),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,r,0)}function A(r){r(),e.uniform3f(r("lens"),s.c,s.s,s.scale),e.uniform2f(r("res"),p,f)}function M(r,h,o){p=n.width=r,f=n.height=h,s=o,e.viewport(0,0,r,h);for(const l of[b,c])e.bindTexture(e.TEXTURE_2D,l),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,r,h,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,l===c?e.LINEAR_MIPMAP_LINEAR:e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE);q(b),A(d),e.drawArrays(e.TRIANGLES,0,3)}function L(r,h=1){const o=r.state;function l(w){A(w);for(const E of["age","cut","energy","time","heat"])e.uniform1f(w(E),o[E]);e.uniform2fv(w("origin"),o.origin)}const m=Math.round(1430*h),v=Math.round(172*Math.sqrt(h));q(c),e.clear(e.COLOR_BUFFER_BIT),l(u),e.uniform1f(u("aspect"),s.aspect),e.uniform1f(u("detail"),v),e.uniform1f(u("density"),f*s.scale/805/h),e.uniform2fv(u("direction"),o.direction),e.uniform4fv(u("field[0]"),r.field),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.uniform1i(u("pass"),0),e.drawArraysInstanced(e.LINE_STRIP,0,v+1,m),e.uniform1i(u("pass"),1),e.drawArraysInstanced(e.LINE_STRIP,0,v+1,Math.floor(m*.14)),o.age<2.1&&(e.uniform1i(u("pass"),2),e.drawArraysInstanced(e.LINES,0,2,Math.floor(3850*h))),e.disable(e.BLEND),e.bindFramebuffer(e.FRAMEBUFFER,null),l(g),e.uniform1f(g("bloom"),Math.max(.85,2.1+Math.log2(f*s.scale/800))),e.activeTexture(e.TEXTURE0),e.bindTexture(e.TEXTURE_2D,b),e.uniform1i(g("base"),0),e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,c),e.generateMipmap(e.TEXTURE_2D),e.uniform1i(g("fire"),1),e.drawArrays(e.TRIANGLES,0,3)}return{resize:M,draw:L,dispose(){a.forEach(r=>r()),e.deleteTexture(b),e.deleteTexture(c),e.deleteFramebuffer(x)}}}const N=(n,e,a)=>Math.min(a,Math.max(e,n)),R=64;function Y(n){const e=N((1.12-n)*3,0,1),a=-1.12*e,t=Math.min(1,n/(1.17-.31*e),.95-.24*e);return{aspect:n,scale:t,c:Math.cos(a),s:Math.sin(a)}}function K(n,e,a){const t=(e*2-1)*n.aspect/n.scale,d=(1-a*2)/n.scale;return[t*n.c+d*n.s,d*n.c-t*n.s]}function U(n){return Math.sqrt(2.875**2-(n+.77)**2)-2.95}function j(n){const e=Math.sin(n*Math.PI),a=.5-.5*Math.cos(n*Math.PI);return[-1.08+1.69*a+.12*e,U(-1.08)*(1-a)+U(.61)*a+.976*e]}function J(){const n=new Float32Array(4*(R+1)),e=new Float32Array(n.length),a=Array.from({length:R+1},(r,h)=>j(h/R));let t=null,d=10,u=0,g=.5,x=0,b=0,c=[0,0],p=[0,1],f=.5,s=10;function q(r,h,o){let l=1/0,m=0;for(let v=5;v<=R-5;v++){const w=a[v][0]+n[v*4]-r,E=a[v][1]+n[v*4+1]-h;w*w+E*E<l&&(m=v,l=w*w+E*E)}f=m/R,s=0,t={at:m,x:r,y:h,startX:r,startY:h,reach:0,history:[[r,h,o]]}}function A(r,h,o){if(!t)return;const{history:l,startX:m,startY:v}=t;for(t.x=r,t.y=h,t.reach=Math.max(t.reach,Math.hypot(r-m,h-v));l.length>1&&l[1][2]<=o-.11;)l.shift();l.length===1&&(l[0][2]=Math.max(l[0][2],o-.11)),l.push([r,h,o])}function M(r,h=!1){if(!t)return!1;const{at:o,x:l,y:m,reach:v,history:w}=t;A(l,m,r),t=null;const[E,k,z]=w[0],F=l-E,D=m-k,i=Math.hypot(F,D),y=i/Math.max(.035,r-z);if(f=o/R,s=0,h||v<.135||i<.092||y<1.32){for(let T=1;T<R;T++)e[T*4+1]+=(v<.08?2:.52)*Math.exp(-(((o-T)/4)**2));return!1}return d=0,g=f,x=N(.53+y*.085,.62,1.36),p=[F/i,D/i],c=[0,1].map(T=>a[o][T]+n[o*4+T]),!0}function L(r){u+=r,d+=r,s+=r,b*=Math.exp(-r*4);const h=t?[t.x-a[t.at][0],t.y-a[t.at][1]]:[0,0];for(let o=1;o<R;o++){const l=o*4,m=o/R-f,v=t?Math.exp(-m*m*37):0,w=1-Math.exp(-Math.min(o,R-o)*.43);for(let E=0;E<2;E++){const k=l+E,z=n[k],F=n[k+4]+n[k-4]-2*z,D=2050*v*v,i=1750*F-65*z+D*(h[E]*w*(.55+.45*v)-z);e[k]=(e[k]+r*i)/(1+r*(5.1+72*v))}n[l+2]=Math.exp(-((Math.abs(m)-s*.91)**2)*490-2.5*s)+v,n[l+3]=Math.min(1,Math.hypot(e[l],e[l+1])*.24),b=Math.max(b,n[l+3],v*Math.min(1,Math.hypot(n[l],n[l+1])))}for(let o=4;o<R*4;o+=4){n[o]+=r*e[o],n[o+1]+=r*e[o+1];const l=N(a[o/4][0]+n[o],-3.5,2);n[o+1]=Math.max(n[o+1],U(l)-a[o/4][1]+.01)}}return{press:q,move:A,release:M,field:n,advance(r){const h=Math.ceil(r*150);for(let o=0;o<h;o++)L(r/h)},get state(){return{time:u,age:d,cut:g,direction:p,energy:x,origin:c,heat:b,held:!!t,since:s,pulse:f}}}}function Q(n,e,a=1){let t=0;const[d,u]=j(a>0?.345:.665);return n.press(d,u,t),g=>{t=Math.min(t+g,e?.94:1.32);const x=Math.min(1,t/.84),b=x*x*(3-2*x),c=e?Math.max(0,(t-.79)/.15)**2:0;return n.move(d+a*(.64*b+.43*c),u-.38*b+.2*c,t),t<(e?.94:1.32)?"moving":n.release(t)?"burst":"return"}}function Z(){let n,e,a,t,d,u;function g(){if(!window.AudioContext)return;if(n){n.resume().catch(()=>{});return}n=new AudioContext,e=n.createGain(),e.gain.value=.46,e.connect(n.destination),a=n.createGain(),a.gain.value=0,a.connect(e);for(const s of[55,55.36,110.1,165.4])u=n.createOscillator(),u.frequency.value=s,u.connect(a),u.start();const c=n.createBuffer(1,n.sampleRate*3,n.sampleRate),p=c.getChannelData(0);for(let s=0;s<p.length;s++)p[s]=Math.random()*2-1;const f=n.createBufferSource();f.buffer=c,f.loop=!0,t=n.createBiquadFilter(),t.type="lowpass",t.frequency.value=280,d=n.createGain(),d.gain.value=0,f.connect(t).connect(d).connect(e),f.start()}function x(c){if(!n)return;const p=n.currentTime,f=c.heat+(c.held?.18:0),s=c.energy*Math.exp(-c.age*2.5);a.gain.setTargetAtTime(.034+f*.048,p,.08),u.frequency.setTargetAtTime(165.4+f*55,p,.09),t.frequency.setTargetAtTime(270+f*640+s*3600,p,.053),d.gain.setTargetAtTime(.13+f*.19+s*.69,p,.062)}function b(c){if(!n)return;const p=n.currentTime,f=n.createOscillator(),s=n.createGain();f.frequency.setValueAtTime(c?155:285,p),f.frequency.exponentialRampToValueAtTime(c?39:110,p+(c?.23:.52)),s.gain.value=0,s.gain.linearRampToValueAtTime(c?.64:.084,p+.025),s.gain.exponentialRampToValueAtTime(1e-4,p+(c?2.8:1.1)),f.connect(s).connect(e),f.start(p),f.stop(p+3)}return{unlock:g,tick:x,strike:b,pause(){n==null||n.suspend().catch(()=>{})},close(){n==null||n.close().catch(()=>{}),n=null}}}const $=[["손끝에서 시작하는 파동","고리 양끝은 태양에 묶여 있습니다. 손가락에 가까운 가닥부터 움직이고, 나머지가 뒤늦게 휘어집니다. 가볍게 두드리면 빛이 양쪽으로 퍼집니다."],["마지막 순간의 속도","멀리 당겨도 잠시 멈췄다가 놓으면 돌아옵니다. 놓기 직전에 손목을 튕기면 잡았던 자리가 갈라지고, 불씨가 손을 따라 날아갑니다."],["불꽃의 결","태양 표면의 소용돌이는 여러 크기의 잡음을 겹쳐 그립니다. 그 위에 가느다란 곡선을 더해 가닥이 겹치는 곳일수록 밝게 빛납니다."]];function ee(n,e,a){const t=J(),d=Z(),u=matchMedia("(prefers-reduced-motion: reduce)");let g,x,b,c,p,f,s=!1,q=1,A=0;function M(){!b&&g&&!document.hidden&&(b=requestAnimationFrame(r))}function L(){if(!g)return;const{clientWidth:i,clientHeight:y}=n;if(!i||!y)return;const T=Math.min(devicePixelRatio,2.5,Math.sqrt(268e4*q/(i*y))),I=Math.round(i*T),S=Math.round(y*T);x&&I===n.width&&S===n.height&&x.aspect===i/y||(x=Y(i/y),c=null,g.resize(I,S,x),M())}function r(i){if(b=null,!g||!x||document.hidden)return;const y=c?(i-c)/1e3:1/60;if(c!=null&&!s&&y<.031){M();return}c=i;const T=Math.min(.075,y);if(f){const S=f(T);S!=="moving"&&(d.strike(S==="burst"),f=null)}t.advance(T);const I=t.state;s=I.held||I.since<1.7||I.age<2.75||I.heat>.04,g.draw(t,q),d.tick(I),A=y>.052?A+1:Math.max(0,A-2),A>24&&q>.6&&(!u.matches||s)&&(q=.58,L()),(!u.matches||s)&&M()}function h(){a&&d.unlock(),n.parentElement.classList.add("is-live"),s=!0,b||(c=null),M()}function o(i){const y=n.getBoundingClientRect();return K(x,(i.clientX-y.left)/y.width,(i.clientY-y.top)/y.height)}function l(i){!g||!x||p!=null||i.button!==0||(f=null,p=i.pointerId,n.setPointerCapture(p),h(),t.press(...o(i),i.timeStamp/1e3))}function m(i){i.pointerId===p&&t.move(...o(i),i.timeStamp/1e3)}function v(i){i.pointerId===p&&(m(i),p=null,d.strike(t.release(i.timeStamp/1e3)))}function w(i){p==null||i.pointerId!=null&&p!==i.pointerId||(p=null,t.release(i.timeStamp/1e3,!0))}function E(i){document.hidden?(w(i),d.pause(),cancelAnimationFrame(b),b=null):(c=null,a&&d.unlock(),M())}function k(){x=null;try{g=W(n),L(),e(!1)}catch(i){console.warn(i),e(!0)}}function z(i){i.preventDefault(),w(i),f=null,d.close(),g=null,e(!0)}k();const F=new ResizeObserver(L);F.observe(n);const D={pointerdown:l,pointermove:m,pointerup:v,pointercancel:w,lostpointercapture:w,webglcontextlost:z,webglcontextrestored:k};for(const[i,y]of Object.entries(D))n.addEventListener(i,y);return document.addEventListener("visibilitychange",E),u.addEventListener("change",M),{play(i){!g||p!=null||(h(),f=Q(t,i))},audio(i){a=i,i?h():d.close()},dispose(){F.disconnect(),cancelAnimationFrame(b),document.removeEventListener("visibilitychange",E),u.removeEventListener("change",M);for(const[i,y]of Object.entries(D))n.removeEventListener(i,y);g==null||g.dispose(),d.close()}}}function re(){const n=P.useRef(null),e=P.useRef(null),[a,t]=B(),d=P.useRef(a),[u,g]=P.useState(!1);P.useEffect(()=>(e.current=ee(n.current,g,d.current),()=>e.current.dispose()),[]);const x=_.jsxs("div",{className:"prominence-gestures",children:[_.jsxs("button",{className:"room-pill",onClick:()=>e.current.play(!1),children:[_.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:_.jsx("path",{d:"M3 13c3-14 6 14 10 0s6 6 8-2"})}),"천천히 놓기"]}),_.jsxs("button",{className:"room-pill",onClick:()=>e.current.play(!0),children:[_.jsx("svg",{viewBox:"0 0 24 24","aria-hidden":"true",children:_.jsx("path",{d:"M5 19 19 5M11 5h8v8M4 12l3-3m5 11 3-3"})}),"세게 튕기기"]})]});return _.jsxs(C,{id:"prominence",className:"prominence",notes:$,notesTitle:"홍염이 끊어지는 순간",intro:"태양의 가장자리에 떠오른 플라스마를 손으로 만질 수 있다면 어떨까요? 홍염의 모양에서 영감을 얻은 가상의 실험입니다.",sound:u?null:{on:a,toggle:()=>{e.current.audio(!a),t()}},instruction:u?"이 기기에서는 정지 화면으로 보여드립니다.":"불꽃을 당겨 보세요. 빠르게 튕기면 끊어집니다.",controls:u?null:x,children:[_.jsx("canvas",{ref:n,"aria-label":"태양에서 솟아오른 불꽃 고리. 직접 당기거나 아래 두 버튼으로 움직일 수 있습니다."}),u&&_.jsx("div",{className:"prominence-still"})]})}export{re as default};
