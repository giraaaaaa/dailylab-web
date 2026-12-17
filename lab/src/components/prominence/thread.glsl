#version 300 es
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
