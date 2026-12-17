import{r as j,j as y}from"./index-DMz0yNKj.js";import{R as G}from"./Room-C7A5Snb1.js";import{B as W,F as B,W as T,O as U,S as V,C as X,V as H,P as k,a as _,D as I,M as D,b as q,H as O,c as Y,d as K,L as J,e as $,f as ee}from"./three.module-BSLaiYcT.js";import"./rooms-QRNt4ePR.js";const te=`
M23 229 Q19 218 25 210 L30 197 L28 176 Q21 155 28 139
Q20 137 15 128 L8 112 Q20 114 32 124
Q52 110 80 115 C113 119 125 112 136 90 L145 70
Q132 71 122 57 Q137 55 150 63 L158 55
Q172 52 181 63 L207 78 Q208 84 201 90 L191 89 Q180 87 175 90 L163 88
Q158 105 157 125 Q158 148 138 159
L130 180 L141 211 L151 219 L150 224 L139 224 L132 216
L118 183 L115 165 L110 172 L106 210 L116 225 L115 229 L102 229
L97 222 L98 166 Q80 163 62 155 L50 177 L64 196 L71 214 L80 220 L80 225 L68 225
L61 217 L54 200 L38 183 L37 173 L38 183 L40 200 L30 216 L34 223 L40 226 L40 229 Z
M165 58 Q169 47 181 46 Q179 54 165 60Z
M146 70 Q142 61 132 56 C110 45 98 41 93 21 Q100 32 110 35
Q105 29 107 14 Q110 28 120 38 L130 42 Q123 28 125 19 Q134 40 141 43 L153 49
Q138 21 151 3 Q146 25 159 38 Q167 29 165 14 Q176 27 163 45 L165 54 L156 62 Z
M156 58 Q163 48 172 41 Q190 26 181 5 Q196 21 183 39 Q208 25 207 10
Q214 25 200 37 Q211 35 220 26 Q216 41 190 45 Q174 48 168 59Z`,N=`M192 115
Q165 91 136 82 C104 73 50 28 2 1 Q19 23 53 49
L10 31 Q24 53 65 71 L17 60 Q34 79 76 91 L30 85 Q52 104 88 108
L44 107 Q60 122 109 124 L66 132 Q98 144 127 139 L100 147 Q125 155 148 150
L134 157 Q155 164 176 155 L186 154 L190 174 L159 212 Q181 226 207 229 L207 119 Z`,ne=N+`
M198 118 Q188 110 191 97 Q201 79 218 89 L227 96 Q239 97 240 108
L225 104 L213 111 L217 126 L201 142 Z`,z=440;function oe(){function p(u,x,e){const a=document.createElement("canvas");a.width=720,a.height=z;const t=a.getContext("2d",{willReadFrequently:!0});t.scale(a.width/(e?414:224),z/228),t.translate(0,-1),t.fill(new Path2D(u)),e&&t.fill(new Path2D("M194 98 L220 100 L214 119 L227 135 L207 157 L182 131 Z")),e&&(t.translate(414,0),t.scale(-1,1),t.fill(new Path2D(N)));const n=t.getImageData(0,0,a.width,z).data;return Array.from({length:z},(l,i)=>{const m=[];let c=-1;for(let s=0;s<=a.width;s++)if(s<a.width&&n[(i*a.width+s)*4+3]>75)c<0&&(c=s);else if(c>=0){const L=x*(c/a.width-.5),h=x*(s/a.width-.5);m.push(e?[L,h]:[-h,-L]),c=-1}return m})}const d=p(ne,3.42,!0),o=p(te,2.45,!1);return d.map((u,x)=>u.flatMap(([e,a])=>o[x].map(([t,n])=>[e,a,t,n])))}function ae(p,d){let o=[p];for(const[u,x,e,a]of d){const t=[];for(const[n,l,i,m]of o){if(u>=l||x<=n||e>=m||a<=i){t.push([n,l,i,m]);continue}const c=Math.max(n,u),s=Math.min(l,x);n<c&&t.push([n,c,i,m]),s<l&&t.push([s,l,i,m]),i<e&&t.push([c,s,i,e]),a<m&&t.push([c,s,a,m])}if(o=t,!o.length)break}return o}function re(p){const d=[],o=[];function u(a,t,n,l){const i=d.length/3;d.push(...a,...t,...n,...l),o.push(i,i+1,i+2,i,i+2,i+3)}const x=2.24;p.forEach((a,t)=>{const n=x*(.5-t/z),l=n-x/z;for(const i of a){const[m,c,s,L]=i;for(const h of[m,c])u([h,n,s],[h,n,L],[h,l,L],[h,l,s]);for(const h of[s,L])u([m,n,h],[c,n,h],[c,l,h],[m,l,h]);for(const[h,P]of[[t-1,n],[t+1,l]])for(const[f,v,r,w]of ae(i,p[h]||[]))u([f,P,r],[v,P,r],[v,P,w],[f,P,w])}});const e=new W;return e.setAttribute("position",new B(d,3)),e.setIndex(o),e.computeVertexNormals(),e}const S=Math.PI,Q=4.19;function se(){const p=document.createElement("canvas");p.width=1500,p.height=880;const d=p.getContext("2d"),o=new K(p);return o.generateMipmaps=!1,o.minFilter=J,{texture:o,paint:(x,e,a)=>{d.clearRect(0,0,1500,880);const t=1500/4.64;d.fillStyle="white";for(let n=0;n<x.length;n++)for(const[l,i,m,c]of x[n]){const s=Math.floor(750+t*(l*a-c*e)),L=Math.ceil(750+t*(i*a-m*e));d.fillRect(s,n*2,L-s,2)}o.needsUpdate=!0}}}const Z=`
 varying vec3 P;
 void main(){
   P=(modelMatrix*vec4(position,1.)).xyz;
   gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
 }`,ce=`
 varying vec3 P;
 uniform vec2 sun;
 uniform sampler2D castMap;
 uniform float floorPlane;
 float shade(vec2 uv){
   if(uv.x<=0.01||uv.x>=.99||uv.y<-.02||uv.y>1.02)return 0.;
   vec2 s=vec2(.00086,.0017);
   float a=0.;
   for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++){
     vec2 n=vec2(float(i),float(j));
     vec2 point=uv+s*n;
     if(point.y>=0.&&point.y<=1.)a+=texture2D(castMap,point).a*(3.-abs(n.x))*(3.-abs(n.y));
   }
   return a/81.;
 }
 void main(){
   vec2 w=P.xz;
   float wall=min(P.x,P.z)+4.19;
   float d=max(P.x,P.z)+4.19;
   float h=max(P.y+1.54,0.);
   float facing=P.x<P.z?sun.x:sun.y;
   float cone=dot(vec2(sun.y,-sun.x),w);
   float rad=length(vec2(cone,P.y)*vec2(.55,.75));
   float ambient=.76+.09*smoothstep(0.,3.,h)-.12*exp(-1.82*d)-.23*exp(-6.*h);
   float direct=pow(max(.0,1.-rad*.27),2.)*facing;
   vec3 col=vec3(.935,.89,.818)*ambient+vec3(.27,.25,.20)*direct;
   col+=vec3(.045,.035,.018)*smoothstep(-.1,1.3,cone*.45+h*.94);
   col-=.023*exp(-abs(mod(d,4.19)-.01)*180.);
   float occluded=shade(vec2(cone/4.64,P.y/2.24)+.5)*smoothstep(.0,.4,-dot(w,sun));
   col=mix(col,vec3(.19,.153,.139)*ambient+.047*direct,occluded*.977);
   if(floorPlane>.5){
     vec2 q=w+sun*.36;
     float r=length(w);
     col=vec3(.898,.85,.774)*(.98-.19*exp(-5.*wall)-.04*exp(-.3*wall));
     col*=1.-.24*exp(-dot(q,q)*.56)-.44*exp(-22.*abs(r-1.03));
     col+=vec3(.10,.025,.005)*exp(-r*r*.3);
     col*=1.-.032*exp(-abs(mod(P.x-P.z+2.,3.)-1.5)*195.);
   }
   float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005838))));
   gl_FragColor=vec4(col+(noise-.5)*.029,1.);
 }`,ie=`
 varying vec3 P;
 uniform vec2 sun;
 void main(){
   vec3 n=normalize(cross(dFdx(P),dFdy(P)));
   vec3 l=normalize(vec3(sun.x,1.1,sun.y));
   float key=max(.0,dot(n,l));
   float edge=pow(max(.0,dot(n,normalize(vec3(.28,.82,.41)))),4.);
   float brush=sin(P.y*618.)*.5+.5;
   float gleam=sin(P.z*2.67+P.x*1.93+P.y*4.46)*.5+.5;
   float occlusion=smoothstep(.05,1.8,abs(P.x)+abs(P.z)*.51+P.y*.38+.14);
   vec3 dark=vec3(.51,.032,.009);
   vec3 bright=vec3(1.,.315,.07);
   vec3 c=mix(dark,bright,clamp(key*.9+edge*.32+occlusion*.28+n.y*.26,.0,1.));
   c+=vec3(.074,.038,.01)*brush+vec3(.13,.062,.02)*n.y;
   c+=vec3(.12,.06,.03)*smoothstep(.61,.85,abs(P.z));
   c*=.62+.19*smoothstep(-1.13,.93,P.y)+.28*gleam;
   c+=vec3(.13,.081,.025)*pow(gleam,6.)*key;
   gl_FragColor=vec4(c,1.);
 }`;function le(p){const d=new T({canvas:p,antialias:!0,powerPreference:"low-power"}),o=new U(-1,1,1,-1,.1,80),u=new V;u.background=new X(15195853);const x={value:new H(1,0)},e=oe(),a=se(),t=(f,v,r=0,w=0,M=0)=>{const g=new $(f,v);return g.position.set(r,w,M),u.add(g),g},n=f=>new _({vertexShader:Z,fragmentShader:ce,side:I,uniforms:{sun:x,castMap:{value:a.texture},floorPlane:{value:f?1:0}}}),l=n(!1);t(new k(34,28),l,17-Q,12.46,-Q),t(new k(34,28),l,-Q,12.46,17-Q).rotation.y=S/2,t(new k(34,34),n(!0),17-Q,-1.54,17-Q).rotation.x=-S/2,t(re(e),new _({vertexShader:Z,fragmentShader:ie,side:I,uniforms:{sun:x}}));const i=new D({color:16512747,roughness:.7});t(new q(1.06,1.06,.39,100),i,0,-1.315,0),t(new q(.985,.985,.04,96),new D({color:9205860}),0,-1.52,0),u.add(new O(16775930,15318440,1.55));const m=new Y(16775137,2.2);u.add(m);let c,s;function L(f){const v=c/s,r=S*.5*f,w=Math.cos(r),M=Math.sin(r);x.value.set(w,M),m.position.set(w,1.8,M),a.paint(e,w,M);const g=1-ee.smoothstep(v,.66,1.17),E=1-2*f,C=S/4-E*(.048+.59*g-(1-g)*f*.145),F=.164+.593*g,b=Math.max(4.42,(6.91-2.73*g+.31*f)/v),A=-(1.24+.34*f)*E*(1-.88*g),R=.158+1*g-(v<1.33?.36:0);o.left=A-v*b/2,o.right=A+v*b/2,o.top=R+b/2,o.bottom=R-b/2,o.position.set(Math.cos(C)*Math.cos(F),Math.sin(F),Math.sin(C)*Math.cos(F)).multiplyScalar(16),o.lookAt(0,0,0),o.updateProjectionMatrix(),d.render(u,o)}function h(){c=Math.max(1,p.clientWidth),s=Math.max(1,p.clientHeight),d.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(3e6/c/s))),d.setSize(c,s,!1)}h();function P(){u.traverse(v=>{var r,w;(r=v.geometry)==null||r.dispose(),(w=v.material)==null||w.dispose()}),a.texture.dispose();const f=d.getContext();f.pixelStorei(f.UNPACK_FLIP_Y_WEBGL,!1),f.pixelStorei(f.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),d.dispose()}return{draw:L,resize:h,dispose:P}}const ue=[["한 조각에 두 동물","사슴과 새를 같은 높이로 놓고 아주 얇게 440층으로 자릅니다. 각 층에서 두 그림의 너비가 직각으로 겹치는 부분만 남겨 쌓으면 이 조각이 됩니다."],["조명의 방향","조각은 고정되어 있습니다. 빛이 회전하면 각 층이 가리는 구간을 새 방향에서 계산해 두 벽에 이어 그립니다. 가운데에서 멈추면 어느 동물도 아닌 그림자가 보입니다."],["시선의 이동","빛을 따라 두 벽 사이를 천천히 이동합니다. 두 끝에서 한 번씩 멈춰 조각의 어느 부분이 날개와 뿔을 만드는지 찾아보세요."]];function pe(){const p=j.useRef(null),d=j.useRef(null),o=j.useRef(null),[u,x]=j.useState(!1);return j.useEffect(()=>{const e=p.current,a=matchMedia("(prefers-reduced-motion: reduce)");let t;try{t=le(e)}catch(r){console.warn(r),x(!0);return}let n=0,l=0,i=0,m=0,c=null;function s(r){n=Math.max(0,Math.min(1,r)),t.draw(n),d.current.value=String(Math.round(n*90)),d.current.setAttribute("aria-valuetext",Math.round(n*90)+"도")}function L(r,w){if(cancelAnimationFrame(l),!w||a.matches)return s(r);const M=n,g=performance.now(),E=300+Math.abs(M-r)*1420;function C(F){const b=Math.min(1,Math.max(0,(F-g)/E));s(M+(r-M)*b*b*(3-2*b)),b<1&&(l=requestAnimationFrame(C))}l=requestAnimationFrame(C)}o.current=L;function h(r){!r.isPrimary||r.button!==0||(cancelAnimationFrame(l),i=r.clientX,m=n,c=r.pointerId,e.setPointerCapture(c))}function P(r){r.pointerId===c&&L(m+(r.clientX-i)/(.59*e.clientWidth),!1)}function f(r){r.pointerId===c&&(c=null,r.type!=="pointercancel"&&(Math.abs(r.clientX-i)<3?L(n<.5?1:0,!0):(n<.15||n>.85)&&L(Math.round(n),!0)))}const v=new ResizeObserver(()=>{t.resize(),s(n)});return v.observe(e),e.addEventListener("pointerdown",h),e.addEventListener("pointermove",P),e.addEventListener("pointerup",f),e.addEventListener("pointercancel",f),s(0),()=>{cancelAnimationFrame(l),v.disconnect(),e.removeEventListener("pointerdown",h),e.removeEventListener("pointermove",P),e.removeEventListener("pointerup",f),e.removeEventListener("pointercancel",f),t.dispose(),o.current=null}},[]),y.jsxs(G,{id:"shadow",tone:"light",className:"shadow-gallery",notesTitle:"하나의 조각, 두 방향",notes:ue,instruction:u?"그래픽 가속을 켜면 조명을 움직일 수 있습니다.":"화면을 좌우로 밀어 빛을 돌려보세요.",controls:!u&&y.jsxs("div",{className:"shadow-track",children:[y.jsx("button",{onClick:()=>{var e;return(e=o.current)==null?void 0:e.call(o,0,!0)},children:"사슴"}),y.jsx("input",{ref:d,type:"range","aria-label":"빛의 각도",min:"0",max:"90",defaultValue:"0",onInput:e=>{var a;return(a=o.current)==null?void 0:a.call(o,Number(e.target.value)/90,!1)}}),y.jsx("button",{onClick:()=>{var e;return(e=o.current)==null?void 0:e.call(o,1,!0)},children:"새"})]}),children:[y.jsx("canvas",{ref:p,"aria-label":"조명을 돌리면 사슴과 새의 그림자를 만드는 주홍빛 조각"}),u&&y.jsx("div",{className:"shadow-fallback"})]})}export{pe as default};
