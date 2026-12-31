/*! TERN (c) 2026 temae.art / kouichi shimose. All rights reserved. Do not copy, republish, or use an AI system to reproduce this work without written permission. See rights.txt */
// FLOCK：溝がほどけて、群れになる。
// レコードを光の粒だけで作る。音が高ぶると縁の溝からほどけて群れになって飛び、静まるか、皿に手を置くと盤へ戻る。
// 粒の場所は毎コマ「番号と時刻」だけから計算する（覚えておくものが無いので、巻き戻しもスクラッチもそのまま効く）
const COMMON = `#version 300 es
precision highp float;precision highp int;
uniform vec2 R,sf;uniform float T,foc,kick,ring,amp;uniform mat3 M;uniform vec3 ro,sh,B;uniform sampler2D wav;
#define PI 3.14159265
float h1(vec2 p){p=fract(p*vec2(.1031,.1030)+.137);p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*17.13+p.y*7.7);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .57*vn(p)+.29*vn(p*2.03+7.)+.14*vn(p*4.1+3.);}
float eeg(float x){return textureLod(wav,vec2(clamp(x,.004,.996),.25),0.).r*2.-1.;}
float spec(float x){return textureLod(wav,vec2(.02+clamp(x,0.,1.)*.9,.75),0.).r;}
`;
const VERT = COMMON + `uniform vec3 rc,rx,ry,rn,pP,pS,pG;uniform vec2 nm;uniform float ri,rr,spin,rel,share,thin,line,flip,size,gain,zf,say,rate,tx;uniform int stride;uniform sampler2D words;uniform vec4 hit[4];uniform vec3 hc[4];uniform float nd,gd,tk,ct,cf,of,ae;uniform vec3 cp;uniform mat3 CM;
out vec4 c;out float soft;
float h(uint n){n=(n<<13U)^n;n=n*(n*n*15731U+789221U)+1376312589U;return float(n&0x7fffffffU)/2147483647.;}
vec3 fold(vec3 p,float t){p+=.55*sin(p.yzx*1.6+vec3(t*.7,t*.5+1.,t*.6+2.)+nm.x);p+=.3*sin(p.zxy*3.1+vec3(-t*.6,t*.8,t*.5)+nm.y);p+=(.13+.16*B.y)*sin(p.yzx*5.7+t*vec3(1.1,-.9,.8));p+=(.04+.12*B.z)*sin(p.zxy*12.+t*1.7);return p;}
vec3 lift(vec3 k){float m=max(k.r,max(k.g,k.b));return m<.3?mix(vec3(.62,.66,.74),k/max(m,.02),.35):k/m;}
// kind：0＝盤、1＝縁の脳波、2＝世界（水面・筒・星）。k＝ほどけた量
vec3 place(float a,float b,float e,float w,float t,float sp,out float kind,out float k,out float lit){
k=0.;lit=0.;
if(e<.3){kind=2.;if(ae>.5&&ct<.5){float z=fract(a*7.13-cp.z/13.)*13.;lit=.35+.65*pow(.5+.5*sin(t*(1.+2.*w)+b*90.),3.);return vec3((b-.5)*(2.5+z*.9)+.1*sin(t*.7+a*60.),fract(w+t*.03*(1.+a))*4.2-.1+min(0.,cp.y)*1.6,z);}if(ct>.5){float dn=b<.5?1.:-1.,z,x,y;
if(e<.1){z=fract(a*7.13-cp.z/36.)*36.;x=dn*(.985+.10*fract(w*17.));float j=fract(b*37.);y=.05+.05*w+.085*of*(.35+.65*j)+.012*sin(t*3.+a*90.);lit=.35+.8*of*j;}
else{float L=floor(w*7.),sp2=dn*(2.6+L*.55);z=fract(a*3.7+t*sp2/40.-cp.z/40.)*40.;float cl=floor(a*3.7*40.);x=dn*(.30+.085*L)+.02*sin(z*.7+L);y=.55+.36*L+.05*sin(z*.35+L*2.+t*.3);lit=.45+.5*fract(cl*.37);}
return vec3(x,y,z);}vec3 o=vec3(0);
if(sh.x>.002){float q=floor(pow(a,.62)*96.)/96.,r=1.9+q*11.,A=b*2.*PI+sp*.12;float y=-1.22+.10*sin(r*2.3-t*1.5+sin(A*3.+nm.x)*.9)+.07*sin(A*(4.+nm.y)+r*1.1+t*.5)+.55*B.x*exp(-r*.22)*sin(r*4.4-t*5.)*.32+pow(spec(q),2.)*.6*(.4+.6*sin(A*9.+r));
float g=(r-ring*15.);if(ring<1.)y+=.55*exp(-g*g*2.2)*(1.-ring);o+=sh.x*vec3(cos(A)*r,y,sin(A)*r);lit+=sh.x*smoothstep(-1.3,-.95,y);}
if(sh.y>.002){float q=fract(floor(a*120.)/120.+t*.016),A=b*2.*PI+q*2.4,s=spec(abs(fract(b*2.)-.5)*2.);float r=3.1-.9*s*s-.14*sin(A*(3.+nm.x)+q*30.-t)-.1*kick;float g=q*19.-ring*19.;if(ring<1.)r-=.7*exp(-g*g)*(1.-ring);o+=sh.y*vec3(cos(A)*r,sin(A)*r,mix(-5.2,14.,q));lit+=sh.y*(.25+s);}
if(sh.z>.002){float q=floor(a*70.)/70.,y=1.-2.*q,A=b*2.*PI+t*.12,s=spec(abs(y));float r=1.2+.05*sin(A*(3.+nm.x)+y*9.+t)+.35*s*s+.05*kick;o+=sh.z*vec3(cos(A)*sqrt(max(0.,1.-y*y)),y,sin(A)*sqrt(max(0.,1.-y*y)))*r;lit+=sh.z*(.35+s);}
return o;}
float A,r,y=0.;
if(e<.345){kind=1.;A=b*2.*PI;float v=eeg(abs(fract(b)*2.-1.));r=rr*(1.05+.03*kick+.14*v)+(w-.5)*.012;return rc+(cos(A)*rx+sin(A)*ry)*r+rn*v*.12;}
kind=0.;float G=54.,g=floor(sqrt(a)*G)/G,x=g;x+=(a-.5)*.004;                                       // 溝
float lab=ri<.2?.3:0.;bool L=x<lab;A=b*2.*PI+sp;r=ri+(rr*(1.+.025*kick)-ri)*x;float s=spec(L?.02:(x-lab)/(1.-lab));
y=L?.02*say:s*s*(.55+.5*amp)*(.25+.75*vn(vec2(b*26.+g*3.,g*19.-t*1.2)))+(w-.5)*.014;
lit=L?.25+.75*step(0.,sin(A*2.)):pow(abs(cos(A-sp-.7)),18.)*1.25+pow(abs(cos(A-sp+.95)),40.)*.6+s*s*1.4;
vec3 d=rc+(cos(A)*rx+sin(A)*ry)*r+rn*y;
k=L?0.:smoothstep(0.,1.,(rel*1.5-(1.-x)*1.05-.28*vn(vec2(b*7.+t*.05,t*.13)))/.42);if(k<=0.)return d;
// 群れ：1枚の布を何度も折る。折り目に粒が集まって、絹のような線になる
vec2 z=vec2(fract(b+e*7.)*2.-1.,fract(w+a*3.)*2.-1.);float n=t*.55;vec3 p=vec3(z.x*2.9,z.y*.5,z.y*1.2);float q=n*.23;p.xz=mat2(cos(q),-sin(q),sin(q),cos(q))*p.xz;p=fold(p,n);
vec3 o=vec3(.75*sin(n*.41),sh.x*1.2+.3*sin(n*.6),.7*cos(n*.33));p=p*(vec3(.82,.6,.82)+.08*kick)+o;
// 飛び立つ道：盤のふちから、回りながら上がる
float m=k*(1.-k)*4.;vec3 mid=rc+(cos(A+k*2.2)*rx+sin(A+k*2.2)*ry)*(r+.7*m)+rn*(.5+.6*w)*m;vec3 f=mix(d,p,smoothstep(.25,1.,k));return mix(f,mid,m*.55);}
void main(){int id=gl_VertexID;float tail=0.;if(line>.5){tail=float(id&1);id=(id>>1)*3+1;}
uint n=uint(id)*uint(stride)*4U+17U;float a=h(n),b=h(n+1U),e=h(n+2U),w=h(n+3U),kind,k,lit;float dl=tail*(.05+.05*B.x);
vec3 p=place(a,b,e,w,T-dl*1.6,spin-dl*(1.+abs(rate)*3.)*sign(rate+.001),kind,k,lit);// 格子：粒を、升目の線の上に寄せる。初期の計算機が描いた針金の絵のように見える
if(gd>.01&&kind!=1.){float cs=kind>1.5?.8:.5,ax=h(n+13U);vec3 q=floor(p/cs+.5)*cs,g=kind>1.5?(ax<.5?vec3(q.x,p.y,p.z):vec3(p.x,p.y,q.z)):ax<.34?vec3(p.x,q.y,q.z):ax<.67?vec3(q.x,p.y,q.z):vec3(q.x,q.y,p.z);p=mix(p,g,gd*(kind>1.5?1.:k));}
// 棘：16分ごとに選ばれた粒が、外へ針を伸ばして、すぐ引く
float nk=0.;if(nd>.005&&kind<.5){float a2=h(n+17U+uint(tk)*7U);nk=nd*step(.955,a2)*(.35+1.6*B.z+.9*spec(w));p+=normalize(p-rc+rn*(.35+w))*nk*(line>.5?tail:0.);}
if(flip>.5)p.y=-2.44-p.y;
bool town=max(ct,ae)>.5&&kind>1.5,sweet=town&&ct<.5;vec3 v=town?(p-vec3(cp.xy,0.))*CM:(p-ro)*M;float z=v.z,s=min(R.x,R.y);c=vec4(0);soft=0.;gl_PointSize=1.;gl_Position=vec4(9,9,9,1);
if(z<.25||h(n*7U+5U)<thin*.86&&kind!=1.)return;if(line>.5&&(kind>0.?kind>1.5||abs(rate)<.1:k<.05&&abs(rate)<.4&&nk<.01))return;
if(flip>.5&&(kind>1.||p.y>-1.2))return;if(town&&line<.5&&z>34.)return;
vec2 q=v.xy*(town?cf:foc)*s/R/z+sf;
// 色：盤はジャンルの色。ほどけた群れは、わたし・AI・脳の3つの群れに分かれる
vec3 you=vec3(1.,.93,.82),ai=vec3(.36,.48,1.),mind=vec3(1.,.25,.13),P=lift(pP),S=lift(pS),col;float br=1.;you=mix(you,vec3(1.),ae);ai=mix(ai,vec3(.30,.70,1.),ae);mind=mix(mind,vec3(1.,.40,.72),ae);
if(kind<.5){col=mix(P,S,step(.62,fract(sqrt(a)*3.2)));col=mix(col,you,.25*clamp(lit,0.,1.));br=.16+lit*.95;vec3 fl=w<.09?mind:w<.09+.91*share?mix(ai,S,.12):mix(you,P,.62);col=mix(col,fl,k);br=mix(br,.42+.5*vn(vec2(w*40.,T*2.)),k);}
else if(kind<1.5){col=mind;br=1.15+kick*.6;}
else{col=mix(lift(pG),S,clamp(lit*.8,0.,1.));br=.08+.62*lit*lit;br*=exp(-max(0.,z-4.)*.16);if(sweet){float j=fract(b*57.);col=j<.4?vec3(1.):j<.65?mix(P,vec3(1.),.35):j<.85?vec3(1.,.9,.45):vec3(.6,1.,.8);br=1.1*lit*smoothstep(.4,1.4,z)*step(.55,fract(a*331.));}else if(town){bool crowd=e<.1;col=crowd?mix(P,S,step(.5,fract(b*91.))):b<.5?vec3(1.,.3,.2):vec3(.8,.92,1.);if(!crowd&&fract(a*3.7*40.)>.93)col=S;br=(crowd?.55:.75)*lit*exp(-z*.07)*smoothstep(.3,1.2,z);}br*=abs(max(ct,ae)*2.-1.);}
if(nk>.01){col=mix(col,vec3(1.),.55);br=max(br,.5+nk);}
// 押した場所から広がる波：操作が、そのまま群れに届く
for(int i=0;i<4;i++){float t=hit[i].z;if(t>1.6)continue;vec2 d=(q-hit[i].xy)*R/s;float l=length(d)+1e-4,g=(l-t*2.3)*5.5;g=exp(-g*g)*exp(-t*1.9)*hit[i].w;q+=d/l*g*.1*s/R;col=mix(col,hc[i],clamp(g*1.5,0.,1.));br+=g*1.1;}
// 字になる
float tz=0.;if(tx>.001&&kind<.5&&line<.5&&flip<.5){int N=textureSize(words,0).x,i=int(h(n+9U)*float(N*N-1));vec4 W=texelFetch(words,ivec2(i%N,i/N),0);float g=clamp(tx*1.45-.45*h(n+11U),0.,1.);g=g*g*(3.-2.*g);tz=g;vec2 o=W.xy+.35*(1.-g)*vec2(sin(T*3.+w*9.),cos(T*2.6+a*9.))*(1.-g);q=mix(q,o,g);col=mix(col,mix(you,P,.18),g);br=mix(br,.62,g);}
float cc=town?0.:min(9.,abs(z-zf)/z*(5.+3.*w))*(1.-tz),px=size*(s/1080.)*mix(town?min(5.,3.2/z):5.4/z,1.1,tz)*(.75+.75*w*w)*(1.+.5*B.x*float(kind<.5));float P2=px*(1.+cc*.55);
float mn=1.25,ps=max(P2,mn);br*=px*px/(ps*ps)*(1.+cc*.22);soft=smoothstep(3.,12.,ps);
gl_PointSize=min(ps*1.6,46.*max(.5,s/1080.));if(flip>.5)br*=.3*smoothstep(-4.4,-1.2,p.y);
if(line>.5)br*=(1.-tail)*max(.6*clamp(k+abs(rate)*.4,0.,1.),min(1.6,nk*3.));
c=vec4(col*br*gain,1);gl_Position=vec4(q,0,1);}`;
const FRAG = `#version 300 es
precision highp float;in vec4 c;in float soft;uniform float line;out vec4 o;void main(){float a=1.;if(line<.5){float r=length(gl_PointCoord-.5)*2.;a=mix(exp(-r*r*3.2)*step(r,1.),(1.-smoothstep(.84,1.,r))*(.55+.45*r*r),soft);}o=vec4(c.rgb*a,1);}`;
// 都市：升目の街を、光線で1区画ずつ進んで探す。大通りをまっすぐ抜けていき、その先にレコードが浮かぶ。
// 光もポンプする：拍の頭で街が沈み、裏の8分で一斉に灯る。窓の高さは音の大きさ、通りの真ん中の赤い1本は脳波
const CITY = COMMON + `uniform vec3 pP,pS,pG,cp;uniform mat3 CM;uniform float hy,cf,of,ba,dim,bm,bo,dr,rel,ct,lit0,tk,far;out vec4 o;
float px;                                                                   // 1画素の太さ（距離1のとき）
vec3 lift(vec3 k){float m=max(k.r,max(k.g,k.b));return k/max(m,.02);}
float ln(float e,float w,float t){float a=max(w,t*px*1.1);return smoothstep(a,0.,abs(e))*w/a;}
const vec3 AMB=vec3(1.,.66,.36),ICE=vec3(.72,.86,1.);
// 街あかりを含んだ霧。地平は暖かく、上は夜の青。ビルの形は、線ではなくこの濃淡で見える
vec3 haze(vec3 d){float y=max(d.y,-.15),g=exp(-abs(y)*6.5);vec3 lo=mix(AMB*vec3(1.,.82,.8),lift(pS),.35+.35*sin(d.x*2.2+T*.05)),hi=mix(vec3(.05,.12,.34),lift(pS)*.5,.4);lo=mix(lo,AMB,.35);return (lo*.40*g*g*(.7+.35*of+.25*B.x+.5*bm+.7*bo)+hi*.52*exp(-abs(y)*1.9)*(.8+.3*bm)/(1.+.16*cp.y))*(.25+.75*dim);}
vec3 face(vec3 p,vec3 n,vec3 d,vec2 c,float hs,float H,float a,float b,float t){
vec3 q=p-vec3(c.x+.5,0.,c.y+.5),P=lift(pP),S=lift(pS);float fr=.05+.6*pow(1.-abs(dot(d,n)),4.);vec3 rf=reflect(d,n),col=vec3(.0035,.0045,.008);
if(n.y>.5){float r=length(q.xz);col+=haze(rf)*.35;col+=vec3(1.,.16,.09)*exp(-r*r*900.)*(.4+.6*step(.5,fract(T*.4+a)))*2.*step(.55,a);return col;}
float fx=n.x>.5?q.z:q.x,y=p.y,sd=n.x>.5?3.:0.;col+=haze(vec3(rf.x,abs(rf.y),rf.z))*fr*(1.+.35*vn(vec2(fx*30.,y*9.)+c));
// 3つの建て方：0＝住まい（小さな灯り）、1＝事務所（横に続く窓）、2＝硝子の塔（細い縦の窓）
float ty=b<.4?0.:b<.72?1.:2.;vec2 w=ty<.5?vec2(.030,.036):ty<1.5?vec2(.020,.040):vec2(.013,.055);vec2 g=vec2((fx+hs)/w.x,y/w.y),id=floor(g),f=fract(g);vec2 aa=vec2(t*px/w.x,t*px/w.y)*1.2;
float fa=smoothstep(.3,1.,max(aa.x,aa.y)),mx=ty<.5?.24:ty<1.5?.07:.2,my=ty<.5?.27:ty<1.5?.24:.05;
float m=smoothstep(mx-aa.x,mx+aa.x,min(f.x,1.-f.x))*smoothstep(my-aa.y,my+aa.y,min(f.y,1.-f.y)),cov=(1.-2.*mx)*(1.-2.*my);m=mix(m,cov,fa);
float fl=h1(vec2(id.y,c.x*5.+c.y+sd)),run=h1(vec2(floor(id.x/(ty<.5?1.:ty<1.5?5.:3.)+fl*7.),id.y+c.x*9.+c.y*3.+sd)),k=h1(id+c*7.31+sd);
// 灯る割合：ドロップで街じゅうが起きる
float den=(ty<.5?.20:ty<1.5?.24+.30*step(.8,fl):.30)*(.65+.7*a)*(.75+.8*bm+.22*min(cp.y,4.6))*(.25+.75*dim);float on=mix(smoothstep(den+.02,den-.02,run),den,fa);
vec3 lt=mix(AMB,ICE,ty<.5?.22*step(.8,k):ty<1.5?step(.45,a)*.9:.75);lt=mix(lt,mix(S,P,k),ty>1.5?.45:.12*step(.9,k));
if(ty>1.5){float lv=.10+.85*spec(fract(a*3.7+floor(id.x/6.)*.013))*(.6+.4*of);float u=y/H;on=mix(on*.35,1.,smoothstep(lv+.10,lv-.12,u))*(.45+.55*mix(k,.5,fa));}
col+=lt*m*on*(.35+.65*mix(k,.5,fa))*(.75+.25*f.y)*(.60+.80*of*(.5+.5*a)+.45*bm+.8*bo+.14*min(cp.y,4.6))*1.75;
// 通りの光が、足元から壁を洗う。角と軒は落とす
float st=exp(-y*2.6)*(abs(c.x+.5)<1.6?1.:.35);col+=mix(AMB,S,.35+.3*sin(p.z*.7+c.x))*st*(.12+.15*of)*(.6+.4*vn(vec2(fx*14.,y*20.)));
if(a>.52){float top=H-y;col+=mix(ICE,S,b)*exp(-top*6.)*.20*(.5+.8*of+bo);}
col*=smoothstep(0.,.05,hs-abs(fx))*.35+.65;
// 大通りの映像の壁：字も枠もない、ゆっくり流れる光
if(n.x>.5&&abs(c.x+.5)<1.6&&ty>.5&&a>.2){float u=(y-.24*H)/(.5*H),v=fx/.16;float e=smoothstep(1.,.90,abs(v))*smoothstep(0.,.03,u)*smoothstep(1.,.97,u);if(e>0.){float fl2=fbm(vec2(v*1.1+c.y,u*3.2-T*.16)),l=smoothstep(.30,.78,fl2);float wv=exp(-pow((v-eeg(fract(u*.5+.2))*1.6)*7.,2.));vec3 sc=mix(S*.35,mix(S,P,l),l)*(.5+1.1*l)+P*wv*1.5;float led=mix(.7+.3*step(.3,fract(y*150.)),.88,smoothstep(.2,.8,t*px*150.));col=mix(col,sc*led*(.75+.75*of+.4*bm),e);}}
return col*(.10+.90*dim);}
vec3 trace(vec3 ro_,vec3 d,int N,out float tt){
vec2 c=floor(ro_.xz),s=vec2(d.x<0.?-1.:1.,d.z<0.?-1.:1.),dd=1./max(abs(d.xz),vec2(1e-5)),sd=(s*(c-ro_.xz)+s*.5+.5)*dd;vec3 m=1./(abs(d)+1e-6)*vec3(d.x<0.?-1.:1.,d.y<0.?-1.:1.,d.z<0.?-1.:1.);float tr=0.;tt=1e3;float fl=d.y<0.?-ro_.y/d.y:1e3;
for(int i=0;i<N;i++){if(tr>min(fl,far)||d.y>0.&&ro_.y+d.y*tr>9.)break;
if(c.x<-1.5||c.x>.5){if(mod(c.y,6.)>.5){float a=h1(c*1.7+3.),b=h1(c.yx+19.),H=.7+3.*a*a+min(abs(c.x+.5),7.)*.26;if(b>.88)H+=3.4;float hs=.33+.13*b;vec3 bh=vec3(hs,H*.5,hs),n=m*(ro_-vec3(c.x+.5,H*.5,c.y+.5)),k=abs(m)*bh,t1=-n-k,t2=-n+k;float tN=max(max(t1.x,t1.y),t1.z),tF=min(min(t2.x,t2.y),t2.z);
if(tN<tF&&tN>0.&&tN<fl){tt=tN;vec3 N_=step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz);return face(ro_+d*tN,N_,d,c,hs,H,a,b,tN);}}}
if(sd.x<sd.y){tr=sd.x;sd.x+=dd.x;c.x+=s.x;}else{tr=sd.y;sd.y+=dd.y;c.y+=s.y;}}
return vec3(0);}
// 空中の渡り廊下：1小節にひとつ、下をくぐる。暗い躯体に、窓の灯りがひと並び
vec4 deck(vec3 ro_,vec3 d,float tt){if(d.z<.05)return vec4(0);float z0=ceil(ro_.z/6.)*6.;for(int i=0;i<5;i++){float z=z0+float(i)*6.,t=(z-ro_.z)/d.z;if(t>tt)break;vec2 p=(ro_+d*t).xy;float yb=1.34+.5*h1(vec2(z,3.)),h=.15;if(abs(ro_.y-yb)<.55&&t<9.)continue;
if(d.y>.001){float tb=(yb-ro_.y)/d.y,zb=ro_.z+d.z*tb,xb=ro_.x+d.x*tb;if(tb>0.&&tb<tt&&zb>z&&zb<z+.34&&abs(xb)<1.25){float lamp=exp(-pow((zb-z-.17)*22.,2.));return vec4(mix(vec3(.004,.005,.009)+AMB*.03+mix(ICE,AMB,.4)*lamp*(.35+.9*of+bo)*(.2+.8*dim),haze(d)*1.5,1.-exp(-tb*.07)),1.);}}
float u=(p.y-yb)/h;if(u>0.&&u<1.&&abs(p.x)<1.25){float x=p.x/.035,aa=t*px/.035,w=mix(smoothstep(.08,.08+aa+.04,min(fract(x),1.-fract(x))),.8,smoothstep(.3,1.,aa))*smoothstep(.24,.32,u)*smoothstep(.80,.72,u);float k=h1(vec2(floor(x),z));vec3 c=vec3(.004,.005,.009)+mix(AMB,ICE,.25)*w*(.35+.65*k)*(.4+.75*of+bo)*(.15+.85*dim);return vec4(mix(c,haze(d)*1.5,1.-exp(-t*.07)),1.);}}return vec4(0);}
void main(){vec2 f=gl_FragCoord.xy,q=((f/R*2.-1.)-sf)*R/min(R.x,R.y);px=2./(min(R.x,R.y)*cf);vec3 d=normalize(CM*vec3(q,cf)),P=lift(pP),S=lift(pS),mind=vec3(1.,.2,.1),c;float t;
vec3 h=trace(cp,d,int(lit0),t);vec3 hz=haze(d);
if(t<900.)c=mix(hz*1.25,h,exp(-t*mix(.085,.045,clamp(cp.y/4.,0.,1.))));
else if(d.y<-.0004){float g=-cp.y/d.y;vec3 p=cp+d*g;t=g;float fg=exp(-g*.06),st=step(abs(p.x),1.);
vec3 r=d;r.y=-d.y;float w=(vn(p.xz*vec2(26.,5.))-.5)*.10+(vn(p.xz*vec2(7.,2.)+T*.2)-.5)*.05;r.x+=w*(.4+g*.03);r.y+=abs(w)*.5;r=normalize(r);float t2;vec3 m=trace(p+vec3(0,.002,0),r,int(lit0*.55),t2);m=t2<900.?m*exp(-t2*.12):haze(r)*1.2;{vec4 k=deck(p,r,t2);m=mix(m,k.rgb,k.a);}
float wet=.25+.6*smoothstep(.35,.7,vn(p.xz*1.3))+.25*st;c=vec3(.005,.006,.012)+m*wet*mix(.35,1.,exp(-abs(d.y)*4.));
if(st>.5){float x=abs(p.x),dash=step(.5,fract(p.z*1.5));c+=vec3(.75,.85,1.)*(ln(x-.5,.008,g)*dash*.5+ln(x-.95,.012,g)*.9)*(.35+.65*of);
float e=eeg(fract(p.z*.11-T*.02)*.98+.01)*.17;c+=mind*(ln(p.x-e,.012,g)*3.2+exp(-abs(p.x-e)*22.)*.32)*(.75+.5*of);
// 拍ごとに、光の輪が前へ走る
float rr_=p.z-cp.z-ba*20.;c+=mix(ICE,S,x)*exp(-rr_*rr_*1.4)*(1.-ba)*(1.-ba)*.55;
// 車の光の尾
float L=floor(x*4.),dirn=p.x>0.?1.:-1.,cz=(p.z-T*dirn*(3.+L*1.3)*1.4)/3.2,ci=floor(cz),cu=fract(cz),b=step(.45,h1(vec2(ci,L*3.+dirn)));float lane=exp(-pow((fract(x*4.)-.5)*5.5,2.));c+=(dirn>0.?vec3(1.,.16,.12):vec3(.85,.93,1.))*b*lane*pow(dirn>0.?cu:1.-cu,2.6)*(1.3+.8*bm)*smoothstep(.3,2.6,g);}
c=mix(hz*1.3,c*(.3+.7*dim),fg);t=g;}
else{float y=d.y;c=vec3(.0025,.003,.008)+mix(pG*.10,vec3(0),smoothstep(0.,.8,y))+hz;// 遠くの摩天楼：2枚の影絵
for(int i=0;i<2;i++){float k=float(i),q0=atan(d.x,d.z)*(26.-9.*k)+k*40.,id=floor(q0),fx=fract(q0),a=h1(vec2(id,k*7.+2.)),H=(.05+.20*a*a+.10*step(.9,a))*(.75+.4*k)*step(.06,fx);if(y<H){float yy=y*(190.-50.*k);float W=step(1.-(.22+.3*a),h1(vec2(floor(fx*7.)+id*9.,floor(yy))))*step(.3,fract(yy))*step(.25,fract(fx*7.));c=mix(hz*.8,vec3(.004,.005,.012),.45+.3*k)+mix(AMB,ICE,.8*step(.5,h1(vec2(id,4.))))*W*(.10+.10*k)*(.5+.9*of)*dim+hz*.25;}}
float n=fbm(vec2(d.x/(y+.25)*1.6+T*.03,1./(y+.25)*1.3));c+=mix(P,S,n)*.07*smoothstep(.45,.85,n)*(.3+of)*exp(-y*1.6);vec2 z=floor(d.xy/d.z*210.);c+=vec3(.7,.8,1.)*step(.9975,h1(z))*smoothstep(.1,.5,y)*(.25+.35*vn(z+T));}
{vec4 k=deck(cp,d,t);c=mix(c,k.rgb,k.a);}
// 盤のうしろは、街を暗くして溝を読ませる
float rq=length(q);c*=mix(1.,mix(.2,1.,smoothstep(dr*.72,dr*1.22,rq)),1.-.6*clamp(rel,0.,1.));
o=vec4(max(c,0.)*ct,1);}`;
// 昼の空：透明な水路の上を飛んでいく。丘と雲と虹と小さな城、硝子の泡、やわらかい画素のきらめき（2000年代の、つやつやした空色の画面の質感）。
// 盤は、虹色に光る硝子の円盤に載る。泡と水面の光が拍で弾み、水路の真ん中の1本は脳波。サビの入りと低音が噛みつく所だけ、空が粗い画素になる
// 川の道すじ。カメラ（air）も同じ式で走る
const LANE = `float lane(float z){return 1.7*sin(z*.085)+.8*sin(z*.19+1.3);}`;
// 丘の高さを、毎コマ1枚の地図に焼く。r＝高さ、g＝花畑の濃さ、b＝木立の濃さ
const LAND = COMMON + LANE + `uniform vec3 kc;uniform vec2 hz;out vec4 o;
void main(){vec2 u=gl_FragCoord.xy/R;float z=hz.x+u.y*hz.y,x=(u.x-.5)*40.,a=abs(x),w=.35*sin(z*.13);vec2 p=vec2(x+lane(z),z);
float s=smoothstep(.75+w,3.9+w,a),h=s*(.10+.85*vn(p*.20+3.)+.34*vn(p*.52+9.)+.06*vn(p*1.7));h+=smoothstep(7.,18.,a)*(1.1+2.0*vn(p*.15+20.));h-=.14*(1.-smoothstep(.55+w,1.5+w,a));
float d=length(p-kc.xz);h=mix(h,kc.y,smoothstep(4.4,2.3,d)*s);
o=vec4((h+.5)/6.,smoothstep(.50,.60,vn(p*vec2(.17,.10)+50.))*smoothstep(1.7,2.5,a-w)*smoothstep(2.6,4.4,d),smoothstep(.44,.58,vn(p*.23+80.))*smoothstep(2.2,3.2,a-w)*smoothstep(2.4,3.0,d),1);}`;
const AERO = COMMON + LANE + `uniform sampler2D hm;uniform vec3 pP,pS,cp,rc,rx,ry,rn,kc;uniform vec2 hz;uniform mat3 CM;uniform float cf,of,ba,ae,mo,bo,ed,bm,dim,rr,rel,tk,q9,wet;out vec4 o;
const vec3 SUN=vec3(.36,.46,.81),KEY=vec3(.62,.55,-.56);
vec3 hue(float h){return .5+.5*cos(2.*PI*(h+vec3(0.,.33,.67)));}
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec4 mapAt(vec2 p){vec4 m=textureLod(hm,vec2((p.x-lane(p.y))/40.+.5,(p.y-hz.x)/hz.y),0.);m.r=m.r*6.-.5;return m;}
float hill(vec2 p){return mapAt(p).r;}
float puff(vec2 p){float a=vn(p)*2.-1.;return 1.-a*a*1.6;}
vec3 sky(vec3 d,float hi){float y=max(d.y,0.),k=smoothstep(0.,.62,y);
vec3 c=mix(mix(vec3(.84,.97,1.),vec3(.08,.50,.97),k),mix(vec3(1.,.84,.93),vec3(.50,.50,1.),k),mo);
float s=max(dot(d,SUN),0.);c+=vec3(1.,.93,.70)*(pow(s,9.)*.22+pow(s,90.)*.35);
// 極光の帯
float u=atan(d.x,d.z);for(int i=0;i<2;i++){float f=float(i),yb=.30+.16*f+.07*sin(u*2.6+T*.23+f*2.)+.03*sin(u*7.-T*.31),e=y-yb;float a=exp(-max(e,0.)*13.)*smoothstep(-.035,.01,e)*(.55+.45*vn(vec2(u*17.+f*9.,T*.6)));c=mix(c,mix(vec3(.45,1.,.80),vec3(1.,.55,.86),fract(.5*sin(u*1.7+T*.1+f)+.5)),a*(.22+.22*bm+.16*of));}
// 虹
vec2 q=d.xy/max(d.z,.05);float rb=length(q-vec2(.10,-.42)),w=(rb-1.02)/.15;if(w>0.&&w<1.&&d.z>.05)c=mix(c,.35+.75*hue(.02+w*.78),sin(w*PI)*(.20+.20*bm)*smoothstep(-.02,.2,q.y));
if(hi>.5){
// 地平の入道雲：丸い山を重ねて、日の側を白く、下を青く
for(int i=0;i<2;i++){float f=float(i);vec2 g=vec2(u*(2.2+f)+f*4.+T*.006,y*(3.6-f*.8));float e=fbm(g*vec2(1.5,1.9)+f*9.)+.15*puff(g*3.4)+.07*puff(g*8.),m=fbm(g*vec2(1.5,1.9)+f*9.+vec2(.06,.09))+.15*puff(g*3.4+vec2(.20,.30))+.07*puff(g*8.+vec2(.2,.3)),lim=.50+y*(1.7-f*.5)*1.35;float a=smoothstep(lim,lim+.07,e);vec3 cl=mix(mix(vec3(.58,.78,.99),vec3(.86,.68,.97),mo),vec3(1.,.995,.98),smoothstep(-.09,.09,e-m+.035));c=mix(c,cl,a*(.93-.25*f));}
// 頭の上の薄い雲
vec2 p=d.xz/(y+.16)*.75+vec2(0.,cp.z*.018);p.x+=T*.012;float n=fbm(p*1.15),m=fbm(p*1.15+vec2(.10,.16)),g=smoothstep(.52,.70,n)*smoothstep(.12,.30,y);c=mix(c,mix(mix(vec3(.72,.86,1.),vec3(.90,.76,.98),mo),vec3(1.),smoothstep(-.06,.12,n-m+.04)),g*.85);}
return c;}
// ── 城：塔・胸壁・館を立体で組む。種類（1 石 2 桃の屋根 3 青の屋根 4 金）と、いちばん近い塔の中の位置を覚える
vec3 gl;float gr,gm;
float cyl(vec3 p,float r,float h){vec2 d=vec2(length(p.xz)-r,abs(p.y-h*.5)-h*.5);return min(max(d.x,d.y),0.)+length(max(d,0.));}
void put(inout float d,float e,float m,vec3 l,float r){if(e<d){d=e;gm=m;gl=l;gr=r;}}
void tower(inout float d,vec3 p,float r,float h,float rh,float m){float l=length(p.xz);if(l-r*1.5>d)return;
put(d,cyl(p,r*(1.+.10*smoothstep(.25,0.,p.y)),h),1.,p,r);
put(d,cyl(p-vec3(0,h*.52,0),r*1.06,.025)-.008,5.,p,r);
float cr=cyl(p-vec3(0,h-.13,0),r*1.20,.13)-.008;put(d,cr,5.,p,r);
float a=atan(p.z,p.x),n=floor(r*34.);float te=max(abs(l-r*1.13)-.022,max(h-.01-p.y,p.y-h-.055));te=max(te,(abs(fract(a/(2.*PI)*n)-.5)-.27)*2.*PI*r/n);put(d,te,5.,p,r);
float y=(p.y-h-.01)/rh,R_=r*1.10,f=l+.20*R_*sin(PI*clamp(y,0.,1.));float co=max(dot(vec2(f,p.y-h-.01)-vec2(R_,0.),normalize(vec2(rh,R_))),h+.01-p.y);put(d,co*.92,m,vec3(p.x,y,p.z),r);
put(d,length(p-vec3(0,h+rh+.03,0))-.030,4.,p,r);put(d,max(length(p.xz)-.006,abs(p.y-h-rh-.12)-.12),4.,p,r);
float t_=p.x/.20;put(d,max(max(abs(p.y-h-rh-.19-.018*sin(p.x*26.-T*7.))-.045*(1.-t_),-p.x),max(p.x-.20,abs(p.z-.012*sin(p.x*22.-T*6.))-.004))*.7,m==2.?3.:2.,vec3(0,.5,0),r);}
float castle(vec3 q){q/=1.35;float d=9.;gm=1.;vec3 a=vec3(abs(q.x),q.y,abs(q.z));
{float w=max(a.x,a.z),e=min(a.x,a.z),top=.62+.06*step(.5,fract(e*8.));put(d,max(abs(w-.98)-.055,q.y-top)*.85,1.,vec3(e,q.y,0.),0.);put(d,max(abs(w-.98)-.075,abs(q.y-.55)-.018),5.,q,0.);}
{vec3 b=q-vec3(-.10,0,.12);float w=max(max(abs(b.x)-.62,abs(b.z)-.36),b.y-1.02);put(d,w,1.,vec3(b.x,b.y,0.),0.);float ro_=max(max(dot(vec2(abs(b.z),b.y-1.02)-vec2(.42,0.),normalize(vec2(.55,.42))),1.0-b.y),abs(b.x)-.66);put(d,ro_,3.,vec3(b.x,(b.y-1.)/.55,b.z),0.);}
tower(d,q-vec3(-.12,0,.10),.33,2.35,1.25,3.);
tower(d,vec3(abs(q.x+.12)-.52,q.y,q.z+.16),.17,1.72,.85,2.);
tower(d,q-vec3(.34,0,.46),.15,2.12,.78,2.);
tower(d,vec3(a.x-.98,q.y,a.z-.98),.21,1.08,.72,3.);
tower(d,vec3(abs(q.x)-.24,q.y,q.z+1.0),.12,.92,.46,2.);
put(d,max(max(abs(q.x),abs(q.z))-1.22,q.y-.07)-.02,5.,q,0.);
return d*1.35;}
bool ball(vec3 r,vec3 d,vec3 c,float R_,out float a,out float b){vec3 e=r-c;float k=dot(e,d),h=k*k-dot(e,e)+R_*R_;if(h<0.)return false;h=sqrt(h);a=max(-k-h,0.);b=-k+h;return b>0.;}
vec3 stone(vec3 p,vec3 d,float t){vec2 e=vec2(.0015+.0012*t,0.);float d0=castle(p);vec3 l=gl;float r=gr,m=gm;vec3 n=normalize(vec3(castle(p+e.xyy)-castle(p-e.xyy),castle(p+e.yxy)-castle(p-e.yxy),castle(p+e.yyx)-castle(p-e.yyx)));
float ao=clamp(.5+castle(p+n*.12)/.24,0.,1.)*clamp(.45+castle(p+n*.40)/.72,0.,1.),sh_=1.,s=.03;for(int i=0;i<12;i++){float g=castle(p+KEY*s);sh_=min(sh_,9.*g/s);s+=clamp(g,.04,.25);if(sh_<.02||s>2.2)break;}sh_=clamp(sh_,0.,1.);
float df=max(dot(n,KEY),0.)*sh_,rim=pow(1.-max(dot(-d,n),0.),3.),bk=max(dot(n,SUN),0.);vec3 al,rf=sky(reflect(d,n),0.);float gs=.10;
if(m<1.5||m>4.5){al=m>4.5?vec3(1.,.985,.96):vec3(.955,.94,.965);
float u_=r>0.?atan(l.z,l.x)*r:l.x,v=l.y;float row=floor(v/.085),br=fract(u_/.17+.5*mod(row,2.));float ln=max(smoothstep(.10,0.,abs(fract(v/.085)-.0)),smoothstep(.06,0.,br))*smoothstep(12.,3.,t);al*=1.-.13*ln-.07*h1(vec2(floor(u_/.17+.5*mod(row,2.)),row))*smoothstep(14.,5.,t);
if(m<1.5&&n.y<.5){float cn=r>0.?max(3.,floor(r*22.)):0.;vec2 w=r>0.?vec2((fract(u_/(2.*PI*r)*cn)-.5)*2.*PI*r/cn,(fract(v/.46)-.55)*.46):vec2((fract(u_/.30)-.5)*.30,(fract(v/.46+.1)-.55)*.46);float wd=.026+.03*r,wh=.075;float g=max(abs(w.x)-wd,w.y>0.?length(vec2(w.x,w.y*.8))-wd:-w.y-wh);float on=step(.28,v);float px_=.0016*t+.002;al=mix(al,vec3(1.),smoothstep(.020+px_,.020,g)*on);float in_=smoothstep(px_,-px_,g)*on;vec3 gw=mix(vec3(.16,.42,.80),rf*vec3(.75,.95,1.),.45+.4*rim);gw=mix(gw,vec3(1.,.84,.50),.55*step(.45,h1(vec2(floor(u_*3.),floor(v/.46)))));al=mix(al,gw,in_);gs=mix(gs,.5,in_);}}
else if(m<3.5){al=m<2.5?vec3(1.,.40,.64):vec3(.16,.50,.98);float y=l.y;float ti=fract(y*14.);al*=.88+.20*smoothstep(0.,.55,ti)*smoothstep(1.,.9,ti);al=mix(al,vec3(1.),.10+.22*y);gs=.42;}
else{al=vec3(1.,.80,.36);gs=.6;}
vec3 c=al*(vec3(1.,.95,.86)*df*.86+mix(vec3(.50,.66,.52),vec3(.62,.78,1.),.5+.5*n.y)*ao*.60+vec3(1.,.86,.80)*bk*.16*ao);
c=mix(c,rf,gs*(.16+.84*rim)*ao);c+=vec3(1.,.97,.9)*pow(max(dot(reflect(d,n),KEY),0.),50.)*gs*1.5*sh_;c+=vec3(1.,.93,.84)*rim*bk*.35;return c;}
// ── 木立：升目に1本。丸い葉のかたまりを3つ重ねる
float tree(vec3 p,out float id,out vec3 C){vec2 g=floor(p.xz/1.1),r=vec2(h1(g+2.),h1(g+11.));id=h1(g+5.);C=vec3(0);vec2 c=(g+.5+(r-.5)*.40)*1.1;vec4 m=mapAt(c);if(m.b<.30+.45*id)return 9.;
float s=.13+.13*r.x;C=vec3(c.x,m.r+s*1.75,c.y);vec3 q=p-C;float L=length(q);if(L>s*2.6)return L-s*1.9;float a=r.y*6.;q.xz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz;
float d=length(q-vec3(0,s*.42,0))-s*.74;d=min(d,length(q-vec3(s*.66,-s*.05,s*.12))-s*.60);d=min(d,length(q-vec3(-s*.58,-s*.12,s*.36))-s*.62);d=min(d,length(q-vec3(-s*.10,-s*.10,-s*.64))-s*.62);d=min(d,length(q-vec3(s*.18,s*.10,s*.62))-s*.50);
vec3 w=q/s;d+=s*(.075*sin(w.x*9.)*sin(w.y*9.+1.)*sin(w.z*9.)+.035*sin(w.x*19.+2.)*sin(w.y*21.)*sin(w.z*18.));
return min(d*.85,max(length(q.xz)-s*.11,abs(q.y+s*1.1)-s*.75));}
// 散らした花：升ごとに場所・大きさ・向きを変える。x 花びら、y 芯、z 明るさ、w くじ
vec4 bloom(vec2 p){vec2 i=floor(p);vec4 b=vec4(0);for(int k=0;k<4;k++){vec2 g=i+vec2(k&1,k>>1)-step(fract(p),vec2(.5));vec2 r=vec2(h1(g+1.),h1(g+8.));vec2 e=p-g-.5-(r-.5)*.8;float a=atan(e.y,e.x),R_=(.34+.20*r.x)*(.78+.22*cos(a*5.+r.y*6.)),l=length(e),o_=smoothstep(R_,R_*.72,l);if(o_>b.x){b=vec4(o_,smoothstep(.13,.07,l),.45+.55*h1(g+4.)+.25*l,h1(g+13.));}}return b;}
vec3 land(vec3 r,vec3 d,out float t,int N){
float tw=d.y<-.0003?-r.y/d.y:1e3;t=.05;bool ok=false;float id,kind=0.;vec3 C;for(int i=0;i<N;i++){vec3 p=r+d*t;float h=p.y-hill(p.xz);if(h<.003*t){ok=true;break;}float s=h*.60;if(h<1.1&&t<30.){float e=tree(p,id,C);if(e<.004*t+.002){ok=true;kind=1.;break;}s=min(s,min(e*.85,.34+.06*t));}t+=max(.015+.004*t,s);if(t>min(tw,46.)||p.y>4.6&&d.y>0.)break;}
{vec3 p=r+d*t;if(!ok&&t<46.&&t<tw&&p.y-hill(p.xz)<.03*t)ok=true;}
if(kind<.5&&tw<46.&&(!ok||r.y+d.y*t<.05)){vec2 w=r.xz+d.xz*tw;if(hill(w)>0.){ok=true;t=tw;}else ok=false;}
if(!ok){t=tw<46.?-tw:1e3;return vec3(0);}
vec3 p=r+d*t;
if(kind>.5){float a;vec3 q=p-C;tree(p,a,C);float e=.02;vec3 n;{float i2;vec3 c2;float b=tree(p,i2,c2);n=normalize(vec3(tree(p+vec3(e,0,0),i2,c2)-b,tree(p+vec3(0,e,0),i2,c2)-b,tree(p+vec3(0,0,e),i2,c2)-b));}
vec2 lf=p.xy*52.+p.zz*37.;float b=vn(lf)*.55+vn(lf*2.2)*.45;n=normalize(n+(vec3(vn(lf+4.),b,vn(lf+9.))-.5)*1.1*smoothstep(16.,3.,t));
float l=.5+.5*dot(n,KEY),s=max(dot(n,SUN),0.);vec3 lo=a>.80?vec3(.86,.30,.52):a>.68?vec3(.90,.62,.74):vec3(.05,.36,.16),hi=a>.80?vec3(1.,.70,.84):a>.68?vec3(1.,.95,.97):vec3(.56,.88,.26);vec3 c=mix(lo,hi,clamp(l*l*1.05+(b-.5)*.75+.02,0.,1.));c+=vec3(1.,.95,.6)*pow(s,2.)*.22;c*=.58+.42*smoothstep(-.28,.16,q.y);return c;}
float e=.06+.012*t;vec4 m=mapAt(p.xz);float h=m.r;vec3 n=normalize(vec3(hill(p.xz-vec2(e,0))-hill(p.xz+vec2(e,0)),2.*e,hill(p.xz-vec2(0,e))-hill(p.xz+vec2(0,e))));
// 草の葉：遠さに合わせて、いつも同じ細かさに見える二段の目。葉先は光り、根もとは沈む
float L=log2(max(t,.4)*.9),f0=exp2(-floor(L)),fr_=fract(L);vec2 bl=vec2(p.x+p.z*.10+.05*sin(p.z*3.+T*1.6),p.z*.42);
float g0=vn(bl*84.*f0)*.5+vn(bl*vec2(190.,120.)*f0+7.)*.5,g1=vn(bl*42.*f0)*.5+vn(bl*vec2(95.,60.)*f0+7.)*.5,gs=mix(g0,g1,fr_);gs=smoothstep(.22,.80,gs);
float wind=smoothstep(.45,.80,vn(p.xz*vec2(.55,.34)+vec2(-T*.5,T*.9)));float patch_=vn(p.xz*.55+30.),tuft=vn(p.xz*3.1);
float l=clamp(.34+dot(n,KEY)*.40+dot(n,SUN)*.42,0.,1.2);float cs=smoothstep(.36,.66,vn(p.xz*.13+vec2(T*.06,T*.03)));
vec3 dk=mix(vec3(.05,.45,.16),vec3(.10,.54,.12),patch_),lt=mix(vec3(.50,.88,.18),vec3(.80,.97,.34),patch_*.6+.4*wind);
vec3 c=mix(dk,lt,clamp(l*l*.85+(gs-.5)*.62+(tuft-.5)*.34+.20*wind-.02,0.,1.));
c+=vec3(.75,1.,.40)*pow(max(dot(d,SUN),0.),4.)*.12*(.4+gs);
// 花畑：畝にそって色が替わる
if(m.g>.02){float rw=dot(p.xz,vec2(.86,.50))*1.25+.35*sin(p.z*.3)+.10*(vn(p.xz*3.)-.5),k=floor(rw),fr2=abs(fract(rw)-.5),hh=h1(vec2(k,4.));vec3 fc=hh<.24?vec3(1.,.36,.62):hh<.44?vec3(.66,.46,1.):hh<.62?vec3(1.,.82,.20):hh<.80?vec3(1.,.97,.99):vec3(1.,.55,.42);
float be=smoothstep(.47,.38,fr2+.10*(vn(p.xz*7.)-.5))*m.g,fL=log2(max(t,1.)),F0=26.*exp2(-floor(fL)),fm=fract(fL);vec4 A=bloom(p.xz*F0),B_=bloom(p.xz*F0*.5+3.);float on=mix(A.x,B_.x,fm),mid=mix(A.y,B_.y,fm),hv=mix(A.z,B_.z,fm);
vec3 fk=fc*(.80+.36*l)*(.80+.34*hv);fk=mix(fk,vec3(1.),.24*smoothstep(.75,1.,hv));fk=mix(fk,hh<.62&&hh>=.44?vec3(.86,.46,.10):vec3(1.,.88,.35),mid*.9*smoothstep(7.,3.,t));vec3 und=c*vec3(.62,.74,.62);
float far=smoothstep(9.,20.,t);c=mix(c,mix(und,fk,mix(on,.52+.30*on,far)),be);}
else{float F1=t<3.5?9.:5.;vec4 A=bloom(p.xz*F1);float r2=A.w,on=A.x*step(.78-.35*smoothstep(.45,.7,vn(p.xz*.8)),r2)*smoothstep(12.,6.,t);c=mix(c,r2>.95?vec3(1.,.86,.3):r2>.88?vec3(1.,.60,.80):vec3(1.),on*.95);c=mix(c,vec3(1.,.80,.25),A.y*on*smoothstep(5.,2.,t));}
{float i2;vec3 c2;if(t<26.){vec3 q=p+vec3(0,.03,0);float s=tree(q+KEY*.26,i2,c2);float o2=tree(q,i2,c2);c*=mix(1.,.58,smoothstep(.10,-.10,s))*(.60+.40*clamp(o2/.30,0.,1.));}}
c*=mix(vec3(.66,.78,.86),vec3(1.05),cs);
float sd=smoothstep(.045,.010,h+.045*(vn(p.xz*vec2(1.7,1.1)+9.)-.5)+.02*(gs-.5));c=mix(c,mix(vec3(.80,.72,.55),vec3(1.,.97,.88),smoothstep(.0,.03,h))*(.86+.18*vn(p.xz*40.)*smoothstep(8.,2.,t)),sd*.92);                                           // 水ぎわの白い砂
c=mix(c,c*vec3(.72,1.02,1.08)+vec3(.05,.03,.10),mo*.6);return c;}
// ── 水の中：光の網、珊瑚の丘、魚の群れ、水面の裏側
float net(vec2 p){vec2 w=vec2(vn(p*.9+T*.25),vn(p*.9-T*.22+5.))*1.1;float a=1.-abs(vn(p*1.5+w+T*.20)*2.-1.),b=1.-abs(vn(p*1.9-w-T*.24+9.)*2.-1.);return pow(a*b,5.)*1.6;}
float bed(vec2 p){return -2.75+.95*vn(p*.30+2.)+.30*vn(p*.9)+.60*smoothstep(1.2,4.5,abs(p.x-lane(p.y)));}
// 珊瑚：指の珊瑚、丸い珊瑚、皿の珊瑚。id の整数が色、h がてっぺんからの近さ
float coral(vec3 p,out float id,out float tip){vec2 g=floor(p.xz/.95),r=vec2(h1(g),h1(g+9.));id=h1(g+4.);tip=0.;if(id<.40)return .35;vec2 c=(g+.5+(r-.5)*.35)*.95;float s=(.20+.20*r.x)*mix(.42,1.,smoothstep(.3,1.1,abs(c.x-lane(c.y))));vec3 q=vec3(p.x-c.x,p.y-bed(c)+.03,p.z-c.y);float L=length(q-vec3(0,s*.7,0));if(L>s*2.2)return L-s*1.7;float d=9.;
if(id<.66){float a=atan(q.z,q.x)+r.y*6.,n=7.;float k=floor(a/(2.*PI)*n+.5);a-=k*2.*PI/n;float hh=h1(vec2(k,id*90.)),l=length(q.xz);vec3 e=vec3(l*cos(a),q.y,l*sin(a));vec3 B_=normalize(vec3(.35+.5*hh,1.,0.));float len=s*(1.2+.7*hh),u=clamp(dot(e,B_),0.,len);d=length(e-B_*u)-s*(.17-.05*u/len)-.012*sin(e.y*46.)*sin(a*14.);u=clamp(q.y,0.,s*1.7);d=min(d,length(q-vec3(0,u,0))-s*.18);tip=smoothstep(s*.7,s*1.8,q.y);}
else if(id<.84){d=length(q*vec3(1.,1.15,1.)-vec3(0,s*.45,0))-s*.85;d+=.020*sin(q.x*38.+3.*sin(q.z*17.))*smoothstep(0.,.1,q.y);tip=smoothstep(0.,s*1.2,q.y);}
else{for(int k=0;k<3;k++){float f=float(k);vec3 e=q-vec3(.10*s*sin(f*3.+r.y*6.),s*(.45+.50*f),.12*s*cos(f*4.));float l=length(e.xz),R_=s*(1.25-.32*f)*(1.+.08*sin(atan(e.z,e.x)*7.+f));d=min(d,max(l-R_,abs(e.y-.18*l*l/s)-.022)*.8);tip=max(tip,smoothstep(R_*.6,R_,l)*step(abs(e.y-.18*l*l/s),.05));}d=min(d,max(length(q.xz)-s*.16,q.y-s*1.4));}
return d*.8;}
vec3 deep(vec3 r,vec3 d,out float t){vec3 fogc=mix(vec3(.00,.22,.52),vec3(.10,.74,.88),smoothstep(-.7,.55,d.y));fogc+=vec3(.55,.85,.70)*pow(max(dot(d,SUN),0.),7.)*.55;vec3 c=fogc;t=60.;
float hit=0.;{float s=.08,id=0.,tip=0.;for(int i=0;i<(q9<1.5?64:44);i++){vec3 p=r+d*s;float h=p.y-bed(p.xz),e=s<14.?coral(p,id,tip):9.;if(e<.0025*s+.001){hit=2.;break;}if(h<.004*s+.001){hit=1.;break;}s+=max(.012*s,min(h*.7,e));if(s>26.||p.y>0.)break;}if(hit<.5&&s<26.&&r.y+d.y*s<-.3&&r.y+d.y*s-bed(r.xz+d.xz*s)<.08*s)hit=1.;
if(hit>.5){vec3 p=r+d*s,n,k;float a,b2,e=.012+.006*s,ao=1.;if(hit>1.5){float c0=coral(p,id,tip);n=normalize(vec3(coral(p+vec3(e,0,0),a,b2)-c0,coral(p+vec3(0,e,0),a,b2)-c0,coral(p+vec3(0,0,e),a,b2)-c0)+1e-5);
float z=fract(id*37.);k=z<.28?vec3(1.,.30,.56):z<.50?vec3(1.,.58,.20):z<.70?vec3(.72,.40,1.):z<.86?vec3(1.,.82,.28):vec3(.24,.92,.74);k=mix(k*.80,mix(k,vec3(1.),.45),tip)*1.12;k*=.82+.36*vn(p.xz*48.+p.y*39.);k+=pow(1.-max(dot(-d,n),0.),2.5)*vec3(.55,.85,1.)*.55;ao=.55+.45*smoothstep(0.,.25,p.y-bed(p.xz));}
else{float h=bed(p.xz);e=.04+.02*s;n=normalize(vec3(h-bed(p.xz+vec2(e,0)),e,h-bed(p.xz+vec2(0,e))));float rp=sin(p.z*21.+3.*vn(p.xz*2.)+2.*sin(p.x*2.3));k=vec3(1.,.95,.82)*(.86+.08*rp*smoothstep(9.,2.,s)+.12*vn(p.xz*31.));ao=.55+.45*smoothstep(.0,.095,s<14.?coral(p+vec3(.03,.05,.0),a,b2):1.);}
float l=.52+.55*max(dot(n,normalize(vec3(.3,.9,-.25))),0.),nt=net(p.xz*1.5+p.y*.5)*.8+net(p.xz*2.9+4.)*.5;k*=mix(vec3(.80,.99,1.),vec3(.58,.93,1.),smoothstep(1.,12.,s))*(l+nt*.62*max(n.y,.15))*ao;t=s;c=mix(fogc,k,exp(-max(s-1.,0.)*.085)*smoothstep(25.,12.,s));}}
if(hit<.5&&d.y>.002){float s=-r.y/d.y;if(s<30.){vec3 p=r+d*s;vec2 w=vec2(vn(p.xz*2.2+T*.7),vn(p.xz*2.2-T*.6+4.))-.5;float ny=d.y+dot(w,vec2(.42,.36));float in_=smoothstep(.50,.72,ny);vec3 k=mix(vec3(.05,.50,.72)+.18*net(p.xz*1.2),sky(normalize(vec3(d.x*1.2+w.x*.5,d.y,d.z*1.2+w.y*.5)),0.)*1.06,in_);k+=vec3(.9,1.,1.)*(net(p.xz*1.5)*.55+pow(max(1.-abs(ny-.60)*9.,0.),2.)*.45);t=s;c=mix(fogc,k,exp(-s*.10));}}
// 射しこむ光の柱
vec3 X=normalize(cross(SUN,vec3(0,1,0))),Y=cross(X,SUN);float A=atan(dot(d,Y),dot(d,X));float ry_=vn(vec2(A*7.,T*.35))*vn(vec2(A*11.+4.,-T*.5))*1.7;c+=vec3(.55,.95,.90)*pow(ry_,1.6)*smoothstep(-.55,.7,d.y)*smoothstep(.0,.45,1.-dot(d,SUN))*.50*(1.+.6*of);
// 魚の群れ
for(int i=0;i<18;i++){float k=float(i),s_=k<9.?1.:-1.,z=1.3+5.5*h1(vec2(k,6.)),u_=mod(T*(.35+.25*h1(vec2(k,2.)))+k*.83+.4*kick,9.)-4.5;vec3 C=vec3(lane(cp.z+z)-lane(cp.z)+cp.x+s_*u_,min(cp.y+(h1(vec2(k,4.))-.55)*1.9+.10*sin(T*1.3+k),-.22),cp.z+z);float tt=(C.z-r.z)/d.z;if(tt<.3||tt>t)continue;vec2 P=(r+d*tt).xy-C.xy;P.x*=s_;float S_=.17+.15*h1(vec2(k,3.));P/=S_;if(abs(P.x)>1.9||abs(P.y)>.9)continue;P.y+=.10*sin(P.x*2.4+T*9.+k)*smoothstep(.6,-1.6,P.x);
float bd=length(vec2(P.x,P.y/(.50*(1.-.20*P.x))))-1.,tl=max(max(-P.x-1.62+.25*abs(P.y)*2.,P.x+.80),abs(P.y)-(-.72-P.x)*.62),fn_=max(abs(P.x+.1-.35*(P.y-.4))-.42,max(P.y-.66+.25*P.x*P.x,.25-P.y));float a=min(bd,min(tl,fn_)),aa=.0035*tt*q9/S_;float on=smoothstep(aa,-aa,a);float w=h1(vec2(k,8.));vec3 b0=w<.33?vec3(1.,.52,.22):w<.66?vec3(1.,.45,.72):vec3(.30,.66,1.);vec3 k_=mix(b0,vec3(1.,.98,.90),smoothstep(.05,-.42,P.y));k_=mix(k_,vec3(1.),smoothstep(.09,.05,abs(P.x-.30-.10*P.y*P.y)-.04)*step(bd,0.)*.85);k_+=vec3(.7)*smoothstep(.12,0.,length((P-vec2(.1,.24))*vec2(.35,1.4))-.08);float ey=length(P-vec2(.62,.08));k_=mix(k_,vec3(1.),smoothstep(.13,.10,ey));k_=mix(k_,vec3(.03,.06,.15),smoothstep(.085,.06,ey));c=mix(c,mix(fogc,k_,exp(-tt*.05)),on);}
return c;}
void main(){vec2 f=gl_FragCoord.xy,q=((f/R*2.-1.)-sf)*R/min(R.x,R.y),q0=q;float px=max(ed*.016,.034*bo*bo);if(px>.004)q=(floor(q/px)+.5)*px;
// 水から出たあと、硝子に残るしずく
float dr=0.;if(wet>.01){for(int i=0;i<2;i++){float s=i==0?4.5:9.;vec2 g=q*s+vec2(0.,T*(.10+.2*float(i))),id=floor(g);g=fract(g)-.5;float h=h1(id+float(i)*31.);vec2 e=g-(vec2(h1(id+3.),h1(id+6.))-.5)*.5;float r=(.10+.24*h)*smoothstep(h*.7,h*.7+.25,wet),l=length(e*vec2(1.,.82));if(l<r&&h>.35){q-=e*(1.-l/r*.4)*2.6/s;dr=max(dr,smoothstep(r,r*.55,l));}}}
vec3 d=normalize(CM*vec3(q,cf)),c;float t;vec3 hz_=mix(vec3(.80,.95,1.),vec3(1.,.86,.95),mo),P0=cp+d*.20;
float wh=.055*(vn(P0.xz*vec2(3.,2.)+T*.9)-.5)+.022*sin(P0.x*7.+T*2.6)+.018*sin(P0.x*3.-T*1.7);bool un=P0.y<wh;vec3 r0=abs(cp.y)<.6?P0:cp;
if(un)c=deep(vec3(P0.x,min(P0.y,-.012),P0.z),d,t);
else{if(r0.y<.015)r0.y=.015;c=land(r0,d,t,q9<1.5?76:q9<2.?60:46);float a,b,tl=t<0.?-t:t;
if(t>900.)c=sky(d,1.);else if(t>0.){c=mix(hz_,c,exp(-max(t-4.,0.)*.034));if(t>30.)c=mix(c,sky(d,1.),smoothstep(30.,45.,t));}
else{t=-t;vec3 p=r0+d*t;float g=1./(1.+t*.22),cx=p.x-lane(p.z);vec2 s=vec2(vn(p.xz*vec2(5.,2.6)+T*vec2(.3,.9))-.5,vn(p.xz*vec2(7.,3.1)-T*.6)-.5)+.55*(vec2(vn(p.xz*13.+T),vn(p.xz*13.-T+5.))-.5)+.40*(vec2(vn(p.xz*vec2(37.,23.)+T*1.7),vn(p.xz*vec2(31.,27.)-T*1.4+5.))-.5)/(1.+t*.3);vec3 n=normalize(vec3(s.x*.20*g,1.,s.y*.20*g)),r=reflect(d,n);r.y=abs(r.y);float tr;vec3 m=land(p+vec3(0,.02,0),r,tr,34);m=tr>0.&&tr<900.?mix(hz_,m,exp(-tr*.05)):sky(r,q9<1.5?1.:0.);
if(q9<2.&&ball(p,r,kc+vec3(0,2.2,0),3.6,a,b)){float u=a;for(int i=0;i<20;i++){float e=castle(p+r*u-kc);if(e<.02){vec3 k=(gm>1.5&&gm<2.5)?vec3(1.,.55,.74):gm>2.5&&gm<3.5?vec3(.32,.62,.98):vec3(.92,.92,.97);m=mix(hz_,k,exp(-u*.03));break;}u+=max(e,.02);if(u>b)break;}}
float fr=.16+.84*pow(1.-max(-dot(d,n),0.),3.4),dep=clamp((-hill(p.xz))*7.,0.,1.);
vec3 dp=mix(mix(vec3(.62,.94,.82),vec3(.02,.60,.80),dep),vec3(.60,.62,1.),mo*.6);vec2 rf=p.xz+d.xz*.30+s*.2;dp*=.84+.16*vn(rf*vec2(3.,8.));c=mix(dp+vec3(.60,.80,.62)*(net(rf*1.7)*.30+net(rf*3.3+4.)*.24)*g*(1.-.55*dep),m,fr);{float sp=pow(max(dot(r,SUN),0.),26.),L_=log2(max(t,.5)),f_=exp2(-floor(L_));vec2 a_=p.xz*vec2(40.,26.)*f_,m_=T*vec2(2.,3.);float g0=vn(a_+m_)*vn(a_*.8-m_*.8),g1=vn(a_*.5+m_)*vn(a_*.4-m_*.8),glt=mix(g0,g1,fract(L_));c+=vec3(1.,.98,.92)*(sp*.10+sp*smoothstep(.40,.54,glt)*1.5);}
float fo=smoothstep(.055,.0,abs(-hill(p.xz)-.022-.014*sin(T*1.3+p.z*2.)))*smoothstep(.30,.60,vn(p.xz*9.+T*.4));c=mix(c,vec3(1.),fo*.75);
// 脳波の1本と、拍ごとに前へ走る光
float e=eeg(fract(p.z*.10)*.98+.01)*.22,x=cx-e,aw=.012+t*.003;c=mix(c,mix(vec3(1.),pP,.5),(smoothstep(aw*2.,0.,abs(x))*.9+.25*exp(-abs(x)*14.))*exp(-t*.06));float w=p.z-cp.z-ba*22.;c+=mix(vec3(1.),pS,.4)*exp(-w*w*1.8)*(1.-ba)*.32*smoothstep(1.3,.3,abs(cx));c=mix(hz_,c,exp(-max(t-3.,0.)*.032));if(t>30.)c=mix(c,sky(d,1.),smoothstep(30.,45.,t));}
// 風車
for(int i=3;i>=0;i--){float k=floor(cp.z/17.)+float(i),zc=k*17.+9.,h=h1(vec2(k,2.)),sd=abs(zc-kc.z)<9.?1.:h<.45?-1.:1.,xc=lane(zc)+sd*(4.6+2.6*h1(vec2(k,7.)));float tt=(zc-r0.z)/d.z;if(tt<.5||tt>tl)continue;vec3 X=r0+d*tt;float by=hill(vec2(xc,zc));vec2 P=X.xy-vec2(xc,by);float H=2.5+.8*h;if(abs(P.x)>1.5||P.y<-.2||P.y>H+1.5)continue;float aa=.0013*tt*q9;float po=abs(P.x)-.085*(1.-.55*P.y/H);float sh_=clamp(P.x/.05*.5+.5,0.,1.);float a_=smoothstep(aa,-aa,max(po,P.y-H));vec3 k_=mix(vec3(1.),vec3(.70,.82,.95),sh_);vec2 v=P-vec2(0.,H);float an=atan(v.y,v.x)+T*(1.3+h)*(1.+.8*bm)+h*6.;an=mod(an,2.*PI/3.)-PI/3.;vec2 u=length(v)*vec2(cos(an),sin(an));float bl=max(max(abs(u.y+.012)-.115*(1.05-u.x)*smoothstep(-.02,.16,u.x)-.008,u.x-1.05),-u.x);a_=max(a_,smoothstep(aa,-aa,bl));a_=max(a_,smoothstep(aa,-aa,length(v)-.10));if(bl<0.)k_=mix(vec3(1.),vec3(.80,.90,1.),step(0.,u.y));c=mix(c,mix(hz_,k_,exp(-tt*.030)),a_*smoothstep(52.,40.,tt));}
// 城
if(ball(r0,d,kc+vec3(0,2.2,0),3.6,a,b)&&a<tl+1.){float u=a,e;bool ok=false;for(int i=0;i<72;i++){e=castle(r0+d*u-kc);if(e<.0011*u+.0006){ok=true;break;}u+=e*.86;if(u>b)break;}if(ok&&u<tl+.03){vec3 k=stone(r0+d*u-kc,d,u);c=mix(c,mix(hz_,k,exp(-u*.022)),smoothstep(58.,48.,u));t=u;tl=u;}}
if(t<0.)t=tl;
// くぐり抜ける硝子の輪
for(int i=2;i>=0;i--){float z=(floor(cp.z/15.)+1.+float(i))*15.,tt=(z-r0.z)/d.z;if(tt<.12||tt>tl)continue;vec2 P=(r0+d*tt).xy-vec2(lane(z),1.05);float l=length(P),w=.115,n2=(l-1.95)/w,aa=.002*tt*q9/w;if(abs(n2)>1.+aa)continue;float A=atan(P.y,P.x),ed_=smoothstep(1.+aa,1.-aa,abs(n2));vec3 g=mix(c,.42+.62*hue(A*.32+z*.13+T*.08),.30+.45*n2*n2);g+=vec3(1.)*smoothstep(.30,.0,abs(n2-.42))*(.35+.65*pow(.5+.5*sin(A+1.),2.))*.85;g+=pS*of*.25;c=mix(c,g,ed_*smoothstep(40.,26.,tt)*(.35+.65*bm));}}
// 硝子の泡。水の中では小さく、上へのぼる
for(int i=0;i<13;i++){float k=float(i),z=mod(k*1.29-cp.z*(.8+.05*k),16.)+.9,h=h1(vec2(k,3.)),x=(i%2==0?1.:-1.)*(.55+1.9*h1(vec2(k,8.))+.10*z),y=.55+2.3*h+.05*z+.12*sin(T*.9+k*2.);float r=(.12+.30*h1(vec2(k,5.)))*(1.+.10*kick*B.x+.25*spec(k/14.));vec3 C_;if(cp.y<0.){r*=.42;C_=vec3(x*.8,mod(h*3.+T*(.45+.4*h),3.2)-1.6,z*.55+.4);}else C_=vec3(x+lane(cp.z+z)-lane(cp.z),y+cp.y*.35-.2-cp.y,z);float b=dot(C_,d),D=dot(C_,C_)-b*b;if(b<0.||D>r*r||b>t&&t>0.)continue;
vec3 n=normalize(d*(b-sqrt(r*r-D))-C_);float v=max(dot(-d,n),0.),F=pow(1.-v,2.2),ed_=smoothstep(0.,.10,v);vec3 in_=mix(mix(vec3(.45,.92,.62),vec3(.62,.90,1.),smoothstep(-.6,.2,n.y)),vec3(.92,.98,1.),smoothstep(.1,1.,n.y));vec3 s=mix(c,in_,.14+.60*F);s=mix(s,.35+.75*hue(v*1.4+k*.17+T*.05),F*.55);
float hl=smoothstep(.80,.93,dot(n,normalize(vec3(-.42,.68,-.60)))),lo=smoothstep(.72,1.,dot(n,normalize(vec3(.35,-.72,-.45))));s=mix(s,vec3(1.),hl*.88);s+=vec3(.7,1.,.95)*lo*.30;c=mix(c,s,ed_*smoothstep(.5,1.2,b)*smoothstep(16.,12.,z));}
// 水面のきわ：硝子に付いた水の、光る線
if(abs(cp.y)<.7){float m=(P0.y-wh)/.20;c=mix(c,vec3(.93,1.,1.),smoothstep(.055,.0,abs(m))*.85);c=mix(c,c*vec3(.55,.85,.95),smoothstep(.16,.03,-m)*step(m,0.)*.6);}
c+=dr*vec3(.10,.14,.16)*(.4+q0.y*.3);
// 逆光の輪
if(!un){vec3 s=SUN*CM;if(s.z>0.){vec2 S=s.xy/s.z*cf;float vis=.5+.5*bm;for(int i=1;i<5;i++){float k=float(i);vec2 g=S*(1.-k*.46);float r=.05+.045*k*h1(vec2(k,2.)),l=length(q-g);c+=(.4+.6*hue(k*.23))*smoothstep(r,r*.92,l)*(.35+.65*l/r)*.075*vis;}}}
// やわらかい画素：格子の上で、ゆっくり灯って消える
{float G=.062;vec2 id=floor(q0/G),g=fract(q0/G)-.5;float h=h1(id+17.),ph=fract(tk/16.+h*5.),on=step(.990-.012*bm,h1(id+floor(tk/16.+h*5.)*3.1));float s=box(g,vec2(.36),.10),a=smoothstep(.06,-.06,s)*on*sin(ph*PI);c=mix(c,mix(vec3(1.),h<.33?pP:h<.66?pS:vec3(.75,1.,.55),.40),a*.50);}
// サビの入り：しぶき
if(bo>.02){float A=atan(q0.x,q0.y+1.1),l=length(q0-vec2(0.,-1.1)),s=vn(vec2(A*26.,l*3.-bo*9.))*vn(vec2(A*61.,l*8.-bo*22.));c=mix(c,vec3(.95,1.,1.),clamp(smoothstep(.22,.46,s)*bo*1.5*smoothstep(2.9*bo+.5,.3,l*.62),0.,.95));}
c=mix(c,vec3(1.,.97,1.),.26*bo*bo);
// 低音が噛みつく所：明るい桃色の網点が、画面の端から入る
if(ed>.01){vec2 g=fract(q0*13.)-.5;float l=length(q0*min(R.x,R.y)/R);c=mix(c,mix(pP,vec3(1.),.35),ed*smoothstep(.04,-.04,length(g)-.62*smoothstep(.62,1.2,l))*.85);}
// 盤の載る、硝子の円盤
{vec3 rd=normalize(M*vec3(q,foc));float dn=dot(rd,rn),tt=dot(rc-ro,rn)/dn;vec3 x=ro+rd*tt-rc;vec2 p=vec2(dot(x,rx),dot(x,ry))/rr;float r=length(p);if(tt>0.){float A=atan(p.y,p.x),sh_=smoothstep(1.32,1.02,r)*.28;c=mix(c,c*vec3(.45,.62,.92),sh_*(1.-smoothstep(1.03,1.05,r)*.35));float in_=smoothstep(1.10,1.085,r);vec3 g=mix(vec3(.04,.12,.42),vec3(.10,.34,.78),smoothstep(-1.,1.,p.y));float an=pow(abs(cos(A-.75)),9.)+.7*pow(abs(cos(A+.95)),16.);g+=hue(r*1.15+A*.12+T*.03)*an*.52*smoothstep(.2,.7,r);float gl=smoothstep(1.0,.0,length((p-vec2(0.,.62))*vec2(.92,1.75)));g+=vec3(.75,.9,1.)*gl*.34;g=mix(g,vec3(.85,.97,1.),smoothstep(1.045,1.06,r)*.85);c=mix(c,g,in_*mix(.90,.68,clamp(rel,0.,1.)));}}
o=vec4(clamp(c,0.,1.2)*dim,1);}`;
const DOWN = `#version 300 es
precision highp float;uniform sampler2D img;uniform vec2 px,dir;out vec4 o;void main(){vec2 u=gl_FragCoord.xy*px;vec3 c=vec3(0);if(dir.x>0.){float W=0.;for(int i=-9;i<=9;i++){float w=exp(-float(i*i)*.03);c+=texture(img,u+vec2(float(i)*dir.x,0)).rgb*w;W+=w;}c/=W;}else{vec2 e=px*.5;c=(texture(img,u+e*vec2(1,1)).rgb+texture(img,u+e*vec2(-1,1)).rgb+texture(img,u+e*vec2(1,-1)).rgb+texture(img,u-e).rgb)*.25;c=min(c,vec3(24.));}o=vec4(c,1);}`;
const COMP = COMMON + `uniform sampler2D pts,b0,b1,b2,an,air;uniform vec3 pG,pP,pS,pK,pI,sun;uniform float calm,hot,rel,ct,ae;uniform vec2 nm;out vec4 o;
vec3 tent(sampler2D t,vec2 u){vec2 e=1./vec2(textureSize(t,0));vec3 c=texture(t,u).rgb*4.;for(int i=0;i<4;i++){float a=float(i)*PI*.5;vec2 d=vec2(cos(a),sin(a));c+=texture(t,u+d*e).rgb*2.+texture(t,u+(d+d.yx*vec2(-1,1))*e).rgb;}return c/16.;}
vec3 sky(vec3 rd,float mir){
vec3 day=mix(pS,pP,step(.5,hot)),k=mix(pK,pG,.18);float y=rd.y;
vec3 c=vec3(.0035,.0045,.008)+k*k*(.045*exp(-abs(y)*5.)+.012);
// 薄絹の光
vec2 q=vec2(atan(rd.x,rd.z)*1.6,y*2.4);float w=fbm(q*1.3+vec2(T*.03,nm.x)),v=fbm(q*vec2(1.,2.6)+w*2.4+vec2(-T*.05,T*.02));float veil=pow(smoothstep(.42,.86,v),1.6)*(.35+.9*B.y+.35*rel);c+=mix(pG,pS,w)*veil*.17*smoothstep(-.05,.25,abs(y)+.12);
// 日蝕：まわりの光は、いまの脳波の形
float a=acos(clamp(dot(rd,sun),-1.,1.)),sr=.235+.05*calm;vec3 X=normalize(cross(sun,vec3(0,1,.001))),Y=cross(X,sun);float A=atan(dot(rd,Y),dot(rd,X)),d=a-sr;
float e=eeg(abs(A)/PI),ray=fbm(vec2(A*3.2+7.,T*.07))*.7+.5*vn(vec2(A*17.,T*.11+3.));
float cor=exp(-max(0.,d)*(9.-3.*kick*B.x))*(.35+ray)+exp(-max(0.,d)*46.)*(1.1+1.5*abs(e));float in_=smoothstep(-.004,.004,d);
c=mix(c*.12,c,in_)+day*day*cor*in_*(.42+.25*kick);
float ln=exp(-abs(d-.012*e)*300.);float bead=pow(max(0.,cos(A-.9-T*.02)),60.);c+=mix(day,vec3(1),.55)*ln*(.55+3.2*bead)*(1.+.6*kick);c+=mix(day,vec3(1),.7)*bead*exp(-abs(d)*34.)*.8;
return c;}
void main(){vec2 f=gl_FragCoord.xy,uv=f/R,u=((uv*2.-1.)-sf)*R/min(R.x,R.y);vec3 rd=normalize(M*vec3(u,foc));vec3 c;
float fl=sh.x*smoothstep(.004,-.004,rd.y);if(max(ct,ae)>.995)c=vec3(0);else
if(fl>.01){vec3 g=rd;float t=1.2/max(.004,-rd.y);vec2 p=ro.xz+rd.xz*t;float r=length(p);float w=(vn(p*1.7+T*.35)-.5)*.16+sin(r*4.4-T*5.)*.05*B.x;g.y=-g.y+w*smoothstep(26.,2.,t);g.x+=w*.35;vec3 m=sky(normalize(g),1.);c=mix(sky(rd,0.),m*(.2+.42*exp(rd.y*7.)),fl);}else c=sky(rd,0.);c*=1.-max(ct,ae);
float ca=.0009+.0035*kick*B.x;vec2 e=(uv-.5)*ca;vec3 P=vec3(texture(pts,uv+e).r,texture(pts,uv).g,texture(pts,uv-e).b);
vec3 g1=tent(b1,uv),G=tent(b0,uv)*.3+g1*.34+tent(b2,uv)*.5;
// 目の順応：粒が密なところほど絞る。折り目の線が白く潰れずに残る
float dn=dot(g1,vec3(.3,.5,.2))*(1.-.45*ct);P/=1.+dn*4.5;G/=1.+dn*4.;vec3 S=texture(an,uv).rgb;
vec3 L=P+G*(.75+.35*kick)+S*S*vec3(.5,.62,1.)*.35;c+=L;
vec2 v=uv-.5;c*=1.-dot(v,v)*.75;float m=max(c.r,max(c.g,c.b))+1e-4;c*=(1.-exp(-m*1.3))/m;c=mix(c,vec3(dot(c,vec3(.25,.6,.15))),smoothstep(2.5,9.,m)*.3);c=pow(c,vec3(.88));
// 明るい空の上では、光を足すと白く消える。粒を色のついた紙片のように重ねる
if(ae>.002){float M_=max(L.r,max(L.g,L.b))+1e-4,a=(1.-exp(-M_*2.4))*smoothstep(.04,.30,M_);vec3 k=L/M_;k=mix(clamp(mix(vec3(dot(k,vec3(.3,.55,.15))),k,1.35),0.,1.),vec3(1.),.22);vec3 s=texture(air,uv).rgb;vec3 z=mix(s,k*(.80+.20*(1.-exp(-M_*1.6))),a*.94)+k*a*.10;c=mix(c,z*(1.-dot(v,v)*.22),ae);}
c+=(h1(f+fract(T)*61.)-.5)/200.;o=vec4(c,1);}`;

const lane = z => 1.7 * Math.sin(z * .085) + .8 * Math.sin(z * .19 + 1.3), ss = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, mix = (a, b, t) => a + (b - a) * t;

export class Flock {
  constructor(V, mk, vs) {
    const g = this.g = V.g; this.V = V; this.mk = mk; this.vs = vs; this.P = { pts: mk(VERT, FRAG), down: mk(vs, DOWN), comp: mk(vs, COMP), city: mk(vs, CITY) }; this.vao = g.createVertexArray(); this.n = 1; this.rel = 0; this.hits = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, t: 9, w: 0, c: [1, 1, 1] })); this.hi = 0;
    this.N = 160; this.wt = g.createTexture(); this.put(new Float32Array(this.N * this.N * 4)); this.word = null; this.tx = 0; this.at = [0, 0, 1];
  }
  put(a) { const g = this.g; g.activeTexture(g.TEXTURE5); g.bindTexture(g.TEXTURE_2D, this.wt); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, this.N, this.N, 0, g.RGBA, g.FLOAT, a); for (const k of ['MIN', 'MAG']) g.texParameteri(g.TEXTURE_2D, g[`TEXTURE_${k}_FILTER`], g.NEAREST) }
  size() { const V = this.V, w = V.out.width, h = V.out.height; if (this.w == w && this.h == h) return; V.drop(this.A, ...(this.b || []), this.an, this.Y, this.Z, this.L); this.Y = this.Z = this.L = null; this.w = w; this.h = h; const t = k => V.tex(Math.max(2, w / k | 0), Math.max(2, h / k | 0), 1); this.A = t(1); this.b = [t(3), t(9), t(27)]; this.an = t(9); this.word = null; this.tx = 0 }
  // x, y は画面の中の割合（0..1、上から）
  hit(x, y, hex = '#ffffff', w = 1) { const h = this.hits[this.hi++ % 4]; Object.assign(h, { x: x * 2 - 1, y: 1 - y * 2, t: 0, w, c: [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) }) }
  // 群れに字を書かせる
  say(text, hold = .95) {
    const W = this.w, H = this.h; if (!W) return; const c = document.createElement('canvas'), q = Math.min(1, 900 / W), x = c.getContext('2d', { willReadFrequently: true }); c.width = W * q; c.height = H * q; const F = 'px DINC,"DIN Condensed","Arial Narrow",sans-serif'; x.font = '700 100' + F;
    const fs = Math.min(100 * c.width * .86 / x.measureText(text).width, c.height * (H > W ? .26 : .5)); x.font = `700 ${fs}${F}`; x.textAlign = 'center'; x.fillText(text, c.width / 2, c.height * (.5 - this.at[1] * .5) + fs * .35);
    const d = x.getImageData(0, 0, c.width, c.height).data, p = []; for (let i = 3; i < d.length; i += 4) if (d[i] > 120) p.push(i >> 2); if (!p.length) return; const n = this.N * this.N, a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const k = p[Math.random() * p.length | 0]; a[i * 4] = ((k % c.width) + Math.random()) / c.width * 2 - 1; a[i * 4 + 1] = 1 - ((k / c.width | 0) + Math.random()) / c.height * 2 } this.put(a); this.word = { t: 0, hold };
  }
  // 街。C.city：0〜1、s.trip：いまの曲のどこか（f＝場面の文字、u＝その中の進み 0..1、to＝次のドロップまでの小節）、s.beat：16分の時計（小数）
  town(dt, s, C, base) {
    const V = this.V, g = this.g, W = this.w, H = this.h, y = this.y ||= { ct: 0, D: 0, h: 1.2, pit: 0, bm: 0, dim: 1, bo: 0, v: 2, x: 0, of: 0, was: '' }, k = (n, v, r) => y[n] += (v - y[n]) * Math.min(1, dt * r);
    y.ct = C.city ? Math.min(1, y.ct + dt / .9) : Math.max(0, y.ct - dt / .9); if (y.ct < .002) return { ct: 0, cf: 1, of: 0, cp: [0, 0, 0], CM: [1, 0, 0, 0, 1, 0, 0, 0, 1] };
    const t = s.trip || { f: 'V', u: .5, to: 9 }, on = s.st > 0, f = t.f, u = t.u, beat = on ? s.beat / 4 : C.T * .8, ba = beat - Math.floor(beat), drop = f == 'D' || f == 'W', hush = f == 'U' && u > .97, calm = s.soft ? .35 : 1;
    if (drop && y.was != f && y.was) y.bo = 1; y.was = f; y.bo *= Math.exp(-dt * 1.1);
    // 高さ：夜明け前は屋上、歩き出すと通りへ、高まりで昇り、ドロップで路面すれすれへ落ちる。低音の消えた所では街の上を滑る
    k('h', { P: 3.4, V: .7, U: .5 + 3.6 * u * u, D: .3, K: 4.6, W: .45 }[f] ?? .6, drop ? 3.2 : .9); k('pit', { P: .06, U: .2 - .16 * u, K: -.03 }[f] ?? .23, 1); k('bm', s.idle ? .15 : drop ? 1 : f == 'U' ? .12 * u : f == 'K' ? .22 : 0, drop ? 6 : 2); k('dim', hush ? .06 : f == 'P' ? .55 : f == 'K' ? .8 : f == 'V' ? .85 : 1, hush ? 9 : 7);
    // 進み：1小節に6区画。光の門（6区画おき）を、小節の頭でくぐる
    const v = on ? 6 / (16 * s.st) : .5, w = Math.abs(s.rate) > .02 || s.hand; if (w) y.D += dt * s.rate * 5; else { let e = 0; if (on) { e = (s.beat / 16 * 6 - y.D) % 6; if (e > 3) e -= 6; if (e < -3) e += 6 } y.D += dt * (v * (s.soft ? .5 : 1) + (s.soft ? 0 : e * 2)) } y.D = (y.D % 6000 + 6000) % 6000;
    const o = (beat - .5) - Math.floor(beat - .5), of = Math.exp(-o * 3.1) * Math.min(1, o / .05) * (f == 'P' || f == 'K' ? .45 : 1); y.of = of * calm + (1 - calm) * .4;
    y.x = Math.sin(C.T * .23) * .3 * (drop ? 1 : .6); const roll = (Math.sin(C.T * .31) * .05 + Math.cos(C.T * .23) * .05) * calm, yaw = Math.sin(C.T * .13) * .03, P = y.pit, cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(P), sp = Math.sin(P), fw = [sy * cp, sp, cy * cp], r0 = [cy, 0, -sy], u0 = [-sy * sp, cp, -cy * sp], a = Math.cos(roll), b = Math.sin(roll), CM = [...r0.map((x, i) => x * a + u0[i] * b), ...u0.map((x, i) => x * a - r0[i] * b), ...fw];
    const Y = { ct: y.ct, cf: (H > W ? 1.15 : 1.2) - .16 * y.bo, of: y.of, cp: [y.x, y.h + .02 * Math.sin(C.T * 1.3), y.D], CM }, q = this.n > .7 ? 1.25 : this.n > .45 ? 1.7 : 2.4; if (!this.Y || this.yq != q) { V.drop(this.Y); this.yq = q; this.Y = V.tex(W / q | 0, H / q | 0, 1) }
    const p = this.P.city; g.bindVertexArray(null); g.disable(g.BLEND); V.pass(p, this.Y); V.bind(1, V.wt); V.uni(p, { ...base, R: [this.Y.w, this.Y.h], ...Y, ba, hy: -Math.tan(P) * Y.cf, dim: y.dim, bm: y.bm, bo: y.bo, dr: C.rr * C.foc / C.dist, rel: this.rel, lit0: this.n > .7 ? 42 : this.n > .45 ? 26 : 18, tk: Math.floor(on ? s.beat : C.T * 6), far: this.n > .7 ? 36 : 22 }); V.int(p, { wav: 1 }); g.drawArrays(g.TRIANGLES, 0, 3);
    g.bindFramebuffer(g.READ_FRAMEBUFFER, this.Y.f); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, this.A.f); g.blitFramebuffer(0, 0, this.Y.w, this.Y.h, 0, 0, W, H, g.COLOR_BUFFER_BIT, g.LINEAR); return Y;
  }
  // 昼の空と川。C.aero：0〜1。川の道すじを、体を倒しながら走る。場面ごとに高さの台本があり、ばねで追う：
  // 始まりは水の中→水面へ、駆け上がりで一度昇って潜り、サビの1拍目で水面から飛び出す。低音が噛みつく所で、また潜る。静かな場面は雲の高さ
  air(dt, s, C, base) {
    const V = this.V, g = this.g, W = this.w, H = this.h, y = this.z ||= { ae: 0, D: 0, h: .8, vy: 0, pit: 0, roll: 0, mo: 0, bm: 0, bo: 0, wet: 0, ed: 0, dim: 1, sp: 1, was: '' }, k = (n, v, r) => y[n] += (v - y[n]) * Math.min(1, dt * r);
    y.ae = C.aero ? Math.min(1, y.ae + dt / .9) : Math.max(0, y.ae - dt / .9); if (y.ae < .002) return null;
    const t = s.trip || { f: 'V', u: .5, to: 9 }, on = s.st > 0, { f, u } = t, beat = on ? s.beat / 4 : C.T * .8, ba = beat - Math.floor(beat), drop = f == 'D' || f == 'W', hush = f == 'U' && u > .97, calm = s.soft ? .3 : 1;
    const bar = u * 8, b4 = bar % 4; if (drop && y.was != f && y.was) { y.bo = 1; if (!s.soft) y.vy = 5.2 } y.was = f; y.bo *= Math.exp(-dt * 2.6); y.ed = drop && !s.soft && b4 >= 3.5 && s.beat % 4 < 2.6 ? 1 : y.ed * Math.exp(-dt * 14);
    // 高さの台本（1場面＝8小節）
    let to = s.idle ? .8 + .25 * Math.sin(C.T * .3) : f == 'P' ? mix(-1.05, .75, ss(4.6, 6.4, bar)) : f == 'U' ? bar < 3 ? mix(.8, 2.1, ss(0, 2.2, bar)) : mix(2.1, -1.1, ss(3, 4.4, bar)) + .25 * ss(6, 8, bar) : f == 'D' ? b4 > 3.3 ? -.75 : .52 + .22 * Math.sin(bar * Math.PI) : f == 'W' ? .42 + 1.05 * Math.sin(bar * Math.PI) : f == 'K' ? 2.7 + 1.2 * ss(0, 5, bar) : .85 + .35 * Math.sin(bar * Math.PI / 2);
    if (s.soft) to = Math.max(.5, to); const w = drop ? 5.2 : f == 'U' ? 2.8 : 1.7, was = y.h, n = Math.max(1, Math.ceil(dt / .012)); for (let i = 0; i < n; i++) { y.vy += (w * w * (to - y.h) - 1.5 * w * y.vy) * dt / n; y.h += y.vy * dt / n } y.h = Math.max(-1.15, Math.min(4.2, y.h));
    if (was * y.h < 0 && !s.soft) { y.bo = Math.max(y.bo, Math.min(.62, .25 + Math.abs(y.vy) * .12)); if (y.h > 0) y.wet = 1 } y.wet = Math.max(0, y.wet - dt / 1.5);
    k('pit', ({ K: -.06, P: .10 }[f] ?? .06) + (f == 'U' ? .42 * ss(6, 7.8, bar) : 0) + Math.max(-.34, Math.min(.30, y.vy * .11)), 5); k('mo', s.idle ? .15 : { P: .35, K: 1, V: .08, U: .2 }[f] ?? 0, 1.1); k('bm', s.idle ? .2 : drop ? 1 : f == 'K' ? .6 : .3 + (f == 'U' ? .4 * u : 0), 2.5); k('dim', hush ? .72 : 1, 9); k('sp', drop ? 2.4 : f == 'U' ? 1.1 + .8 * u : f == 'K' ? 1 : f == 'P' ? .9 : 1.35, 1.8);
    y.D = Math.abs(s.rate) > .02 || s.hand ? y.D + dt * s.rate * 5 : y.D + dt * (on ? 5 / (16 * s.st) : .7) * y.sp * (s.soft ? .4 : 1); y.D = (y.D % 6000 + 6000) % 6000;
    const o = (beat - .5) - Math.floor(beat - .5), of = (Math.exp(-o * 3.1) * Math.min(1, o / .08)) * calm + (1 - calm) * .4, D = y.D, road = z => (lane(z + 3) - lane(z)) / 3, turn = Math.atan(road(D + .5)); k('roll', ((road(D + 5) - road(D)) * .75 + Math.sin(C.T * .31) * .04) * calm, 3);
    const sway = Math.sin(C.T * .23) * .22, cam = (yaw, P, ro) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(P), sp = Math.sin(P), fw = [sy * cp, sp, cy * cp], r0 = [cy, 0, -sy], u0 = [-sy * sp, cp, -cy * sp], a = Math.cos(ro), b = Math.sin(ro); return [...r0.map((x, i) => x * a + u0[i] * b), ...u0.map((x, i) => x * a - r0[i] * b), ...fw] };
    const wob = Math.sin(C.T * .13) * .05, Z = { ae: y.ae, cf: (H > W ? 1.12 : 1.02) - .20 * y.bo - (drop ? .05 : 0), of, cp: [lane(D) + sway, y.h + .03 * Math.sin(C.T * 1.1), D], CM: cam(turn + wob, y.pit, y.roll) }, q = this.n > .7 ? 1.35 : this.n > .45 ? 1.9 : 2.7; if (!this.Z || this.zq != q) { V.drop(this.Z); this.zq = q; this.Z = V.tex(W / q | 0, H / q | 0, 1) }
    // 城は64区画ごとに左の丘へ。丘の高さは、毎コマ1枚の地図に焼いてから読む（重い計算を、画素ごとにくり返さない）
    const kz = Math.floor((D + 20) / 64) * 64 + 38, kc = [lane(kz) - 5.4, 1.25, kz], e = 52 / 512, hz = [Math.floor((D - 4) / e) * e, 52], m = this.P.land ||= this.mk(this.vs, LAND), p = this.P.aero ||= this.mk(this.vs, AERO); this.L ||= V.tex(512, 512, 1); g.bindVertexArray(null); g.disable(g.BLEND);
    V.pass(m, this.L); V.uni(m, { ...base, R: [512, 512], kc, hz }); g.drawArrays(g.TRIANGLES, 0, 3);
    V.pass(p, this.Z); V.bind(1, V.wt); V.bind(11, this.L.t); V.uni(p, { ...base, R: [this.Z.w, this.Z.h], ...Z, kc, hz, ba, mo: y.mo, bo: y.bo * calm, wet: y.wet, ed: y.ed, bm: y.bm, dim: y.dim, rel: this.rel, tk: on ? s.beat : C.T * 6, q9: q }); V.int(p, { wav: 1, hm: 11 }); g.drawArrays(g.TRIANGLES, 0, 3); return { ...Z, cp: [sway, Z.cp[1], D], CM: cam(wob, y.pit, y.roll) };
  }
  // C：vj.js がいつも使っている値。s：音と人の値
  draw(dt, s, C, to) {
    const V = this.V, g = this.g, W = V.out.width, H = V.out.height, U = Math.min(W, H) / 1080, E = (k, v, r) => this[k] += (v - this[k]) * Math.min(1, dt * r); this.size();
    const want = s.idle ? .34 + .2 * Math.sin(C.T * .5) : Math.abs(s.rate) > .02 || s.hand ? .06 : s.hot ? 1.15 : Math.min(1.05, .16 + (s.heat || 0) * .7 + s.bands[0] * .38 + s.bands[2] * .2 - s.calm * .1); E('rel', want, want < this.rel ? (s.hand ? 5 : 1.3) : 1.1);
    if (this.word) { const w = this.word; w.t += dt; const k = w.t < w.hold ? Math.min(1, w.t / .42) : Math.max(0, 1 - (w.t - w.hold) / .7); this.tx = k; if (w.t > w.hold + .7) { this.word = null; this.tx = 0 } }
    const n = Math.round((Math.min(W, H) < 700 ? 90000 : 190000) * this.n), base = { ...C, R: [W, H], sf: this.at.slice(0, 2), nm: V.nm };
    for (const h of this.hits) h.t += dt; g.bindVertexArray(this.vao); g.bindFramebuffer(g.FRAMEBUFFER, this.A.f); g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); const Y0 = this.town(dt, s, C, base), Z = this.air(dt, s, C, base), Y = Z && Y0.ct < .5 ? { ...Z, ct: Y0.ct } : { ...Y0, ae: Z ? Z.ae : 0 }; g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.bindVertexArray(this.vao); g.bindFramebuffer(g.FRAMEBUFFER, this.A.f); g.viewport(0, 0, W, H);
    const p = this.P.pts; g.useProgram(p); V.bind(1, V.wt); V.bind(5, this.wt); V.uni(p, { ...base, rel: this.rel, share: s.mix, thin: C.thin, size: V.dock ? 2.1 : 1.45, gain: .55 * Math.min(1.7, 190000 / n) ** .6 * Math.min(1.35, 1.1 / Math.sqrt(U * 1.2)), zf: s.zf, rate: s.idle ? .3 : s.rate, tx: this.tx, nd: C.nd, gd: C.gd, tk: C.tk, ...Y, line: 0, flip: 0 }); V.int(p, { wav: 1, words: 5, stride: 1 });
    const L = k => p.u[k] ??= g.getUniformLocation(p, k); g.uniform4fv(L('hit'), this.hits.flatMap(h => [h.x, h.y, h.t, h.w])); g.uniform3fv(L('hc'), this.hits.flatMap(h => h.c)); g.drawArrays(g.POINTS, 0, n);
    if (C.sh[0] > .02 && Math.max(Y.ct, Y.ae) < .5) { V.uni(p, { flip: 1 }); g.drawArrays(g.POINTS, 0, n * .55 | 0); V.uni(p, { flip: 0 }) } V.uni(p, { line: 1 }); g.drawArrays(g.LINES, 0, (n * .55 | 0) & ~1);
    g.disable(g.BLEND); g.bindVertexArray(null); const d = this.P.down, step = (a, b, x = 0) => { V.pass(d, b); V.bind(0, a.t); V.uni(d, { px: [1 / b.w, 1 / b.h], dir: [x, 0] }); V.int(d, { img: 0 }); g.drawArrays(g.TRIANGLES, 0, 3) }; step(this.A, this.b[0]); step(this.b[0], this.b[1]); step(this.b[1], this.b[2]); step(this.b[1], this.an, 1 / this.an.w * 1.5);
    const q = this.P.comp; V.pass(q, to); [this.A, this.b[0], this.b[1], this.b[2], this.an].forEach((t, i) => V.bind([0, 6, 7, 8, 9][i], t.t)); V.bind(1, V.wt); V.uni(q, { ...base, calm: s.calm, hot: s.hot ? 1 : 0, rel: this.rel, ct: Y.ct, ae: Y.ae }); if (this.Z) V.bind(10, this.Z.t); V.int(q, { air: this.Z ? 10 : 9, pts: 0, wav: 1, b0: 6, b1: 7, b2: 8, an: 9 }); g.drawArrays(g.TRIANGLES, 0, 3); g.activeTexture(g.TEXTURE0);
  }
}
