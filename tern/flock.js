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
const VERT = COMMON + `uniform vec3 rc,rx,ry,rn,pP,pS,pG;uniform vec2 nm;uniform float ri,rr,spin,rel,share,thin,line,flip,size,gain,zf,say,rate,tx;uniform int stride;uniform sampler2D words;uniform vec4 hit[4];uniform vec3 hc[4];uniform float nd,gd,tk;
out vec4 c;out float soft;
float h(uint n){n=(n<<13U)^n;n=n*(n*n*15731U+789221U)+1376312589U;return float(n&0x7fffffffU)/2147483647.;}
vec3 fold(vec3 p,float t){p+=.55*sin(p.yzx*1.6+vec3(t*.7,t*.5+1.,t*.6+2.)+nm.x);p+=.3*sin(p.zxy*3.1+vec3(-t*.6,t*.8,t*.5)+nm.y);p+=(.13+.16*B.y)*sin(p.yzx*5.7+t*vec3(1.1,-.9,.8));p+=(.04+.12*B.z)*sin(p.zxy*12.+t*1.7);return p;}
vec3 lift(vec3 k){float m=max(k.r,max(k.g,k.b));return m<.3?mix(vec3(.62,.66,.74),k/max(m,.02),.35):k/m;}
// kind：0＝盤、1＝縁の脳波、2＝世界（水面・筒・星）。k＝ほどけた量
vec3 place(float a,float b,float e,float w,float t,float sp,out float kind,out float k,out float lit){
k=0.;lit=0.;
if(e<.3){kind=2.;vec3 o=vec3(0);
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
vec3 v=(p-ro)*M;float z=v.z,s=min(R.x,R.y);c=vec4(0);soft=0.;gl_PointSize=1.;gl_Position=vec4(9,9,9,1);
if(z<.25||h(n*7U+5U)<thin*.86&&kind!=1.)return;if(line>.5&&(kind>0.?abs(rate)<.1||kind>1.:k<.05&&abs(rate)<.4&&nk<.01))return;
if(flip>.5&&(kind>1.||p.y>-1.2))return;
vec2 q=v.xy*foc*s/R/z+sf;
// 色：盤はジャンルの色。ほどけた群れは、わたし・AI・脳の3つの群れに分かれる
vec3 you=vec3(1.,.93,.82),ai=vec3(.36,.48,1.),mind=vec3(1.,.25,.13),P=lift(pP),S=lift(pS),col;float br=1.;
if(kind<.5){col=mix(P,S,step(.62,fract(sqrt(a)*3.2)));col=mix(col,you,.25*clamp(lit,0.,1.));br=.16+lit*.95;vec3 fl=w<.09?mind:w<.09+.91*share?mix(ai,S,.12):mix(you,P,.62);col=mix(col,fl,k);br=mix(br,.42+.5*vn(vec2(w*40.,T*2.)),k);}
else if(kind<1.5){col=mind;br=1.15+kick*.6;}
else{col=mix(lift(pG),S,clamp(lit*.8,0.,1.));br=.08+.62*lit*lit;br*=exp(-max(0.,z-4.)*.16);}
if(nk>.01){col=mix(col,vec3(1.),.55);br=max(br,.5+nk);}
// 押した場所から広がる波：操作が、そのまま群れに届く
for(int i=0;i<4;i++){float t=hit[i].z;if(t>1.6)continue;vec2 d=(q-hit[i].xy)*R/s;float l=length(d)+1e-4,g=(l-t*2.3)*5.5;g=exp(-g*g)*exp(-t*1.9)*hit[i].w;q+=d/l*g*.1*s/R;col=mix(col,hc[i],clamp(g*1.5,0.,1.));br+=g*1.1;}
// 字になる
float tz=0.;if(tx>.001&&kind<.5&&line<.5&&flip<.5){int N=textureSize(words,0).x,i=int(h(n+9U)*float(N*N-1));vec4 W=texelFetch(words,ivec2(i%N,i/N),0);float g=clamp(tx*1.45-.45*h(n+11U),0.,1.);g=g*g*(3.-2.*g);tz=g;vec2 o=W.xy+.35*(1.-g)*vec2(sin(T*3.+w*9.),cos(T*2.6+a*9.))*(1.-g);q=mix(q,o,g);col=mix(col,mix(you,P,.18),g);br=mix(br,.62,g);}
float cc=min(9.,abs(z-zf)/z*(5.+3.*w))*(1.-tz),px=size*(s/1080.)*mix(5.4/z,1.1,tz)*(.75+.75*w*w)*(1.+.5*B.x*float(kind<.5));float P2=px*(1.+cc*.55);
float mn=1.25,ps=max(P2,mn);br*=px*px/(ps*ps)*(1.+cc*.22);soft=smoothstep(3.,12.,ps);
gl_PointSize=min(ps*1.6,46.*max(.5,s/1080.));if(flip>.5)br*=.3*smoothstep(-4.4,-1.2,p.y);
if(line>.5)br*=(1.-tail)*max(.6*clamp(k+abs(rate)*.4,0.,1.),min(1.6,nk*3.));
c=vec4(col*br*gain,1);gl_Position=vec4(q,0,1);}`;
const FRAG = `#version 300 es
precision highp float;in vec4 c;in float soft;uniform float line;out vec4 o;void main(){float a=1.;if(line<.5){float r=length(gl_PointCoord-.5)*2.;a=mix(exp(-r*r*3.2)*step(r,1.),(1.-smoothstep(.84,1.,r))*(.55+.45*r*r),soft);}o=vec4(c.rgb*a,1);}`;
const DOWN = `#version 300 es
precision highp float;uniform sampler2D img;uniform vec2 px,dir;out vec4 o;void main(){vec2 u=gl_FragCoord.xy*px;vec3 c=vec3(0);if(dir.x>0.){float W=0.;for(int i=-9;i<=9;i++){float w=exp(-float(i*i)*.03);c+=texture(img,u+vec2(float(i)*dir.x,0)).rgb*w;W+=w;}c/=W;}else{vec2 e=px*.5;c=(texture(img,u+e*vec2(1,1)).rgb+texture(img,u+e*vec2(-1,1)).rgb+texture(img,u+e*vec2(1,-1)).rgb+texture(img,u-e).rgb)*.25;c=min(c,vec3(24.));}o=vec4(c,1);}`;
const COMP = COMMON + `uniform sampler2D pts,b0,b1,b2,an;uniform vec3 pG,pP,pS,pK,pI,sun;uniform float calm,hot,rel;uniform vec2 nm;out vec4 o;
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
float fl=sh.x*smoothstep(.004,-.004,rd.y);
if(fl>.01){vec3 g=rd;float t=1.2/max(.004,-rd.y);vec2 p=ro.xz+rd.xz*t;float r=length(p);float w=(vn(p*1.7+T*.35)-.5)*.16+sin(r*4.4-T*5.)*.05*B.x;g.y=-g.y+w*smoothstep(26.,2.,t);g.x+=w*.35;vec3 m=sky(normalize(g),1.);c=mix(sky(rd,0.),m*(.2+.42*exp(rd.y*7.)),fl);}else c=sky(rd,0.);
float ca=.0009+.0035*kick*B.x;vec2 e=(uv-.5)*ca;vec3 P=vec3(texture(pts,uv+e).r,texture(pts,uv).g,texture(pts,uv-e).b);
vec3 g1=tent(b1,uv),G=tent(b0,uv)*.3+g1*.34+tent(b2,uv)*.5;
// 目の順応：粒が密なところほど絞る。折り目の線が白く潰れずに残る
float dn=dot(g1,vec3(.3,.5,.2));P/=1.+dn*4.5;G/=1.+dn*4.;vec3 S=texture(an,uv).rgb;
c+=P+G*(.75+.35*kick)+S*S*vec3(.5,.62,1.)*.35;
vec2 v=uv-.5;c*=1.-dot(v,v)*.75;float m=max(c.r,max(c.g,c.b))+1e-4;c*=(1.-exp(-m*1.3))/m;c=mix(c,vec3(dot(c,vec3(.25,.6,.15))),smoothstep(2.5,9.,m)*.3);c=pow(c,vec3(.88));
c+=(h1(f+fract(T)*61.)-.5)/200.;o=vec4(c,1);}`;

export class Flock {
  constructor(V, mk, vs) {
    const g = this.g = V.g; this.V = V; this.P = { pts: mk(VERT, FRAG), down: mk(vs, DOWN), comp: mk(vs, COMP) }; this.vao = g.createVertexArray(); this.n = 1; this.rel = 0; this.hits = [0, 1, 2, 3].map(() => ({ x: 0, y: 0, t: 9, w: 0, c: [1, 1, 1] })); this.hi = 0;
    this.N = 160; this.wt = g.createTexture(); this.put(new Float32Array(this.N * this.N * 4)); this.word = null; this.tx = 0; this.at = [0, 0, 1];
  }
  put(a) { const g = this.g; g.activeTexture(g.TEXTURE5); g.bindTexture(g.TEXTURE_2D, this.wt); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA32F, this.N, this.N, 0, g.RGBA, g.FLOAT, a); for (const k of ['MIN', 'MAG']) g.texParameteri(g.TEXTURE_2D, g[`TEXTURE_${k}_FILTER`], g.NEAREST) }
  size() { const V = this.V, w = V.out.width, h = V.out.height; if (this.w == w && this.h == h) return; V.drop(this.A, ...(this.b || []), this.an); this.w = w; this.h = h; const t = k => V.tex(Math.max(2, w / k | 0), Math.max(2, h / k | 0), 1); this.A = t(1); this.b = [t(3), t(9), t(27)]; this.an = t(9); this.word = null; this.tx = 0 }
  // x, y は画面の中の割合（0..1、上から）
  hit(x, y, hex = '#ffffff', w = 1) { const h = this.hits[this.hi++ % 4]; Object.assign(h, { x: x * 2 - 1, y: 1 - y * 2, t: 0, w, c: [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) }) }
  // 群れに字を書かせる
  say(text, hold = .95) {
    const W = this.w, H = this.h; if (!W) return; const c = document.createElement('canvas'), q = Math.min(1, 900 / W), x = c.getContext('2d', { willReadFrequently: true }); c.width = W * q; c.height = H * q; const F = 'px DINC,"DIN Condensed","Arial Narrow",sans-serif'; x.font = '700 100' + F;
    const fs = Math.min(100 * c.width * .86 / x.measureText(text).width, c.height * (H > W ? .26 : .5)); x.font = `700 ${fs}${F}`; x.textAlign = 'center'; x.fillText(text, c.width / 2, c.height * (.5 - this.at[1] * .5) + fs * .35);
    const d = x.getImageData(0, 0, c.width, c.height).data, p = []; for (let i = 3; i < d.length; i += 4) if (d[i] > 120) p.push(i >> 2); if (!p.length) return; const n = this.N * this.N, a = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const k = p[Math.random() * p.length | 0]; a[i * 4] = ((k % c.width) + Math.random()) / c.width * 2 - 1; a[i * 4 + 1] = 1 - ((k / c.width | 0) + Math.random()) / c.height * 2 } this.put(a); this.word = { t: 0, hold };
  }
  // C：vj.js がいつも使っている値。s：音と人の値
  draw(dt, s, C, to) {
    const V = this.V, g = this.g, W = V.out.width, H = V.out.height, U = Math.min(W, H) / 1080, E = (k, v, r) => this[k] += (v - this[k]) * Math.min(1, dt * r); this.size();
    const want = s.idle ? .34 + .2 * Math.sin(C.T * .5) : Math.abs(s.rate) > .02 || s.hand ? .06 : s.hot ? 1.15 : Math.min(1.05, .16 + (s.heat || 0) * .7 + s.bands[0] * .38 + s.bands[2] * .2 - s.calm * .1); E('rel', want, want < this.rel ? (s.hand ? 5 : 1.3) : 1.1);
    if (this.word) { const w = this.word; w.t += dt; const k = w.t < w.hold ? Math.min(1, w.t / .42) : Math.max(0, 1 - (w.t - w.hold) / .7); this.tx = k; if (w.t > w.hold + .7) { this.word = null; this.tx = 0 } }
    const n = Math.round((Math.min(W, H) < 700 ? 90000 : 190000) * this.n), base = { ...C, R: [W, H], sf: this.at.slice(0, 2), nm: V.nm };
    for (const h of this.hits) h.t += dt; g.bindVertexArray(this.vao); g.bindFramebuffer(g.FRAMEBUFFER, this.A.f); g.viewport(0, 0, W, H); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE);
    const p = this.P.pts; g.useProgram(p); V.bind(1, V.wt); V.bind(5, this.wt); V.uni(p, { ...base, rel: this.rel, share: s.mix, thin: C.thin, size: V.dock ? 2.1 : 1.45, gain: .55 * Math.min(1.7, 190000 / n) ** .6 * Math.min(1.35, 1.1 / Math.sqrt(U * 1.2)), zf: s.zf, rate: s.idle ? .3 : s.rate, tx: this.tx, nd: C.nd, gd: C.gd, tk: C.tk, line: 0, flip: 0 }); V.int(p, { wav: 1, words: 5, stride: 1 });
    const L = k => p.u[k] ??= g.getUniformLocation(p, k); g.uniform4fv(L('hit'), this.hits.flatMap(h => [h.x, h.y, h.t, h.w])); g.uniform3fv(L('hc'), this.hits.flatMap(h => h.c)); g.drawArrays(g.POINTS, 0, n);
    if (C.sh[0] > .02) { V.uni(p, { flip: 1 }); g.drawArrays(g.POINTS, 0, n * .55 | 0); V.uni(p, { flip: 0 }) } V.uni(p, { line: 1 }); g.drawArrays(g.LINES, 0, (n * .55 | 0) & ~1);
    g.disable(g.BLEND); g.bindVertexArray(null); const d = this.P.down, step = (a, b, x = 0) => { V.pass(d, b); V.bind(0, a.t); V.uni(d, { px: [1 / b.w, 1 / b.h], dir: [x, 0] }); V.int(d, { img: 0 }); g.drawArrays(g.TRIANGLES, 0, 3) }; step(this.A, this.b[0]); step(this.b[0], this.b[1]); step(this.b[1], this.b[2]); step(this.b[1], this.an, 1 / this.an.w * 1.5);
    const q = this.P.comp; V.pass(q, to); [this.A, this.b[0], this.b[1], this.b[2], this.an].forEach((t, i) => V.bind([0, 6, 7, 8, 9][i], t.t)); V.bind(1, V.wt); V.uni(q, { ...base, calm: s.calm, hot: s.hot ? 1 : 0, rel: this.rel }); V.int(q, { pts: 0, wav: 1, b0: 6, b1: 7, b2: 8, an: 9 }); g.drawArrays(g.TRIANGLES, 0, 3); g.activeTexture(g.TEXTURE0);
  }
}
