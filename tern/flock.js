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
const VERT = COMMON + `uniform vec3 rc,rx,ry,rn,pP,pS,pG;uniform vec2 nm;uniform float ri,rr,spin,rel,share,thin,line,flip,size,gain,zf,say,rate,tx;uniform int stride;uniform sampler2D words;uniform vec4 hit[4];uniform vec3 hc[4];uniform float nd,gd,tk,ct,cf,of;uniform vec3 cp;uniform mat3 CM;
out vec4 c;out float soft;
float h(uint n){n=(n<<13U)^n;n=n*(n*n*15731U+789221U)+1376312589U;return float(n&0x7fffffffU)/2147483647.;}
vec3 fold(vec3 p,float t){p+=.55*sin(p.yzx*1.6+vec3(t*.7,t*.5+1.,t*.6+2.)+nm.x);p+=.3*sin(p.zxy*3.1+vec3(-t*.6,t*.8,t*.5)+nm.y);p+=(.13+.16*B.y)*sin(p.yzx*5.7+t*vec3(1.1,-.9,.8));p+=(.04+.12*B.z)*sin(p.zxy*12.+t*1.7);return p;}
vec3 lift(vec3 k){float m=max(k.r,max(k.g,k.b));return m<.3?mix(vec3(.62,.66,.74),k/max(m,.02),.35):k/m;}
// kind：0＝盤、1＝縁の脳波、2＝世界（水面・筒・星）。k＝ほどけた量
vec3 place(float a,float b,float e,float w,float t,float sp,out float kind,out float k,out float lit){
k=0.;lit=0.;
if(e<.3){kind=2.;if(ct>.5){float dn=b<.5?1.:-1.,z,x,y;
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
bool town=ct>.5&&kind>1.5;vec3 v=town?(p-vec3(cp.xy,0.))*CM:(p-ro)*M;float z=v.z,s=min(R.x,R.y);c=vec4(0);soft=0.;gl_PointSize=1.;gl_Position=vec4(9,9,9,1);
if(z<.25||h(n*7U+5U)<thin*.86&&kind!=1.)return;if(line>.5&&(kind>0.?kind>1.5||abs(rate)<.1:k<.05&&abs(rate)<.4&&nk<.01))return;
if(flip>.5&&(kind>1.||p.y>-1.2))return;if(town&&line<.5&&z>34.)return;
vec2 q=v.xy*(town?cf:foc)*s/R/z+sf;
// 色：盤はジャンルの色。ほどけた群れは、わたし・AI・脳の3つの群れに分かれる
vec3 you=vec3(1.,.93,.82),ai=vec3(.36,.48,1.),mind=vec3(1.,.25,.13),P=lift(pP),S=lift(pS),col;float br=1.;
if(kind<.5){col=mix(P,S,step(.62,fract(sqrt(a)*3.2)));col=mix(col,you,.25*clamp(lit,0.,1.));br=.16+lit*.95;vec3 fl=w<.09?mind:w<.09+.91*share?mix(ai,S,.12):mix(you,P,.62);col=mix(col,fl,k);br=mix(br,.42+.5*vn(vec2(w*40.,T*2.)),k);}
else if(kind<1.5){col=mind;br=1.15+kick*.6;}
else{col=mix(lift(pG),S,clamp(lit*.8,0.,1.));br=.08+.62*lit*lit;br*=exp(-max(0.,z-4.)*.16);if(town){bool crowd=e<.1;col=crowd?mix(P,S,step(.5,fract(b*91.))):b<.5?vec3(1.,.3,.2):vec3(.8,.92,1.);if(!crowd&&fract(a*3.7*40.)>.93)col=S;br=(crowd?.55:.75)*lit*exp(-z*.07)*smoothstep(.3,1.2,z);}br*=abs(ct*2.-1.);}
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
vec3 haze(vec3 d){vec3 P=lift(pP),S=lift(pS);float y=abs(d.y);return (mix(S,P,.5+.5*sin(d.x*3.+T*.07))*.10*exp(-y*7.)+mix(pG,S*.3,.3)*.16*exp(-y*2.2))*(.45+.55*of+.3*B.x)*(.3+.7*dim);}
vec3 face(vec3 p,vec3 n,vec2 c,float hs,float H,float h1_,float h2,float t){
vec3 P=lift(pP),S=lift(pS),q=p-vec3(c.x+.5,0.,c.y+.5),col=vec3(.004,.005,.011)+pG*.05;float nr=exp(-pow(p.z-cp.z-ba*20.,2.)*.35)*(1.-ba);vec3 A=h2>.5?P:S;
if(n.y>.5){float e=hs-max(abs(q.x),abs(q.z));col+=A*(ln(e-.015,.012,t)*1.6+.05*step(.0,e))*(.4+of);float r=length(q.xz);col+=S*ln(r-.13,.01,t)*step(.8,h1_)*2.*of;return col*dim;}
float fx=n.x>.5?q.z:q.x,y=p.y,ww=.024+.016*h2,wh=.031;vec2 g=vec2((fx+hs)/ww,y/wh),id=floor(g),f=fract(g);float aa=t*px/ww,far_=smoothstep(.22,.8,aa);
float w=mix(smoothstep(.12,.12+aa+.05,f.x)*smoothstep(.12,.12+aa+.05,1.-f.x)*smoothstep(.2,.2+aa+.05,f.y)*smoothstep(.16,.16+aa+.05,1.-f.y),.5,far_);
float k=h1(id+c*7.31+(n.x>.5?3.:0.)),den=(.16+.22*h1_)*(.25+1.5*h1(vec2(id.y,c.x*3.+c.y)))*step(.14,h1(vec2(floor(id.x/3.),c.y+5.))),on=mix(step(1.-den,k),den,far_);vec3 warm=mix(vec3(1.,.72,.42),vec3(.62,.8,1.),step(.6,h1(id.yx+c)));
if(h2>.7){float bar=floor(id.x/4.),lv=.06+.9*spec(fract(h1_*3.7+h1(vec2(bar,c.y))*.35))*(.55+.45*of);float u=y/H;on=smoothstep(lv+.02,lv-.02,u)*(.35+.65*step(.18,k));warm=mix(P,S,clamp(u*1.5-.1,0.,1.))*1.15;on+=ln(u-lv-.025,.012,t*.2)*2.;on*=mix(step(.5,mod(id.x,4.)),.75,far_);}
col+=warm*w*on*(.3+.95*of*(.5+.5*h1_)+1.3*nr)*.95;
float e=min(hs-abs(fx),H-y);if(h1_>.38)col+=A*ln(e-.006,.008,t)*(.55+1.7*of+2.2*nr)*(1.+bo);
// 大通りの看板：意味のない字が、16分ごとに書き換わる
if(n.x>.5&&abs(c.x+.5)<1.6&&h2<.62){float u=(y-.22*H)/(.6*H),v=fx/.085;if(u>0.&&u<1.&&abs(v)<1.){vec2 z=floor(vec2(v*3.,y/.03));float b=step(.52,h1(z+c*3.+floor(tk/4.+h1_*9.)*vec2(0.,1.)));b*=step(.12,fract(y/.03))*step(.1,fract(v*3.));col=col*.2+mix(S,P,step(.5,h1_))*(mix(b,.45,far_)*1.9+.10)*(.35+of);col+=A*ln(1.-abs(v),.06,t*8.)*.8;}}
return col*(.12+.88*dim);}
vec3 trace(vec3 ro_,vec3 d,int N,out float tt){
vec2 c=floor(ro_.xz),s=vec2(d.x<0.?-1.:1.,d.z<0.?-1.:1.),dd=1./max(abs(d.xz),vec2(1e-5)),sd=(s*(c-ro_.xz)+s*.5+.5)*dd;vec3 m=1./(abs(d)+1e-6)*vec3(d.x<0.?-1.:1.,d.y<0.?-1.:1.,d.z<0.?-1.:1.);float tr=0.;tt=1e3;float fl=d.y<0.?-ro_.y/d.y:1e3;
for(int i=0;i<N;i++){if(tr>min(fl,far)||d.y>0.&&ro_.y+d.y*tr>9.)break;
if(c.x<-1.5||c.x>.5){if(mod(c.y,6.)>.5){float a=h1(c*1.7+3.),b=h1(c.yx+19.),H=.7+3.*a*a+min(abs(c.x+.5),7.)*.26;if(b>.88)H+=3.4;float hs=.33+.13*b;vec3 bh=vec3(hs,H*.5,hs),n=m*(ro_-vec3(c.x+.5,H*.5,c.y+.5)),k=abs(m)*bh,t1=-n-k,t2=-n+k;float tN=max(max(t1.x,t1.y),t1.z),tF=min(min(t2.x,t2.y),t2.z);
if(tN<tF&&tN>0.&&tN<fl){tt=tN;vec3 N_=step(t1.yzx,t1.xyz)*step(t1.zxy,t1.xyz);return face(ro_+d*tN,N_,c,hs,H,a,b,tN);}}}
if(sd.x<sd.y){tr=sd.x;sd.x+=dd.x;c.x+=s.x;}else{tr=sd.y;sd.y+=dd.y;c.y+=s.y;}}
return vec3(0);}
// 光の門：1小節にひとつ、くぐる
vec3 gates(vec3 ro_,vec3 d,float tt){vec3 c=vec3(0),P=lift(pP),S=lift(pS);if(d.z<.05)return c;float z0=ceil(ro_.z/6.)*6.;for(int i=0;i<4;i++){float z=z0+float(i)*6.,t=(z-ro_.z)/d.z;if(t>tt)break;vec2 p=(ro_+d*t).xy;if(p.y<0.)continue;float X=.93,Y=1.62;
float e=max(abs(p.x)-X,p.y-Y),v=p.y<Y-.02?p.y:Y+(X-abs(p.x)),run=.35+.65*step(.5,fract(v*2.2-tk*.125));vec3 k=mix(P,S,mod(z/6.,2.));
float fd=exp(-t*.07)*smoothstep(.15,.9,t);c+=k*(ln(e,.014,t)*2.6*run+ln(e+.07,.006,t)*1.1+exp(-abs(e)*26.)*.16)*fd*(.35+of*.9+bo)*(.15+.85*dim);}return c;}
void main(){vec2 f=gl_FragCoord.xy,q=((f/R*2.-1.)-sf)*R/min(R.x,R.y);px=2./(min(R.x,R.y)*cf);vec3 d=normalize(CM*vec3(q,cf)),P=lift(pP),S=lift(pS),mind=vec3(1.,.2,.1),c;float t;
vec3 h=trace(cp,d,int(lit0),t);vec3 hz=haze(d);
if(t<900.)c=mix(hz*1.6,h,exp(-t*.06));
else if(d.y<-.0004){float g=-cp.y/d.y;vec3 p=cp+d*g;t=g;float fg=exp(-g*.06),st=step(abs(p.x),1.);
vec3 r=d;r.y=-d.y;float w=(vn(p.xz*vec2(26.,5.))-.5)*.10+(vn(p.xz*vec2(7.,2.)+T*.2)-.5)*.05;r.x+=w*(.4+g*.03);r.y+=abs(w)*.5;r=normalize(r);float t2;vec3 m=trace(p+vec3(0,.002,0),r,int(lit0*.55),t2);m=t2<900.?m*exp(-t2*.12):haze(r)*1.2;m+=gates(p,r,t2)*.6;
float wet=.25+.6*smoothstep(.35,.7,vn(p.xz*1.3))+.25*st;c=vec3(.005,.006,.012)+m*wet*mix(.35,1.,exp(-abs(d.y)*4.));
if(st>.5){float x=abs(p.x),dash=step(.5,fract(p.z*1.5));c+=vec3(.75,.85,1.)*(ln(x-.5,.008,g)*dash*.5+ln(x-.95,.012,g)*.9)*(.35+.65*of);
float e=eeg(fract(p.z*.11-T*.02)*.98+.01)*.17;c+=mind*(ln(p.x-e,.012,g)*3.2+exp(-abs(p.x-e)*22.)*.32)*(.75+.5*of);
// 拍ごとに、光の輪が前へ走る
float rr_=p.z-cp.z-ba*20.;c+=mix(P,S,x)*exp(-rr_*rr_*2.6)*(1.-ba)*(1.-ba)*1.5;
// 車の光の尾
float L=floor(x*4.),dirn=p.x>0.?1.:-1.,cz=(p.z-T*dirn*(3.+L*1.3)*1.4)/3.2,ci=floor(cz),cu=fract(cz),b=step(.45,h1(vec2(ci,L*3.+dirn)));float lane=exp(-pow((fract(x*4.)-.5)*5.5,2.));c+=(dirn>0.?vec3(1.,.16,.12):vec3(.85,.93,1.))*b*lane*pow(dirn>0.?cu:1.-cu,5.)*.9;}
c=mix(hz*1.3,c*(.3+.7*dim),fg);t=g;}
else{float y=d.y;c=vec3(.0025,.003,.008)+mix(pG*.10,vec3(0),smoothstep(0.,.8,y))+hz;// 遠くの摩天楼：2枚の影絵
for(int i=0;i<2;i++){float k=float(i),q0=atan(d.x,d.z)*(26.-9.*k)+k*40.,id=floor(q0),fx=fract(q0),a=h1(vec2(id,k*7.+2.)),H=(.05+.20*a*a+.10*step(.9,a))*(.75+.4*k)*step(.06,fx);if(y<H){float yy=y*(190.-50.*k);float W=step(1.-(.22+.3*a),h1(vec2(floor(fx*7.)+id*9.,floor(yy))))*step(.3,fract(yy))*step(.25,fract(fx*7.));vec3 A=mix(P,S,step(.5,h1(vec2(id,4.))));c=mix(hz*.8,vec3(.004,.005,.012),.45+.3*k)+mix(vec3(1.,.75,.5),A,.55)*W*(.10+.10*k)*(.5+.9*of)*dim+A*smoothstep(.006,0.,H-y)*(.3+.6*of)*dim*.7;}}
float n=fbm(vec2(d.x/(y+.25)*1.6+T*.03,1./(y+.25)*1.3));c+=mix(P,S,n)*.07*smoothstep(.45,.85,n)*(.3+of)*exp(-y*1.6);vec2 z=floor(d.xy/d.z*210.);c+=vec3(.7,.8,1.)*step(.9975,h1(z))*smoothstep(.1,.5,y)*(.25+.35*vn(z+T));}
c+=gates(cp,d,t);
// 夜空を切る光の束：ドロップまで取っておく
if(bm>.01){float y0=.02;for(int i=0;i<7;i++){float a=float(i)/6.*2.-1.,s=(i%2==0)?1.:-1.;vec2 O=vec2(a*1.1,hy),v=q-O;float an=a*.35+s*(.42*sin(T*.55+float(i)*.7))+.1*s;vec2 D=vec2(sin(an),cos(an));float l=dot(v,D),e=abs(dot(v,vec2(D.y,-D.x)));if(l<0.)continue;float wd=.007+l*.028;c+=mix(P,S,float(i%3)*.5)*exp(-e*e/(wd*wd))*exp(-l*.75)*(.5+.7*vn(v*3.+T*.3))*bm*(.22+.5*of)*step(4.,t+step(0.,d.y)*5.);}}
// 盤のうしろは、街を暗くして溝を読ませる
float rq=length(q);c*=mix(1.,mix(.2,1.,smoothstep(dr*.72,dr*1.22,rq)),1.-.6*clamp(rel,0.,1.));
o=vec4(max(c,0.)*ct,1);}`;
const DOWN = `#version 300 es
precision highp float;uniform sampler2D img;uniform vec2 px,dir;out vec4 o;void main(){vec2 u=gl_FragCoord.xy*px;vec3 c=vec3(0);if(dir.x>0.){float W=0.;for(int i=-9;i<=9;i++){float w=exp(-float(i*i)*.03);c+=texture(img,u+vec2(float(i)*dir.x,0)).rgb*w;W+=w;}c/=W;}else{vec2 e=px*.5;c=(texture(img,u+e*vec2(1,1)).rgb+texture(img,u+e*vec2(-1,1)).rgb+texture(img,u+e*vec2(1,-1)).rgb+texture(img,u-e).rgb)*.25;c=min(c,vec3(24.));}o=vec4(c,1);}`;
const COMP = COMMON + `uniform sampler2D pts,b0,b1,b2,an;uniform vec3 pG,pP,pS,pK,pI,sun;uniform float calm,hot,rel,ct;uniform vec2 nm;out vec4 o;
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
float fl=sh.x*smoothstep(.004,-.004,rd.y);if(ct>.995)c=vec3(0);else
if(fl>.01){vec3 g=rd;float t=1.2/max(.004,-rd.y);vec2 p=ro.xz+rd.xz*t;float r=length(p);float w=(vn(p*1.7+T*.35)-.5)*.16+sin(r*4.4-T*5.)*.05*B.x;g.y=-g.y+w*smoothstep(26.,2.,t);g.x+=w*.35;vec3 m=sky(normalize(g),1.);c=mix(sky(rd,0.),m*(.2+.42*exp(rd.y*7.)),fl);}else c=sky(rd,0.);c*=1.-ct;
float ca=.0009+.0035*kick*B.x;vec2 e=(uv-.5)*ca;vec3 P=vec3(texture(pts,uv+e).r,texture(pts,uv).g,texture(pts,uv-e).b);
vec3 g1=tent(b1,uv),G=tent(b0,uv)*.3+g1*.34+tent(b2,uv)*.5;
// 目の順応：粒が密なところほど絞る。折り目の線が白く潰れずに残る
float dn=dot(g1,vec3(.3,.5,.2))*(1.-.45*ct);P/=1.+dn*4.5;G/=1.+dn*4.;vec3 S=texture(an,uv).rgb;
c+=P+G*(.75+.35*kick)+S*S*vec3(.5,.62,1.)*.35;
vec2 v=uv-.5;c*=1.-dot(v,v)*.75;float m=max(c.r,max(c.g,c.b))+1e-4;c*=(1.-exp(-m*1.3))/m;c=mix(c,vec3(dot(c,vec3(.25,.6,.15))),smoothstep(2.5,9.,m)*.3);c=pow(c,vec3(.88));
c+=(h1(f+fract(T)*61.)-.5)/200.;o=vec4(c,1);}`;

export class Flock {
  constructor(V, mk, vs) {
    const g = this.g = V.g; this.V = V; this.P = { pts: mk(VERT, FRAG), down: mk(vs, DOWN), comp: mk(vs, COMP), city: mk(vs, CITY) }; this.vao = g.createVertexArray(); this.n = 1; this.rel = 0; this.hits = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, t: 9, w: 0, c: [1, 1, 1] })); this.hi = 0;
    this.N = 160; this.wt = g.createTexture(); this.put(new Float32Array(this.N * this.N * 4)); this.word = null; this.tx = 0; this.at = [0, 0, 1];
  }
  put(a) { const g = this.g; g.activeTexture(g.TEXTURE5); g.bindTexture(g.TEXTURE_2D, this.wt); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, this.N, this.N, 0, g.RGBA, g.FLOAT, a); for (const k of ['MIN', 'MAG']) g.texParameteri(g.TEXTURE_2D, g[`TEXTURE_${k}_FILTER`], g.NEAREST) }
  size() { const V = this.V, w = V.out.width, h = V.out.height; if (this.w == w && this.h == h) return; V.drop(this.A, ...(this.b || []), this.an, this.Y); this.Y = null; this.w = w; this.h = h; const t = k => V.tex(Math.max(2, w / k | 0), Math.max(2, h / k | 0), 1); this.A = t(1); this.b = [t(3), t(9), t(27)]; this.an = t(9); this.word = null; this.tx = 0 }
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
  // C：vj.js がいつも使っている値。s：音と人の値
  draw(dt, s, C, to) {
    const V = this.V, g = this.g, W = V.out.width, H = V.out.height, U = Math.min(W, H) / 1080, E = (k, v, r) => this[k] += (v - this[k]) * Math.min(1, dt * r); this.size();
    const want = s.idle ? .34 + .2 * Math.sin(C.T * .5) : Math.abs(s.rate) > .02 || s.hand ? .06 : s.hot ? 1.15 : Math.min(1.05, .16 + (s.heat || 0) * .7 + s.bands[0] * .38 + s.bands[2] * .2 - s.calm * .1); E('rel', want, want < this.rel ? (s.hand ? 5 : 1.3) : 1.1);
    if (this.word) { const w = this.word; w.t += dt; const k = w.t < w.hold ? Math.min(1, w.t / .42) : Math.max(0, 1 - (w.t - w.hold) / .7); this.tx = k; if (w.t > w.hold + .7) { this.word = null; this.tx = 0 } }
    const n = Math.round((Math.min(W, H) < 700 ? 90000 : 190000) * this.n), base = { ...C, R: [W, H], sf: this.at.slice(0, 2), nm: V.nm };
    for (const h of this.hits) h.t += dt; g.bindVertexArray(this.vao); g.bindFramebuffer(g.FRAMEBUFFER, this.A.f); g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); const Y = this.town(dt, s, C, base); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); g.bindVertexArray(this.vao); g.bindFramebuffer(g.FRAMEBUFFER, this.A.f); g.viewport(0, 0, W, H);
    const p = this.P.pts; g.useProgram(p); V.bind(1, V.wt); V.bind(5, this.wt); V.uni(p, { ...base, rel: this.rel, share: s.mix, thin: C.thin, size: V.dock ? 2.1 : 1.45, gain: .55 * Math.min(1.7, 190000 / n) ** .6 * Math.min(1.35, 1.1 / Math.sqrt(U * 1.2)), zf: s.zf, rate: s.idle ? .3 : s.rate, tx: this.tx, nd: C.nd, gd: C.gd, tk: C.tk, ...Y, line: 0, flip: 0 }); V.int(p, { wav: 1, words: 5, stride: 1 });
    const L = k => p.u[k] ??= g.getUniformLocation(p, k); g.uniform4fv(L('hit'), this.hits.flatMap(h => [h.x, h.y, h.t, h.w])); g.uniform3fv(L('hc'), this.hits.flatMap(h => h.c)); g.drawArrays(g.POINTS, 0, n);
    if (C.sh[0] > .02 && Y.ct < .5) { V.uni(p, { flip: 1 }); g.drawArrays(g.POINTS, 0, n * .55 | 0); V.uni(p, { flip: 0 }) } V.uni(p, { line: 1 }); g.drawArrays(g.LINES, 0, (n * .55 | 0) & ~1);
    g.disable(g.BLEND); g.bindVertexArray(null); const d = this.P.down, step = (a, b, x = 0) => { V.pass(d, b); V.bind(0, a.t); V.uni(d, { px: [1 / b.w, 1 / b.h], dir: [x, 0] }); V.int(d, { img: 0 }); g.drawArrays(g.TRIANGLES, 0, 3) }; step(this.A, this.b[0]); step(this.b[0], this.b[1]); step(this.b[1], this.b[2]); step(this.b[1], this.an, 1 / this.an.w * 1.5);
    const q = this.P.comp; V.pass(q, to); [this.A, this.b[0], this.b[1], this.b[2], this.an].forEach((t, i) => V.bind([0, 6, 7, 8, 9][i], t.t)); V.bind(1, V.wt); V.uni(q, { ...base, calm: s.calm, hot: s.hot ? 1 : 0, rel: this.rel, ct: Y.ct }); V.int(q, { pts: 0, wav: 1, b0: 6, b1: 7, b2: 8, an: 9 }); g.drawArrays(g.TRIANGLES, 0, 3); g.activeTexture(g.TEXTURE0);
  }
}
