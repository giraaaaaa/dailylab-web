#version 300 es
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
