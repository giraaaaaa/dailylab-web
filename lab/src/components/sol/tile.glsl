#version 300 es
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
