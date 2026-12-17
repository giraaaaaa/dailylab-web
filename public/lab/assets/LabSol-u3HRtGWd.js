import{r as _,j as f}from"./index-DMz0yNKj.js";import{R as se}from"./Room-C7A5Snb1.js";import{u as le}from"./sound-BU19av8m.js";import"./rooms-QRNt4ePR.js";const ie=`#version 300 es
precision highp float;
uniform vec2 res, offset;
uniform float envelope;
uniform vec3 launch;
uniform float eruption, latitude, radius, gravity, collapse, sequence;
out vec3 light;
float hash(float x){
  vec3 h=fract(x*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
mat2 turn(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
void main(){
  float id=float(gl_VertexID/2);
  float head=float(gl_VertexID%2);
  float a=hash(id+3.41), b=hash(id+5.14), k=hash(id+27.36);
  float phi=hash(id+43.1)*6.283;
  float tail=1.-head;
  vec3 dir=vec3(cos(phi),sin(phi),2.*b-1.);
  vec3 world;
  float strength=0.;
  vec3 amber=vec3(1.,.41,.083);
  vec3 white=vec3(1.,.89,.61);
  vec3 hue=mix(amber,white,k*k);
  if(collapse<0.){
    vec3 north=vec3(0.,cos(latitude),-sin(latitude));
    vec3 east=cross(launch,north);
    if(dot(east,east)<.0001)east=cross(launch,vec3(1.,0.,0.));
    east=normalize(east);
    vec3 side=cross(east,launch);
    float v=hash(id+sequence*.18);
    float dt=eruption-.64-3.95*a*a-tail*(.008+.018*k);
    float t=max(0.,dt)/sqrt(gravity);
    float flight=t*(.34+v*.79);
    float fade=1.-smoothstep(5.52,9.41,eruption);
    vec2 lateral=vec2(cos(phi),sin(phi)*.62)*sqrt(b);
    float h=flight*(1.06-.036*t);
    vec2 shift=lateral*(.057+.52*h)+vec2(sin(2.44*h+phi)*.051,.026*cos(t+phi));
    if(k<.49){
      // Closed loops. Project both their outward and returning paths in 3D.
      float u=t/(1.2+b*2.3);
      h=4.*u*(1.-u)*(.14+v*.79);
      shift=vec2((.14+.56*b)*u*(cos(phi)>0.?1.:-1.),.15*sin(phi)*u);
      shift+=.03*vec2(sin(7.*u+phi),cos(8.*u+phi));
      fade*=1.-smoothstep(1.,1.1,u);
    }
    world=radius*((.99+h)*launch+side*shift.x+east*shift.y);
    strength=(.14+.63*v)*exp(-.38*t)*fade*smoothstep(0.,.23,dt);
  }else if(collapse<6.65){
    float t=max(0.,collapse-tail*(.012+.034*b));
    float end=3.71+1.89*b;
    float u=smoothstep(1.22+1.14*a,end,t);
    float r=(.63+.63*hash(id+64.))*envelope*sqrt(1.-u);
    world=normalize(dir)*r;
    world.xy=turn(-.26*u-.95*u*u+.18*a)*world.xy;
    strength=(.05+.34*k*k)*smoothstep(.11,.56,u)*(1.-smoothstep(.93,.996,u));
  }else{
    float age=max(0.,collapse-6.65-tail*.015-.47*a*a);
    vec3 blast=normalize(dir);
    float span=(.48+1.23*k)*(.46*(1.-exp(-age*1.7))+.31*(1.-exp(-age*.25)));
    world=blast*span;
    world.y*=.71;
    world.xy=turn(-.32)*world.xy;
    hue=mix(vec3(.29,.68,1.),hue,smoothstep(.19,.79,k));
    strength=smoothstep(.0,.19,age)*(.28+.64*b)*exp(-.31*age);
  }
  if(world.z<sqrt(max(0.,radius*radius-dot(world.xy,world.xy))) && length(world.xy)<radius)strength=0.;
  vec2 screen=offset+world.xy;
  gl_Position=vec4(screen*min(res.x,res.y)*2./res,0.,1.);
  light=hue*strength*(.09+.91*head);
}
`,re=`#version 300 es
precision highp float;
uniform float layer;
out vec4 color;

// Bake seamless, independent noise channels into a periodic 3D lattice once.
vec3 hash(vec3 p){
  p=fract(p*vec3(.1031,.1030,.0973));
  p+=dot(p,p.yxz+33.33);
  return fract((p.xxy+p.yxx)*p.zyx);
}
vec3 cloud(vec3 p,float scale){
  vec3 i=floor(p*scale),f=fract(p*scale);
  f=f*f*(3.-2.*f);
  vec3 j=mod(i+1.,scale);
  return mix(mix(mix(hash(i),hash(vec3(j.x,i.yz)),f.x),
                 mix(hash(vec3(i.x,j.y,i.z)),hash(vec3(j.xy,i.z)),f.x),f.y),
             mix(mix(hash(vec3(i.xy,j.z)),hash(vec3(j.x,i.y,j.z)),f.x),
                 mix(hash(vec3(i.x,j.yz)),hash(j),f.x),f.y),f.z);
}
void main(){
  vec3 p=vec3(gl_FragCoord.xy,layer+.5)/128.;
  vec3 v=cloud(p,16.)*.55+cloud(p.yzx,32.)*.28+cloud(p.zxy,64.)*.14+cloud(p,128.)*.07;
  color=vec4(v,1.);
}
`,ce=`#version 300 es
precision highp float;
uniform highp sampler3D cells;
uniform vec3 launch;
uniform vec4 sites[8];
uniform float sequence, envelope;
uniform vec2 res, offset;
uniform float radius, clock, spin, longitude, latitude, activity, temp, gravity, eruption, bearing, collapse, earth;
out vec4 color;
const float PI=3.14159265;
const float TAU=6.28318531;
mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
float sq(float a){return a*a;}
float bell(float a){return exp(-a*a);}
float hash(vec2 p){
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
vec3 fb(vec3 p){return textureLod(cells,p/16.,0.).rgb;}
float n(vec3 p){return fb(p).x;}
vec3 local(vec3 v){
  v.yz=turn(latitude)*v.yz;
  v.xz=turn(-longitude-spin/(1.+.44*sq(v.y)))*v.xz;
  return v;
}
float star(vec2 p){
 vec2 id=floor(p);
 float k=hash(id), d=length(fract(p)-.5);
 return pow(k,35.)*(.36*bell(12.*d)+.054*bell(3.*d));
}
vec3 palette(float a){
 vec3 red=vec3(1.19,.138,.009);
 vec3 gold=vec3(.31,.205,.046);
 return a*red+gold*pow(max(a,0.),3.13);
}
// Continuous 3D sampling at both poles. The eye-facing direction is +Z.
vec3 photosphere(vec3 v,float z,float t,float px){
 vec3 q=v*5.35+vec3(3.71,5.58,1.23);
 vec3 drift=vec3(.052,-.028,.032)*t;
 vec3 field=fb(q+drift*.19);
 vec3 eddy=fb(q*3.+field*1.61-drift*.26);
 vec3 flow=q*8.+1.7*field+2.4*eddy;
 vec3 sw=fb(flow+drift*.63);
 vec3 hot=fb(flow*3.+sw*2.74-drift*.42);
 float sparks=n(flow*9.+hot*3.2+drift*.9);
 float grain=n(flow*23.+hot*1.33+drift);
 float fine=smoothstep(310.,1740.,px);
 float magnetic=clamp((field.x*.54+eddy.y*.46-.33)*2.,0.,1.);
 float gas=.24+sw.x*.43+hot.x*.46+sparks*.33+fine*(grain-.52)*.47;
 gas*=.69+.51*sw.y+.28*eddy.y+.77*(hot.y-.5);
 float strands=bell((hot.x-.56)*18.)*bell((sw.y-.66)*5.);
 float facula=pow(max(0.,.7*field.y+.3*eddy.x),4.)*magnetic;
 float network=n(q*2.+field*1.48);
 float pool=smoothstep(.51,.84,network)*smoothstep(.41,.79,field.y);
 float currents=pow(1.55*max(.01,hot.x),3.2)*pow(sw.y,2.);
 gas*=.67+.38*network+.38*(field.x-.52);
 gas+=activity*(strands*.34+facula*2.7+pool*(.52+currents*.86));
 float spot=0., halo=0., penumbra=0.;
 for(int i=0;i<10;i++){
   float id=float(i);
   float lon=TAU*(.166+id*.381966), lat=TAU*(.044*sin(id*3.73+.82)+.019*cos(id*12.2));
   vec3 at=vec3(sin(lon)*cos(lat),sin(lat),cos(lon)*cos(lat));
   if(dot(v,at)<.89)continue;
   vec3 east=vec3(cos(lon),0.,-sin(lon));
   vec2 d=vec2(dot(v,east),dot(v,cross(at,east)));
   d+=.034*(eddy.xy-.5)+.012*(sw.xy-.5);
   d.y*=1.43;
   float size=(.012+.046*hash(vec2(id+.37,3.2)))*(.29+activity);
   float r=length(d)/size;
   if(r<3. && fine>.01){
     vec2 direction=d/max(.0001,length(d));
     float furrow=n(vec3(43.*direction,r*1.6)+eddy+sw*.71);
     penumbra+=bell((r-1.16)*1.97)*(furrow-.48)*fine;
   }
   float sat=length(d+size*vec2(1.8,.53))/size;
   spot=max(spot,max(bell(r*1.13),bell(sat*2.4)*.86));
   halo+=bell(r*.31)*(.26+.74*sw.x);
 }
 float contrast=.48+.56*sqrt(z);
 gas*=contrast*(1.+halo*activity*.48);
 gas*=max(.02,1.-.96*smoothstep(.09,.72,spot)+1.16*penumbra);
 if(px>640.){
   float speck=n(flow*59.+fb(flow*31.)*.81+drift*.69);
   gas*=1.+smoothstep(640.,3200.,px)*(.64*(speck-.5)+.21*bell((grain-.66)*11.));
 }
 vec3 fire=palette(gas)*vec3(.91,.92,.89);
 fire+=vec3(.98,.47,.087)*halo*(strands+pow(hot.x,4.))*3.2*activity;
 fire+=vec3(.73,.31,.047)*pool*(1.+strands*1.25)*activity;
 return fire*(1.-.84*smoothstep(.18,.58,spot));
}


// Chromosphere and coronal streamers inherit the same spin as the photosphere.
// Small radial changes shear the hotter, thinner strands out of the surface.
vec3 corona(vec3 ray,float r,float t,out float jitter) {
  vec3 d=local(ray);
  vec3 knots=fb(d*4.7+vec3(.016*t,1.7,.02*t));
  float h=max(r,0.);
  vec3 wind=fb(d*15.+h*4.+knots*1.38-.027*t);
  float sheet=n(d*71.+h*8.+wind*1.33-.054*t);
  float hair=n(d*358.+h*16.+.64*wind-.082*t);
  jitter=.002*(wind.x-.48)+.003*(hair-.38);
  float plume=.36+activity*(.62+.91*wind.y);
  float chromo=exp(-h*82.)*pow(max(.01,hair*1.77),5.);
  float veil=exp(-h*7.8)*(knots.x*wind.y*sheet*1.62+hair*.088);
  vec3 glow=vec3(.96,.126,.013)*(veil*plume+.24*exp(-h*3.6));
  glow+=vec3(1.,.282,.022)*chromo*plume;
  float jets=.036*pow(1.54*wind.x,4.)*(.55+knots.x);
  float flame=pow(1.72*sheet,4.)*bell((h+.023)/max(.002,jets))*.37*activity;
  return glow+palette(min(1.95,flame));
}
// A small volume around each pair of footpoints. Integrate only the part of
// the line of sight above the visible photosphere, including over the limb.
vec3 arcade(vec2 p,float front,vec4 site,float seed){
  vec3 axis=site.xyz;
  float size=site.w;
  vec2 diff=(p-axis.xy)/size;
  float bound=.105-dot(diff,diff);
  if(bound<=0.)return vec3(0);
  float near=sqrt(bound);
  float far=max(-near,(front-axis.z)/size);
  if(near<=far)return vec3(0);
  vec3 north=vec3(0.,cos(latitude),-sin(latitude));
  vec3 e=normalize(cross(axis,north));
  vec3 b=cross(e,axis);
  float angle=.07+seed*.64;
  vec3 side=cos(angle)*b+sin(angle)*e;
  vec3 view=cross(axis,side);
  mat3 basis=transpose(mat3(axis,side,view));
  float dt=(near-far)/10.;
  float light=0.,intense=0.;
  for(int i=0;i<10;i++){
    vec3 u=basis*vec3(diff,far+(float(i)+.5)*dt);
    vec3 curl=fb(u*12.+seed+vec3(-.11,.03,.02)*clock);
    vec3 warp=u+.087*(curl-.51);
    vec3 grit=fb(warp*44.+vec3(-.21*clock,seed,.026*clock));
    warp+=.028*(grit-.5);
    float arch=length(warp.xy*vec2(1.12,.77))-.163-.015*sin(clock*.37+seed);
    float layer=warp.z-.36*warp.x*warp.y-.023*sin(18.*warp.y+seed);
    float ridges=n(warp*119.+grit+.12*clock);
    float density=pow(max(.03,curl.y+grit.x+ridges-.66),3.);
    float hot=(.97*bell(arch*50.)+.67*bell((arch+.034)*94.)+.23*bell(arch*18.))*bell(layer*21.);
    hot*=smoothstep(-.064,.01,u.x);
    light+=dt*(hot*(.32+1.94*density)+.14*bell(length(warp)*4.5));
    intense+=dt*hot*density*density;
  }
  float power=(.1+1.56*activity)*sqrt(size);
  return palette(min(2.1,light*6.9*power))*.81+vec3(1.,.61,.147)*intense*2.7*power;
}

// View ray in a frame that follows the active region through the full rotation.
mat3 frameAt(vec3 axis){
  vec3 north=vec3(0.,cos(latitude),-sin(latitude));
  vec3 east=cross(axis,north);
  if(dot(east,east)<.0001)east=cross(axis,vec3(1.,0.,0.));
  east=normalize(east);
  return transpose(mat3(axis,cross(east,axis),east));
}
vec3 ejection(vec2 p,float front,float seed){
  float t=eruption;
  float rise=max(0.,t-.74);
  float push=1.-exp(-1.15*rise);
  float pulse=bell((t-1.24)*2.);
  float power=smoothstep(.02,.88,t)*(1.-smoothstep(4.4,9.55,t))*(.74+.46*activity);
  float extent=.12+(.092*t+.83*rise+.27*rise*rise)/(1.+.31*rise)*clamp(inversesqrt(gravity),.73,1.38);
  float span=.245+.525*extent;
  vec3 anchor=launch;
  mat3 basis=frameAt(anchor);
  vec3 q=basis*(vec3(p,0.)-anchor);
  vec3 dir=basis[2];
  float z0=front;
  float z1=extent+2.;
  // Clip the integration interval to the oriented expansion region.
  vec3 lower=vec3(-.18,-1.54*span,-1.08*span);
  vec3 upper=vec3(1.27*extent,1.54*span,1.08*span);
  vec3 inv=1./mix(dir,vec3(.00001),lessThan(abs(dir),vec3(.00001)));
  vec3 a=(lower-q)*inv, b=(upper-q)*inv;
  vec3 low=min(a,b),high=max(a,b);
  z0=max(z0,max(low.x,max(low.y,low.z)));
  z1=min(z1,min(high.x,min(high.y,high.z)));
  vec3 c=vec3(0);
  if(z1>z0){
    float stepSize=(z1-z0)/20.;
    vec3 density=vec3(0);
    for(int i=0;i<20;i++){
      vec3 v=q+dir*(z0+stepSize*(float(i)+.31+.38*seed));
      float u=v.x/extent;
      float h=max(0.,u);
      float base=1.-smoothstep(.0,.53,h);
      float width=.136+(.471*extent+.055)*smoothstep(-.13,.64,h);
      float sweep=.133*extent*sin(4.8*h+.53*t)*h;
      vec2 flank=(v.yz-vec2(sweep,.13*v.x*sin(t*.54+h*4.)))/width;
      vec3 flow=vec3(u*2.7,flank);
      flow.yz=turn((.43+.7*h)*sin(2.8*h+.54*t))*flow.yz;
      vec3 advect=vec3(-.26*t,sequence*.59,.017*t);
      vec3 churn=fb(2.34*flow+advect);
      vec3 eddy=fb(7.7*flow+churn*1.96+advect);
      vec3 fine=fb(24.*flow+eddy*2.3+advect*1.7);
      float k=n(68.*flow+fine*2.8+advect);
      vec3 displacement=.53*(churn-.5)+.24*(eddy-.5)+.077*(fine-.5);
      vec3 field=flow+displacement;
      float f=field.x/2.7;
      float fil=pow(max(.02,eddy.x+fine.y+.72*k-.73),3.15);
      float ridge=bell((fine.x-.48)*14.)+.54*bell((k-.62)*10.);
      float storm=(.19+fil*2.4+ridge*.23)*(.06+1.31*churn.z);
      // A hot sheath curls around the leading edge of the expanding cloud.
      float dome=length(vec3((f-.61)*2.18,field.y*.94,field.z*1.4));
      float arch=bell((dome-.78)*10.3)+.34*bell((dome-.72)*4.);
      float outer=bell((dome-.96)*23.)*.41+.19*bell((dome-1.02)*13.);
      float shell=(arch+.74*outer)*smoothstep(.21,.63,h);
      float shock=bell((dome-.82)*29.)*smoothstep(.45,.8,h)*(.34+1.4*ridge);
      float wake=bell((dome-.59)*18.)*smoothstep(.22,.63,h)*ridge;
      float ropes=bell(ridge-1.)*bell((length(field.yz)-.54-.18*sin(7.*f+eddy.x))*13.);
      // Both flanks merge into a sustained, filamented column at the roots.
      float rib=length(vec2(abs(field.y)-.51-.12*sin(f*11.),field.z*1.27));
      float spine=bell(rib*4.6)+.27*bell(length(field.yz)*1.48);
      spine*=1.-smoothstep(.36,.91,f);
      float neck=bell(length(vec2(field.y,field.z*1.56))*.96);
      float hot=bell(length(vec2(v.x*.98,length(v.yz)*.76))*6.3);
      float guard=smoothstep(-.16,-.04,v.x)*(1.-smoothstep(1.06,1.25,h));
      float wisps=((shell*.78+spine*1.54+.18*neck*base)*storm+shock*.88+wake*.79+ropes*base*1.74)*guard;
      wisps*=1.-.81*bell(dome*2.48)*smoothstep(.18,.49,h);
      density+=vec3(wisps,hot*(.43+.83*fil),neck*(.26+.45*fil)*guard)*stepSize/width;
    }
    float energy=power*mix(1.26,.62,smoothstep(1.48,6.91,t));
    float smoke=density.r*energy*(.51+push*.6);
    c+=palette(min(2.14,smoke))*vec3(1.,.93,.62);
    c+=vec3(.48,.062,.009)*density.b*energy;
    c+=vec3(1.,.56,.147)*density.g*power*(1.62+pulse*1.65);
  }
  // Surface heating, an expanding disturbance, and a slow rain of falling gas.
  if(length(p)<1.01){
    vec3 d=basis*(vec3(p,sqrt(max(0.,1.-dot(p,p))))-anchor);
    float r=length(d);
    float heat=bell(r*4.6)*power;
    vec3 curl=fb(16.*d+vec3(-.17*t,0.,sequence));
    float trail=n(72.*d+curl*1.8);
    float ring=bell((r+.043*(curl.y-.52)-.08-.37*rise)*26.)*exp(-1.3*rise);
    float scar=(.72+2.6*pow(1.3*trail,4.))*heat;
    c+=vec3(2.1,.79,.125)*(scar+ring*power);
    c+=vec3(2.,1.36,.78)*power*bell(r*11.)*(1.+pulse);
  }
  // Rising gas on closed field lines drains back to the two sides.
  if(t>1.25 && t<9.1 && z1>z0){
    float rain=smoothstep(1.25,2.9,t)*(1.-smoothstep(6.3,9.1,t));
    for(int j=0;j<9;j++){
      vec3 v=q+dir*mix(z0,z1,(float(j)+seed)/9.);
      vec3 w=fb(9.*v+sequence+vec3(.36*t,0.,0.));
      vec3 r=v+.083*(w-.5);
      float arc=length(vec2(r.x*.58,abs(r.y)-.28))-.21;
      float depth=r.z+.18*r.x*sin(3.*r.y+1.4);
      float thread=n(r*58.+w*2.+vec3(1.1*t,0.,0.));
      float strand=bell((arc+.024*(thread-.48))*45.)*bell(depth*13.);
      c+=rain*vec3(1.,.31,.034)*strand*pow(thread*1.51,4.)*smoothstep(-.14,.0,r.x);
    }
  }
  vec2 glint=p-anchor.xy;
  float visible=smoothstep(-.26,.07,anchor.z);
  c+=visible*pulse*vec3(2.1,1.05,.26)*(bell(length(glint)*4.)+.43*bell(glint.y*162.)*bell(glint.x*1.69));
  return c;
}
// The radial coordinate of each parcel changes with its own arrival time.
// Invert that deformation along the line of sight to reveal sunken regions.
float arrival(vec3 d){
 vec3 broad=fb(1.64*d+vec3(1.87,3.41,1.19));
 float cell=n(3.97*d+.87*broad);
 float onset=.82*broad.y+.18*cell;
 return 2.48*smoothstep(.245,.854,onset);
}
float descent(float lag){
 return smoothstep(.09,2.37,lag);
}
float shell(vec3 v,float t){
 vec3 d=normalize(v);
 float f=descent(t-arrival(d));
 float depth=.256*f*(1.-smoothstep(2.57,4.08,t));
 return length(v)-1.+depth;
}
vec4 intersectSurface(vec2 p,float z,float t){
 vec3 start=local(vec3(p,z));
 float top=0.,bottom=0.;
 float gap=shell(start,t);
 if(gap<=.0001)return vec4(start,z);
 // Scan toward the equator, then refine the nearest occupied layer.
 float span=min(z,.9);
 for(int i=1;i<=15;i++){
   bottom=span*float(i)/15.;
   vec3 pos=local(vec3(p,z-bottom));
   gap=shell(pos,t);
   if(gap<0.)break;
   top=bottom;
 }
 if(gap>0.)return vec4(0.,0.,0.,-1.);
 for(int i=0;i<6;i++){
   float mid=.5*(top+bottom);
   if(shell(local(vec3(p,z-mid)),t)>0.)top=mid;
   else bottom=mid;
 }
 float hit=z-.5*(top+bottom);
 return vec4(local(vec3(p,hit)),hit);
}

// An incandescent surface pulled into converging flows. Advect the original
// photosphere through the fold, including its spots and small-scale granulation.
vec3 fallingBody(vec3 pos,float z,float age,float px){
 vec3 d=normalize(pos);
 float lag=age-arrival(d);
 float well=descent(lag);
 float onset=smoothstep(.0,.57,lag);
 float falling=well*(1.-smoothstep(3.04,4.37,age));
 vec3 flow=fb(2.6*d+vec3(4.5,.27,1.3));
 vec3 pull=cross(d,flow-.5);
 vec3 wind=normalize(d+pull*(.026*onset+.142*falling));
 wind.xz=turn(-.35*falling)*wind.xz;
 vec3 cell=fb(9.*wind+.72*flow);
 vec3 grains=fb(35.*wind+cell*1.68-vec3(.026,.14,0.)*age);
 float dust=n(wind*116.+2.1*grains);
 float hot=pow(max(.04,cell.x+grains.y+dust-.78),3.);
 float compression=bell((lag-1.33+.28*(grains.y-.5))*3.96);
 float precursor=bell((lag-.38)*3.6)*smoothstep(0.,.29,lag);
 float fleck=(.25+hot+.19*bell((grains.z-.57)*15.));
 float layer=smoothstep(1.4,3.72,age);
 vec3 body=photosphere(wind,clamp(z/length(pos),0.,1.),clock,px);
 body*=1.-.91*falling;
 body*=1.-.54*compression;
 body+=vec3(.068,.005,.002)*onset*(1.-compression);
 body+=vec3(.97,.25,.026)*fleck*(.62*precursor+.96*compression);
 body+=vec3(1.26,.91,.48)*sq(fleck)*compression*.43;
 body+=vec3(1.,.36,.095)*layer*(.012+.09*hot);
 return body;
}

// Integrate gas trailing the faster, denser layers. Its angular motion
// increases toward the centre and a soft depth mask hides the far side.
vec3 streams(vec2 st,float age,float noise){
 float life=smoothstep(.42,2.61,age)*(1.-smoothstep(5.07,5.94,age));
 if(life<.001)return vec3(0.);
 float size=max(envelope,.014);
 float core=radius/size;
 vec2 p=st/size;
 float cap=1.18*1.18-dot(p,p);
 if(cap<=0.)return vec3(0.);
 float eye=sqrt(cap);
 float stepZ=2.*eye/21.;
 float depth=mix(.39*core,-.16,smoothstep(.54,.99,length(p)));
 float twist=smoothstep(.41,2.94,age);
 float turnRate=.56*smoothstep(.71,2.23,age)+.24*age;
 vec3 gas=vec3(0.);
 float opacity=1.;
 for(int j=0;j<21;j++){
   vec3 x=vec3(p,eye-stepZ*(float(j)+.33+.34*noise));
   float r=max(.001,length(x));
   vec3 ray=local(x/r);
   float spin=clamp(-log(r),-.24,2.45)*twist;
   ray.xy=turn(.76*spin*turnRate)*ray.xy;
   ray.yz=turn(-.38*spin)*ray.yz;
   float lag=age-arrival(ray);
   float frontR=.973-.24*smoothstep(.22,2.58,lag);
   float along=r+.063*age*age;
   vec3 field=fb(ray*2.2+vec3(.12,.62,.37)*along);
   vec3 twisted=ray+(.321*(field-.52)+.061*(fb(ray*7.+along)-.52))*max(.0,1.31-r);
   vec3 eddy=fb(3.*twisted+vec3(.57,.07,.15)+r*.53);
   vec3 noise1=fb(twisted*10.4+eddy*1.46+vec3(.38,.24,.28)*(r+age*.53));
   vec3 curl=fb(twisted*34.+noise1*1.92+vec3(.62,.35,.47)*(r*2.2+age*1.52));
   float fil=n(twisted*112.+curl*2.1+vec3(1.,.37,.42)*(6.5*r+4.3*age));
   float ridge=bell((noise1.x-.61)*14.)+.74*bell((fil-.65)*18.);
   float knots=pow(max(.02,eddy.y+noise1.x+curl.z+fil-1.34),4.);
   float strands=smoothstep(.31,.82,field.x)*smoothstep(.22,.79,eddy.x);
   float fibres=(.09+ridge*.53+.85*knots)*(.042+strands*2.35);
   float curtain=smoothstep(.3,1.44,lag)*(1.-smoothstep(frontR-.17,frontR+.13,r));
   float wake=bell((r-frontR+.21*(curl.y-.5))*12.)*smoothstep(.12,.88,lag);
   float behind=smoothstep(-.44,.24,x.z-depth);
   float cocoon=bell((r-(.963-.16*smoothstep(.13,2.21,lag))*core-.081*(curl.x-.5))*7.);
   float mantle=cocoon*(.21+knots*.31+.22*ridge)*smoothstep(-.33,.88,lag)*(1.-smoothstep(2.05,3.56,age));
   float column=bell((r+.24*age-.97-.172*(eddy.x-.51))*8.)*smoothstep(1.6,2.5,age);
   float mass=((curtain+.38*wake)*fibres*(.72+1.46*column)+mantle)*behind;
   float cutoff=mix(1.-smoothstep(.89,1.019,r+.066*(eddy.x-.5)),1.,smoothstep(2.2,3.2,age));
   float density=mass*cutoff*stepZ*life*(1.66+1.07*smoothstep(3.,4.6,age));
   vec3 ember=vec3(1.76,.21,.014)+vec3(.30,.28,.069)*knots;
   gas+=ember*density*opacity;
   opacity*=exp(-density*.14);
 }
 return gas;
}

// Finer, fast filaments in the near layer. A single sample along a bent
// streamline keeps the smallest features sharp between volume slices.
vec3 infall(vec2 p,float age){
 float amount=smoothstep(1.69,3.29,age)*(1.-smoothstep(4.93,5.6,age));
 float r=length(p);
 if(amount<=0. || r>=1.22 || r<.0001)return vec3(0.);
 float spin=-log(max(.074,r))*smoothstep(.41,2.94,age);
 vec2 q=turn(spin*(.56+.14*age)-.17*age)*(p/r);
 vec3 ray=local(vec3(q,.28));
 float dr=r+.094*age*age;
 vec3 field=fb(ray*1.93+vec3(.12,.62,.37)*dr);
 ray+=.28*(field-.5)+.066*(fb(ray*6.+dr)-.5);
 vec3 wisp=fb(ray*8.4+vec3(.26,.57,.3)*dr);
 vec3 fine=fb(ray*27.+wisp*1.62+vec3(.7,.2,.5)*dr*2.4);
 float fleck=n(ray*81.+fine*1.84+vec3(.3,.33,.6)*dr*5.);
 float w=smoothstep(.36,.82,field.z)*smoothstep(.3,.77,wisp.y);
 float power=pow(max(0.,fine.x+fleck+wisp.x-.8),4.);
 float plume=(.026+.46*bell((fine.y-.6)*23.)+power)*(.045+1.9*w);
 float edge=1.-smoothstep(.53,1.02,r+.23*(wisp.x-.5));
 float flux=amount*plume*edge*smoothstep(.025,.24,r);
 return vec3(2.3,.64,.14)*flux;
}
// Integrate several turbulent, expanding shells. The reverse shock is cool;
// outer ejecta cool from white gold to copper. They share a 3D noise volume.
vec3 nebula(vec2 st,float age,float seed){
 float spread=.026+.31*(1.-exp(-age*1.72))+.39*(1.-exp(-age*.256));
 float phase=smoothstep(.1,3.4,age);
 vec2 p=turn(.32)*st/spread;
 p.y*=1.34;
 p.x+=.15*p.y;
 float r2=dot(p,p);
 if(r2>2.89)return vec3(0);
 float edge=sqrt(2.89-r2);
 float stepZ=2.*edge/23.;
 vec3 gas=vec3(0);
 float extinction=1.;
 for(int i=0;i<23;i++){
   vec3 v=vec3(p,edge-(float(i)+.26+.48*seed)*stepZ);
   float r=length(v);
   if(r>1.6)continue;
   vec3 axis=v/max(.01,r);
   vec3 flow=v*2.66+.46*axis;
   flow.yz=turn(.37*v.x)*flow.yz;
   vec3 field=fb(flow+vec3(6.7,.19,.33));
   vec3 knots=fb(flow*3.13+field*2.07-axis*age*.047);
   vec3 wisps=fb(flow*9.51+knots*2.52-axis*age*.119);
   float ash=n(flow*28.+wisps*2.28-axis*age*.18);
   float displacement=(field.x-.5)*.61+(knots.x-.5)*.28+(wisps.x-.5)*.099+(ash-.5)*.031;
   float outer=r+displacement-.92-.083*axis.x*axis.y;
   float inner=r-.54+displacement*.72+.075*knots.z;
   float net=pow(max(.01,field.z+.87*knots.y+wisps.y+.46*ash-1.11),4.3);
   float gaps=smoothstep(.45,.77,n(axis*4.1+field*.67));
   net*=.26+2.61*gaps;
   float rind=bell(outer*36.)+.36*bell(outer*9.)+.54*bell((outer-.088)*63.);
   float lace=bell((wisps.z-.52)*12.)+.51*bell((ash-.67)*14.);
   float dark=1.-.78*bell(length(p)*1.83);
   float dust=net*(1.34*rind+lace*.17*bell(outer*4.))*dark;
   float ion=net*(.33*bell(inner*6.)+1.46*bell(inner*32.)+.4*lace*bell(inner*4.))*dark;
   float core=bell(r*2.4);
   float glow=bell((r-.61)*1.82)*field.y*dark;
   float spoke=n(axis*47.+v*5.+knots*.67);
   float filament=pow(max(.05,spoke+field.y-.34),6.)*core;
   vec3 gold=vec3(2.36,.395,.051)*dust+vec3(1.3,.98,.53)*sq(dust)*.23;
   vec3 sky=vec3(.043,.61,1.38)*ion+vec3(.39,1.2,1.22)*sq(ion)*.49;
   vec3 deep=vec3(.035,.049,.147)*glow+vec3(.16,.43,.79)*filament;
   vec3 hot=vec3(3.6,1.44,.43)*(dust+ion+core*.42);
   vec3 emission=mix(hot,gold+sky+deep,phase);
   gas+=emission*extinction*stepZ;
   extinction*=exp(-stepZ*(.83*dust+1.86*ion+.36*glow));
 }
 return gas*(2.34+3.92*exp(-age*1.7));
}
vec3 aftershock(vec2 st,float t,float seed){
 float r=length(st);
 float age=t-6.65;
 float wave=age*1.52;
 float flash=exp(-5.9*max(age,0.))*smoothstep(-.065,.03,age);
 float core=bell(r*12.)+.071*bell(r*4.);
 vec3 c=vec3(1.,.76,.48)*flash*7.9*bell(r*.98);
 if(age<0.)return c;
 float shock=bell((r-wave)*54.)+bell((r-wave)*12.)*.57;
 c+=vec3(.43,.69,1.)*shock*exp(-1.13*age)*2.18;
 c+=vec3(.39,.61,1.)*(core*.78+1.83*bell(r*41.));
 c+=vec3(.56,.83,1.)*bell(st.y*229.)*bell(st.x*4.4)*(.19+3.2*exp(-age));
 return c+nebula(st,min(age,8.),seed);
}
void main(){
 vec2 st=(gl_FragCoord.xy-.5*res)/min(res.x,res.y);
 vec2 p=(st-offset)/radius;
 float px=radius*min(res.x,res.y);
 float r=length(p)-1.;
 float t=clock;
 float g=hash(gl_FragCoord.xy);
 vec3 c=vec3(.002,.003,.009);
 c+=vec3(.81,.9,1.)*(star(st*37.)+star(st*88.)+star(st*176.));
 float z=sqrt(max(0.,1.-dot(p,p)));
 vec3 v=local(vec3(p,z));
 float jitter=0.;
 vec3 glow=vec3(0.);
 if(r>-.08 && r<2.8)glow=corona(vec3(normalize(p),0.),r,t,jitter);
 float dist=r-jitter;
 float front=r<0.?z:-20.;
 bool falling=collapse>0. && collapse<5.96;
 float drain=falling ? smoothstep(.24,1.55,collapse) : 0.;
 float visible=1.;
 if(falling && r>-.08 && r<2.8) {
   vec3 limb=local(vec3(normalize(p+vec2(.00001,0.)),0.));
   visible=(1.-smoothstep(.0,.62,collapse-arrival(limb)))*(1.-smoothstep(1.1,2.24,collapse));
 }
 if(r<.014 && (!falling || collapse<3.92)){
   if(falling) {
     vec4 hit=intersectSurface(p,z,collapse);
     if(hit.w>=0.) {
       front=hit.w;
       vec3 body=fallingBody(hit.xyz,front,collapse,px);
       float grazing=smoothstep(.02,.43,front);
       float open=smoothstep(.79,2.87,collapse);
       float weight=(1.-.74*open*(1.-grazing))*(1.-smoothstep(2.0,3.92,collapse));
       c=mix(c,body*(.91+.19*g),weight*(1.-smoothstep(-1./px,1./px,dist)));
     }else front=-20.;
   }else {
     vec3 body=photosphere(v,z,t,px);
     c=mix(c,body*(.91+.19*g),1.-smoothstep(-1./px,1./px,dist));
   }
 }
 if(r>-.08){
   c+=glow*smoothstep(-.017,.003,r)*(.07+.93*visible);
   c+=visible*(vec3(1.,.47,.105)*exp(-abs(dist)*94.)*.84+vec3(1.61,.97,.35)*bell(dist*490.));
 }
 if(r<.35 && drain<1.){
   for(int i=0;i<8;i++)c+=arcade(p,front,sites[i],float(i)*1.81)*(1.-drain);
 }
 if(eruption<9.6 && collapse<0.)c+=ejection(p,front,g);
 c*=mix(vec3(1.,.38,.4),vec3(1.),min(1.,temp));
 c.gb+=c.rr*max(0.,temp-1.)*vec2(.54,.65);
 if(collapse>=0.){
   float dark=smoothstep(5.51,5.96,collapse)*(1.-smoothstep(6.65,6.97,collapse));
   c*=1.-dark*.98*bell(length(st-offset)*3.1);
   c+=streams(st-offset,collapse,g);
   c+=infall((st-offset)/max(envelope,.014),collapse);
   if(collapse<6.3){
     float age=collapse;
     float pressure=smoothstep(2.04,3.86,age)*(1.-smoothstep(5.46,5.96,age));
     float contraction=smoothstep(3.06,4.85,age);
     float d=length(st-offset);
     float u=d/max(.002,radius);
     float core=bell(u*(2.43-.93*contraction))+.092*bell(u*.82)+.029*bell(d*11.);
     vec3 tint=mix(vec3(1.,.36,.069),vec3(1.,.84,.67),contraction);
     c+=tint*core*pressure*(1.67+3.87*contraction);
   }
   c+=vec3(.34,.54,1.)*dark*(bell(length(st-offset)*361.)*6.5+.2*bell(length(st-offset)*65.));
   if(collapse>6.57)c+=aftershock(st-offset,collapse,g);
 }
 c=1.-exp(-c*1.21);
 if(earth>0.){
   vec2 d=(p-vec2(.76,.748))*earth;
   float coast=n(vec3(d*3.,1.)+fb(vec3(d*2.,0.)));
   vec3 land=mix(vec3(.044,.27,.59),vec3(.17,.41,.23),smoothstep(.51,.55,coast));
   land=mix(land,vec3(.94),smoothstep(.53,.81,n(vec3(d*6.+coast,3.))));
   land*=clamp(.49-dot(d,vec2(.66)),.11,1.);
   land+=vec3(.27,.52,.79)*bell((length(d)-.94)*14.);
   c=mix(c,land,1.-smoothstep(1.-earth/px,1.+earth/px,length(d)));
 }
 color=vec4(c+.011*(g-.5),1.);
}
`;function fe(t){const e=t.getContext("webgl2",{alpha:!1,depth:!1,antialias:!1});if(!e)throw Error("WebGL2 unavailable");function i(a,u){const l=e.createProgram(),h=`#version 300 es
    void main(){
      vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
      gl_Position=vec4(p*2.-1.,0.,1.);
    }`;for(const[E,k]of[[e.VERTEX_SHADER,u||h],[e.FRAGMENT_SHADER,a]]){const R=e.createShader(E);e.shaderSource(R,k),e.compileShader(R),e.attachShader(l,R),e.deleteShader(R)}if(e.linkProgram(l),!e.getProgramParameter(l,e.LINK_STATUS)){const E=e.getAttachedShaders(l).map(k=>e.getShaderInfoLog(k)).join(" ");throw Error(E+e.getProgramInfoLog(l))}return l}const s=i(re),r=i(ce),c=e.createTexture();e.bindTexture(e.TEXTURE_3D,c),e.texStorage3D(e.TEXTURE_3D,1,e.RGBA8,128,128,128),e.texParameteri(e.TEXTURE_3D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_3D,e.TEXTURE_MAG_FILTER,e.LINEAR);const v=e.createFramebuffer();e.bindFramebuffer(e.FRAMEBUFFER,v),e.useProgram(s),e.viewport(0,0,128,128);const p=e.getUniformLocation(s,"layer");for(let a=0;a<128;a++)e.framebufferTextureLayer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0,c,0,a),e.uniform1f(p,a),e.drawArrays(e.TRIANGLES,0,3);e.bindFramebuffer(e.FRAMEBUFFER,null),e.deleteFramebuffer(v),e.deleteProgram(s);const g=i(`#version 300 es
    precision highp float;
    in vec3 light;
    out vec4 color;
    void main(){color=vec4(light,1.);}`,ie);function M(a){const u={},l=e.getProgramParameter(a,e.ACTIVE_UNIFORMS);for(let h=0;h<l;h++){const E=e.getActiveUniform(a,h).name;u[E]=e.getUniformLocation(a,E)}return u}const q=M(r),d=M(g);function z(a,u,l){e.useProgram(a),e.uniform2f(u.res,t.width,t.height);for(const h of Object.keys(l))h in u&&typeof l[h]=="number"&&e.uniform1f(u[h],l[h]);e.uniform2fv(u.offset,l.offset),e.uniform3fv(u.launch,l.launch)}return{resize(a,u){t.width=a,t.height=u,e.viewport(0,0,a,u)},draw(a){z(r,q,a),e.uniform4fv(q["sites[0]"],a.sites),e.drawArrays(e.TRIANGLES,0,3);const{collapse:u,eruption:l}=a;(u<0&&l>.64&&l<9.6||u>1.78&&u<14.66)&&(z(g,d,a),e.enable(e.BLEND),e.blendFunc(e.ONE,e.ONE),e.drawArrays(e.LINES,0,u>0?34e3:25600),e.disable(e.BLEND))},dispose(){e.deleteTexture(c),e.deleteProgram(g),e.deleteProgram(r)}}}const de=6.65,te=9.6;function he(t){const e=C((t-.24)/5.41,0,1),i=X(e**1.66),s=.029*X(C((t-de)/.53,0,1)),r=1-.996*i+s,c=1-.996*X(e**5.2)+s;return{radius:r,envelope:c,plunge:i}}function J([t,e,i],s,r,c){const v=s+c/(1+.44*e*e),p=t*Math.sin(v)+i*Math.cos(v);return[t*Math.cos(v)-i*Math.sin(v),e*Math.cos(r)+p*Math.sin(r),p*Math.cos(r)-e*Math.sin(r)]}function ne([t,e,i],s,r,c){const v=e*Math.cos(r)-i*Math.sin(r),p=e*Math.sin(r)+i*Math.cos(r),g=s+c/(1+.44*v*v);return[t*Math.cos(g)+p*Math.sin(g),v,p*Math.cos(g)-t*Math.sin(g)]}const oe=(t,e)=>[Math.cos(t)*Math.sqrt(1-e*e),Math.sin(t)*Math.sqrt(1-e*e),e],G=[[.72,.04,1],[-.74,.22,.56],[2.09,-.18,.42],[-2.64,.03,.71],[1.38,-.8,.82],[-.14,-.92,.56],[-1.39,-.42,.51],[2.69,.62,.44]].map(([t,e,i])=>[...ne(oe(t,e),0,.08,0),i]),$={mass:1,kelvin:5770,gravity:1,activity:.73,speed:1},ae=109,Z=[.76,.748],C=(t,e,i)=>Math.max(e,Math.min(t,i)),X=t=>t*t*(3-2*t),V=(t,e,i)=>t+(e-t)*i;function pe(){const t={...$};let e=.389,i=0,s=.026,r=0,c=.08,v=0,p=10,g=.72,M=!1,q=-1,d=null,z=0,a=1,u=0,l=!1,h=G[0],E=0;const k=new Float32Array(4*G.length);function R(m){if(!l)return;const y=1-(1-C((m-.82)/3.55,0,1))**2.25,n=X(C((m-6.2)/3.4,0,1)),o=Math.sqrt(t.mass/t.gravity),w=C(1/Math.sqrt(t.gravity),.73,1.38),T=V(.705,.178/w,y),A=V(-.48,-.291,y)*(1-n);e=V(T/o,.389/Math.max(1,o),n),i=A*Math.cos(g),s=.021+A*Math.sin(g),m>=te&&(l=!1)}function x(m,b,y,n){d={from:[e,i,s],to:[m,b,y],elapsed:0,duration:n}}function j(m){let b=-2,y=[0,0];for(let n=0;n<10;n++){const o=Math.PI*2,w=o*(.044*Math.sin(n*3.73+.82)+.019*Math.cos(n*12.2)),T=z+(r+m*t.speed*.014)/(1+.44*Math.sin(w)**2),A=o*(.166+n*.381966)-T,S=Math.cos(w)*Math.sin(A),N=Math.sin(w),H=Math.cos(w)*Math.cos(A),O=H*Math.cos(c)-N*Math.sin(c);O>b&&(y=[S,N*Math.cos(c)+H*Math.sin(c)],b=O)}return b>.34?y:[0,0]}function I(m,b=!1){const y=b?.001:1.68;if(l=!1,q=-1,M=m==="earth",M)x(2.73,-2.73*a*Z[0],-2.73*a*Z[1]+.035,y);else if(m==="surface"){const[n,o]=j(y);x(3.82,-3.82*a*n,-3.82*a*o+.026,y)}else m==="limb"?x(1.21/a,-.858,-.721,y):x(.389/Math.max(1,a),0,.026,y)}function F(m,b=0,y=0){d=null,l=!1;const n=C(e*m,.188,8);i=b+(i-b)*n/e,s=y+(s-y)*n/e,e=n,L()}function L(){const m=e*a*(M?1.09:1)+.18,b=Math.max(1,Math.hypot(i,s)/m);i/=b,s/=b}function P(m,b,y=!1){(!l||y)&&(d=null),y||e>.62&&!l?(l=!1,i+=m,s+=b,L()):(z-=m/e,c=C(c+b/e,-1.44,1.44))}function B(){let m=-1/0,b=.72;for(const y of G){const[n,o,w]=J(y,z,c,r),T=y[3]-.88*Math.abs(w-.12);w>-.2&&w<.65&&T>m&&(b=Math.atan2(o,n),m=T)}return b}function D(m=B(),b=!0){if(q=-1,u=0,E++,p=0,g=m,h=ne(oe(m,.245),z,c,r),b){l=!0,M=!1;const y=.705/Math.sqrt(t.mass/t.gravity);x(y,-.48*Math.cos(m),.021-.48*Math.sin(m),.82)}}function Y(){l=!1,x(.389/Math.max(1,a),0,.026,.63),M=!1,p=10,q=0}function U(m){if(d){d.elapsed+=m*(l||q>=0?t.speed:1);const o=X(Math.min(1,d.elapsed/d.duration)),[w,T,A]=d.from,[S,N,H]=d.to,O=w*Math.pow(S/w,o),ee=Math.abs(S-w)<1e-5?o:(O-w)/(S-w);e=O,i=V(T,N,ee),s=V(A,H,ee),o===1&&(d=null)}const b=t.speed*m;v+=b,r+=b*.014,p+=b,q>=0&&(q=Math.min(14.68,q+b)),l&&p>=.82&&(d=null,R(p));const n=(Math.sqrt(t.mass/t.gravity)-a)*(1-Math.exp(-m*5));if(M){for(let o=0;o<2;o++)d&&(d.to[o+1]-=Z[o]*d.to[0]*n);i-=Z[0]*e*n,s-=Z[1]*e*n}a+=n,t.activity>.91&&q<0?(u+=b,u>5.6&&p>=te&&(u=0,D(g+2.41,!1))):u=0}function K(){Object.assign(t,$),E=0,p=10,q=-1,z=0,a=1,r=0,c=.08,v=0,u=0,I("full")}function Q(){const m=he(q),b=a*m.radius;for(let y=0;y<G.length;y++){const n=G[y];k.set(J(n,z,c,r),4*y),k[4*y+3]=n[3]}return{launch:J(h,z,c,r),sites:k,sequence:E,radius:e*b,offset:[i,s],clock:v,longitude:z,spin:r,latitude:c,envelope:e*a*m.envelope,temp:t.kelvin/5770+m.plunge**6*2,gravity:t.gravity,activity:t.activity,eruption:p,bearing:g,earth:M?ae*b:0,collapse:q}}return{settings:t,preset:I,zoom:F,drag:P,advance:U,erupt:D,collapse:Y,reset:K,state:Q,get zoomLevel(){return e/.389},get moving(){return l||q>=0?t.speed>0&&(!!d||l):!!d}}}function ue(){let t,e,i,s,r,c,v,p,g;function M(){if(!window.AudioContext)return;if(t){t.resume().catch(()=>{});return}t=new AudioContext,e=t.createGain(),e.gain.value=0,e.connect(t.destination);function d(){const h=t.createGain();return h.gain.value=0,h.connect(e),h}function z(h,E){const k=t.createOscillator();return k.frequency.value=E,k.connect(h),k.start(),k}i=d(),s=d(),c=d(),r=d(),v=z(i,52),z(i,52.34),z(i,104.12),p=z(s,157),z(s,208.41),z(c,311.13),z(c,466.25),z(c,623);const a=t.createBuffer(1,t.sampleRate*4,t.sampleRate),u=a.getChannelData(0);for(let h=0;h<u.length;h++)u[h]=Math.random()*2-1;const l=t.createBufferSource();l.buffer=a,l.loop=!0,g=t.createBiquadFilter(),g.type="lowpass",g.Q.value=.32,l.connect(g).connect(r),l.start()}function q({collapse:d,eruption:z,activity:a},u){if(!t)return;const l=t.currentTime,h=Math.max(0,Math.min(1,d/5.63)),E=d-6.65,k=E>=0?Math.exp(-E*1.18):0,R=z<1.02?z*.83:Math.exp(-.61*(z-1.02)),x=E<0?0:Math.exp(-E*.29),j=k+.58*R,I=d>5.54&&E<0,F=E>0?.02:.11*h,L=(P,B,D=.064)=>P.setTargetAtTime(B,l,D);L(e.gain,u===0||I?0:.48,I?.042:.022),L(v.frequency,52+h*28+j*74-(E>0?42:0),.091),L(p.frequency,157+h*156+R*34),L(i.gain,.046+.148*j+F),L(s.gain,.013+.026*h+.021*R,.115),L(c.gain,.003+x*.043+.012*R,.17),L(g.frequency,216+a*185+F*5900+j*3440,.045),L(r.gain,.085+F+j*.77+x*.17,.037)}return{unlock:M,tick:q,pause(){t==null||t.suspend().catch(()=>{})},close(){t==null||t.close().catch(()=>{}),t=null}}}function ve(t,e,i){const s=pe(),r=ue(),c=matchMedia("(prefers-reduced-motion: reduce)"),v=new Map;let p,g,M,q=!0,d=1,z=[0,0],a=0,u=225e4,l=!1,h=0,E=0;const k=n=>e(n);function R(){!g&&p&&!document.hidden&&(g=requestAnimationFrame(I))}function x(){i&&r.unlock(),t.parentElement.classList.add("sol-start"),q=!0,R()}function j(){if(!p)return;const n=t.clientWidth,o=t.clientHeight;if(!n||!o)return;const w=Math.min(2.5,devicePixelRatio,Math.sqrt(u/(n*o))),T=Math.round(n*w),A=Math.round(o*w);(T!==t.width||A!==t.height)&&p.resize(T,A),M=null,q=!0,R()}function I(n){if(g=null,!p||document.hidden)return;const o=M==null?1/60:Math.max(.001,(n-M)/1e3),w=s.moving||v.size||d!==1||q;if(M!=null&&!w&&o<.031){R();return}M=n;const T=Math.min(.13,o);if(d!==1){const N=Math.abs(Math.log(d))<.003?d:d**(1-Math.exp(-T*16));s.zoom(N,...z),d/=N}s.advance(T);const A=Math.round(s.zoomLevel*10)/10;E!==A&&(k({zoom:A}),E=A);const S=s.state();r.tick(S,s.settings.speed),l=S.collapse>=14.66,p.draw(S),q=!1,!c.matches&&F()&&(a=o>.061?a+1:Math.max(0,a-2),a>16&&u>9e5&&(a=0,u=Math.round(u*.59),j())),h=Math.max(0,h-T),s.moving||d!==1||h>0||F()?R():M=null}function F(){const{eruption:n,collapse:o}=s.state();return s.settings.speed>0&&!l&&(!c.matches||n<9.6||o>=0)}function L(n){const o=t.getBoundingClientRect(),w=Math.min(o.width,o.height);return[(n.clientX-o.left-o.width*.5)/w,(o.height*.5-n.clientY+o.top)/w]}function P(n,o){x(),z=o,d=C(d*n,.19,5),k({mode:"custom"})}function B(n){n.preventDefault(),P(Math.exp(C(-n.deltaY*(n.deltaMode?.045:.002),-.51,.51)),L(n))}function D(n){!p||n.button!==0||v.size>=2||(x(),t.setPointerCapture(n.pointerId),v.set(n.pointerId,L(n)))}function Y(n){const o=v.get(n.pointerId);if(!o)return;const w=L(n);if(v.size===2){const T=[...v.values()].find(N=>N!==o),A=N=>Math.hypot(N[0]-T[0],N[1]-T[1]),S=A(w)/Math.max(.01,A(o));s.zoom(C(S,.67,1.5),(T[0]+o[0])/2,(T[1]+o[1])/2),s.drag((w[0]-o[0])*.5,(w[1]-o[1])*.5,!0),k({mode:"custom"})}else s.drag(w[0]-o[0],w[1]-o[1],n.shiftKey);v.set(n.pointerId,w),q=!0,R()}function U(n){v.delete(n.pointerId)}function K(){document.hidden?(cancelAnimationFrame(g),g=null,v.clear(),r.pause()):(M=null,i&&r.unlock(),R())}function Q(n){n.preventDefault(),v.clear(),r.close(),p=null,k({failed:!0})}function m(){try{p=fe(t),p.resize(t.width,t.height),j(),k({failed:!1})}catch(n){console.warn(n),k({failed:!0})}}m();const b=new ResizeObserver(j);b.observe(t);const y={pointerdown:D,pointermove:Y,pointerup:U,pointercancel:U,lostpointercapture:U,wheel:B,webglcontextlost:Q,webglcontextrestored:m};for(const[n,o]of Object.entries(y))t.addEventListener(n,o,{passive:!1});return document.addEventListener("visibilitychange",K),c.addEventListener("change",R),{act(n,o){if(x(),d=1,n==="zoom"){P(o,[0,0]);return}n==="set"?(Object.assign(s.settings,o),h=1.6):n==="reset"?(s.reset(),h=1.7,k({mode:"full",collapsed:!1})):n==="erupt"||n==="collapse"?(s.settings.speed=1,n==="collapse"?s.collapse():s.erupt(),k({mode:"custom",collapsed:n==="collapse"})):(s.preset(n,c.matches),z=[0,0],k({mode:n,collapsed:!1})),k({settings:{...s.settings}})},audio(n){i=n,n?x():r.close()},dispose(){cancelAnimationFrame(g),b.disconnect(),document.removeEventListener("visibilitychange",K),c.removeEventListener("change",R);for(const[n,o]of Object.entries(y))t.removeEventListener(n,o);p==null||p.dispose(),r.close()}}}const me=[["시점","전경에서 드래그하면 태양이 회전합니다. 휠이나 두 손가락으로 확대하면 드래그로 표면을 훑을 수 있습니다. 전경 버튼으로 돌아오세요."],["지구 비교","기본 태양의 지름은 지구의 약 109배입니다. 두 천체의 지름 비율만 맞췄습니다. 지구를 가까이 옮겨 놓아 실제 공전 거리는 반영하지 않습니다."],["태양 활동","적도 쪽이 극보다 빨리 도는 모습을 압축해서 보여줍니다. 활동을 92% 이상으로 높이면 여러 방향으로 분출이 이어집니다. 분출과 가상 붕괴 버튼을 누르면 1배속으로 시작합니다."],["가상 실험","질량과 표면 중력을 정하면 그 조합에 맞게 반지름을 바꿉니다. 온도는 빛깔에, 중력은 분출 범위에 영향을 줍니다. 붕괴는 상상으로 만든 연출입니다."]],ge=[["full","전경"],["limb","가장자리"],["surface","표면"],["earth","지구 비교"]],xe=[0,1,4,12],be={full:"드래그로 회전하고 휠이나 두 손가락으로 확대하세요.",custom:"확대 후 드래그로 시점을 옮길 수 있어요.",surface:"드래그해 흑점 주변을 둘러보세요.",limb:"가장자리에서 솟는 플라스마를 관찰하세요."};function W({name:t,label:e,settings:i,min:s,max:r,step:c,unit:v,change:p}){const g=i[t];return f.jsxs("label",{className:"sol-range",children:[f.jsx("span",{children:e}),f.jsxs("output",{children:[v==="%"?Math.round(g*100):g.toLocaleString("ko-KR"),v]}),f.jsx("input",{type:"range",min:s,max:r,step:c,value:g,"aria-label":e,onChange:M=>p({[t]:Number(M.target.value)})})]})}function Me(){const[t,e]=le(),i=_.useRef(t),s=_.useRef(null),r=_.useRef(null),[c,v]=_.useState(!1),[{failed:p,settings:g,mode:M,zoom:q,collapsed:d},z]=_.useReducer((x,j)=>({...x,...j}),{failed:!1,settings:$,mode:"full",zoom:1,collapsed:!1}),a=(x,j)=>{var I;return(I=r.current)==null?void 0:I.act(x,j)};_.useEffect(()=>{r.current=ve(s.current,z,i.current);const x=j=>{j.key==="Escape"&&v(!1),!(j.target!==document.body||j.metaKey||j.ctrlKey||j.altKey)&&((j.key==="+"||j.key==="=")&&a("zoom",1.42),j.key==="-"&&a("zoom",1/1.42),j.key==="0"&&a("full"))};return window.addEventListener("keydown",x),()=>{r.current.dispose(),window.removeEventListener("keydown",x)}},[]);const u=x=>a("set",x),l={settings:g,change:u},h=x=>{a(x),v(!1)},E=d?"가상 붕괴 · 초기화하면 태양이 돌아옵니다.":M==="earth"?"지름 비율 약 "+Math.round(ae*Math.sqrt(g.mass/g.gravity))+" 대 1 · 거리는 축소했습니다.":be[M],k=f.jsxs("div",{className:"sol-console",children:[f.jsxs("div",{className:"sol-tools",children:[f.jsxs("button",{className:"room-pill","aria-expanded":c,"aria-controls":"sol-panel",onClick:()=>v(!c),children:[f.jsxs("svg",{viewBox:"0 0 20 20","aria-hidden":"true",children:[f.jsx("path",{d:"M2 6h5m4 0h7M2 14h9m4 0h3"}),f.jsx("circle",{cx:"9",cy:"6",r:"2"}),f.jsx("circle",{cx:"13",cy:"14",r:"2"})]}),c?"닫기":"실험 설정"]}),d&&f.jsx("button",{className:"room-pill",onClick:()=>h("reset"),children:"초기화"})]}),f.jsxs("section",{hidden:!c,id:"sol-panel","aria-label":"실험 설정",children:[f.jsxs("div",{className:"sol-row",children:[f.jsx("b",{children:"관측"}),f.jsx("button",{onClick:()=>h("reset"),children:"초기화"})]}),f.jsx(W,{...l,name:"activity",label:"태양 활동",min:0,max:1,step:.01,unit:"%"}),f.jsx("div",{className:"sol-speed",children:xe.map(x=>f.jsx("button",{"aria-pressed":g.speed===x,onClick:()=>u({speed:x}),children:x?x+"×":"정지"},x))}),f.jsxs("div",{className:"sol-row sol-rule",children:[f.jsx("b",{children:"가상 실험"}),f.jsx("span",{children:"태양 기준"})]}),f.jsx(W,{...l,name:"mass",label:"질량",min:.25,max:3,step:.05,unit:"×"}),f.jsx(W,{...l,name:"kelvin",label:"표면 온도",min:3e3,max:12e3,step:10,unit:" K"}),f.jsx(W,{...l,name:"gravity",label:"표면 중력",min:.25,max:3,step:.05,unit:"×"}),f.jsx("button",{className:"sol-collapse",onClick:()=>h("collapse"),children:"가상 붕괴"})]}),!c&&f.jsxs("div",{className:"sol-zoom",children:[f.jsx("button",{"aria-label":"확대",onClick:()=>a("zoom",1.55),children:"+"}),f.jsxs("output",{children:[q.toFixed(1),"×"]}),f.jsx("button",{"aria-label":"축소",onClick:()=>a("zoom",1/1.55),children:"−"})]})]}),R=f.jsxs("div",{className:"sol-deck",children:[f.jsx("div",{className:"sol-views",children:ge.map(([x,j])=>f.jsx("button",{"aria-pressed":M===x,onClick:()=>h(x),children:j},x))}),f.jsxs("button",{className:"sol-launch",onClick:()=>h("erupt"),children:[f.jsx("svg",{viewBox:"0 0 20 20","aria-hidden":"true",children:f.jsx("path",{d:"M3 16a8 8 0 0 1 11 0M5 11C1 1 16-1 13 10M9 8c0-5 10-7 8 1"})}),"분출"]}),f.jsxs("button",{className:"sol-crush",onClick:()=>h("collapse"),children:[f.jsx("svg",{viewBox:"0 0 20 20","aria-hidden":"true",children:f.jsx("path",{d:"M2 2l5 5m-5 0h5V2m11 0-5 5m0-5v5h5M2 18l5-5m0 5v-5H2m16 5-5-5m5 0h-5v5"})}),"붕괴"]})]});return f.jsxs(se,{id:"sol",className:"sol"+(c?" sol-adjusting":""),notes:me,notesTitle:"태양 관측과 가상 실험",intro:"SOL은 태양의 변화를 압축해서 그린 실시간 시뮬레이터입니다. 관측 영상이나 태양 활동 예보로 사용할 수 없습니다.",instruction:p?"그래픽 가속을 사용할 수 없어 정지 화면으로 표시합니다.":E,sound:p?null:{on:t,toggle:()=>{r.current.audio(!t),e()}},controls:p?null:R,hud:p?null:k,children:[f.jsx("canvas",{ref:s,"aria-label":"회전과 확대가 가능한 태양. 더하기와 빼기 키로 확대 또는 축소하고 0으로 전경에 돌아갑니다.",onPointerDown:()=>v(!1)}),p&&f.jsx("div",{className:"sol-still"})]})}export{Me as default};
