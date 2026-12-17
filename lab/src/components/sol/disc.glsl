#version 300 es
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
