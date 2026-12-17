import{r as O,j as V}from"./index-DMz0yNKj.js";import{R as ne}from"./Room-C7A5Snb1.js";import{u as re}from"./sound-BU19av8m.js";import"./rooms-QRNt4ePR.js";function ie(t){const e=Math.min(1,3.6/(t[2].start-t[0].start));return t.map(a=>t[2].start+.88+(a.start-t[0].start)*e)}function le(){let t,e,a,f,I,p;function M(){t=[],e=[],a=0,f=null,I=-20,p=[]}M();function b(o){return f!==null?o-f<1.82?"opening":"watching":t.length<3?"send":o<e[2]+.66?"listen":"ready"}function v(o,l,r){const g=b(r),h={x:o,y:l,start:r};return g==="send"?t.length&&r-t.at(-1).start<.145?null:(t.push(h),t.length===3&&(e=ie(t)),{...h,kind:"ping"}):g==="ready"?(f=r,p.push(h),{...h,kind:"open"}):g==="watching"&&r-I>.66?(I=r,p=[h],{...h,kind:"blink"}):null}function E(o,l=[0,0],r=!1){const g=[];for(;a<e.length&&e[a]<=o;)g.push({...t[a],kind:"answer",start:e[a],step:a}),a++;const h=a?o-e[a-1]:-10,n=[0,1,2].map(A=>A<a?r?.34:o-e[A]:-10),w=f===null?-10:o-f,R=[...t,...p].filter(A=>o-A.start<4.2),m=b(o),u=Math.exp(-Math.max(0,h)*2.9)*a/3,T=m==="listen"||m==="opening"||m==="watching"||R.length>0&&o-R.at(-1).start<3.2;return{signals:r?R.slice(-1).map(A=>({...A,start:o-.34})):R,stage:m,count:t.length,heard:a,audio:g,active:T,fronts:n,reveal:r&&f!==null?3:w,gaze:l,impact:u+(w>0?Math.exp(-w*1.5):0),flinch:r?10:o-I,breath:{age:a?r?2:o-e[0]+.32:10,index:5}}}return{emit:v,sample:E,reset:M}}function se(){let t,e;function a(p,M,b,v,E,o=0){const l=t.currentTime+b,r=t.createOscillator(),g=t.createGain(),h=t.createStereoPanner();h.pan.value=o,r.frequency.setValueAtTime(p,l),r.frequency.exponentialRampToValueAtTime(M,l+v),g.gain.setValueAtTime(0,l),g.gain.linearRampToValueAtTime(E,l+Math.min(.11,v*.08)),g.gain.exponentialRampToValueAtTime(5e-5,l+v),r.connect(g).connect(h).connect(e),r.start(l),r.stop(l+v+.04),r.onended=()=>{r.disconnect(),g.disconnect(),h.disconnect()}}function f({x:p,y:M,kind:b,step:v=0}){if(!window.AudioContext)return;t||(t=new AudioContext,e=t.createGain(),e.gain.value=.48,e.connect(t.destination)),t.state==="suspended"&&t.resume().catch(()=>{});const E=816+104*M;if(b==="answer"){const o=.87-.19*v,l=1+.54*v;a(E/2,E*.473,0,.83,.17*l,o),a(E*.25,E*.186,.02,.81,.102*l,o),a(82,41,0,1.12,.168*l);return}if(b==="blink"){a(122,53,.04,.68,.29,p*.6);return}if(a(E,E*.97,0,.78,.24,p*.63),a(114,60,0,.52,.23),a(E*.99,E*.92,.19+.18*Math.abs(p),1.14,.045,-p*.45),b==="open")for(let o=0;o<7;o++)a(91+o*1.6,42+o*1.2,.52+o*.15,3.8,.063,o*.17-.51),a(185+o*4,90+o*2.2,1.14+o*.17,2.36,.017)}function I(){t&&(e.disconnect(),t.close().catch(()=>{}),t=null)}return{play:f,stop:I}}const $=`
precision highp float;
precision highp int;
uniform vec4 view; // half-width, resolution scale, elapsed time, motion
uniform vec4 returns[4]; // origin x/y, age, gain
uniform vec2 state; // breath age and nearest gill
#define PI 3.14159265
#define now view.z
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
float fb(vec2 p){
 return noise(p)*.52+noise(p*2.17+8.)*.265+noise(p*4.73)*.14+noise(p*10.9+3.)*.075;
}
float bell(float x){return exp(-x*x);}
vec2 probe(){return vec2(-.515*view.x,.249+.23*(1.-smoothstep(.81,1.48,view.x)));}
float wave(vec2 q,float x){
 float d=length(q);
 return bell(90.*(d-x))+.18*bell(16.*(d-x))+.28*bell(150.*(d-x+.057));
}
float ping(vec2 p,float depth){
 float v=0.;
 for (int i=0;i<4;i++){
   vec4 b=returns[i];
   if(b.w==0.)continue;
   float delay=distance(p,b.xy)+depth*.235;
   float t=b.z*1.26-delay;
   float fade=max(0.,1.-max(0.,t)*.29);
   v+=b.w*(1.82*bell(17.*t)+.62*bell(5.*t)+.86*fade*fade*smoothstep(-.04,.04,t));
 }
 return min(v,3.);
}
`,Z=`#version 300 es
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`,ce=`#version 300 es
${$}
in vec2 uv;
out vec4 color;
void main(){
 vec2 p=uv*2.-1.; p.x*=view.x;
 float ray=fb(vec2(4.*p.x+1.6*p.y+.04*now,p.y*.48));
 float shaft=.42+.78*ray;
 float volume=exp(-1.35*length((p-vec2(.3,.64))*vec2(.95,1.55)));
 vec3 c=vec3(.003,.009,.022)+vec3(.009,.114,.164)*shaft*volume;
 float ridges=fb(vec2(p.x*2.7,4.))*.43+fb(vec2(10.*p.x,2.))*.159;
 c*=1.-.59*smoothstep(.0,.06,ridges+.025+.15*p.x-p.y);
 c+=vec3(0.,.046,.054)*bell(33.*(ridges+.025+.15*p.x-p.y))*(.16+.84*hash(gl_FragCoord.xy));
 color=vec4(c,1.);
}`,fe=`#version 300 es
${$}
uniform ivec2 grid;
uniform int layer;
out vec3 world;
out vec4 sheet;
out vec4 signal;
float breath(float age,float index,float t){
 float offset=abs(index-state.y)*.195+.27*t;
 float s=age-offset;
 return smoothstep(.44,2.48,s)*(1.-smoothstep(3.32,6.48,s));
}
void main(){
 int row=gl_VertexID/(grid.x+1);
 float u=float(gl_VertexID-row*(grid.x+1))/float(grid.x);
 float t=float(row)/float(grid.y);
 float rib=float(gl_InstanceID)-(layer==1?0.:4.);
 float raw=(rib+u-2.58)*.355;
 float open=breath(state.x,rib,t);
 float g=smoothstep(-.6,0.,rib)*(1.-smoothstep(5.,5.9,rib));
 float strength=open*g;
 float shift=smoothstep(.12,2.15,state.x)*(1.-smoothstep(3.4,7.4,state.x));
 float h=shift*.125+.009*sin(.69*now);
 float bend=-.34*sin(3.9*t-.34)+.34-.44*t;
 float tip=.065+.026*sin(rib*1.26);
 float amp=smoothstep(tip,tip+.25,t)*(1.-smoothstep(.55,.88+.056*cos(rib),t));
 float side=1.-u;
 float lift=strength*amp;
 if (g>0. && layer==0) {
   // The edge closest to each impact contracts first. The other slits
   // retain their own phase, including when a second ping crosses them.
   for(int i=0;i<4;i++){
     vec4 pulse=returns[i];
     if(pulse.w==0.)continue;
     float d=distance(pulse.xy,vec2((rib-2.58)*.355+bend,.42-1.68*t));
     float a=pulse.z-d*.74;
     lift+=amp*g*.19*bell(d*1.77)*bell((a-.38)*3.4);
   }
   lift=min(1.08,lift);
 }
 float curl=pow(side,2.6);
 float x=raw+bend+.038*sin(4.1*raw+5.*t);
 float coast=.44+.218*sin(1.52*x-.66)+.092*sin(3.24*x+.78)+.13*x;
 vec2 domain=vec2(raw*3.,t*4.);
 float rough=fb(domain*2.3)+.25*fb(domain*11.)-.57;
 float depth=.38+.44*sin(t*3.04);
 float y=coast+h-t*(1.63+.36*sin(raw*1.82+.57));
 float shading=0.;
 float profile=pow(.5+.5*cos(u*6.283-2.4),1.6);
 float line=sin(t*63.+raw*12.+2.*sin(33.*t));
 if(layer<2){
   float ridge=(.078*profile+.009*line)*amp;
   y+=.13*rough+.23*rough*(1.-smoothstep(.0,.22,t))+.024*sin(17.*raw+3.*t);
   depth+=.12*rough;
   if(layer==0){
     x+=.195*curl*lift;
     y+=.098*curl*lift+ridge*.83;
     depth+=.245*curl*lift+ridge;
   }else{
     depth-=.135;
     y-=.032;
   }
   x+=shift*.05;
   shading=rough;
 }else{
   // Fixed fractured rock and narrow pinnacles give the travelling return a scale.
   x=(u*2.-1.)*view.x*1.08;
   float sx=x/view.x;
   float terrain=.62*fb(vec2(x*3.4,t*3.))+.32*fb(vec2(x*14.,t*8.))+.13*fb(vec2(x*46.,t*15.));
   float left=1.-smoothstep(-1.18,-.34,sx);
   float right=smoothstep(.54,1.26,sx);
   float edge=.88*left+.62*right+.105*sin(x*4.);
   y=-1.38+edge+.94*terrain-1.17*t;
   y+=.34*bell(20.*(sx+.855))+.2*bell(28.*(sx+.733));
   depth=1.28+.21*t+.065*terrain;
   shading=terrain;
 }
 if(layer<2)y-=.157;
 world=vec3(x,y,depth);
 sheet=vec4(u,t,shading,lift);
 signal=vec4(ping(world.xy,1.5-depth),rib,h,amp);
 gl_Position=vec4(x/view.x,y,.78-depth,1.);
}`,ue=`#version 300 es
${$}
uniform int layer;
in vec3 world;
in vec4 sheet;
in vec4 signal;
out vec4 color;
float contour(float k,float w){
 float size=max(.001,fwidth(k));
 float r=abs(fract(k+.5)-.5);
 return (1.-smoothstep(.0,size*w,r))*(1.-smoothstep(.31,1.15,size));
}
void main(){
 vec2 p=world.xy;
 float u=sheet.x,t=sheet.y,n=sheet.z,open=sheet.w;
 float r=signal.x;
 float grain=hash(floor(gl_FragCoord.xy));
 vec3 normal=normalize(cross(dFdx(world),dFdy(world)));
 float lit=.18+.82*max(.0,dot(normal,normalize(vec3(-.48,.75,.42))));
 float az=signal.y+u;
 vec3 c;
 if(layer==1){
   float slats=contour(t*118.+u*5.2,1.6);
   float vein=pow(max(.0,sin(t*134.+u*9.)),6.);
   float ember=bell((u-.285)*5.2)*(.30+.43*vein+.32*slats)*signal.w;
   c=vec3(.001,.004,.009)+vec3(1.,.172,.039)*ember*(.38+.46*r);
   c+=vec3(.041,.008,.014)*slats;
 }else{
   bool rock=layer==2;
   float ampl=signal.w;
   float level=t*103.+n*3.14+.38*sin(t*71.+az*2.)+1.76*cos(az*1.23+t*5.);
   if(rock)level=world.z*294.+p.y*20.;
   float scan=contour(level,1.04);
   float band=contour(level*.2,1.37);
   float tick=contour(az*64.+n*2.,1.);
   float cliff=bell(t*18.);
   float edge=rock?0.:bell((u-.05)*11.)*ampl;
   float voids=rock?1.:1.-.83*bell((u-.942)*6.8)*ampl;
   float skin=rock?.56:1.;
   float brightness=(.4+.76*lit+.54*n)*skin;
   float dots=(.43+.91*grain)*scan+tick*scan*.65+band*.3;
   float dust=pow(grain,12.)*.82;
   float field=.16+.28*bell((p.x-.12)*1.08)+.26*cliff;
   float light=(.128+.46*dots+.09*dust)*brightness;
   light+=cliff*(.1+.4*grain)+edge*(.05+.52*open)*(.62+.68*grain);
   light*=voids*field;
   light+=r*(.052+.34*dots+.093*dust)*(.54+.69*lit)*voids;
   if(!rock)light*=1.-.92*smoothstep(.53,1.,t);
   else light*=1.-.94*smoothstep(.0,.44,t);
   vec3 albedo=mix(vec3(.028,.38,.66),vec3(.085,.97,.86),clamp(lit+.35*n+.16*r-.06,0.,1.));
   c=vec3(.002,.011,.022)+albedo*light+vec3(.27,.55,.59)*pow(max(light-.24,0.),2.);
   if(!rock)c+=vec3(.24,.078,.015)*open*bell(u*46.);
 }
 color=vec4(c,1.);
}`,de=`#version 300 es
${$}
in vec2 uv;
out vec4 color;
float thread(float a,float r,float k) {
 return noise(vec2(a*k,r*5.8+k));
}
void main(){
 vec2 q=uv*2.-1.;
 float r=length(q);
 float theta=atan(q.y,q.x);
 float a=theta+.011*sin(9.*theta+4.*r)+.012*sin(14.*theta-7.*r);
 float cell=fb(vec2(16.*a,r*7.));
 float fold=fb(vec2(31.*a-8.,r*3.));
 a+=.025*cell+.016*fold+.006*noise(vec2(63.*a,r*9.));
 float strand=thread(a,r,176.);
 float fibres=thread(a,r,410.)*.68+thread(a,r,700.)*.32;
 float lace=fb(vec2(a*50.,r*30.+cell*5.));
 float ridge=r-.066*fold-.046*lace-.03*cell;
 float edge=bell(33.*(ridge-.466));
 float split=bell(92.*(ridge-.51));
 float fire=.17+.73*strand+.68*fibres+.7*lace;
 fire*=.18+.77*cell+.63*fold;
 fire*=.46+.54*noise(vec2(a*41.,r*5.));
 fire*=1.+.5*sin(a*53.+r*15.)+.26*cos(a*127.-2.*r);
 fire+=.25*edge+.28*split;
 fire+=.42*pow(max(0.,cos(235.*r-11.*strand-23.*lace)),12.);
 fire*=smoothstep(.19,.54,r)*(1.-smoothstep(.65,1.05,r));
 vec3 copper=mix(vec3(.23,.036,.003),vec3(1.,.32,.034),clamp(fire,0.,1.));
 copper=mix(copper,vec3(1.,.88,.39),smoothstep(.79,2.1,fire));
 vec3 teal=vec3(.064,.49,.52)*(.1+1.6*fold);
 vec3 base=mix(copper,teal,smoothstep(.65,1.0,r+.19*cell-.115*strand));
 vec3 c=base*fire;
 c+=vec3(.64,.29,.07)*(.1+edge)*strand;
 c*=.62+.38*hash(gl_FragCoord.xy);
 color=vec4(c,1.);
}`,pe=`#version 300 es
${$}
in vec2 uv;
uniform sampler2D irisMap;
uniform vec4 lens; // elapsed since final ping, gaze X/Y, time since flinch
out vec4 color;
void main(){
 vec2 v=uv*2.-1.;
 float t=lens.x;
 float fit=mix(.82,1.0,smoothstep(.63,1.5,view.x));
 vec2 p=vec2(v.x*view.x,v.y-.025)/fit;
 p.y-=.066*p.x;
 float distanceIn=1.-smoothstep(.22,2.26,t);
 p*=1.+.27*distanceIn;
 float x=p.x;
 float rugged=fb(vec2(4.4*x,p.y*4.1)+15.2);
 float arch=max(0.,1.-x*x*.265);
 float alarm=.1*bell((t-.78)*5.);
 float blink=.77*bell(5.1*(lens.w-.18));
 float reveal=smoothstep(.59,.99,t)*.22+.78*smoothstep(1.22,1.78,t);
 float aperture=max(.0,reveal*(1.-blink)-alarm);
 float slit=.14*cos(x*1.7)-.09+.046*(rugged-.5);
 float up=.763*aperture*pow(arch,.69)*(.96+.094*rugged);
 float down=.59*aperture*pow(arch,.84);
 float lid=max(p.y-slit-up,slit-p.y-down);
 float side=sign(p.y-slit);
 float ripple=fb(vec2(x*2.,lid*15.+7.31));
 float f=lid+.046*(rugged-.5)+.031*(ripple-.53);
 float edge=exp(-abs(f)*18.);
 vec3 c;
 if(f>0.){
   float crack=fb(vec2(x*5.+ripple,47.*f+side*9.));
   float pore=noise(vec2(x,f)*vec2(90.,200.));
   float rings=pow(.5+.5*sin(f*99.+8.*ripple+1.5*crack),4.);
   float rough=.22+.51*crack+.24*pore+.44*rings;
   vec3 skin=vec3(.007,.055,.084)*rough*(.54+1.3*rugged);
   skin+=vec3(.06,.37,.37)*pow(crack,4.)*(.55+rings);
   skin*=.46+1.4*edge;
   skin+=vec3(.18,.58,.68)*bell((f-.018)*167.)*(.14+.72*crack)*(.22+edge);
   skin+=vec3(.52,.14,.023)*edge*.28*aperture;
   c=skin;
 }else{
   // Project onto a rotating spherical cornea. Its catchlights remain in world space.
   vec2 g=lens.yz;
   vec2 local=vec2(p.x,p.y-.056);
   float sphere=sqrt(max(.001,1.-dot(local,local)/3.65));
   vec2 o=local-g*vec2(.51,.28)*sphere;
   float size=.93+.027*sin(now*.88);
   vec2 pos=o/size;
   pos.x*=.96+.14*g.x*g.x;
   pos.y*=1.05+.08*g.y*g.y;
   float r=length(pos);
   vec3 fibers=texture(irisMap,pos*.5+.5).rgb;
   float dilation=.13+.14*(1.-smoothstep(1.47,2.03,t))+.016*cos(now*1.6)+.042*bell(3.*lens.w);
   float pupil=length(vec2(pos.x/dilation,pos.y/.55));
   float seam=bell((pupil-1.05)*22.);
   float burning=smoothstep(.96,1.12,pupil);
   float irisLight=.76+1.04*smoothstep(-.14,.94,-pos.y+.48*pos.x);
   vec3 amber=vec3(1.,.31,.029);
   vec3 stroma=irisLight*fibers*1.86+amber*(seam*.51+.138*bell((pupil-1.16)*2.4));
   vec3 sclera=vec3(.019,.115,.123)*(.23+.94*ripple)*(.46+.81*rugged);
   c=mix(vec3(.001,.003,.008),mix(stroma,sclera,smoothstep(.79,1.,r)),burning);
   float shadow=(1.-exp(7.6*f));
   c*=shadow;
   c+=amber*.12*exp(22.*f);
   vec2 glint=p-vec2(-.37,.315)-.08*g;
   float shine=exp(-length(glint*vec2(.6,1.))*13.);
   vec2 caustic=vec2(glint.x,glint.y+glint.x*glint.x*.48-.24*glint.x);
   float sky=bell(17.*caustic.x)*bell(45.*caustic.y)+.32*bell(3.*caustic.x)*bell(39.*caustic.y);
   c+=vec3(.49,.88,1.)*(shine*.71+sky*1.62+.49*bell(85.*length(glint+vec2(.089,.075))))*shadow;
   c+=vec3(.07,.29,.42)*(.5+rugged)*pow(1.-sphere,1.6);
   c+=vec3(.34,.67,.68)*bell(180.*(f+.014))*(.13+.51*rugged);
 }
 c*=.56+.44*(1.-smoothstep(.5,2.,abs(p.x)));
 color=vec4(c,1.);
}`,ve=`#version 300 es
${$}
out float lum;
void main(){
 float i=float(gl_VertexID);
 vec2 p=vec2(hash(vec2(81.,i)),hash(vec2(i,4.)));
 float z=hash(vec2(8.5,i));
 p.y=fract(p.y+now*(.002+.004*z));
 p.x+=sin(45.*z+now*.21)*.009;
 vec2 v=p*2.-1.;
 float scan=ping(v*vec2(view.x,1.),1.-z);
 lum=(.06+.45*pow(z,6.))*(.6+.5*sin(now*.62+i)+1.25*scan);
 gl_PointSize=max(1.,(.002+.004*pow(z,12.))*view.y);
 gl_Position=vec4(v,0.,1.);
}`,ge=`#version 300 es
precision highp float;
in float lum;
out vec4 color;
void main(){
 vec2 d=gl_PointCoord-.5;
 color=vec4(vec3(.62,.86,1.)*(lum*exp(-16.*dot(d,d))),1.);
}`,he=`#version 300 es
${$}
in vec2 uv;
out vec4 color;
uniform sampler2D field,previous;
uniform float echoAge;
uniform vec4 events; // final age, transition and tremor
uniform vec3 fronts;
float box(vec2 q,vec2 b,float px){
 vec2 a=abs(q)-b;
 return 1.-smoothstep(-px,px,max(a.x,a.y));
}
// Hull in local coordinates, including twin skids, ballast, viewport and antenna.
float roundBox(vec2 p,vec2 b,float f){
 vec2 a=abs(p)-b;
 return length(max(a,0.))+min(max(a.x,a.y),0.)-f;
}
float part(float d,float aa){return 1.-smoothstep(-aa,aa,d);}
vec3 sub(vec3 c,vec2 p,float px,float fright,float retreat){
 float scale=mix(.091,.061,retreat);
 vec2 q=(p-vec2(-.51*view.x,.13+.16*(1.-smoothstep(.8,1.4,view.x))-.39*retreat))/scale;
 float jolts=fright*.235;
 q+=vec2(.028*sin(now*1.4)+jolts*sin(now*56.),.07*sin(now*1.13)+jolts*cos(now*39.));
 q.y+=q.x*(.09+.05*sin(now*.72)+.15*fright);
 float aa=px/scale;
 vec3 orange=vec3(1.,.294,.039);
 vec3 steel=vec3(.03,.14,.19);
 if(q.x>.67){
  float leak=abs(q.y-.09);
  float beam=1.-smoothstep(.04,.24,leak/(q.x-.3));
  c+=vec3(.34,.73,.79)*beam*exp(-.34*(q.x-.68))*(.56+.21*sin(now*3.4))*smoothstep(.67,.8,q.x);
 }
 if(length(q)>3.5)return c;
 c+=orange*.095*exp(-.71*dot(q,q));
 vec3 dark=vec3(.001,.009,.018);
 float metal=roundBox(q+vec2(.089,.559),vec2(.73,.024),.02);
 metal=min(metal,roundBox(vec2(abs(q.x)-.43,q.y+.417),vec2(.028,.14),.01));
 metal=min(metal,roundBox(q-vec2(-.22,.45),vec2(.18,.09),.031));
 metal=min(metal,roundBox(q-vec2(-.26,.65),vec2(.016,.188),.009));
 metal=min(metal,roundBox(q+vec2(.88,.02),vec2(.099,.215),.027));
 metal=min(metal,roundBox(q+vec2(1.01,.02),vec2(.027,.28),.01));
 c=mix(c,steel*.51,part(metal,aa));
 float hull=roundBox(q,vec2(.374,.028),.37);
 float stripe=.19+.81*smoothstep(-.25,.3,q.y);
 vec3 enamel=orange*stripe*(1.16-.7*step(.64,abs(q.x+.36)));
 enamel*=1.-.88*step(.056,abs(q.x+.52))*step(q.y,-.15);
 enamel+=vec3(.71,.77,.65)*bell(38.*(hull+.042))*smoothstep(.14,.34,q.y);
 c=mix(c,enamel,part(hull,aa));
 float windowDist=length(q-vec2(.409,.039));
 c=mix(c,dark,part(windowDist-.305,aa));
 c=mix(c,steel*2.1,part(windowDist-.218,aa));
 c=mix(c,vec3(.08,.73,.89)*(.5+q.y*2.),part(windowDist-.152,aa));
 c+=vec3(.7,1.,1.)*bell(22.*length(q-vec2(.367,.125)));
 c+=vec3(.52,.94,1.)*(3.*bell(13.*length(q-vec2(.747,.09)))+.76*exp(-length(q-vec2(.747,.09))*4.));
 c+=orange*2.8*exp(-length(q-vec2(-.26,.86))*9.)*(.58+.42*cos(now*6.));
 return c;
}
void main(){
 vec2 v=uv*2.-1.,p=v*vec2(view.x,1.);
 float px=1./view.y;
 vec3 c=texture(field,uv).rgb;
 float level=log2(view.y/850.);
 vec3 aura=textureLod(field,uv,3.1+level).rgb;
 vec3 veil=textureLod(field,uv,6.1+level).rgb;
 c+=aura*.21+veil*.32;
 // Previous sonar return stays in place while the body moves under it.
 if(echoAge>0.&&echoAge<5.){
   float ghost=texture(previous,uv).g;
   float residual=max(0.,ghost-c.g-.047);
   float life=smoothstep(.22,1.44,echoAge)*(1.-smoothstep(2.1,5.,echoAge));
   c+=vec3(.12,.72,.91)*residual*life*(.19+.29*step(.55,fract(uv.y*view.y*.25)));
 }
 float sweep=0.;
 for(int i=0;i<4;i++){
   vec4 b=returns[i];
   vec2 diff=p-b.xy;
   float t=b.z;
   float radius=length(diff);
   float pulse=wave(diff,1.26*t)*.21;
   pulse+=bell(300.*(radius-1.26*t))*.58;
   pulse+=bell(130.*(radius-.039-.04*t))*exp(-1.9*max(0.,t));
   pulse+=.75*exp(-14.*radius-3.*max(0.,t));
   float fade=1.-smoothstep(.14,1.66,t);
   sweep+=b.w*fade*pulse;
 }
 c+=vec3(.25,.89,1.)*sweep;
 float proximity=events.w;
 for(int i=0;i<3;i++){
   float age=fronts[i];
   if(age<0.||age>1.4)continue;
   float source=view.x*(1.16-.071*float(i));
   float rad=length(p-vec2(source,.16));
   float front=rad-(age*(2.87*view.x)+.12);
   float bright=bell(front*27.)+.33*bell(front*6.)+.22*bell((front+.16)*40.);
   c+=vec3(1.,.29,.06)*(bright*(.68+.29*float(i))+.09*proximity)*smoothstep(-.01,.04,age);
 }
 c*=1.-.96*bell((events.y-.57)*4.35);
 c=sub(c,p,px,proximity,events.z);
 c*=1.-.51*dot(v*vec2(.64,.67),v*vec2(.64,.67));
 c*=1.-.64*smoothstep(.63,1.,abs(v.y));
 c=1.-exp(-c*1.6);
 float grain=hash(gl_FragCoord.xy)*.013;
 color=vec4(c+grain,1.);
}`;function me(t){const e=t.getContext("webgl2",{antialias:!1,alpha:!1});if(!e)return null;const a=[];function f(i,F){const s=e.createProgram();for(const[U,P]of[[e.VERTEX_SHADER,i],[e.FRAGMENT_SHADER,F]]){const y=e.createShader(U);if(e.shaderSource(y,P),e.compileShader(y),!e.getShaderParameter(y,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(y));e.attachShader(s,y),e.deleteShader(y)}if(e.linkProgram(s),!e.getProgramParameter(s,e.LINK_STATUS))throw Error(e.getProgramInfoLog(s));a.push(s);const d=U=>e.getUniformLocation(s,U);return{handle:s,view:d("view"),state:d("state"),returns:d("returns[0]"),layer:d("layer"),grid:d("grid")}}const I=f(Z,de),p=f(Z,pe),M=e.getUniformLocation(p.handle,"lens");e.useProgram(p.handle),e.uniform1i(e.getUniformLocation(p.handle,"irisMap"),2),e.activeTexture(e.TEXTURE2);const b=e.createTexture(),v=e.createFramebuffer();e.bindTexture(e.TEXTURE_2D,b),e.texStorage2D(e.TEXTURE_2D,11,e.RGBA8,1536,1536),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,v),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,b,0),e.viewport(0,0,1536,1536),e.useProgram(I.handle),e.drawArrays(e.TRIANGLES,0,3),e.bindFramebuffer(e.FRAMEBUFFER,null),e.generateMipmap(e.TEXTURE_2D),e.deleteFramebuffer(v),e.activeTexture(e.TEXTURE0);const E=f(Z,ce),o=f(fe,ue),l=f(ve,ge),r=f(Z,he);function g(i,F){const s=new Uint32Array(i*F*6);let d=0;for(let P=0;P<F;P++)for(let y=0;y<i;y++){const C=P*(i+1)+y,G=C+i+1;s.set([C,C+1,G,G,G+1,C+1],d),d+=6}const U=e.createBuffer();return e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,U),e.bufferData(e.ELEMENT_ARRAY_BUFFER,s,e.STATIC_DRAW),{buffer:U,cols:i,rows:F,count:d}}const h=g(48,146),n=g(326,54),w=e.getUniformLocation(r.handle,"fronts"),R=e.getUniformLocation(r.handle,"events"),m=e.createTexture(),u=e.getUniformLocation(r.handle,"echoAge");e.useProgram(r.handle),e.uniform1i(e.getUniformLocation(r.handle,"previous"),1);let T=-1,A=!1,j=null;const Y=e.createFramebuffer(),H=e.createRenderbuffer();let D,L,N,B;function X(i,F,s=1){const d=Math.min(2,devicePixelRatio,Math.sqrt(246e4/(i*F)))*s;if(N=t.width=Math.max(2,Math.round(i*d)),B=t.height=Math.max(2,Math.round(F*d)),L=Math.min(2.08,Math.max(.8,i/F)),T=-1,A=!1,e.activeTexture(e.TEXTURE1),e.bindTexture(e.TEXTURE_2D,m),e.texImage2D(e.TEXTURE_2D,0,e.RGBA8,N,B,0,e.RGBA,e.UNSIGNED_BYTE,null),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.activeTexture(e.TEXTURE0),D&&e.deleteTexture(D),D=e.createTexture(),e.bindTexture(e.TEXTURE_2D,D),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR_MIPMAP_LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MAG_FILTER,e.LINEAR),e.texStorage2D(e.TEXTURE_2D,Math.floor(Math.log2(Math.max(N,B)))+1,e.RGBA8,N,B),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE),e.bindFramebuffer(e.FRAMEBUFFER,Y),e.framebufferTexture2D(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,D,0),e.bindRenderbuffer(e.RENDERBUFFER,H),e.renderbufferStorage(e.RENDERBUFFER,e.DEPTH_COMPONENT16,N,B),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.DEPTH_ATTACHMENT,e.RENDERBUFFER,H),e.checkFramebufferStatus(e.FRAMEBUFFER)!==e.FRAMEBUFFER_COMPLETE)throw Error("sonar target unavailable");e.viewport(0,0,N,B)}const z=new Float32Array(16);function J(i,F,s=!1){var K;const{signals:d,breath:U,reveal:P,gaze:y,flinch:C,impact:G}=F,c=P>=.57,q=Math.min(1,Math.max(0,(P-.18)/1.26));z.fill(0),d.forEach(({x:k,y:W,start:ee},te)=>{const Q=i-ee;z.set([k*L,W,Q,Q<0?0:1],te*4)});function _(k){e.useProgram(k.handle),e.uniform4f(k.view,L,B,s?0:i,0),e.uniform2f(k.state,U.age,U.index),e.uniform4fv(k.returns,z)}e.bindFramebuffer(e.FRAMEBUFFER,Y);const x=(K=d.at(-1))==null?void 0:K.start;if(x!==void 0&&x!==j&&A&&!s&&(e.activeTexture(e.TEXTURE1),e.copyTexSubImage2D(e.TEXTURE_2D,0,0,0,0,0,N,B),e.activeTexture(e.TEXTURE0),T=i),d.length||(T=-1),j=x,A=!0,e.bindTexture(e.TEXTURE_2D,null),e.clear(e.DEPTH_BUFFER_BIT),c)_(p),e.uniform4f(M,P,y[0],y[1],C),e.drawArrays(e.TRIANGLES,0,3);else{let k=function({buffer:W,count:ee,cols:te,rows:Q},ae,oe){e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,W),e.uniform2i(o.grid,te,Q),e.uniform1i(o.layer,ae),e.drawElementsInstanced(e.TRIANGLES,ee,e.UNSIGNED_INT,0,oe)};_(E),e.drawArrays(e.TRIANGLES,0,3),e.enable(e.DEPTH_TEST),_(o),k(n,2,1),k(h,0,15),U.age<7.9&&k(h,1,6),e.disable(e.DEPTH_TEST)}e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),_(l),e.drawArrays(e.POINTS,0,2350),e.disable(e.BLEND),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindTexture(e.TEXTURE_2D,D),e.generateMipmap(e.TEXTURE_2D),_(r),e.uniform3fv(w,F.fronts),e.uniform4f(R,0,P,q,s?0:G),e.uniform1f(u,c||T<0||s?-1:i-T),e.drawArrays(e.TRIANGLES,0,3)}function S(){for(const i of a)e.deleteProgram(i);e.deleteTexture(b),e.deleteTexture(m),e.deleteBuffer(h.buffer),e.deleteBuffer(n.buffer),e.deleteFramebuffer(Y),e.deleteTexture(D),e.deleteRenderbuffer(H)}return{resize:X,draw:J,dispose:S}}const xe=[["발신","수면 아래로 세 번 신호를 보내세요. 발신한 곳에서 가까운 지형부터 반사파가 밝아집니다."],["응답","잠수정이 보낸 세 신호 사이의 간격을 기억합니다. 멀리서 돌아오는 소리는 한 옥타브 낮습니다. 너무 긴 정적은 같은 비율로 줄입니다."],["시선","눈의 홍채는 원형으로 뻗은 섬유를 모아 그렸습니다. 눈동자는 손끝을 뒤늦게 좇고, 반사광은 그 자리에 남습니다."]],be={send:"원하는 곳에 세 번 신호를 보내세요.",listen:"오른쪽에서 신호가 돌아옵니다.",ready:"같은 박자예요. 한 번 더 보내세요.",opening:"…",watching:"손끝을 움직여 보세요."},Ee={send:"탐사음 보내기",listen:"응답 수신 중",ready:"마지막 신호 보내기",opening:"수신 중",watching:"다시 탐사"};function _e(){const t=O.useRef(null),e=O.useRef(null),[{stage:a,count:f,heard:I},p]=O.useState({stage:"send",count:0,heard:0}),[M,b]=O.useState(!1),[v,E]=re(),o=O.useRef(null),l=O.useRef(v);O.useEffect(()=>{var n;l.current=v,v||(n=o.current)==null||n.stop()},[v]),O.useEffect(()=>{const n=t.current,w=matchMedia("(prefers-reduced-motion: reduce)"),R=le(),m=se();o.current=m;let u,T=0,A=0,j=performance.now(),Y=-1e3,H=1,D=0,L=!0,N=!0,B="";const X=[0,0],z=[-.84,-.62];function J(c){return A+=Math.max(0,c-j)/1e3,j=Math.max(j,c),A}function S(){!T&&u&&!document.hidden&&(T=requestAnimationFrame(F))}function i(){if(!u)return;const{width:c,height:q}=n.getBoundingClientRect();u.resize(c,q,H),L=!0,S()}function F(c){T=0;const q=c-Y,_=w.matches;if(!L&&q<(N?15:48)){S();return}const x=R.sample(J(c),X,_),K=x.stage+x.count+x.heard,k=K!==B;if(k&&(B=K,p({stage:x.stage,count:x.count,heard:x.heard})),l.current&&x.audio.forEach(m.play),_&&!(k||L)){(x.stage==="listen"||x.stage==="opening")&&S();return}if(N=x.active,!_&&N&&q<240&&H>.73&&(D=q>45?D+1:Math.max(0,D-1),D>16&&(H*=.84,D=0,i())),x.stage==="watching"){const W=_?1:1-Math.exp(-q/128);X[0]+=(z[0]-X[0])*W,X[1]+=(z[1]-X[1])*W}else X[0]=-.82,X[1]=-.65;Y=c,L=!1,u.draw(A,x,_),(!_||x.stage==="listen"||x.stage==="opening")&&S()}function s(){document.hidden?(cancelAnimationFrame(T),T=0,m.stop()):(j=performance.now(),L=!0,S())}function d(c){c.preventDefault(),cancelAnimationFrame(T),T=0,u=null,b(!0),m.stop()}function U(){try{if(u=me(n),!u){b(!0);return}i(),b(!1)}catch(c){console.warn(c),u==null||u.dispose(),u=null,b(!0)}}function P(c,q){z[0]=c,z[1]=q,w.matches&&(L=!0,S())}function y(c,q){if(!u)return;P(c,q);const _=R.emit(c,q,J(performance.now()));_&&(l.current&&m.play(_),L=!0,S())}function C(){R.reset(),m.stop(),L=!0,S()}e.current={look:P,cast:y,reset:C};const G=new ResizeObserver(i);return G.observe(n),document.addEventListener("visibilitychange",s),n.addEventListener("webglcontextlost",d),n.addEventListener("webglcontextrestored",U),w.addEventListener("change",i),U(),()=>{e.current=null,G.disconnect(),document.removeEventListener("visibilitychange",s),n.removeEventListener("webglcontextlost",d),n.removeEventListener("webglcontextrestored",U),w.removeEventListener("change",i),cancelAnimationFrame(T),u==null||u.dispose(),m.stop()}},[]);const r=(n,w)=>{var m;if(!n.isPrimary||w==="cast"&&n.button!==0)return;const R=n.currentTarget.getBoundingClientRect();(m=e.current)==null||m[w](2*(n.clientX-R.left)/R.width-1,1-2*(n.clientY-R.top)/R.height)},g=a==="watching",h=a==="listen"||a==="opening";return V.jsxs(ne,{id:"sounding",className:"sounding sonar-"+(a==="send"?"transmit":a),sound:M?null:{on:v,toggle:E},notes:xe,notesTitle:"소리로 그린 지형",instruction:M?"그래픽 가속을 켜면 직접 탐사할 수 있습니다.":be[a],controls:!M&&V.jsxs("button",{className:"room-pill sonar-send",disabled:h,onClick:()=>{var n,w;return g?(n=e.current)==null?void 0:n.reset():(w=e.current)==null?void 0:w.cast(0,-.08)},children:[V.jsx("span",{"aria-live":"polite",children:Ee[a]}),!g&&V.jsx("span",{className:"beats","aria-label":a==="send"?"발신 "+f+"회":"응답 "+I+"회",children:[0,1,2].map(n=>V.jsx("i",{className:n<I?"answer":n<f?"sent":""},n))})]}),children:[V.jsx("canvas",{ref:t,onPointerDown:n=>r(n,"cast"),onPointerMove:n=>r(n,"look"),"aria-label":"손끝에서 퍼진 탐사음이 지형을 비춥니다."}),M&&V.jsx("div",{className:"sonar-off"})]})}export{_e as default};
