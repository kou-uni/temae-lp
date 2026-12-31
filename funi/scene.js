/* funi — ゼリーの粒ふたつ。1枚の板に、光線を1本ずつ飛ばして描く（WebGL、部品なし）。
   形は距離関数。向き合う面だけが平らになり、間は必ず残る＝触れても混ざらない。 */
(function () {
'use strict';
var FRAG = `
precision highp float;
uniform vec2 R,S; uniform float T,F,RN,HQ,GL; uniform vec3 C,Q,RD; uniform vec4 A,B; uniform vec2 LA,LB,AL,V;
#define GAP .085
const vec3 G=vec3(.01161,.01229,.01444);
const vec3 aD=vec3(.0545,.1384,.3050), aM=vec3(.2384,.4342,.7156), aL=vec3(.7300,.8469,1.);
const vec3 bD=vec3(.4342,.0976,.0395), bM=vec3(.8714,.3515,.2016), bL=vec3(1.,.8228,.6308);
vec3 L=normalize(vec3(-.62,1.02,-.50));
float smax(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return max(a,b)+h*h*h*k/6.;}
vec3 gM,gN; float gR;
float drop(vec3 p,vec4 c,vec2 lag,vec3 n,float va){
  vec3 q=p-c.xyz; q.xz-=lag*p.y*p.y*.5;
  q.y/=c.w; q.xz*=sqrt(c.w);
  float d=length(q)-1.;
  if(va>.001){ float w=length(p-c.xyz-vec3(0.,1.05,0.)); d+=va*.0024*sin(19.*w-T*12.)*smoothstep(.02,.30,w)*(1.-smoothstep(.55,1.55,w)); }
  vec3 e=p-gM; float x=dot(e,n);
  d=smax(d,x+GAP*.5+.05*(dot(e,e)-x*x),.20);
  return smax(d,-p.y,.42);
}
float dA(vec3 p){return drop(p,A,LA,gN,V.x);}
float dB(vec3 p){return drop(p,B,LB,-gN,V.y);}
float ageA(float i){return i<.5?1.:pow(1.-i/7.,1.75)*smoothstep(i-1.,i,RN);}
vec3 ground(vec3 p){
  float r2=dot(p.xz-Q.xz,p.xz-Q.xz);
  float pool=exp(-r2*.045)*GL;
  vec3 c=G*(1.+1.15*pool), add=vec3(0.); float sh=1.;
  for(int k=0;k<7;k++){
    float i=float(k), w=ageA(i); if(w<.004) break;
    vec3 q=p-RD*i; vec3 e=q-gM; if(dot(e,e)>30.) continue;
    float a=w*AL.x, b=w*AL.y;
    vec3 s=q+L*1.02, n=q+vec3(0.,.10,0.);
    float sa=dA(s), sb=dB(s), na=dA(n), nb=dB(n);
    sh*=1.-.62*a*(1.-smoothstep(-.45,.55,sa)); sh*=1.-.62*b*(1.-smoothstep(-.45,.55,sb));
    sh*=1.-.55*a*exp(-5.*max(na,0.)); sh*=1.-.55*b*exp(-5.*max(nb,0.));
    vec3 f=q+L*1.25;
    float ca=1.-smoothstep(-.95,.30,dA(f)), cb=1.-smoothstep(-.95,.30,dB(f)); ca*=ca; cb*=cb;
    add+=a*(vec3(.10,.30,.78)*.30*ca+aL*.30*pow(ca,4.))+b*(vec3(.86,.25,.09)*.30*cb+bL*.26*pow(cb,4.));
    add+=aM*a*.020*exp(-1.6*max(na,0.))+bM*b*.020*exp(-1.6*max(nb,0.));
    if(V.x>.001) add+=aM*V.x*.085*pow(max(0.,sin(4.2*length(q.xz-A.xz)-T*5.)),5.)*exp(-.75*max(length(q.xz-A.xz)-1.,0.));
    if(V.y>.001) add+=bM*V.y*.085*pow(max(0.,sin(4.2*length(q.xz-B.xz)-T*5.)),5.)*exp(-.75*max(length(q.xz-B.xz)-1.,0.));
  }
  c=c*sh+add;
  float fog=smoothstep(60.,420.,r2);
  return mix(c,G,fog);
}
float box(vec3 r,vec3 d,vec2 h,float s){
  vec3 u=normalize(cross(d,vec3(0.,0.,1.))),v=cross(u,d); float z=dot(r,d); if(z<=.02) return 0.;
  vec2 q=abs(vec2(dot(r,u),dot(r,v))/z)-h; float m=length(max(q+.12,0.))-.12; return (1.-smoothstep(-s,s,m))*smoothstep(.02,.3,z);
}
vec3 shade(vec3 p,vec3 v,float isB,out float ndv){
  vec2 e=vec2(1.,-1.)*.0022; vec3 n;
  if(isB<.5) n=normalize(e.xyy*dA(p+e.xyy)+e.yyx*dA(p+e.yyx)+e.yxy*dA(p+e.yxy)+e.xxx*dA(p+e.xxx));
  else n=normalize(e.xyy*dB(p+e.xyy)+e.yyx*dB(p+e.yyx)+e.yxy*dB(p+e.yxy)+e.xxx*dB(p+e.xxx));
  ndv=clamp(dot(n,v),0.,1.);
  vec3 D=isB<.5?aD:bD, M=isB<.5?aM:bM, H=isB<.5?aL:bL, O=isB<.5?bM:aM; vec3 c=isB<.5?A.xyz:B.xyz; vec3 tn=isB<.5?gN:-gN;
  vec3 r=refract(-v,n,1./1.24); float t=.05, glow=0., wt=0.;
  for(int i=0;i<12;i++){
    vec3 q=p+r*t; float d=isB<.5?-dA(q):-dB(q); if(d<.005) break;
    float s=isB<.5?-dA(q+L*.42):-dB(q+L*.42);           // 光の来るほうに、まだどれだけ身があるか
    float w=exp(-t*1.15); glow+=w*exp(-2.6*max(s+.10,0.)); wt+=w; t+=max(d*.9,.05);
  }
  glow/=max(wt,.001);
  vec3 pe=p+r*t; float th=clamp(t*.5,0.,1.);
  vec3 fp=c-L*.86, e1=pe-fp, e2=p-fp;
  float foc=min(1.0*exp(-2.7*dot(e1,e1))+.85*exp(-2.3*dot(e2,e2)),1.25);     // 光と反対の側の一点に集まる
  // 身の色。濃いところは深く、光が抜けるところは鮮やかに
  vec3 J=isB<.5?vec3(.100,.270,.620):vec3(.830,.215,.085), N=isB<.5?vec3(.0080,.0260,.0950):vec3(.1250,.0140,.0080);
  float lit=pow(clamp(glow,0.,1.),1.35);
  float g0=.33*lit+.95*foc; vec3 col=mix(N,J,smoothstep(.02,.80,g0));
  col+=M*.42*smoothstep(.35,1.05,foc)+H*.55*pow(max(foc-.30,0.),2.2);
  // 奥の地が、薄いところほど透ける
  vec3 o=refract(r,-normalize(pe-c),1.24); if(dot(o,o)<.1) o=r;
  float dn=1.-smoothstep(-.42,-.02,o.y);
  if(dn>.001){ vec3 gp=pe+o*(-pe.y/min(o.y,-.03)); vec3 g=min(ground(gp),vec3(1.)); col+=dn*(g*(J+.10)*2.6)*exp(-th*1.2); }
  
  // 中に残った、小さな泡
  for(int i=0;i<5;i++){
    float k=float(i)+isB*7.; vec3 bp=c+.62*vec3(sin(k*2.4+.6),.55*sin(k*3.7+1.)-.05,cos(k*1.7+k*k*.31)); float br=.013+.017*fract(k*.618);
    vec3 m=bp-p; float s=dot(m,r); float dd=length(m-r*s)/br; if(s>0.&&s<t) col=mix(col,mix(H,M,.25),.40*(1.-smoothstep(.75,1.08,dd))*(.25+.75*smoothstep(.35,.95,dd)));
  }
  // 向き合う面だけ、相手の明るさを少し受ける
  float open=(1.-smoothstep(1.8,3.0,length(A.xyz-B.xyz)))*(isB<.5?AL.y:AL.x);
  float nx=pow(smoothstep(-.30,-.02,dot(p-gM,tn)),2.4);
  col+=(isB<.5?vec3(.90,.36,.20):vec3(.22,.42,.95))*.13*clamp(nx,0.,1.)*open;
  float fr=pow(1.-ndv,2.6), up=smoothstep(-.6,.8,n.y+.4*dot(n,L));
  col+=mix(J,H,.40)*fr*(.10+.40*up); col+=J*.10*smoothstep(-.1,1.,n.y);
  float occ=smoothstep(-.02,.55,p.y); col*=.55+.45*occ;
  vec3 w=reflect(-v,n); float F0=.055+.95*pow(1.-ndv,5.);
  float k1=box(w,normalize(vec3(-.70,1.,.34)),vec2(.30,.115),.030), k2=box(w,normalize(vec3(-.13,1.,.52)),vec2(.115,.105),.030);
  float key=k1*(.55+.45*smoothstep(-.75,-.15,-w.x))+k2*.55;
  float fill=box(w,normalize(vec3(.95,.50,-.10)),vec2(.05,.70),.10);
  float dome=smoothstep(-.1,1.,w.y);
  col+=vec3(1.,.985,.96)*(key*(.50+1.6*F0)+fill*(.05+F0)*.7+dome*F0*.42);
  return col;
}
void main(){
  vec2 u=(gl_FragCoord.xy*2.-R)/R.y-S;
  vec3 f=normalize(Q-C),x=normalize(cross(f,vec3(0.,1.,0.))),y=cross(x,f);
  vec3 rd=normalize(f*F+x*u.x+y*u.y);
  gN=B.xyz-A.xyz; gN.y=0.; float sep=length(gN); gN/=max(sep,1e-3); gM=(A.xyz+B.xyz)*.5; gR=sep*.5+1.32;
  float tg=rd.y<-.0005?-C.y/rd.y:1e5; float px=1.6/(R.y*F);
  vec3 acc=vec3(0.); float left=1.;
  for(int k=0;k<7;k++){
    float i=float(k), w=ageA(i); if(w<.004||left<.02) break;
    vec3 ro=C-RD*i, oc=ro-gM; float b=dot(oc,rd), h=b*b-dot(oc,oc)+gR*gR; if(h<0.) continue;
    h=sqrt(h); float t=max(-b-h,.02), t1=min(-b+h,tg+.3); float best=1e3,bt=0.; bool hit=false;
    for(int j=0;j<140;j++){
      if(t>t1) break; vec3 p=ro+rd*t; float d=min(dA(p),dB(p)); float q=d/(px*t);
      if(q<best){best=q;bt=t;} if(q<.25){hit=true;break;} t+=max(d*.86,px*t*.3);
    }
    if(best<1.){
      vec3 p=ro+rd*bt; float isB=step(dB(p),dA(p)), ndv; float al=(isB<.5?AL.x:AL.y)*w; if(al<.003) continue;
      vec3 col=shade(p,-rd,isB,ndv); float cov=hit?1.:1.-best;
      float soft=al*mix(1.,smoothstep(0.,1.,ndv*1.15),pow(1.-al,.6)); // 薄れるときは、ふちから先に溶ける
      acc+=left*soft*cov*col; left*=1.-soft*cov;
    }
  }
  vec3 bg=G;
  if(rd.y<-.0005){ vec3 gp=C+rd*tg; bg=ground(gp);
    if(HQ>.5){ vec3 rr=vec3(rd.x,-rd.y,rd.z), oc=gp-gM; float gB=gR+1.6, b=dot(oc,rr),h=b*b-dot(oc,oc)+gB*gB;
      if(h>0.&&-b+sqrt(h)>0.){ float t=max(-b-sqrt(h),.02), na=9., nb=9.;
        for(int j=0;j<20;j++){ vec3 p=gp+rr*t; float a=dA(p),e=dB(p),d=min(a,e),z=1./(.16+.34*t); na=min(na,max(a,0.)*z); nb=min(nb,max(e,0.)*z); if(d<.01||t>9.) break; t+=max(d*.8,.05); }
        float fr=.05+.50*pow(1.-clamp(-rd.y,0.,1.),4.), fa=smoothstep(0.,1.2,h)*exp(-.42*t);
        bg+=(aM*AL.x*exp(-3.2*na*na)+bM*AL.y*exp(-3.2*nb*nb))*fr*.24*fa; } } }
  vec3 col=acc+left*bg;
  col=col/(1.+max(max(col.r,max(col.g,col.b))-.86,0.)*.8);
  col=pow(max(col,0.),vec3(1./2.2));
  col+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.*1.4;
  gl_FragColor=vec4(col,1.);
}`;
var VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

/* 場面。cam=見る場所, at=見る先, f=レンズ, sep=ふたりの間, rot=並ぶ向き, s=画面の中での寄せ（横長／縦長）, k=縦長で引く倍率 */
var D = Math.PI / 180;
var K = [
  { cam:[.55,2.35,6.6], at:[0,.70,0],  f:3.35, sep:1.60, rot:13, s:[.46,.06],  m:[0,.30],  k:2.12, gl:1 },          // はじめ
  { cam:[0,9.2,1.2],    at:[0,.5,0],   f:2.45, sep:4.10, rot:38, s:[.42,.02],  m:[0,.34],  k:1.95, gl:1 },          // 1対1（真上）
  { cam:[.111,1.932,4.39], at:[.05,.92,0],f:1.95, sep:1.42, rot:4,  s:[.59,.35],  m:[0,.34],  k:1.33, gl:1 },          // 近い（寄り）
  { cam:[-1.4,1.05,8.6],at:[0,.72,0],  f:3.00, sep:3.00, rot:6,  s:[.50,-.02], m:[0,.26],  k:2.02, gl:.8 },         // 静か（真横）
  { cam:[-2.4,2.7,5.6], at:[0,.70,0],  f:2.55, sep:2.44, rot:-4, s:[.52,.17],  m:[0,.32],  k:2.05, gl:1, voice:1 }, // 声
  { cam:[-2.6,9.6,9.4], at:[7.2,0,-5.6],f:2.30,sep:1.62, rot:40, s:[1.09,.12],  m:[.07,.34],k:1.72, gl:.9, row:6 },  // 7日
  { cam:[-1.2,4.2,6.6], at:[-1.5,.5,0],f:2.65, sep:4.6,  rot:10, s:[.40,.06],  m:[0,.34],  k:1.80, gl:1, bA:0 },    // 解く
  { cam:[0,9.2,1.2],    at:[0,.5,0],   f:2.45, sep:1.66, rot:38, s:[.44,.06],  m:[0,.40],  k:1.90, gl:1 }           // おわり（アイコンと同じ形）
];
var RDIR = [3.05,0,-2.45];

function lerp(a,b,t){return a+(b-a)*t;}
function sm(t){t=t<0?0:t>1?1:t;return t*t*t*(t*(t*6-15)+10);}
function mixK(a,b,t){
  function v(p,q){return p.map(function(x,i){return lerp(x,q[i],t);});}
  return { cam:v(a.cam,b.cam), at:v(a.at,b.at), f:lerp(a.f,b.f,t), sep:lerp(a.sep,b.sep,t), rot:lerp(a.rot,b.rot,t),
    s:v(a.s,b.s), m:v(a.m,b.m), k:lerp(a.k,b.k,t), gl:lerp(a.gl,b.gl,t), voice:lerp(a.voice||0,b.voice||0,t), row:lerp(a.row||0,b.row||0,t),
    bA:lerp(a.bA===undefined?1:a.bA,b.bA===undefined?1:b.bA,t) };
}

window.funiScene = function (cv, opt) {
  var gl = cv.getContext('webgl', { antialias:false, alpha:false, powerPreference:'high-performance', preserveDrawingBuffer:!!opt.keep });
  if (!gl) return null;
  function sh(t,s){var o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;}
  var pr=gl.createProgram(), vs=sh(gl.VERTEX_SHADER,VERT), fs=sh(gl.FRAGMENT_SHADER,FRAG);
  gl.attachShader(pr,vs); gl.attachShader(pr,fs); gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){ if(opt.log) opt.log(gl.getShaderInfoLog(fs)||gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr); gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr,0,'p'); gl.vertexAttribPointer(gl.getAttribLocation(pr,'p'),2,gl.FLOAT,false,0,0);
  var U={}; ['R','S','T','F','RN','HQ','GL','C','Q','RD','A','B','LA','LB','AL','V'].forEach(function(n){U[n]=gl.getUniformLocation(pr,n);});

  var W=0,H=0,scale=1,cap=opt.scale||1.5,calm=!!opt.calm;
  function size(){
    var w=cv.clientWidth,h=cv.clientHeight,d=Math.min(window.devicePixelRatio||1,cap,Math.sqrt(2.8e6/Math.max(1,w*h)))*scale; // 大きい画面でも、画素は280万まで
    var nw=Math.max(2,Math.round(w*d)),nh=Math.max(2,Math.round(h*d));
    if(nw!==W||nh!==H){W=cv.width=nw;H=cv.height=nh;gl.viewport(0,0,W,H);}
  }
  // からだ。位置・ゆれ・つぶれをばねで持つ
  function body(){return{x:0,z:0,vx:0,vz:0,lx:0,lz:0,wx:0,wz:0,q:1,vq:0};}
  var a=body(),b=body(),first=true,pos=0,want=0,time=0,ptr={on:0,x:0,y:0,s:0},last=null,cam=null;

  function keyAt(p){
    p=Math.max(0,Math.min(K.length-1,p)); var i=Math.min(K.length-2,Math.floor(p)); return mixK(K[i],K[i+1],calm?Math.round(p-i):sm(p-i));
  }
  function frameOf(k){
    var asp=W/H, tall=asp<1, z=tall?k.k*Math.min(1.35,Math.max(.8,.46/asp)):Math.max(1,Math.min(1.5,1.45/asp));
    var c=k.cam.map(function(v,i){return k.at[i]+(v-k.at[i])*z;});
    return {c:c,q:k.at,f:k.f,s:tall?k.m:[k.s[0]*Math.min(1.5,asp/1.6),k.s[1]]};
  }
  function basis(v){
    var f=[v.q[0]-v.c[0],v.q[1]-v.c[1],v.q[2]-v.c[2]],l=Math.hypot(f[0],f[1],f[2]);f=f.map(function(x){return x/l;});
    var r=[-f[2],0,f[0]],m=Math.hypot(r[0],r[2])||1;r=r.map(function(x){return x/m;});
    return {f:f,r:r,u:[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]]};
  }
  function onGround(cx,cy){ // 指の先が指している、粒の高さの場所
    if(!cam) return null; var g=basis(cam),w=cv.clientWidth,h=cv.clientHeight;
    var x=(cx*2-w)/h-cam.s[0], y=(h-cy*2)/h-cam.s[1], d=[0,1,2].map(function(i){return g.f[i]*cam.f+g.r[i]*x+g.u[i]*y;});
    if(d[1]>-.02) return null; var t=(.8-cam.c[1])/d[1]; return {x:cam.c[0]+d[0]*t,z:cam.c[2]+d[2]*t};
  }
  function aim(cx,cy){ // 指の先からまっすぐ伸ばした線と、それぞれの粒の芯との近さ
    if(!cam) return null; var g=basis(cam),w=cv.clientWidth,h=cv.clientHeight,x=(cx*2-w)/h-cam.s[0],y=(h-cy*2)/h-cam.s[1];
    var d=[0,1,2].map(function(i){return g.f[i]*cam.f+g.r[i]*x+g.u[i]*y;}),l=Math.hypot(d[0],d[1],d[2]);
    function off(o){var e=[o.x-cam.c[0],.86*o.q-cam.c[1],o.z-cam.c[2]],t=(e[0]*d[0]+e[1]*d[1]+e[2]*d[2])/l;return Math.sqrt(Math.max(0,e[0]*e[0]+e[1]*e[1]+e[2]*e[2]-t*t));}
    var A=off(a),B=last&&last.bA<.3?9:off(b); return {o:A<B?a:b,d:Math.min(A,B)};
  }
  function project(p){
    if(!cam) return null; var g=basis(cam),e=[p[0]-cam.c[0],p[1]-cam.c[1],p[2]-cam.c[2]];
    function dot(v){return v[0]*e[0]+v[1]*e[1]+v[2]*e[2];} var z=dot(g.f),w=cv.clientWidth,h=cv.clientHeight;
    return {x:((dot(g.r)/z*cam.f+cam.s[0])*h+w)/2,y:(h-(dot(g.u)/z*cam.f+cam.s[1])*h)/2};
  }
  function step(o,tx,tz,k,c,dt){
    var ax=(tx-o.x)*k-o.vx*c, az=(tz-o.z)*k-o.vz*c; o.vx+=ax*dt;o.vz+=az*dt;o.x+=o.vx*dt;o.z+=o.vz*dt;
    // 上のほうが、遅れてついてくる
    o.wx+=((-ax*.010-o.lx)*190-o.wx*8.5)*dt; o.wz+=((-az*.010-o.lz)*190-o.wz*8.5)*dt;
    o.lx=Math.max(-.42,Math.min(.42,o.lx+o.wx*dt)); o.lz=Math.max(-.42,Math.min(.42,o.lz+o.wz*dt));
  }
  function sim(k,dt){
    var r=k.rot*D, breathe=calm?0:Math.sin(time*.7)*.035, s=k.sep/2+breathe, far=k.bA<1&&!calm?(1-k.bA)*.6:0;
    var ax=-Math.cos(r)*s, az=-Math.sin(r)*s, bx=Math.cos(r)*(s+far), bz=Math.sin(r)*(s+far);
    if(first){a.x=ax;a.z=az;b.x=bx;b.z=bz;first=false;}
    ptr.s+=((ptr.on?1:0)-ptr.s)*Math.min(1,dt*5);
    var tx=ax,tz=az;
    if(ptr.w&&!calm){ var dx=ptr.w.x-ax,dz=ptr.w.z-az,l=Math.hypot(dx,dz)||1,g=Math.min(l,1.15)*ptr.s*Math.max(0,1-Math.max(0,l-3.2)/3); tx+=dx/l*g;tz+=dz/l*g; }
    var n=Math.max(1,Math.ceil(dt/.006)),h=dt/n;
    for(var i=0;i<n;i++){
      var ux=b.x-a.x,uz=b.z-a.z,d=Math.hypot(ux,uz)||1,over=Math.max(0,Math.min(k.sep,1.50)-d);
      step(a,tx-ux/d*over*.75,tz-uz/d*over*.75,34,7.4,h); step(b,bx+ux/d*over*1.7,bz+uz/d*over*1.7,22,6.2,h);
      var press=Math.max(0,1.7-d)*.16;
      [a,b].forEach(function(o,j){ var t=1+press+(calm?0:.012*Math.sin(time*1.1+j*2.1)); o.vq+=((t-o.q)*210-o.vq*7.5)*h; o.q=Math.max(.62,Math.min(1.34,o.q+o.vq*h)); });
    }
  }
  function draw(k){
    size(); cam=frameOf(k); if(ptr.on||ptr.s>.01) ptr.w=onGround(ptr.x,ptr.y)||ptr.w;
    var t=time%600, va=0,vb=0;
    if(k.voice>.01){ var c=(t%6.4)/6.4; va=k.voice*sm(Math.min(c/.08,(.46-c)/.08)); vb=k.voice*sm(Math.min((c-.5)/.08,(.96-c)/.08)); if(calm){va=k.voice*.8;vb=0;} }
    gl.uniform2f(U.R,W,H);gl.uniform2f(U.S,cam.s[0],cam.s[1]);gl.uniform1f(U.T,t);gl.uniform1f(U.F,cam.f);gl.uniform1f(U.RN,k.row);gl.uniform1f(U.HQ,opt.low?0:1);gl.uniform1f(U.GL,k.gl);
    gl.uniform3f(U.C,cam.c[0],cam.c[1],cam.c[2]);gl.uniform3f(U.Q,cam.q[0],cam.q[1],cam.q[2]);gl.uniform3f(U.RD,RDIR[0],0,RDIR[2]);
    gl.uniform4f(U.A,a.x,.86*a.q,a.z,a.q*.95);gl.uniform4f(U.B,b.x,.86*b.q,b.z,b.q*.95);gl.uniform2f(U.LA,a.lx,a.lz);gl.uniform2f(U.LB,b.lx,b.lz);
    gl.uniform2f(U.AL,1,k.bA);gl.uniform2f(U.V,va,vb);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  var slow=16,n=0,before=0,was=1,fixed=false;
  return {
    count:K.length,
    set:function(p){want=p;},
    now:function(){return pos;},
    settle:function(){pos=want;first=true;},
    frame:function(dt){
      dt=Math.min(.05,dt); time+=dt; pos+= calm?(want-pos):(want-pos)*(1-Math.exp(-dt*7)); if(Math.abs(want-pos)<.0004) pos=want;
      var k=keyAt(pos); sim(k,dt); draw(k); last=k;
    },
    calm:function(v){calm=v;},
    enter:function(){ // はじめ。離れた所から寄ってきて、触れて、ぷるっと止まる
      var k=keyAt(pos),r=k.rot*D,s=k.sep/2; first=false; [[a,-1,2.3],[b,1,2.9]].forEach(function(q){ var o=q[0],e=q[1]*(s+q[2]); o.x=Math.cos(r)*e;o.z=Math.sin(r)*e;o.vx=o.vz=0; }); },
    hit:function(x,y){ var m=aim(x,y); return !!m&&m.d<1; },
    pointer:function(x,y,on){ptr.x=x;ptr.y=y;ptr.on=on;},
    poke:function(x,y){ // つつく。近いほうが、ぷるっと
      ptr.x=x;ptr.y=y; var m=aim(x,y); if(!m||m.d>1.2) return false; var o=m.o,w=onGround(x,y)||o,dx=o.x-w.x,dz=o.z-w.z,l=Math.max(1,Math.hypot(dx,dz)/.8);
      o.vq-=4.6; o.wx+=dx/l*5.5; o.wz+=dz/l*5.5; return true; },
    headB:function(){return project([b.x,1.95*b.q,b.z]);},
    budget:function(ms){ // 重い端末では、画素を減らす
      n++; slow=slow*.9+ms*.1; if(n<30||fixed) return;
      if(before&&slow>before*.88){ scale=was; fixed=true; return; } // 減らしても速くならない＝画素のせいではない（省電力など）。元に戻す
      if(slow>24&&scale>.5){ before=slow; was=scale; scale=Math.max(.5,scale*.75); n=0; } else before=0; },
    scale:function(){return scale;}
  };
};
})();
