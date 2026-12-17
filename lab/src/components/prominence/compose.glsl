#version 300 es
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
