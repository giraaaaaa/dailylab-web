// Coordinates are in half-screen heights. Range is compressed for the display.
const common = `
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
`

const quad = `#version 300 es
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`

const sea = `#version 300 es
${common}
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
}`

// The ribs are separate strips. Their upward motion changes the silhouette,
// and the membranes below are only visible through the spaces they leave.
const terrain = `#version 300 es
${common}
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
}`
const reflectance = `#version 300 es
${common}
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
}`
// An angular fibre field is baked once. The pupil and reflections stay dynamic.
const iris = `#version 300 es
${common}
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
}`

const eye = `#version 300 es
${common}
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
}`
const plankton = `#version 300 es
${common}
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
}`
const dust = `#version 300 es
precision highp float;
in float lum;
out vec4 color;
void main(){
 vec2 d=gl_PointCoord-.5;
 color=vec4(vec3(.62,.86,1.)*(lum*exp(-16.*dot(d,d))),1.);
}`
const outboard = `#version 300 es
${common}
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
}`
export function initSonar(canvas) {
  const gl=canvas.getContext('webgl2',{antialias:false,alpha:false})
  if(!gl)return null
  const programs=[]
  function program(vertex, fragment){
    const handle=gl.createProgram()
    for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,code)
      gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(handle,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(handle)
    if(!gl.getProgramParameter(handle,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(handle))
    programs.push(handle)
    const loc=name=>gl.getUniformLocation(handle,name)
    return {handle,view:loc('view'),state:loc('state'),returns:loc('returns[0]'),layer:loc('layer'),grid:loc('grid')}
  }
  const renderIris=program(quad,iris)
  const monster=program(quad,eye)
  const lens=gl.getUniformLocation(monster.handle,'lens')
  gl.useProgram(monster.handle)
  gl.uniform1i(gl.getUniformLocation(monster.handle,'irisMap'),2)
  gl.activeTexture(gl.TEXTURE2)
  const map=gl.createTexture(), atlas=gl.createFramebuffer()
  gl.bindTexture(gl.TEXTURE_2D,map)
  gl.texStorage2D(gl.TEXTURE_2D,11,gl.RGBA8,1536,1536)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.bindFramebuffer(gl.FRAMEBUFFER,atlas)
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,map,0)
  gl.viewport(0,0,1536,1536)
  gl.useProgram(renderIris.handle)
  gl.drawArrays(gl.TRIANGLES,0,3)
  gl.bindFramebuffer(gl.FRAMEBUFFER,null)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.deleteFramebuffer(atlas)
  gl.activeTexture(gl.TEXTURE0)
  const bg=program(quad,sea), body=program(terrain,reflectance)
  const dustPass=program(plankton,dust), finalPass=program(quad,outboard)
  function mesh(cols,rows){
    const data=new Uint32Array(cols*rows*6)
    let n=0
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=j*(cols+1)+i,b=a+cols+1
      data.set([a,a+1,b,b,b+1,a+1],n)
      n+=6
    }
    const buffer=gl.createBuffer()
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,data,gl.STATIC_DRAW)
    return {buffer,cols,rows,count:n}
  }
  const strips=mesh(48,146),rocks=mesh(326,54)
  const fronts=gl.getUniformLocation(finalPass.handle,'fronts')
  const events=gl.getUniformLocation(finalPass.handle,"events")
  const previous=gl.createTexture()
  const echoAge=gl.getUniformLocation(finalPass.handle,'echoAge')
  gl.useProgram(finalPass.handle)
  gl.uniform1i(gl.getUniformLocation(finalPass.handle,'previous'),1)
  let stamp=-1,rendered=false,lastPulse=null
  const target=gl.createFramebuffer()
  const depth=gl.createRenderbuffer()
  let texture,aspect,width,height
  function resize(w,h,scale=1){
    const ratio=Math.min(2,devicePixelRatio,Math.sqrt(2460000/(w*h)))*scale
    width=canvas.width=Math.max(2,Math.round(w*ratio))
    height=canvas.height=Math.max(2,Math.round(h*ratio))
    aspect=Math.min(2.08,Math.max(.8,w/h))
    stamp=-1;rendered=false
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D,previous)
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
    gl.activeTexture(gl.TEXTURE0)
    if(texture)gl.deleteTexture(texture)
    texture=gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,texture)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    gl.texStorage2D(gl.TEXTURE_2D,Math.floor(Math.log2(Math.max(width,height)))+1,gl.RGBA8,width,height)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    gl.bindFramebuffer(gl.FRAMEBUFFER,target)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0)
    gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
    gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,width,height)
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('sonar target unavailable')
    gl.viewport(0,0,width,height)
  }
  const echoes=new Float32Array(16)
  function draw(time,scene,reduced=false){
    const {signals,breath,reveal,gaze,flinch,impact}=scene
    const visible=reveal>=.57
    const retreat=Math.min(1,Math.max(0,(reveal-.18)/1.26))
    echoes.fill(0)
    signals.forEach(({x,y,start},i)=>{
      const age=time-start
      echoes.set([x*aspect,y,age,age<0?0:1],i*4)
    })
    function use(pass){
      gl.useProgram(pass.handle)
      gl.uniform4f(pass.view,aspect,height,reduced?0:time,0)
      gl.uniform2f(pass.state,breath.age,breath.index)
      gl.uniform4fv(pass.returns,echoes)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,target)
    const newest=signals.at(-1)?.start
    if(newest!==undefined&&newest!==lastPulse&&rendered&&!reduced){
      gl.activeTexture(gl.TEXTURE1)
      gl.copyTexSubImage2D(gl.TEXTURE_2D,0,0,0,0,0,width,height)
      gl.activeTexture(gl.TEXTURE0)
      stamp=time
    }
    if(!signals.length)stamp=-1
    lastPulse=newest
    rendered=true
    gl.bindTexture(gl.TEXTURE_2D,null)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    if(visible){
      use(monster)
      gl.uniform4f(lens,reveal,gaze[0],gaze[1],flinch)
      gl.drawArrays(gl.TRIANGLES,0,3)
    }else{
    use(bg)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.enable(gl.DEPTH_TEST)
    use(body)
    function surface({buffer,count,cols,rows},layer,instances){
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer)
      gl.uniform2i(body.grid,cols,rows)
      gl.uniform1i(body.layer,layer)
      gl.drawElementsInstanced(gl.TRIANGLES,count,gl.UNSIGNED_INT,0,instances)
    }
    surface(rocks,2,1)
    surface(strips,0,15)
    if(breath.age<7.9)surface(strips,1,6)
    gl.disable(gl.DEPTH_TEST)
    }
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE)
    use(dustPass)
    gl.drawArrays(gl.POINTS,0,2350)
    gl.disable(gl.BLEND)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.bindTexture(gl.TEXTURE_2D,texture)
    gl.generateMipmap(gl.TEXTURE_2D)
    use(finalPass)
    gl.uniform3fv(fronts,scene.fronts)
    gl.uniform4f(events,0,reveal,retreat,reduced?0:impact)
    gl.uniform1f(echoAge,visible||stamp<0||reduced?-1:time-stamp)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
  function dispose(){
    for(const p of programs)gl.deleteProgram(p)
    gl.deleteTexture(map)
    gl.deleteTexture(previous)
    gl.deleteBuffer(strips.buffer);gl.deleteBuffer(rocks.buffer)
    gl.deleteFramebuffer(target);gl.deleteTexture(texture);gl.deleteRenderbuffer(depth)
  }
  return {resize,draw,dispose}
}
