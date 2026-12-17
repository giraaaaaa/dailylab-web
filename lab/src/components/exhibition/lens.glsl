#version 300 es
precision highp float;
in vec2 uv;
out vec4 fragment;
uniform sampler2D outgoing, incoming;
uniform vec4 first, second;
uniform vec2 res, focus, pointer;
uniform float progress, time;
uniform vec3 tint;
uniform float sky;

float hash(vec2 p){
  vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float stars(vec2 p,float n,float size){
  vec2 cell=floor(p*n);
  float k=hash(cell);
  vec2 q=fract(p*n)-.18-.64*vec2(hash(cell-9.3),hash(cell+33.));
  float h=dot(q,q)*size;
  return smoothstep(.78,1.,k)*(.60*exp(-h)+.085*exp(-.12*h))*(.68+.32*sin(k*340.+time*.84));
}
vec3 scene(sampler2D frame,vec4 rect,vec2 p){
  vec2 q=(p-rect.xy)/rect.zw;
  vec2 edge=min(q,1.-q);
  float mask=smoothstep(.0,.17,edge.x)*smoothstep(.0,.116,edge.y);
  return texture(frame,clamp(q,0.,1.)).rgb*mask;
}
void main(){
  vec2 aspect=res/min(res.x,res.y);
  vec2 p=uv+pointer*.008;
  vec2 d=(p-focus)*aspect;
  float r=length(d);
  float t=progress;
  vec3 col;
  if(t<.001){
    col=scene(outgoing,first,p);
  }else{
    // Bend the two views around the same moving light front.
    float wave=sin(3.14159*t);
    float front=t*1.57-.27;
    float gap=r-front;
    float lens=wave*exp(-gap*gap*22.);
    float a=lens*.61+wave*.16;
    vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*d/aspect;
    vec3 old=scene(outgoing,first,focus+q*(1.+.34*t+.65*lens));
    vec3 next=scene(incoming,second,focus+q*(.63+.37*t-.24*lens));
    float wipe=1.-smoothstep(-.23,.23,gap);
    col=mix(old,next,mix(t,wipe,wave));
    col+=tint*lens*(.082+.134*exp(-gap*gap*380.));
  }
  vec2 s=uv*aspect;
  float gate=1.-smoothstep(.07,.45,max(col.r,max(col.g,col.b)));
  float flecks=stars(s+pointer*.011,42.,370.)+.53*stars(s+pointer*.019,69.,172.);
  float motes=stars(s+pointer*.031+vec2(-.004,.008)*time,18.,180.);
  col+=gate*sky*(flecks*vec3(.81,.87,1.)+motes*tint*.84);
  fragment=vec4(col,1.);
}
