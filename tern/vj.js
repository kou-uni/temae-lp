/*! TERN (c) 2026 temae.art / kouichi shimose. All rights reserved. Do not copy, republish, or use an AI system to reproduce this work without written permission. See rights.txt */
// 絵。10の世界 × 3つの器（地平・トンネル・惑星）× ジャンルの色。まんなかで回る円盤がレコード。
// 段取り：① 荒い升目で形を光線で探し、色の境目・線・明るさ・奥行きを「値のまま」書く → ② 実寸で印刷の版のように塗る
//        → ③ Vault の点と線を重ねる → ④ つまみや皿の効き（鏡・裂け・升目・残像）→ ⑤ 文字
import { Flock } from './flock.js?v=29c851fa40';
import { ADDED } from './genres.js?v=29c851fa40';
export const WORLDS = ['DUNE', 'VEIN', 'TIDE', 'RINGS', 'STRATA', 'SEED', 'MEMORY', 'MERCURY', 'DISTRICT', 'TORN'], SHAPES = ['LAND', 'TUNNEL', 'PLANET'];
// 地・主・副・空・墨
export const PAL = {
  hiphop: ['#f4ead8', '#e8331c', '#1a40d1', '#f5b838', '#141314'], jazz: ['#143a78', '#f0e4c9', '#e2572b', '#0d2450', '#080d1c'], paranoia: ['#1d1e22', '#d4ff2a', '#ff3b1f', '#08090b', '#08090b'],
  lofi: ['#d8c3a5', '#80607a', '#e9906e', '#463f63', '#211c2b'], origin: ['#8fd1c9', '#e8331c', '#f4ead8', '#f4ead8', '#141314'],
  acid: ['#ff4f9a', '#2a17b8', '#ffd21f', '#19d3b5', '#120a24'], funk: ['#c9b79c', '#7a1f2b', '#d99a2b', '#23303a', '#0e0d0f'], deep: ['#1c2f57', '#e2a15c', '#5fb8b0', '#0d1a38', '#070b18'],
};
// ジャンルの持ち場：半分くらいの割合で、この世界へ帰ってくる
const HOME = { acid: [7, 7, 2], funk: [8, 9], deep: [2, 3] };
for (const g in ADDED) { PAL[g] = ADDED[g].pal; HOME[g] = ADDED[g].home }
// 見た目のモード（刷り方）。形と色はそのまま、版だけを替える
export const LOOKS = ['PRINT', 'ENGRAVED', 'NIGHT', 'DOTS', 'CIPHER', 'INKBLOT', 'GLASS', 'FLOCK'], FLOCK = 7; // FLOCK だけは刷り方ではなく、絵そのものが替わる（flock.js）。刷り方はその上にも重ねられる
const V3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), GOLD = '#f0c75e', MIND = '#ff4b2b', AI = '#6c86ff', BONE = '#f4ead8', INK = '#0b0b0d';
// 昼の空（fx.aero）の上の札の色：白い硝子に、濃い字。役割は同じ（桃＝脳波、青＝AI、紺＝わたし）
const DARK = { GOLD, MIND, AI, BONE, INK }, LITE = { GOLD: '#7a35e0', MIND: '#d81b74', AI: '#2450dc', BONE: '#17346e', INK: '#ffffff' };
const HEAD = `#version 300 es
precision highp float;uniform vec2 R;uniform float T,foc,roll,kick,ring,amp;uniform mat3 M;uniform vec3 ro,sh;uniform vec2 go,nm;uniform vec4 L;uniform vec3 B;uniform sampler2D wav;
#define PI 3.14159265
float h1(vec2 p){p=fract(p*vec2(.1031,.1030)+.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.13+p.y*7.7);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .57*vn(p)+.29*vn(p*2.03+7.)+.14*vn(p*4.1+3.);}
float eeg(float x){return texture(wav,vec2(clamp(x,.004,.996),.25)).r*2.-1.;}
vec3 ray(vec2 f){vec2 u=(f*2.-R)/min(R.x,R.y);return normalize(M*vec3(u,foc));}
`;
const FIELD = HEAD + `uniform int sa,sb;uniform float cut;uniform vec3 sun;out vec4 o;
// c＝色の面の境目（0）、d＝線までの近さ、h＝高さ
void nature(int s,vec2 q,out float c,out float d,out float h){vec2 g=q+go;
if(s==0){vec2 p=g*1.15;c=cos(nm.x*p.x)*cos(nm.y*p.y)-cos(nm.y*p.x)*cos(nm.x*p.y);d=abs(c);float k=1.-smoothstep(0.,1.,d);h=1.05*k*k+.03*sin(p.x*20.+c*7.);}
else if(s==1){vec2 p=g*1.15,b=floor(p),w=vec2(0);float a=9.,e=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 i=b+vec2(x,y),z=i+.5+.4*sin(T*.4+6.28*vec2(h1(i),h1(i+5.)));float l=length(z-p);if(l<a){e=a;a=l;w=i;}else e=min(e,l);}
float k=h1(w+3.);c=k-.5;d=(e-a)*1.7;h=smoothstep(.0,.3,e-a)*(.12+1.25*k*(k<.33?B.x:k<.66?B.y+.2:B.z+.3));}
else if(s==2){c=0.;for(int i=0;i<4;i++){float a=float(i)*2.4+nm.x;vec2 z=vec2(cos(a),sin(a))*(.7+.5*float(i));c+=sin(length(q-z)*(4.2+nm.y*.5)-T*2.4);}c*=.45;d=abs(c);h=.34*c+.3;}
else if(s==3){vec2 p=q+.4*(vec2(fbm(q*1.1+nm.x),fbm(q*1.1+9.))-.5)*2.;float r=length(p)*(1.7+nm.y*.2)-go.y*.8;c=sin(r*6.283)*.7+.3*sin(r*1.7);d=abs(c);h=.34+.26*c+.3*sin(r*1.1);}
else if(s==4){float n=fbm(g*.62+nm.x)*9.,f=fract(n);c=(n-4.6)*.5;d=min(f,1.-f)*.9;h=(floor(n)+smoothstep(0.,.3,f)-2.6)*.34;}
else if(s==5){float r=length(q)+.02,a=atan(q.y,q.x),l=log(r)-T*.03-go.y*.12;vec2 u=vec2(13.*a/6.28318+l*3.4,21.*a/6.28318-l*2.1),i=floor(u),f=fract(u)-.5;float m=length(f)*1.9,k=h1(mod(i,vec2(13,21)));float z=.78+.3*sin(k*6.28+T*1.6)+.25*kick;c=(z-m)*1.4;d=abs(c);if(k<.4&&c>0.)c=-c*.5;h=.62*sqrt(max(0.,1.-m*m/(z*z)))*min(1.,r*1.4);}
else if(s==6){vec2 e=abs(fract(g*1.5)-.5);d=(.5-max(e.x,e.y))*2.4;c=-.6;h=.5*fbm(g*.8+T*.05);}
// MERCURY：液体の金属。玉が寄ると溶け合い、低音でふくらむ。まわりに等高線が広がる
else if(s==7){vec2 p=g*.95+.12*vec2(sin(g.y*2.+T*.5),cos(g.x*2.-T*.4)),b=floor(p);float v=0.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 i=b+vec2(x,y);float k=h1(i),w=T*(.35+.5*k)+6.283*h1(i+7.);vec2 z=p-i-.5-.42*vec2(sin(w),cos(w*1.3));float u=max(0.,1.-dot(z,z)/1.1);v+=(.45+.75*k+.45*B.x)*u*u*u;}
c=(v-.92)*1.35;d=c>0.?1.:abs(fract(v*5.-T*.12)-.5)*1.1;h=.1*v+.8*sqrt(clamp(v-.8,0.,1.2));}
// DISTRICT：夜の街区。棟ごとに低音・声・高音のどれかで伸び縮みし、窓が灯る
else if(s==8){vec2 p=g*1.12,i=floor(p),f=fract(p)-.5,e=abs(f);float k=h1(i+2.),m=max(e.x,e.y),y=.16+.62*k*k+.75*k*(k<.4?B.x:k<.72?B.y+.15:B.z+.2),u=e.x>e.y?f.y:f.x,wl=1.-smoothstep(.27,.385,m);h=y*wl;
float r=floor(h*13.),l=h1(i*3.1+vec2(floor(u*15.),r)+floor(T*.13+k*4.));vec2 z=abs(vec2(fract(u*15.),fract(h*13.))-.5);bool wn=wl>.06&&wl<.94&&z.x<.33&&z.y<.31;c=wl>.02?.6:-.45;if(wn)c=l>.58?-1.3:.6;d=min(abs(m-.268)*9.,abs(m-.392)*9.);if(wl<.02)d=min(d,abs(.5-m)*14.+step(.55,fract(u*7.+T*.0)));}
// TORN：貼り重ねて破れたポスターの壁
else{c=-.5;d=1.;h=0.;vec2 p=g*.62;for(int i=0;i<4;i++){float j=float(i),n=fbm(p*(1.+.13*j)+j*17.3+nm.x)+.05*(vn(g*14.+j*5.)-.5),a=n-.49-.014*j;if(a>0.){float q=mod(j+floor(nm.y),4.);float t=.12+j*.9;vec2 z=mat2(cos(t),sin(t),-sin(t),cos(t))*g,y=z*vec2(q<2.5?1.5:4.5,q<2.5?2.1:7.);vec2 w=floor(y);
float ty=(.31-abs(fract(y.y)-.5))*3.*step(h1(w+j*3.),q<2.5?.72:.8)*step(.08,fract(y.x));                      // 見出しと本文の刷り跡（字には見えない棒）
c=q<1.?.7:q<2.?-1.3:q<3.?(ty>.02?-1.3:.7):(ty>.02?.7:-.5);c=a<.014?-.5:c;d=min(a*30.,abs(a-.014)*46.+.02);h=.05+.05*j+.2*smoothstep(.04,0.,a)*(.3+.7*B.y);}}}}
void N(vec2 q,out float c,out float d,out float h){nature(sa,q,c,d,h);if(cut>.001){float C,D,H;nature(sb,q,C,D,H);c=mix(c,C,cut);d=mix(d,D,cut);h=mix(h,H,cut);}}
float C0,D0;
float map(vec3 p){float o=0.,c,d,h,w=0.,r=length(p);float up=amp*(1.+.35*kick*exp(-r*.25));
float rg=ring<1.?exp(-pow((r-ring*15.)*1.1,2.))*(1.-ring)*(1.+1.2*eeg(fract(atan(p.x,p.z)/6.283+.5))):0.;
if(sh.x>.002){N(p.xz*.42,c,d,h);o+=sh.x*(p.y+1.25-h*up-rg);if(sh.x>w){w=sh.x;C0=c;D0=d;}}
if(sh.y>.002){float a=atan(p.x,-p.y)+roll;a=abs(mod(a+PI,2.*PI)-PI);N(vec2(a*1.25,p.z*.42),c,d,h);o+=sh.y*(3.-length(p.xy)-h*up*.95-rg);if(sh.y>w){w=sh.y;C0=c;D0=d;}}
if(sh.z>.002){vec3 v=p/max(r,.01);float s=sin(T*.12),k=cos(T*.12);v.xz=mat2(k,-s,s,k)*v.xz;N(v.xz/(1.+abs(v.y))*2.1,c,d,h);o+=sh.z*(r-1.2-h*up*.4-rg*.4);if(sh.z>w){C0=c;D0=d;}}
return o;}
void main(){vec3 rd=ray(gl_FragCoord.xy);float t=.05,e=1.;bool hit=false;
for(int i=0;i<72;i++){vec3 p=ro+rd*t;e=map(p);if(e<.0016*t+.0012){hit=true;break;}t+=max(e*.52,.012);if(t>26.||(sh.x>.99&&rd.y>0.&&p.y>1.5))break;}
if(!hit&&t<26.&&e<.05*t&&!(rd.y>0.&&sh.x>.99))hit=true;
if(!hit){o=vec4(0,1,1,40);return;}
vec3 p=ro+rd*t;map(p);float c=C0,d=D0;vec2 k=vec2(1,-1)*(.004+.0016*t);
vec3 n=normalize(k.xyy*map(p+k.xyy)+k.yyx*map(p+k.yyx)+k.yxy*map(p+k.yxy)+k.xxx*map(p+k.xxx));
float s=dot(n,sun)*.5+.5,z=1.;if(sh.y<.5)for(int i=1;i<9;i++){float a=float(i)*.17;z=min(z,.5+4.*map(p+n*.03+sun*a)/a);}
o=vec4(clamp(c,-2.,2.),clamp(d,0.,2.),clamp(s*mix(.45,1.,clamp(z,0.,1.)),0.,1.),t);}`;
const PAINT = HEAD + `uniform sampler2D fld;uniform vec2 mood;uniform vec3 pG,pP,pS,pK,pI,sun,rc,rx,ry,rn;uniform float spin,ri,rr,thin,calm,night,hot,say;out vec4 o;
float dots(vec2 f,float s,float a){float c=cos(a),n=sin(a);f=mat2(c,-n,n,c)*f/s;return .5+.25*(sin(f.x*6.283)+sin(f.y*6.283));}
void main(){vec2 f=gl_FragCoord.xy,uv=f/R;float U=min(R.x,R.y)/1080.;vec3 rd=ray(f);vec4 F=texture(fld,uv);float t=F.w;
vec3 mind=vec3(1.,.294,.169),K=mix(pK,pI,night*.55),col=K;float v1=dots(f,7.*U,.52),v2=dots(f,6.*U,1.3);
// 空：静かなほど大きい日、AI の弦は空の糸、金管は日の外の輪
float a=acos(clamp(dot(rd,sun),-1.,1.));float sr=.17+.2*calm+.03*kick,dr=0.;if(mood.x>.01){vec3 z=rd-sun;float x=atan(dot(cross(sun,vec3(0,1,0)),rd),dot(sun,rd)),w=vn(vec2(x*15.+3.,T*.04));a+=mood.x*.022*sin(x*30.+z.y*18.+T*1.4)*(1.+2.*B.x);dr=mood.x*(1.-smoothstep(sr*.92,sr*.97,abs(x)))*smoothstep(.0,.02,-z.y)*step(-z.y,sr*.7*sqrt(max(0.,1.-x*x/(sr*sr)))+.55*w*w*w);}vec3 day=mix(pS,pP,step(.5,hot));float ea=fwidth(a)+.0005;
if(L.x>.01){for(int i=1;i<4;i++){float q=sr+float(i)*.075*(1.+.6*B.y);col=mix(col,day,(1.-smoothstep(.006*L.x,.006*L.x+ea,abs(a-q)))*L.x);}}
col=mix(col,day,max(dr,1.-smoothstep(sr-ea,sr+ea,a)));
if(L.y>.01){float y=asin(clamp(rd.y,-1.,1.)),x=atan(rd.x,rd.z),g=y*26.+1.2*sin(x*3.+T*.5)+.7*sin(x*7.-T*.8)*(1.+3.*B.y);col=mix(col,mix(pG,pP,.25),(1.-smoothstep(.05,.05+fwidth(g),abs(fract(g)-.5)))*L.y*.75*smoothstep(.02,.2,y));}
if(t<30.){vec3 p=ro+rd*t;float c=F.x,d=F.y,s=F.z,fc=fwidth(c)+.003,fd=fwidth(d)+.003;
vec3 k=mix(pG,pP,smoothstep(-fc,fc,c));k=mix(k,pS,smoothstep(fc,-fc,c+.86));
if(L.z>.01){vec2 g=fract(vec2(c*3.,d*5.))-.5;k=mix(k,pS,L.z*(1.-smoothstep(.16,.22+fc*3.,length(g)))*step(.12,c));}
k=mix(k,pK,thin*.94);                                                    // つまみを右へ：塗りが抜けて線だけ残る
float sh1=1.-smoothstep(.2,.72,s);k=mix(k,mix(k,pI,.82),smoothstep(v1-.09,v1+.09,sh1*1.15-.08)*(1.-thin));
float lw=.035+.05*kick*B.x,ln=(1.-smoothstep(lw,lw+fd*1.4,d))*smoothstep(1.2,.25,fd);k=mix(k,mix(pI,pP,thin*step(.2,length(pK-pP))),ln);
if(mood.x>.01)k=mix(k,vec3(1.),mood.x*step(.0,c)*smoothstep(.93,.95,s)*(1.-thin));   // ACID：濡れた照り
float g=length(p)-ring*15.;if(ring<1.)k=mix(k,mind,(1.-smoothstep(.1,.16,abs(g)))*(1.-ring*ring));
float fog=1.-exp(-pow(max(0.,t-3.)/13.,1.7));col=mix(k,col,smoothstep(v2-.12,v2+.12,fog*1.25-.1));
vec2 e=1.6/vec2(textureSize(fld,0));float m=max(max(texture(fld,uv+vec2(e.x,0)).w,texture(fld,uv-vec2(e.x,0)).w),max(texture(fld,uv+vec2(0,e.y)).w,texture(fld,uv-vec2(0,e.y)).w));
col=mix(col,pI,smoothstep(.1,.2,(m-t)/t)*(1.-fog)*.95);}
// FUNK：斜めの雨。塗りの上、皿の下を通る
if(mood.y>.01){vec2 z=mat2(.978,.208,-.208,.978)*f/U;float x=z.x/17.,i=floor(x),k=h1(vec2(i,3.)),y=z.y/(300.+240.*k)+k*17.+T*(2.6+1.8*k),w=step(.72,h1(vec2(i,floor(y))+9.))*step(fract(y),.3+.2*k)*(1.-smoothstep(.05,.05+.03/U,abs(fract(x)-.5)));col=mix(col,mix(pG,vec3(1.),.35),w*mood.y*(.35+.5*k)*smoothstep(1.4,5.,t));}
// レコード：溝が音の高さごとに光り、縁を脳波が走る
float dn=dot(rd,rn),tr=dot(rc-ro,rn)/dn;if(tr>0.&&tr<t+.4){vec3 q=ro+rd*tr-rc;vec2 z=vec2(dot(q,rx),dot(q,ry));float r=length(z),A=atan(z.y,z.x),e=fwidth(r)+.0004,w=eeg(abs(A)/PI),ro2=rr*(1.+.03*kick);
float x=(r-ri)/(ro2-ri),body=smoothstep(-e,e,r-ri)*(1.-smoothstep(-e,e,r-ro2));if(body>0.){float lb=ri<.2?.36:.0;vec3 k=pI;
if(x>lb){float u=(x-lb)/(1.-lb),sp=texture(wav,vec2(.02+u*.9,.75)).r,gr=abs(fract(u*(ri<.2?22.:16.))-.5);float lit=pow(abs(cos(A-.7)),14.)*.55+sp*sp*1.1;k=mix(k,mix(pG,pP,step(.5,fract(u*3.))),smoothstep(.5-.42*min(1.,lit),.5-.42*min(1.,lit)+.1,gr));}
else{float q=A-spin;k=mix(pP,pS,step(0.,sin(q*2.)));k=mix(k,pG,1.-smoothstep(.012,.012+e*3.,abs(x-.3)));k=mix(k,pG,(1.-smoothstep(.09,.1,x)));k=mix(k,pI,1.-smoothstep(.035,.04,x));k=mix(k,pG,say*step(x,lb));}
col=mix(col,k,body);}
float R2=ro2*(1.045+.15*w);col=mix(col,pI,1.-smoothstep(.022,.022+e,abs(r-R2)));col=mix(col,mind,1.-smoothstep(.011,.011+e,abs(r-R2)));}
o=vec4(col,1);}`;
const FIN = `#version 300 es
precision highp float;uniform vec2 R;uniform float T,mir,blk,inv,tear,moz,lp,hold,pulse,fresh,push,melt,wp,sw;uniform int lk,lk0;uniform vec3 pI;uniform sampler2D img,prev;out vec4 o;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030)+.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.13+p.y*7.7);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
const vec3 CR=vec3(.957,.918,.847);const mat2 A=mat2(.966,-.259,.259,.966);
vec3 plate(int k,vec2 uv,vec2 f,float U){vec3 c=texture(img,uv).rgb;f/=U;
if(k==1){float l=lum(c),y=(A*f).y/8.+l*2.2,w=.5-.46*clamp(l*1.15,0.,1.),a=fwidth(y)+.02;return mix(mix(c,CR,.8),mix(pI,c,.3),1.-smoothstep(w-a,w+a,abs(fract(y)-.5)));}        // 銅版画：明るさで線がふくらむ
if(k==2){vec2 e=2.*U/R;vec3 a=texture(img,uv+vec2(e.x,0)).rgb-texture(img,uv-vec2(e.x,0)).rgb,b=texture(img,uv+vec2(0,e.y)).rgb-texture(img,uv-vec2(0,e.y)).rgb;vec3 H=c/max(max(c.r,c.g),max(c.b,.3));return mix(pI*.6+c*.07,H,smoothstep(.12,.55,length(a)+length(b)));}  // 夜：輪郭だけが灯る
if(k==3){vec2 q=A*f/20.,i=floor(q)+.5;vec3 s=texture(img,uv+transpose(A)*(i-q)*20.*U/R).rgb;float r=.1+.62*sqrt(lum(s));return mix(pI,s,1.-smoothstep(r-.05,r+.05,length(fract(q)-.5)));}                  // 大きな網点
if(k==4){vec2 z=vec2(15.,18.),q=f/z,i=floor(q);vec3 s=texture(img,uv+(i+.5-q)*z*U/R).rgb;float l=lum(s);int G[8]=int[8](0,4096,131200,4395150,33038468,32554047,15252014,33412991);int n=clamp(int(l*8.6+(h1(i+floor(T*5.))-.5)*1.4),0,7);ivec2 b=ivec2(floor(fract(q)*vec2(6.,6.)));float on=b.x<5&&b.y<5?float((G[n]>>(b.y*5+b.x))&1):0.;return mix(pI+s*.12,s/max(.62,max(s.r,max(s.g,s.b))),on);}  // 暗号の活字
if(k==5){float l=lum(c),s=smoothstep(.03,-.03,l-.44+.22*(vn(f/34.)-.5)+.1*(vn(f/6.)-.5)),t=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));vec3 h=mix(CR*(.97+.03*vn(f/3.)),pI,s);return mix(h,c,smoothstep(.42,.5,t+.1*(vn(f/9.)-.5))*(1.-s));}   // ロールシャッハ：左右対称のインクのしみ
if(k==6){float u=fract(f.x/72.)-.5;c=texture(img,uv+vec2(u*abs(u)*260.*U/R.x,0)).rgb;return c*(.9+.2*smoothstep(-.5,.5,u))+.1*smoothstep(.44,.5,abs(u));}                                                                        // 溝のあるガラス
return c;}
void main(){vec2 f=gl_FragCoord.xy;float U=min(R.x,R.y)/1080.,m=min(R.x,R.y);float ed=1.-wp*1.02;int k=f.y/R.y>ed?lk:lk0;
vec2 bk=floor(f/(U*72.));float dg=step(h1(bk+floor(T*3.)*.71),.62*pulse*pulse),bs=U*(moz>.02?4.+moz*46.:mix(1.,h1(bk+2.)>.5?18.:36.,dg));if(moz>.02||dg>0.)f=(floor(f/bs)+.5)*bs;   // 脳波が振れると升目に崩れる
vec2 p=(f*2.-R)/m;if(k==5)p.x=abs(p.x)-.12;
if(mir>.01){float r=length(p),a=atan(p.y,p.x)+T*.1,s=PI2;s=6.28318/6.;a=abs(mod(a,s)-s*.5);p=mix(p,r*vec2(cos(a),sin(a)),step(.5,mir));}
p.x+=tear*(h1(vec2(floor(p.y*8.+T*.2),floor(T*9.)))-.5)*1.3;
if(blk>.01){vec2 c=floor(p*2.6);p+=(vec2(h1(c+floor(T*2.)),h1(c+9.+floor(T*2.)))-.5)*blk*1.5;}
p/=1.+push;vec2 uv=(p*m+R)*.5/R;vec3 c=plate(k,uv,f,U);
if(lp>.02){vec3 s=c;for(int i=0;i<10;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5)*.013*lp;s+=texture(img,uv+vec2(cos(a),sin(a)*R.x/R.y)*r).rgb;}c=mix(s/11.,pI,lp*.42);}
vec2 g=f/R-.5;float t=.006;g=mat2(cos(t),-sin(t),sin(t),cos(t))*g*.985;if(melt>.01){float w=vn(vec2(gl_FragCoord.x/(U*26.),3.));g=f/R-.5;g+=vec2((vn(vec2(f.y/(U*60.),T))-.5)*.004,.002+.017*w*w)*melt;}c=mix(c,texture(prev,g+.5).rgb,hold*(1.-fresh)*(1.-dg));
if(sw>.5&&wp<1.&&gl_FragCoord.y/R.y<=ed)c=texture(prev,gl_FragCoord.xy/R).rgb;if(wp<1.)c=mix(c,vec3(1.,.294,.169),1.-smoothstep(4.*U,6.*U,abs(gl_FragCoord.y-ed*R.y)));c=mix(c,1.-c,inv);c+=(h1(floor(gl_FragCoord.xy/U)+floor(T*8.)*31.)-.5)*.035;o=vec4(c,1);}`.replace('PI2', '1.');
const VS = `#version 300 es
in vec2 p;void main(){gl_Position=vec4(p,0,1);}`;
const PV = `#version 300 es
in vec4 p;uniform mat3 M;uniform vec3 ro,off;uniform vec2 R;uniform float foc,sc,rot,big;out float z;void main(){vec3 q=p.xyz;float s=sin(rot),c=cos(rot);q.xz=mat2(c,-s,s,c)*q.xz;vec3 v=(q*sc+off-ro)*M;z=length(v);float m=min(R.x,R.y);gl_Position=vec4(v.x*foc*m/R.x,v.y*foc*m/R.y,v.z*.02,v.z);gl_PointSize=clamp(m/1080.*big*(5.+p.w)*3./max(.4,v.z),1.5,60.);}`;
const PF = `#version 300 es
precision highp float;in float z;uniform vec2 R;uniform vec4 col;uniform float dot_;uniform sampler2D fld;out vec4 o;void main(){if(texture(fld,gl_FragCoord.xy/R).w<z-.1)discard;float a=1.;if(dot_>.5){float r=length(gl_PointCoord-.5);a=1.-smoothstep(.4,.5,r);}o=vec4(col.rgb,col.a*a*smoothstep(24.,6.,z));}`;
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = a => { const l = Math.hypot(...a) || 1; return a.map(x => x / l) }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

export class Visual {
  constructor(canvas) { this.up = 0; for (const [k, f] of [['mark', 'mark'], ['nameplate', 'word']]) { const i = new Image(); i.onload = () => { const c = document.createElement('canvas'), p = 16, g = c.getContext('2d'); c.width = i.width + p * 2; c.height = i.height + p * 2; g.shadowColor = '#0A0A0C'; g.shadowBlur = 14; g.drawImage(i, p, p); g.drawImage(i, p, p); this[k] = c }; i.src = `logo-${f}.png` } // 明るい絵の上でも読めるように、まわりを少しだけ暗くしておく
    this.out = canvas; this.x = canvas.getContext('2d', { alpha: false }); this.gc = document.createElement('canvas'); const g = this.g = this.gc.getContext('webgl2', { alpha: false, preserveDrawingBuffer: true, antialias: false, powerPreference: 'high-performance' });
    this.world = 0; this.next = 0; this.cut = 0; this.shape = 0; this.sh = [1, 0, 0]; this.T = 0; this.yaw = .3; this.goV = [0, .25]; this.go = [0, 0]; this.nm = [2, 3]; this.nmT = [2, 3]; this.q = .5; this.slow = 0; this.spin = 0;
    this.f = { ring: 1, mir: 0, blk: 0, inv: 0, tear: 0, moz: 0, lp: 0, thin: 0, hold: .12, push: 0, hot: 0, amp: .8, pulse: 0, cam: 0, warp: 0, say: 0 }; this.L = [0, 0, 0, 0]; this.pal = PAL.hiphop.map(V3); this.palT = this.pal; this.shouts = []; this.vault = null; this.path = null; this.wav = new Uint8Array(512).fill(128); this.at = -1; this.lit = []; this.lk = this.lk0 = 0; this.mood = [0, 0]; this.genre = 'hiphop'; this.wp = 1; this.f.melt = 0; this.hist = []; this.hc = 0;
    if (!g) return; this.float = g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float');
    const mk = (vs, fs) => { const p = g.createProgram(); for (const [t, s] of [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]]) { const h = g.createShader(t); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(p, h) } g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); p.u = {}; return p };
    this.P = { field: mk(VS, FIELD), paint: mk(VS, PAINT), fin: mk(VS, FIN), pts: mk(PV, PF) }; try { this.fl = new Flock(this, mk, VS) } catch (e) { console.warn('FLOCK', e) }
    this.tri = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.tri); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); this.wt = g.createTexture(); this.size(1280, 720);
  }
  // Vault の点と線（位置だけ）
  stars(m) { const g = this.g, n = m.f.length; this.vault = m; if (!g) return; const a = new Float32Array(n * 4); for (let i = 0; i < n; i++) { a.set([m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2], Math.min(9, m.d[i] * .6)], i * 4) } this.pb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, this.pb); g.bufferData(g.ARRAY_BUFFER, a, g.STATIC_DRAW); this.eb = g.createBuffer(); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.eb); g.bufferData(g.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.e.flat()), g.STATIC_DRAW); this.pn = n; this.en = m.e.length * 2 }
  tex(w, h, fl) { const g = this.g, t = g.createTexture(), f = g.createFramebuffer(), F = fl && this.float; g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, F ? g.RGBA16F : g.RGBA8, w, h, 0, g.RGBA, F ? g.HALF_FLOAT : g.UNSIGNED_BYTE, null); for (const k of ['MIN', 'MAG']) g.texParameteri(g.TEXTURE_2D, g[`TEXTURE_${k}_FILTER`], g.LINEAR); for (const k of ['S', 'T']) g.texParameteri(g.TEXTURE_2D, g['TEXTURE_WRAP_' + k], fl ? g.CLAMP_TO_EDGE : g.MIRRORED_REPEAT); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t, f, w, h } }
  drop(...b) { for (const x of b) if (x) { this.g.deleteTexture(x.t); this.g.deleteFramebuffer(x.f) } }
  size(w, h) { w |= 0; h |= 0; if (this.out.width == w && this.out.height == h && this.C) return; this.out.width = w; this.out.height = h; if (!this.g) return; this.gc.width = w; this.gc.height = h; this.drop(this.C, ...(this.fb || [])); this.C = this.tex(w, h); this.fb = [this.tex(w, h), this.tex(w, h)]; this.fresh = 1; this.fsize() }
  fsize() { const s = this.q * Math.min(1, 1920 / Math.max(this.out.width, this.out.height)); this.drop(this.F); this.F = this.tex(Math.max(160, this.out.width * s | 0), Math.max(90, this.out.height * s | 0), 1) }
  // ── 替える
  to(world, shape = this.shape) { if (this.cut > 0) { this.world = this.next; this.cut = 0 } this.next = (world + WORLDS.length) % WORLDS.length; this.shape = shape; this.cut = .001; this.nmT = [1 + Math.random() * 3 | 0, 0]; this.nmT[1] = this.nmT[0] + 1 + (Math.random() * 3 | 0) }
  // 次の世界：いまと違うところ。d は 0..1 のサイコロ（脳波）。MEMORY は Vault のときだけ
  home(g) { const H = HOME[g], now = this.cut > 0 ? this.next : this.world; if (H && !H.includes(now)) this.to(H[Math.random() * H.length | 0]) } // 専用の絵があるジャンルは、替わった小節で絵も移る
  other(d = Math.random()) { const now = this.cut > 0 ? this.next : this.world, H = (HOME[this.genre] || []).filter(w => w != now), L = WORLDS.map((_, i) => i).filter(i => i != 6 && i != now); return H.length && d < .5 ? H[d * 2 * H.length | 0] : L[Math.min(L.length - 1, (H.length ? d * 2 - 1 : d) * L.length | 0)] }
  get name() { return WORLDS[this.cut > 0 ? this.next : this.world] }
  ink(genre) { this.genre = genre; this.palT = PAL[genre].map(V3) }
  // 絵の元を替える：版画の世界か、光の群れか
  source(neo) { neo = !!(neo && this.fl); if (neo == !!this.neo) return; this.neo = neo; if (this.C && !this.fresh) { this.wp = 0; this.sw = 1; this.lk0 = this.lk } }
  hit(...a) { if (this.neo) this.fl.hit(...a) }
  shout(text, color = BONE, big = 1) { if (this.neo && big > 1) { this.shouts = []; return this.fl.say(text) } this.shouts = this.shouts.filter(s => s.big != big); this.shouts.push({ text, color, big, t: 0 }) }
  look(i) { if (i == this.lk) return; this.lk0 = this.wp > .5 ? this.lk : this.lk0; this.lk = i; if (!this.sw) this.wp = 0 }
  blink() { this.f.ring = 0 }
  cast(s) { this.path = s; this.at = -1; this.hexes = []; this.lit = [] }
  // 旋律の1音が鳴った：道の上の点が光る
  note(i, hex) { if (!this.path) return; const n = this.path.path.length; this.at = i % n; this.lit.push({ i: this.at, t: 0, hex }); this.lit = this.lit.slice(-10) }

  // ── Vault の一言：来た道（ノートの名前と、線の種類）が上から順につながり、着いたノートの言葉が、旋律の1音ごとに1語ずつ暗号から開く
  speak(o) { this.word = { ...o, cells: [...o.text].map((c, i) => ({ c, i, t: -1 })), t: 0, end: 0, upto: 0 }; this.shouts = [] }
  open(n, stamp) { const w = this.word; if (!w || w.end) return; w.stamp ||= stamp ? .001 : 0; n = Math.min(n, w.cells.length); while (n < w.cells.length && w.cells[n].c != ' ') n++; for (; w.upto < n; w.upto++) w.cells[w.upto].t = 0 }
  hush() { if (this.word && !this.word.end) this.word.end = .001 }
  // 行の割りかた：文の切れ目では必ず改行。いちばん大きく組める字数を選ぶ
  wrap(T, H, Wd, cap) {
    const ws = [...T.matchAll(/\S+/g)].map(m => [m.index, m.index + m[0].length]), long = Math.max(...ws.map(([a, b]) => b - a)); let best = null;
    for (let m = long; m <= Math.max(long, T.length); m++) { const r = []; let a = ws[0][0], e = ws[0][1]; for (const [x, y] of ws.slice(1)) { if (y - a > m || /[.?!]/.test(T[e - 1])) { r.push([a, e]); a = x } e = y } r.push([a, e]); const n = Math.max(...r.map(([x, y]) => y - x)), z = Math.min(H / (r.length * 1.16), Wd / (n * .64 + .3), cap); if (!best || z > best.z * 1.02) best = { z, rows: r, n } }
    return best;
  }
  words(dt, s, top, bot, u, L) {
    const w = this.word, x = this.x, W = this.out.width, H = this.out.height, tall = H > W; w.t += dt; if (w.end) w.end += dt; const out = clamp((w.end - .45) / .5); if (out >= 1) return this.word = null;
    // 来た道。長いときは、出発点と、着く手前の2つだけ
    const way = w.way.length > 4 ? [w.way[0], ...w.way.slice(-3)] : w.way, rh = 38 * u, rg = 36 * u, rail = way.length * rh + (way.length - 1) * rg, stp = .3, t0 = .1 + (way.length - 1) * stp, y0 = top + 40 * u, lab = 62 * u, Wd = tall ? W - L * 2 : W * .5, yw = y0 + rail + 14 * u;
    const key = W + 'x' + H; if (w.key != key) { w.key = key; w.lay = this.wrap(w.text, bot - yw - lab, Wd, Math.min(W, H) * (tall ? .115 : w.big ? .2 : .15)) } const { rows, n } = w.lay, z = Math.min(w.lay.z, (bot - yw - lab) / (rows.length * 1.16)), cw = z * .64, lh = z * 1.16; x.font = `${24 * u}px Mono,monospace`;
    const name = o => s.veil || !o.name ? 'VAULT ' + String(o.n).padStart(4, '0') : o.name, ww = Math.max(n * cw + z * .3, ...way.map(o => x.measureText(name(o)).width + 58 * u)), X = tall ? L : W - L - ww, S = this.vault && this.g ? this.spot(w.src) : { z: 0 }, eo = out * out * (3 - 2 * out), to = S.z > .3 ? S : { x: X + ww / 2, y: yw + z }, hx = i => w.hex[(i * 7 + (w.t * (i % 3 ? 2 : 9) | 0)) % w.hex.length].toString(16).padStart(2, '0')[i % 2].toUpperCase(), fade = 1 - eo;
    const ny = j => y0 + j * (rh + rg) + rh / 2, nx = X + 17 * u;
    if (S.z > .3 && w.t > t0) { const k = clamp((w.t - t0) / .3), ey = ny(way.length - 1); x.globalAlpha = fade; for (const [lw, c] of [[7 * u, INK], [2.6 * u, GOLD]]) { x.strokeStyle = c; x.lineWidth = lw; x.beginPath(); x.moveTo(nx, ey); x.lineTo(nx + (S.x - nx) * k, ey + (S.y - ey) * k); x.stroke() } }
    way.forEach((o, j) => { const k = clamp((w.t - .1 - j * stp) / .08), last = j == way.length - 1, y = ny(j); 
      if (j) { const g = clamp((w.t - .1 - (j - 1) * stp) / stp), ya = ny(j - 1) + 10 * u, yb = ya + (y - ya - 10 * u) * g, echo = o.kind == 'echo'; if (g > 0) { x.globalAlpha = fade; x.lineWidth = 9 * u; x.strokeStyle = INK; x.beginPath(); x.moveTo(nx, ya); x.lineTo(nx, yb); x.stroke(); x.lineWidth = 3 * u; x.strokeStyle = GOLD; x.setLineDash(echo ? [5 * u, 6 * u] : []); x.beginPath(); x.moveTo(nx, ya); x.lineTo(nx, yb); x.stroke(); x.setLineDash([]);
        if (g > .5) { const t = echo ? 'RECALLED' : 'LINKED', my = (ny(j - 1) + y) / 2; x.font = `${18 * u}px Mono,monospace`; const tw = x.measureText(t).width; x.fillStyle = INK; x.fillRect(nx + 17 * u, my - 13 * u, tw + 16 * u, 26 * u); x.fillStyle = GOLD; x.fillText(t, nx + 25 * u, my + 6 * u) } } }
      if (k <= 0) return; x.globalAlpha = k * fade; x.font = `${24 * u}px Mono,monospace`; const t = name(o), tw = x.measureText(t).width; x.fillStyle = INK; x.fillRect(nx - 10 * u, y - 10 * u, 20 * u, 20 * u); x.fillStyle = GOLD; x.fillRect(nx - 6 * u, y - 6 * u, 12 * u, 12 * u); x.fillStyle = last ? GOLD : INK; x.fillRect(nx + 17 * u, y - rh / 2, tw + 20 * u, rh); x.fillStyle = last ? INK : BONE; x.fillText(t, nx + 27 * u, y + 8 * u) });
    x.save(); x.textAlign = 'center'; x.textBaseline = 'middle'; const punch = w.stamp ? 1 + .13 * clamp(1 - (w.stamp += dt) / .05) : 1;
    rows.forEach(([a, b], r) => { for (let i = a; i < b; i++) {
      const q = w.cells[i], born = w.t - t0 - (r * 3 + (i - a)) * .016; if (born < 0) continue; if (q.t >= 0) q.t += dt; const shut = w.end && w.end > (w.cells.length - i) * .012, seen = q.t >= 0 && !shut && !s.veil, fl = q.t >= 0 ? clamp(1 - (q.t - .05) / .27) : 0, k = clamp(born / .1), cx = X + z * .15 + (i - a + .5) * cw, cy = yw + (r + .5) * lh, gx = cx + (to.x - cx) * eo, gy = cy + (to.y - cy) * eo, q1 = (1 - eo) * punch, bl = (i == a ? z * .15 : 0) * q1, br = (i == b - 1 ? z * .15 : 0) * q1, bw = cw * q1, bh = lh * q1;
      x.globalAlpha = k; x.fillStyle = INK; x.fillRect(gx - bw / 2 - bl, gy - bh / 2, bw + bl + br + 1, bh + 1); if (q.c == ' ') continue; if (fl > 0) { x.globalAlpha = k * fl; x.fillStyle = GOLD; x.fillRect(gx - bw / 2, gy - bh / 2, bw + 1, bh + 1); x.globalAlpha = k }
      x.font = `${z * q1 * (seen ? 1 : .62)}px Mono,monospace`; if (seen) { x.fillStyle = fl > .5 ? INK : BONE; x.fillText(q.c, gx, gy) } else { x.fillStyle = fl > .5 ? INK : GOLD; x.globalAlpha = k * (i % 3 && !fl ? .6 : 1); x.fillText(hx(i), gx, gy) } } });
    x.restore(); x.globalAlpha = 1; x.textAlign = 'left'; x.textBaseline = 'alphabetic'; return { x: X, y: yw + rows.length * lh + 40 * u, a: clamp((w.t - t0 - .1) / .1) * (1 - clamp(w.end / .3)) };
  }

  uni(p, o) { const g = this.g; for (const k in o) { const l = p.u[k] ??= g.getUniformLocation(p, k), v = o[k]; if (l == null) continue; if (typeof v == 'number') g.uniform1f(l, v); else if (v.length == 9) g.uniformMatrix3fv(l, false, v); else g['uniform' + v.length + 'fv'](l, v) } }
  int(p, o) { for (const k in o) { const l = p.u[k] ??= this.g.getUniformLocation(p, k); if (l != null) this.g.uniform1i(l, o[k]) } }
  bind(i, t) { this.g.activeTexture(this.g.TEXTURE0 + i); this.g.bindTexture(this.g.TEXTURE_2D, t) }
  pass(p, to) { const g = this.g; g.useProgram(p); g.bindFramebuffer(g.FRAMEBUFFER, to ? to.f : null); g.viewport(0, 0, to ? to.w : this.out.width, to ? to.h : this.out.height); g.bindBuffer(g.ARRAY_BUFFER, this.tri); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0) }

  // s: {time(絵の時計・秒), kick, bands, eeg(128), spec(Uint8Array), calm, focus, hot, L, night, rate(皿の速さ), tm(絵の速さ)}
  draw(dt, s) {
    const f = this.f, W = this.out.width, H = this.out.height, g = this.g, E = (o, k, to, r) => o[k] += (to - o[k]) * Math.min(1, dt * r);
    this.T = s.time; const T = this.T, md = dt * (s.tm ?? 1);
    if (this.cut > 0) { this.cut += dt / 1.8; if (this.cut >= 1) { this.world = this.next; this.cut = 0 } }
    for (let i = 0; i < 3; i++) { E(this.sh, i, +(i == this.shape), 2.4); if (Math.abs(this.sh[i] - (i == this.shape)) < .004) this.sh[i] = +(i == this.shape) } const sm = this.sh[0] + this.sh[1] + this.sh[2], sh = this.sh.map(x => x / sm);
    this.pal = this.pal.map((c, i) => c.map((v, j) => v + (this.palT[i][j] - v) * Math.min(1, dt * 5))); for (let i = 0; i < 4; i++) E(this.L, i, s.L[i] ? 1 : 0, 4); E(this.mood, 0, this.genre == 'acid' ? 1 : 0, 1.5); E(this.mood, 1, this.genre == 'funk' ? 1 : 0, 1.5); E(this.nm, 0, this.nmT[0], 1.2); E(this.nm, 1, this.nmT[1], 1.2);
    f.cam *= Math.exp(-dt * 3); f.warp *= Math.exp(-dt * 2.5); this.yaw += md * .07 + dt * f.cam; if (this.yaw > Math.PI) this.yaw -= 2 * Math.PI; if (this.yaw < -Math.PI) this.yaw += 2 * Math.PI;
    this.go[1] += md * (.22 + .5 * s.bands[0]) + dt * s.rate * .9; this.go[0] = Math.sin(T * .06) * 1.4; this.spin += dt * s.rate * 3.49; f.ring = Math.min(1, f.ring + dt * .62); E(f, 'hot', s.hot ? 1 : 0, 9); E(f, 'amp', .5 + .75 * s.bands[0] + .35 * f.hot, 7); E(f, 'say', 0, 4);
    const amp = s.eeg.slice(-10).reduce((a, x) => a + Math.abs(x), 0) / 10; E(f, 'pulse', clamp((amp - 30) / 70), 14);
    // カメラ
    const y0 = this.yaw * (1 - sh[1]), dist = (H > W ? 6.6 : 5.4) - f.hot * .7, up = sh[0] * (.75 + .35 * Math.sin(T * .11)) + sh[2] * 1.5, ro = [Math.sin(y0) * dist, up, -Math.cos(y0) * dist], tg = [0, sh[0] * .42, 0], roll2 = f.warp * .5 + Math.sin(T * .17) * .04;
    const fw = norm(tg.map((v, i) => v - ro[i])), r0 = norm(cross([0, 1, 0], fw)), u0 = cross(fw, r0), c = Math.cos(roll2), n = Math.sin(roll2), rt = r0.map((v, i) => v * c + u0[i] * n), uu = u0.map((v, i) => v * c - r0[i] * n), M = [...rt, ...uu, ...fw], D = this.neo && this.dock, foc = this.neo ? 2 : 1.75; this.cam = { ro, rt, uu, fw, foc };
    const rc = [0, sh[0] * .62, 0], lift = sh[2] * 1.12 + sh[0] * .8 + sh[1] * .25, back = fw.map(v => -v), rn = norm(back.map((v, i) => v * Math.cos(lift) + (i == 1 ? 1 : 0) * Math.sin(lift) + r0[i] * sh[2] * .22)), rx = norm(cross(uu, rn)), ry = cross(rn, rx), ri = sh[2] * 1.95, rr = 1.32 + sh[2] * 1.7 + (this.neo ? .22 * (1 - sh[2]) : 0);
    const sa = T * .02 + .6, sun = norm([Math.sin(sa + y0 * 0 + 2.6) * .7 * (1 - sh[1]) + fw[0] * .9, .42 * (1 - sh[1]) + .001, Math.cos(sa + 2.6) * .7 * (1 - sh[1]) + fw[2] * .9]);
    if (g) {
      for (let i = 0; i < 256; i++) { this.wav[i] = clamp(128 + (s.eeg[(i / 2) | 0] || 0) * 1.05, 0, 255); this.wav[256 + i] = s.spec ? s.spec[Math.min(1023, 2 + i * i / 160 | 0)] : 0 }
      this.bind(1, this.wt); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.R8, 256, 2, 0, g.RED, g.UNSIGNED_BYTE, this.wav); for (const k of ['MIN', 'MAG']) g.texParameteri(g.TEXTURE_2D, g[`TEXTURE_${k}_FILTER`], g.LINEAR); for (const k of ['S', 'T']) g.texParameteri(g.TEXTURE_2D, g['TEXTURE_WRAP_' + k], g.CLAMP_TO_EDGE);
      const [G, P2, S2, K, I] = this.pal, hot = f.hot > .5, C = { T, foc, roll: this.yaw * 1.2, kick: s.kick, ring: f.ring, amp: f.amp, M, ro, sh, go: this.go, nm: this.nm, L: this.L, B: s.bands };
      let p; if (this.neo) this.flock(dt, s, { ...C, rc, rx, ry, rn, ri, rr, sun, G, P2, S2, K, I, dist }); else {
      p = this.P.field; this.pass(p, this.F); g.disable(g.BLEND); this.uni(p, { ...C, R: [this.F.w, this.F.h], cut: this.cut ? this.cut * this.cut * (3 - 2 * this.cut) : 0, sun }); this.int(p, { sa: this.world, sb: this.next, wav: 1 }); g.drawArrays(g.TRIANGLES, 0, 3);
      p = this.P.paint; this.pass(p, this.C); this.bind(0, this.F.t); this.uni(p, { ...C, R: [W, H], pG: hot ? P2 : G, pP: hot ? I : P2, pS: S2, pK: hot ? P2 : K, pI: hot ? [.96, .93, .87] : I, sun, rc, rx, ry, rn, spin: this.spin, ri, rr, thin: f.thin, calm: clamp(s.calm), night: s.night, mood: this.mood, hot: f.hot, say: f.say }); this.int(p, { fld: 0, wav: 1 }); g.drawArrays(g.TRIANGLES, 0, 3) }
      const mem = this.world == 6 ? 1 - this.cut : this.next == 6 && this.cut ? this.cut : 0; this.vx = { sc: 6 + mem * 1.5 - sh[2] * .5, off: [0, 3.4 * (1 - mem) * sh[0] + mem * 1.2 * sh[0], 0], rot: T * .03 };
      if (this.pb) { p = this.P.pts; const dark = dot(K, [.3, .6, .1]) * (1 - s.night * .5) < .5 || hot, ink = dark ? [.96, .92, .85] : I, k = (.55 + .45 * mem) * (this.neo ? .3 + .5 * mem : 1); this.bind(0, this.F.t); g.useProgram(p); g.enable(g.BLEND); g.blendFunc(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA); g.bindBuffer(g.ARRAY_BUFFER, this.pb); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); this.uni(p, { M, ro, foc, R: [W, H], ...this.vx, big: .9 + mem * 1.3 + s.bands[2], col: [...ink, k * .3], dot_: 0 }); this.int(p, { fld: 0 }); g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, this.eb); g.drawElements(g.LINES, this.en, g.UNSIGNED_SHORT, 0); this.uni(p, { col: [...ink, k], dot_: 1 }); g.drawArrays(g.POINTS, 0, this.pn); g.disable(g.BLEND) }
      const [a, b] = this.fb; p = this.P.fin; this.pass(p, b); this.bind(0, this.C.t); this.bind(2, a.t); this.uni(p, { sw: this.sw || 0, R: [W, H], T, mir: f.mir, blk: f.blk, inv: f.inv, tear: f.tear, moz: f.moz, lp: f.lp, hold: f.hold, pulse: f.pulse * .55, fresh: this.fresh, push: f.push, melt: f.melt, wp: this.wp = Math.min(1, this.wp + dt / .42), pI: I }); this.int(p, { img: 0, prev: 2, lk: this.lk, lk0: this.lk0 }); if (this.wp >= 1) this.sw = 0; g.drawArrays(g.TRIANGLES, 0, 3);
      g.bindFramebuffer(g.READ_FRAMEBUFFER, b.f); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, null); g.blitFramebuffer(0, 0, W, H, 0, 0, W, H, g.COLOR_BUFFER_BIT, g.NEAREST); this.fb = [b, a]; this.fresh = 0; this.x.drawImage(this.gc, 0, 0);
    } else { this.x.fillStyle = '#e8331c'; this.x.fillRect(0, 0, W, H) }
    // 重い端末では、形を探す升目を荒くする
    this.slow += ((dt > .024 ? 1 : 0) - this.slow) * .03; if (g && this.slow > .6 && this.q > .22) { this.slow = 0; if (this.neo) this.fl.n = Math.max(.25, this.fl.n * .78); else { this.q *= .78; this.fsize() } }
    this.type(dt, s);
  }
  // 光の群れ。スマホでは盤を、指でこする皿の位置（dock：画面の割合で x, y, 半径）に重ねる
  flock(dt, s, C) {
    const W = this.out.width, H = this.out.height, F = this.fl, D = this.dock, f = this.f, m = Math.min(W, H), to = D ? [D.x * 2 - 1, 1 - D.y * 2] : [0, (this.up || 0) / H * .92]; for (let i = 0; i < 2; i++) F.at[i] += (to[i] - F.at[i]) * (D ? 1 : Math.min(1, dt * 7));
    let { rc, rx, ry, rn, ro, M, foc, ri, rr, sun, sh } = C; if (D) { const { rt, uu, fw } = this.cam, l = .3; rn = norm(fw.map((v, i) => -v * Math.cos(l) + uu[i] * Math.sin(l))); rx = rt; ry = norm(cross(rn, rx)); foc = D.r * 2 * W / m * C.dist / rr * .97; this.cam.foc = foc; if (sh[2] > .01) ri *= .5 }
    { const { uu, fw } = this.cam; sun = norm(fw.map((v, i) => v + uu[i] * (D ? 0 : .1 + .02 * Math.sin(this.T * .11)))) } // 日蝕はいつも盤の真うしろ
    if (!D) rr *= 1 - .3 * Math.max(F.y?.ct || 0, F.z?.ae || 0); const g = this.g; g.bindFramebuffer(g.FRAMEBUFFER, this.F.f); g.clearColor(0, 1, 1, 40); g.clear(g.COLOR_BUFFER_BIT);
    const X = ADDED[this.genre]?.fx || {}, X_ = this.fxn ||= { nd: 0, gd: 0, tk: 0, age: 9 }; X_.age += dt; if ((s.tick || 0) % 4096 != X_.tk) { X_.tk = (s.tick || 0) % 4096; X_.age = 0 }
    X_.nd += ((s.prick ? 1.5 : s.soft ? 0 : X.needle || 0) - X_.nd) * Math.min(1, dt * (s.prick ? 14 : 3)); X_.gd += ((X.grid || 0) - X_.gd) * Math.min(1, dt * 1.6);
    F.draw(dt, { ...s, hot: f.hot > .5 }, { nd: X_.nd * Math.exp(-X_.age * 13), gd: X_.gd * (.72 + .28 * Math.min(1, s.kick || 0)), tk: X_.tk, T: this.T, foc, kick: s.kick, ring: f.ring, amp: f.amp, M, ro, sh, B: s.bands, rc, rx, ry, rn, ri, rr, sun, dist: C.dist, city: X.city || 0, aero: X.aero || 0, spin: this.spin + this.T * .35, thin: f.thin, say: f.say, pG: C.G, pP: C.P2, pS: C.S2, pK: C.K, pI: C.I }, this.C) }
  // 網点のぼかし：上はべた、下へ行くほど粒が小さくなって消える（色ごとに1枚つくって使い回す）
  tone(col, u, h) { const k = col + (u * 1000 | 0) + '|' + (h | 0), C = this.tones ||= new Map(); if (C.has(k)) return C.get(k); const p = Math.max(5, Math.round(11 * u)), c = document.createElement('canvas'); c.width = p * 2; c.height = Math.max(8, h | 0); const x = c.getContext('2d'); x.fillStyle = col; const solid = h * .2; x.fillRect(0, 0, c.width, solid); for (let r = 0, y = solid; y < h; r++, y += p) { const q = p * .78 * (1 - (y - solid) / (h - solid)) ** .8; for (let i = -1; i < 3; i++) { x.beginPath(); x.arc((i + (r % 2) / 2) * p, y, q, 0, 7); x.fill() } } const t = this.x.createPattern(c, 'repeat-x'); if (C.size > 40) C.clear(); C.set(k, t); return t }
  // 点の画面上の位置
  spot(i) { const m = this.vault, { sc, off, rot } = this.vx, { ro, rt, uu, fw, foc } = this.cam, a = m.p[i * 3], b = m.p[i * 3 + 1], c = m.p[i * 3 + 2], s = Math.sin(rot), k = Math.cos(rot), P = [(k * a + s * c) * sc + off[0] - ro[0], b * sc + off[1] - ro[1], (-s * a + k * c) * sc + off[2] - ro[2]], z = dot(P, fw), W = this.out.width, H = this.out.height, q = Math.min(W, H) / 2 * foc / Math.max(.05, z); const o = this.neo ? this.fl.at : [0, 0]; return { x: W / 2 * (1 + o[0]) + dot(P, rt) * q, y: H / 2 * (1 - o[1]) - dot(P, uu) * q, z } }
  // ── 文字
  type(dt, s) {
    const lite = !!(this.neo && ADDED[this.genre]?.fx?.aero), { GOLD, MIND, AI, BONE, INK } = lite ? LITE : DARK, tn = c => { if (lite) for (const k in DARK) if (DARK[k] == String(c).toLowerCase()) return LITE[k]; return lite ? LITE.BONE : c };
    const x = this.x, W = this.out.width, H = this.out.height, tall = H > W, u = Math.min(W, H) / 1080, L = 48 * u; x.textBaseline = 'alphabetic'; x.textAlign = 'left'; x.lineJoin = 'round';
    // 暗号の道
    if (this.path && this.vault && this.g) {
      const p = this.path.path.map(i => this.spot(i)), a = this.path.fade ?? 1; if (this.path.end) this.path.fade = a - dt / 2; if (a <= 0) this.path = null; else {
        x.globalAlpha = a; for (const [w, c] of [[7 * u, INK], [2.6 * u, GOLD]]) { x.strokeStyle = c; x.lineWidth = w; for (let i = 1; i < p.length; i++) { const A = p[i - 1], B = p[i]; if (A.z < .3 || B.z < .3) continue; x.setLineDash(this.path.kinds?.[i - 1] == 'echo' ? [12 * u, 10 * u] : []); x.beginPath(); x.moveTo(A.x, A.y); x.lineTo(B.x, B.y); x.stroke() } x.setLineDash([]) }
        for (const q of p) if (q.z > .3) { x.fillStyle = INK; x.fillRect(q.x - 8 * u, q.y - 8 * u, 16 * u, 16 * u); x.fillStyle = GOLD; x.fillRect(q.x - 5 * u, q.y - 5 * u, 10 * u, 10 * u) }
        for (const l of this.lit) { l.t += dt; const q = p[l.i], k = clamp((l.t - .05) / .5); if (k >= 1 || q.z < .3) continue; x.globalAlpha = a * (1 - k); x.strokeStyle = GOLD; x.lineWidth = 5 * u * (1 - k) + 1; const r = (16 + 80 * k ** .4) * u; x.strokeRect(q.x - r / 2, q.y - r / 2, r, r); x.font = `${30 * u}px Mono,monospace`; const w = x.measureText(l.hex).width + 16 * u; x.fillStyle = INK; x.fillRect(q.x + 22 * u, q.y - 46 * u, w, 38 * u); x.fillStyle = GOLD; x.fillText(l.hex, q.x + 30 * u, q.y - 17 * u) }
        x.globalAlpha = 1 }
    }
    // 大きな文字：声を鳴らした瞬間とジャンルが替わった瞬間だけ
    for (const S of this.shouts) { S.t += dt; const life = S.big > 1 ? 1.1 : .5, k = clamp((S.t - (S.big > 1 ? .7 : .12)) / (life - .3)); if (k >= 1) { S.done = 1; continue } x.save(); x.font = `700 100px DINC,"DIN Condensed","Arial Narrow",sans-serif`; const w = x.measureText(S.text).width, fs = Math.min(100 * (W - L * 2) / w, H * (tall ? .3 : .62)), z = 1 + .06 * Math.max(0, 1 - S.t / .09); x.font = `700 ${fs * z}px DINC,"DIN Condensed","Arial Narrow",sans-serif`; x.textAlign = 'center'; x.globalAlpha = (1 - k) ** 1.6; const cy = H * (tall ? .42 : .5) + fs * .35; x.fillStyle = INK; x.fillText(S.text, W / 2 + 9 * u, cy + 9 * u); x.fillStyle = tn(S.color); x.fillText(S.text, W / 2, cy); x.restore() } this.shouts = this.shouts.filter(S => !S.done);
    if (s.clean) return; const neo = this.neo, css = c => `rgb(${c.map(v => clamp(v) * 255 | 0)})`;
    const top = tall ? H * .085 : 58 * u, by = Math.min(tall ? H * .775 : H, H - 74 * u - (this.up += ((s.lift || 0) * W / (this.out.clientWidth || W) - this.up) * Math.min(1, dt * 14))), chip = (t, X, Y, bg, fg, sz = 24, al = 1) => { x.font = `${sz * u}px Mono,monospace`; const w = x.measureText(t).width + 20 * u; x.globalAlpha = al; x.fillStyle = lite && bg == INK ? 'rgba(255,255,255,.80)' : neo && bg == INK ? 'rgba(5,7,12,.52)' : bg; if (lite) { const h = sz * 1.5 * u, y = Y - sz * 1.05 * u; x.beginPath(); x.roundRect(X, y, w, h, h / 2); x.fill(); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.roundRect(X + 4 * u, y + 2 * u, w - 8 * u, h * .42, h * .21); x.fill() } else x.fillRect(X, Y - sz * 1.05 * u, w, sz * 1.5 * u); x.fillStyle = fg; x.fillText(t, X + 10 * u, Y); x.globalAlpha = 1; return w };
    // 上：名前と、いま鳴っているもの
    if (s.head) { x.font = `700 ${30 * u}px DIN,"DIN Alternate",sans-serif`; const put = (t, X, al) => { x.textAlign = al; x.lineWidth = 7 * u; x.strokeStyle = INK; x.strokeText(t, X, top); x.fillStyle = BONE; x.fillText(t, X, top) }; const mk = this.mark ? 68 * u : 0, wd = this.nameplate, wh = 32 * u; if (mk) x.drawImage(this.mark, L - 4 * u, top - 10 * u - mk / 2, mk, mk); if (wd) x.drawImage(wd, L + mk + 2 * u, top - 10 * u - wh / 2, wh * wd.width / wd.height, wh); else put(s.head[0], L + (mk ? mk + 14 * u : 0), 'left'); put(s.head[1], W - L, 'right'); x.textAlign = 'left' }
    // 路線図：曲ぜんぶを1本の道に見立てた街並み。高い塔がドロップ、朱の印がいまいる所
    if (neo && s.trip && !tall) { const T = s.trip, n = T.n, w = W * .3, X0 = W * .415, g = 5 * u, bw = w / n, p = T.i + T.u, hi = { P: 7, V: 12, U: 20, D: 40, K: 9, W: 46 }; for (let i = 0; i < n; i++) { const X = X0 + i * bw, h = (hi[T.form[i]] || 12) * u, q = clamp(p - i), D = 'DW'.includes(T.form[i]), c = D ? css(this.pal[2].map(v => .2 + v * .8)) : css(this.pal[1].map(v => .2 + v * .8)); x.globalAlpha = .26; x.fillStyle = c; x.fillRect(X, top - h, bw - g, h); if (q > 0) { x.globalAlpha = .95; x.fillRect(X, top - h, (bw - g) * q, h) } } x.globalAlpha = 1; x.fillStyle = MIND; x.fillRect(X0 + p * bw - 1.5 * u, top - 52 * u, 3 * u, 58 * u); chip(T.to ? `DROP IN ${Math.ceil(T.to)}` : 'DROP', X0 + w + 12 * u, top, INK, T.to && T.to > 4 ? BONE : MIND, 22) }
    // 下の帯：脳波が砂丘になる。奥の稜線＝ゆっくりした波の強さ、手前の稜線＝細かい波の強さ、朱の1本＝いまの波そのもの。
    // 下に流れる粒は低音の大きさ。脳波と音が、同じ時間の上に並ぶ
    const n = s.eeg.length, hgt = 46 * u, E = s.long || s.eeg, N = E.length, px = i => i / (N - 1) * W, dep = Math.min(H - by + hgt, 150 * u), wave = i => by - clamp(E[i] / 110, -1, 1) * hgt * .8;
    // まばたきや噛みしめの大きな振れは稜線に入れず、前後からならして、なだらかな丘にする
    const hill = (f, k) => { const o = new Float32Array(N); let v = -1; for (let i = 0; i < N; i++) { const q = Math.abs(E[i]) > 45 ? v : f(i); v = v < 0 ? Math.max(0, q) : v + (q - v) * k; o[i] = v } for (let i = N - 2; i >= 0; i--) o[i] = o[i + 1] + (o[i] - o[i + 1]) * k; return o }, slow = hill(i => Math.abs(E[i]), .03), fast = hill(i => Math.min(24, Math.abs(E[i] - (E[i - 2] ?? E[i]))), .055); const nz = a => { let hi = 0, lo = 99; for (let i = 0; i < N; i++) { hi = Math.max(hi, a[i]); lo = Math.min(lo, a[i]) } return v => clamp((v - lo) / Math.max(hi - lo, .8)) }, ns = nz(slow), nf = nz(fast), swell = .55 + .45 * clamp(s.bands[0] * 1.3);
    const ridge = (h, col, up) => { x.beginPath(); x.moveTo(0, by + dep); for (let i = 0; i < N; i += 3) x.lineTo(px(i), h(i)); x.lineTo(W, h(N - 1)); x.lineTo(W, by + dep); x.closePath(); x.save(); x.translate(0, by - hgt * up); x.fillStyle = this.tone(col, u, hgt * (up + 1.6)); x.fill(); x.restore(); x.strokeStyle = INK; x.lineWidth = 4 * u; x.beginPath(); for (let i = 0; i < N; i += 3) x.lineTo(px(i), h(i)); x.lineTo(W, h(N - 1)); x.stroke() };
    if (neo) { x.save(); x.globalCompositeOperation = 'lighter'; const thread = (h, col, al) => { for (const [w, a] of [[7, .1], [1.3, 1]]) { x.globalAlpha = al * a; x.strokeStyle = col; x.lineWidth = w * u; x.beginPath(); for (let i = 0; i < N; i += 3) x.lineTo(px(i), h(i)); x.stroke() } }; for (let j = 0; j < 7; j++) { const q = j / 6; thread(i => by + hgt * .5 - (.22 + .78 * ns(slow[i])) * hgt * 2.4 * swell * q - (.3 + .7 * nf(fast[i])) * hgt * (1 - q) + hgt * .3 * (1 - q), css(this.pal[j < 3 ? 1 : 2].map(v => .25 + v * .75)), .12 + .3 * q * q) } x.restore() } else {
    ridge(i => by + hgt * .5 - (.22 + .78 * ns(slow[i])) * hgt * 2.7 * swell, css(this.pal[2]), 2.2); ridge(i => by + hgt * .75 - (.3 + .7 * nf(fast[i])) * hgt * 1.75, css(this.pal[1]), 1); { x.save(); x.translate(0, by); x.fillStyle = this.tone(INK, u, dep); x.beginPath(); x.moveTo(0, dep); for (let i = 0; i < N; i += 2) x.lineTo(px(i), wave(i) - by); x.lineTo(W, dep); x.closePath(); x.fill(); x.restore() } }
    // 効いた瞬間：縦線が画面を貫き、砂に石を落としたように輪が広がる
    for (const m of s.marks || []) { const X = W * (1 - m.age / s.sec); if (X < 0) continue; const now = clamp(1 - (m.age - .05) / .6), yy = wave(clamp(Math.round(X / W * (N - 1)), 0, N - 1)); if (now > 0) { x.globalAlpha = now; x.fillStyle = tn(m.col); neo ? x.fillRect(X - .8 * u, by * .5, 1.6 * u, by * .5) : x.fillRect(X - 3 * u, 0, 6 * u, by); x.globalAlpha = 1 }
      for (let r = 0; r < 3; r++) { const k = clamp((m.age - r * .16) / 1.5); if (k <= 0 || k >= 1 || !m.text && r) continue; const rad = (14 + (m.text ? 120 : 34) * (1 - (1 - k) ** 2.4)) * u; x.globalAlpha = (1 - k) ** 1.3; for (const [w, c] of neo ? [[1.6 * u, tn(m.col)]] : [[8 * u, INK], [3.4 * u, tn(m.col)]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); x.ellipse(X, yy, rad, rad * .42, 0, 0, 7); x.stroke() } x.globalAlpha = 1 } }
    for (const [w, c] of lite ? [[14 * u, 'rgba(255,255,255,.25)'], [6 * u, 'rgba(255,255,255,.75)'], [2.6 * u, '#ff4fa3']] : neo ? [[16 * u, 'rgba(255,75,43,.1)'], [6 * u, 'rgba(255,75,43,.35)'], [1.8 * u, '#ffc3b2']] : [[9 * u, INK], [3.4 * u, MIND]]) { x.strokeStyle = c; x.lineWidth = w; x.beginPath(); for (let i = 0; i < N; i++) x.lineTo(px(i), wave(i)); x.stroke() }
    for (const m of s.marks || []) { const X = W * (1 - m.age / s.sec); if (X < 0) continue; const yy = wave(clamp(Math.round(X / W * (N - 1)), 0, N - 1)), r = (m.text ? 9 : 4.5) * u; x.fillStyle = INK; x.beginPath(); x.arc(X, yy, r + 3 * u, 0, 7); x.fill(); x.fillStyle = tn(m.col); x.beginPath(); x.arc(X, yy, r, 0, 7); x.fill(); if (!m.text) continue; x.font = `${24 * u}px Mono,monospace`; const w = x.measureText(m.text).width + 20 * u, R = this.rows ||= new Map(), key = m.t + m.text; if (!R.has(key)) { const busy = [0, 1, 2].map(q => { let e = 0; for (const { t, ...o } of R.values()) if (o.q == q && t <= m.t) e = Math.max(e, clamp(W * (1 - (m.t - t + m.age) / s.sec), 0, W - o.w) + o.w); return e }), free = busy.findIndex(e => e < W - w - 8 * u); R.set(key, { q: free < 0 ? busy.indexOf(Math.min(...busy)) : free, w, t: m.t }); for (const [k, o] of R) if (m.t - o.t > s.sec * 1.5) R.delete(k) } const Y = by - hgt - 12 * u - R.get(key).q * 40 * u; x.fillStyle = tn(m.col); x.fillRect(X - 1.5 * u, Y, 3 * u, yy - Y - r); chip(m.text, clamp(X, 0, W - w), Y, INK, tn(m.col)) }
    // 針先：いま書いている点。鼓動と太鼓でふくらむ
    { const r = (13 + 12 * s.kick) * u, Y = wave(N - 1); x.fillStyle = lite ? 'rgba(255,79,163,.3)' : neo ? 'rgba(255,75,43,.25)' : INK; x.beginPath(); x.arc(W, Y, r + (neo ? 14 : 5) * u, 0, 7); x.fill(); x.fillStyle = MIND; x.beginPath(); x.arc(W, Y, r, 0, 7); x.fill() }
    const cw = L + 40 * u + s.tag.length * 14 * u, stp = .06; this.hc += dt; while (this.hc > stp) { this.hc -= stp; this.lowA = (this.lowA ?? .5) * .985 + s.bands[0] * .015; this.hist.push([clamp(.45 + (s.bands[0] - this.lowA) * 2.6) * (s.bands[0] > .02), s.bands[2], s.kick]); if (this.hist.length > s.sec / stp + 2) this.hist.shift() } { const M = this.hist.length, Y = by + hgt + 8 * u; for (let i = 0; i < M; i++) { const X = W * (1 - ((M - 1 - i) * stp + this.hc) / s.sec); if (X < cw) continue; const [b, h, k] = this.hist[i], r = (1.6 + 7.4 * b ** 1.5) * u; x.fillStyle = INK; x.fillRect(X - r - 2 * u, Y - r - 2 * u, 2 * r + 4 * u, 2 * r + 4 * u); x.fillStyle = k > .8 ? MIND : BONE; x.fillRect(X - r, Y - r, 2 * r, 2 * r); if (h > .12) { x.fillStyle = BONE; x.fillRect(X - 1 * u, Y - r - (6 + 26 * h) * u, 2 * u, 22 * h * u) } } }
    chip(s.tag, L, by + hgt + 14 * u, INK, MIND, 22);
    // Vault の一言と、Vault だけが知っていること（種類・日にち・つながりの数）
    if (this.word) { const p = this.words(dt, s, top, by - hgt * 2.35, u, L); if (p) { x.font = `${24 * u}px Mono,monospace`; const l = this.word.label, ws = l.map(t => x.measureText(t).width + 20 * u), sum = ws.reduce((a, b) => a + b, 0); let X = Math.min(p.x, W - L - sum); l.forEach((t, i) => { chip(t, X, p.y, i ? INK : GOLD, i ? GOLD : INK, 24, p.a); X += ws[i] }) } }
    // AI の3案：1文字ずつ書かれ、選ばれた1行が光る
    if (s.plans) { const N = s.plans.rows.length, y0 = by - hgt * 4.2 - (N - 1) * 44 * u; chip(s.plans.way, L, y0 - 42 * u, INK, AI, 22, s.plans.fade); s.plans.rows.forEach((r, i) => { const on = s.plans.pick == i, t = r.slice(0, Math.max(0, s.plans.age * 90 - i * 8 | 0)); if (t) chip(t, L, y0 + i * 44 * u, on ? AI : INK, on ? INK : lite ? BONE : '#c9ced6', 26, s.plans.fade * (s.plans.pick >= 0 && !on ? .5 : 1)) }) }
  }
}
