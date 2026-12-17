#version 300 es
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
