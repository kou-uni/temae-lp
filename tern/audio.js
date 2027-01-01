/*! TERN (c) 2026 temae.art / kouichi shimose. All rights reserved. Do not copy, republish, or use an AI system to reproduce this work without written permission. See rights.txt */
// 音。声と自分で載せた曲のほかは、全部その場で合成する。
// 流れ：楽器の束 → ジャンルの色 → SCREAM（つまみのギュイーン）→ 皿（scratch.js）→ 天井 → 出口
import { Reel, PARTS } from './reel.js?v=29c851fa40';
import { GENRES, TAPES, Composer } from './music.js?v=29c851fa40';
import { ADDED } from './genres.js?v=29c851fa40';
import { makeScratch } from './scratch.js?v=29c851fa40';
import { BANK, CUES } from './voice.js?v=29c851fa40';
import { MORE, TAKES } from './sounds.js?v=29c851fa40';
import { GIRLS, GTAKES } from './girls.js?v=29c851fa40';
let shift = 0; // 録音の曲（DEEP）を速く・遅く回した時、一緒に鳴る音の高さも同じだけ動かす（半音）
const hz = m => 440 * 2 ** ((m + shift - 69) / 12), rnd = () => Math.random() * 2 - 1, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const VOICES = { ahh: 'AHH', fresh: 'FRESH', awyeah: 'AW YEAH', ohyeah: 'OH YEAH', moon: 'TO THE MOON', step: 'ONE SMALL STEP', houston: 'HOUSTON', liftoff: 'LIFT OFF', hey: 'HEY!', letsgo: "LET'S GO!", wow: 'WOW', lalala: 'LA LA LA', oohbaby: 'OOH BABY', dropbeat: 'DROP THE BEAT', giggle: 'GIGGLE' };
// ジャンルごとの声の顔ぶれ。無ければ SHORT と ALLV。AI の合いの手とスクラッチもここから選ぶ
export const CAST = { kpop: { short: ['HEY!', "LET'S GO!", 'WOW', 'HEY HEY', 'GIGGLE'], all: Object.keys(GTAKES) } };
// 声の引き出し。short＝合いの手に向く短い声、ALLV＝全部
export const SHORT = ['AHH', 'FRESH', 'OH YEAH', 'YEAH', 'HEY', 'YO', 'YO, LOW', 'WOOH', "LET'S GO", 'TURN IT UP'], ALLV = [...SHORT, 'AW YEAH', 'DROP THE BASS', 'IN THE MIX', 'WELCOME TO RAVE', 'LOOO', 'CHOIR', 'TO THE MOON', 'ONE SMALL STEP', 'HOUSTON', 'LIFT OFF'];
// 声の鳴らし方。同じ声でも、毎回ちがう出方をする
export const CUTS = ['BABY', 'CHIRP', 'FLARE', 'TRANSFORM', 'TEAR', 'SCRIBBLE'];   // こすり方
export const ARTS = ['STRAIGHT', 'STUTTER', 'CHOPPED', 'LOW', 'HIGH', 'BACKWARDS', 'CHOIR', 'ECHO', 'GATED', 'SUNG', 'BUILD UP', 'ANSWER'];
const dice = a => a[Math.random() * a.length | 0];

// ── 太鼓は、鳴らす前に1打ずつ波形を描いておく
const SR = 44100;
const draw = (d, f) => { const a = new Float32Array(SR * d | 0); for (let i = 0; i < a.length; i++) a[i] = f(i / SR, i) * Math.min(1, (a.length - i) / 200); return a };
const lpf = c => { let y = 0; const k = 1 - Math.exp(-6.283 * c / SR); return x => y += (x - y) * k }, hpf = c => { const l = lpf(c); return x => x - l(x) };
const kick = (f0, f1, tp, ta, click, drive) => { let p = 0; const n = Math.tanh(drive); return draw(ta * 4.5, t => { p += (f1 + (f0 - f1) * Math.exp(-t / tp)) / SR * 6.283; return Math.tanh((Math.sin(p) * Math.exp(-t / ta) + (t < .004 ? click * rnd() : 0)) * drive) / n }) };
const snare = (f, td, nd, tone, cut, drive = 1.4) => { const h = hpf(cut), l = lpf(9000); return draw(nd * 5, t => Math.tanh((tone * (Math.sin(6.283 * f * t) + .6 * Math.sin(6.283 * f * 1.83 * t)) * Math.exp(-t / td) + l(h(rnd())) * 1.3 * Math.exp(-t / nd)) * drive) * .8) };
const metal = (d, decay, base, cut, air = .5) => { const h = hpf(cut), F = [2, 3, 4.16, 5.43, 6.79, 8.21].map(x => x * base); return draw(d, t => h(F.reduce((s, f) => s + (Math.sin(6.283 * f * t) > 0 ? 1 : -1), 0) / 6 * (1 - air) + rnd() * air) * Math.exp(-t / decay)) };
const ping = (fs, ta, drop = 0, noise = 0) => draw(ta * 6, t => (fs.reduce((s, f) => s + Math.sin(6.283 * f * (t + drop * .01 * (1 - Math.exp(-t / .01)))), 0) / fs.length + (t < .004 ? noise * rnd() : 0)) * Math.exp(-t / ta));
const clap = () => { const l = lpf(5200), h = hpf(800); return draw(.4, t => l(h(rnd())) * 1.7 * ((t < .03 ? Math.exp(-(t % .0105) / .004) : 0) + (t > .024 ? Math.exp(-(t - .024) / .07) * .8 : 0))) };
const brush = () => { const l = lpf(6000), h = hpf(1400); return draw(.32, t => l(h(rnd())) * Math.min(1, t / .018) * Math.exp(-t / .075) * 1.5) };
const soft = (a, c, bits = 0, keep = 1) => { const l = lpf(c); let v = 0; for (let i = 0; i < a.length; i++) { a[i] = l(a[i]); if (bits) { if (i % keep == 0) v = Math.round(a[i] * bits) / bits; a[i] = v } } return a };
const mix = (...L) => { const a = new Float32Array(Math.max(...L.map(([x, , d = 0]) => x.length + d * SR | 0))); for (const [x, g, d = 0] of L) { const o = d * SR | 0; for (let i = 0; i < x.length; i++) a[i + o] += x[i] * g } return a };
// 「かっ」：木の縁を打つ硬い芯、太鼓の胴、手拍子の空気、の3つを重ねる
const crack = () => { const a = mix([ping([2150, 1480, 940], .021, 0, 1), 1.9], [snare(208, .05, .05, .55, 1300, 1.6), .55], [clap(), .34, .003]); for (let i = 0; i < a.length; i++) a[i] = Math.tanh(a[i] * 1.7) * .95; return a };
const COMMON = () => ({ open: metal(.5, .13, 42, 6500), crash: metal(2, .55, 37, 4200, .75), ride: metal(1.1, .34, 51, 6200, .22), pedal: metal(.12, .02, 44, 5000), rim: ping([1720, 480], .011, 0, .5), clap: clap(), tom: ping([98], .16, 5, .2), conga: ping([210, 224], .075, 3, .4), block: ping([920, 1460], .022, 0, .2), bell: draw(.5, t => (Math.sign(Math.sin(6.283 * 562 * t)) + Math.sign(Math.sin(6.283 * 845 * t))) * .28 * Math.exp(-t / .09)) });
const KITS = {
  west: () => ({ kick: soft(kick(168, 46, .034, .25, .6, 2.5), 4200), snare: mix([snare(192, .075, .12, .8, 900, 2), .72], [clap(), .62, .004]), hat: metal(.08, .018, 43, 7200) }),
  boom: () => ({ kick: soft(kick(150, 49, .028, .17, .7, 2.6), 5200, 90, 2), snare: soft(snare(186, .07, .085, .75, 900, 2.2), 7800, 70, 2), hat: soft(metal(.09, .021, 41, 6000), 9500, 60, 2) }),
  brush: () => ({ kick: soft(kick(88, 54, .02, .13, .06, 1), 900), snare: brush(), hat: metal(.08, .016, 44, 7000) }),
  hard: () => ({ kick: kick(260, 52, .018, .12, 1, 5), snare: snare(232, .05, .07, .9, 1500, 3), hat: metal(.07, .016, 46, 8000) }),
  live: () => ({ kick: soft(kick(125, 62, .018, .11, .5, 1.7), 4500), snare: snare(212, .06, .1, .8, 1100, 1.6), hat: metal(.11, .028, 40, 6500) }),
  dub: () => ({ kick: soft(kick(96, 46, .03, .24, .15, 1.8), 2200), snare: snare(178, .09, .11, .9, 700), hat: soft(metal(.08, .02, 39, 6000), 8000) }),
  dust: () => ({ kick: soft(kick(98, 50, .03, .17, .06, 1.5), 1100), snare: soft(crack(), 8200, 110, 2), hat: soft(metal(.06, .014, 40, 5600), 6200) }),
  nine: () => ({ kick: kick(240, 50, .02, .2, .8, 2.6), snare: snare(205, .05, .1, .7, 1500, 1.9), hat: metal(.07, .014, 45, 8600), open: metal(.42, .1, 45, 7600), tom: ping([88, 132], .15, 6, .25) }),
  dry: () => ({ kick: soft(kick(118, 58, .016, .09, .7, 2), 5200), snare: snare(232, .045, .055, .85, 1400, 1.8), hat: metal(.06, .013, 44, 7600), open: metal(.22, .05, 44, 7000), rim: ping([1500, 410], .012, 0, .7) }),
  machine: () => ({ kick: kick(225, 47, .026, .22, .5, 2.4), snare: snare(200, .05, .1, .6, 1300), hat: metal(.07, .017, 43, 8000) }),
};
const GAIN = { kick: .946, snare: .617, clap: .5448, hat: .2606, open: .2376, ride: .2986, crash: .28, pedal: .2, rim: .5, tom: .5944, conga: .4976, block: .32, bell: .2979 };
// 雨の下地。[録音, 左右, 響き, 押す RAIN での量]。長さが8・7・10・9秒と違うので、重なり方がいつも変わる
const BEDS = [['SOFT', 0, .06, .8], ['STEADY', .15, .04, 1], ['EAVES', -.45, .2, .9], ['CLOTH', .5, .2, .8]], PLIPS = ['PLIP1', 'PLIP2', 'PLIP2', 'PLIP3', 'PLIP4', 'PLIP5', 'PLIP6', 'PLIP7', 'PLIP8'];
// LO-FI は本物の録音で鳴らす。太鼓は [録音, 量]、鍵盤は [録音, 録った高さ, ここまで受け持つ]。裏拍の「かっ」は RIM_B＝縁だけ（本人が選んだ）。RIM_A＝スネアのリムショット、RIM_C＝やわらかいスネアは聴き比べ用
// 「かっ」の乾かし方：[そのまま鳴らす秒, そのあと消える速さ, 下を切る高さ, 部屋の響き, 音量]
const DRY = [.0176, .034, 277, .048, 1.07];
const REAL = { kick: 'KICK', snare: 'RIM_B', hat: 'HAT', open: 'OPEN', rim: 'RIM_B', ghost: 'GHOST' }, EP = [['EP2', 57, 63], ['EP3', 69.02, 127]], PIANO = [['PN0', 67.76, 69], ['PN1', 71.8, 75], ['PN2', 79.83, 81], ['PN3', 83.85, 85], ['PN4', 87.83, 127]];
// ジャンルごとに、どの太鼓を前に出すか
const LOUD = { lofi: { snare: 3.5, ghost: 1, hat: .34, open: .24, rim: 1.2, kick: 1.75 }, hiphop: { kick: 1.08, snare: 1.05 } };
// ジャンルごとの部屋：残響、やまびこの長さ（16分）、上の開き、音量のならし
const ROOM = { hiphop: [.13, 3, 15000, .82], jazz: [.3, 2, 15000, 1.6], paranoia: [.16, 3, 17000, .56], lofi: [.26, 4, 9200, 1.2], origin: [.3, 3, 17000, .62], acid: [.14, 3, 17000, .6], funk: [.07, 3, 14000, 1], deep: [.16, 3, 18000, 1.25] };

const WASH = { lofi: .42, jazz: .3, funk: .5, deep: .5 };
for (const g in ADDED) { ROOM[g] = ADDED[g].room; WASH[g] = ADDED[g].wash }
// 録音の胴鳴りと尾を落として、叩いた瞬間だけを残す
const parch = (x, sr, [hold, tau, lo, , vol]) => { const a = 1 / (1 + 2 * Math.PI * lo / sr); for (let k = 0; k < 2; k++) { let y = 0, p = 0; for (let i = 0; i < x.length; i++) { const v = x[i]; y = a * (y + v - p); p = v; x[i] = y } } let pk = 1e-6; for (let i = 0; i < x.length; i++) { const t = i / sr - .0015 - hold; if (t > 0) x[i] *= Math.exp(-t / tau); pk = Math.max(pk, Math.abs(x[i])) } for (let i = 0; i < x.length; i++) x[i] *= .85 * vol / pk };
export class Sound {
  constructor() {
    this.you = { drums: true, bass: true, keys: true, lead: true }; this.ai = { horns: false, strings: false, perc: false, voice: false };
    this.comp = new Composer(); this.step = 0; this.bar = -1; this.pitch = 1; this.breath = 0; this.todo = []; this.songs = []; this.q = [];
    this.thin = -1; this.dub = -1; this.half = -1; this.cut = false; this.mute = -1; this.heartUntil = -1; this.hot = -1; this.fillBar = -1;
    this.onBar = this.onStep = () => {}; this.brain = () => ({ note: 4, focus: .3, calm: .5, pulse: 0 }); this.air = { temp: 20, hum: 50 }; this.day = .5; this.running = false; this.bpm = GENRES.hiphop.bpm; this.wax = null; this.own = null; this.held = {}; this.v = { filter: .5, echo: 0, crush: 0, melt: .5, volume: .8, hands: .5, nature: .5, secret: .6 }; this.solo = -1;
  }
  get g() { return this.comp.g } get st() { return 15 / this.bpm }
  async init(ctx) {
    const C = this.c = ctx || new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }), g = v => { const n = C.createGain(); n.gain.value = v; return n };
    this.G = g; this.noise = C.createBuffer(1, C.sampleRate * 2, C.sampleRate); const nd = this.noise.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = rnd();
    const B = this.b = {}; for (const [k, v] of Object.entries({ drums: .9, bass: .6568, keys: .8072, lead: .7466, horns: .6952, strings: .7568, perc: .7, voice: .9, vault: .6, mind: .5, nature: .5, fx: .8 })) B[k] = g(v);
    this.youG = g(1); this.aiG = g(.7); this.duck = g(1); this.duck2 = g(1); this.pre = g(.8); this.tone = this.filt('lowpass', 18000, .4, null);
    B.drums.connect(this.youG); for (const k of ['bass', 'keys', 'lead']) B[k].connect(this.duck); this.duck.connect(this.youG);
    for (const k of ['horns', 'strings', 'perc', 'voice']) B[k].connect(this.duck2); this.duck2.connect(this.aiG);
    // 揺れるテープ（lofi）
    this.wow = C.createDelay(.1); this.wow.delayTime.value = .012; this.wowG = g(0); const lfo = C.createOscillator(); lfo.frequency.value = .55; lfo.connect(this.wowG).connect(this.wow.delayTime); lfo.start();
    this.youG.connect(this.tone); this.aiG.connect(this.tone); this.tone.connect(this.wow).connect(this.pre); for (const k of ['vault', 'mind', 'nature', 'fx']) B[k].connect(this.pre);
    // 残響とやまびこ
    const len = C.sampleRate * 2.2 | 0, ir = C.createBuffer(2, len, C.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c), l = lpf(5200); for (let i = 0; i < len; i++) d[i] = l(rnd()) * (1 - i / len) ** 3.4 }
    this.rev = C.createConvolver(); this.rev.buffer = ir; this.revG = g(.3484); this.rev.connect(this.revG).connect(this.pre);
    this.dly = C.createDelay(2.5); this.dly.delayTime.value = .4; this.fb = g(.38); const df = this.filt('bandpass', 1297, .5, null); this.dly.connect(df).connect(this.fb).connect(this.dly); this.dg = g(.5); df.connect(this.dg).connect(this.pre); df.connect(this.rev);
    this.throw = g(0); this.pre0 = g(1); this.tone.connect(this.throw).connect(this.dly);
    // 階段の歪み（ORIGIN の低音：蛙の喉のようなデジタルの声）
    this.stair = C.createWaveShaper(); const cv = new Float32Array(2048); for (let i = 0; i < 2048; i++) cv[i] = Math.round(Math.sin((i / 1023.5 - 1) * 2.3) * 4.5) / 4.5; this.stair.curve = cv; this.stLp = this.filt('lowpass', 896, 5, null); const sg = g(.34); this.stair.connect(this.stLp).connect(sg).connect(B.bass);
    // 歪み（ACID の低音と、もう1台の線）
    const fuzz = (drive, lv, to) => { const w = C.createWaveShaper(), c = new Float32Array(1025), o = g(lv); for (let i = 0; i < 1025; i++) c[i] = Math.tanh((i / 512 - 1) * drive); w.curve = c; w.oversample = '2x'; w.connect(o).connect(to); return w }; this.fuzz = fuzz(3.2, .5, B.bass); this.fuzz2 = fuzz(2.4, .34, B.lead);
    // SCREAM：強い共鳴の低域／高域通過と、動かした速さで鳴く同じ高さの鋸
    this.lp = this.filt('lowpass', 20000, .7, null); this.hp = this.filt('highpass', 20, .7, null); this.pre.connect(this.lp).connect(this.hp); this.scr = null;
    this.cry = C.createOscillator(); this.cry.type = 'sawtooth'; this.cry.frequency.value = 400; this.cryF = this.filt('bandpass', 400, 5, null); this.cryG = g(0); this.cry.connect(this.cryF).connect(this.cryG); this.cry.start();
    await this.initScratch(); this.hp.connect(this.scr); this.cryG.connect(this.scr);
    const cp = C.createDynamicsCompressor(); cp.threshold.value = -16; cp.ratio.value = 3; cp.attack.value = .012; cp.release.value = .16;
    const lim = C.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .09;
    this.master = g(.8); const ls = this.filt('lowshelf', 110, .7, null), hs = this.filt('highshelf', 3782, .7, null); ls.gain.value = -3; hs.gain.value = 6; this.scr.connect(ls).connect(hs).connect(cp).connect(lim).connect(this.master); this.out = g(1); this.master.connect(this.out).connect(C.destination); // 録画・配信は master から、耳へは out から
    this.an = C.createAnalyser(); this.an.fftSize = 2048; this.an.smoothingTimeConstant = .7; this.master.connect(this.an); this.spec = new Uint8Array(1024); this.wave = new Float32Array(2048);
    // 風と、レコードのぷちぷち
    const loop = (buf, out) => { const s = C.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(out); s.start(); return s };
    this.windF = this.filt('bandpass', 480, 1.3, null); this.wind = g(0); loop(this.noise, this.windF); this.windF.connect(this.wind).connect(B.nature);
    const cr = C.createBuffer(1, C.sampleRate * 3.6 | 0, C.sampleRate), cd = cr.getChannelData(0); for (let i = 0; i < 34; i++) { const p = Math.random() * (cd.length - 300) | 0, a = .1 + Math.random() ** 3 * .9, d = 4 + Math.random() * 20; for (let j = 0; j < 300; j++) cd[p + j] += a * rnd() * Math.exp(-j / d) } for (let i = 0; i < cd.length; i++) cd[i] += rnd() * .008;
    this.dust = g(0); loop(cr, this.dust); this.dust.connect(this.pre);
    this.kits = {}; this.common = this.bufs(COMMON()); this.kit(this.g);
    try { const bin = atob(BANK), u = new Uint8Array(bin.length); for (let i = 0; i < u.length; i++) u[i] = bin.charCodeAt(i); this.bank = await C.decodeAudioData(u.buffer); this.pickWax('AHH') } catch { this.bank = null }
    this.girlsIn = (async () => { try { const s = atob(GIRLS), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); this.girls = await C.decodeAudioData(u.buffer) } catch { this.girls = null } })();
    this.moreIn = (async () => { try { const s = atob(MORE), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); this.more = await C.decodeAudioData(u.buffer); this.real(); this.shower = g(0); this.shower.connect(B.fx); this.rain = {}; for (const [n, side, wet, sh] of BEDS) { const w = C.createBuffer(1, TAKES[n][1] * this.more.sampleRate | 0, this.more.sampleRate), x = C.createStereoPanner(); w.copyToChannel(this.cue(n).subarray(0, w.length), 0); x.pan.value = side; loop(w, x); x.connect(this.rain[n] = g(0)).connect(B.nature); this.send(this.rain[n], this.rev, wet); this.send(x, this.shower, sh) } if (this.running) this.levels() } catch { this.more = null } })();
    this.look(0); this.levels();
  }
  // 声・水・雷のありか。[波形, 始まり, 長さ]
  take(n) { return CUES[n] && this.bank ? [this.bank, ...CUES[n]] : TAKES[n] && this.more ? [this.more, ...TAKES[n]] : GTAKES[n] && this.girls ? [this.girls, ...GTAKES[n]] : null }
  get short() { return CAST[this.g]?.short || SHORT } get lines() { return CAST[this.g]?.all || ALLV }
  // 切れ端を1つ鳴らす。from と len は秒、rate は速さ＝高さ
  bit(n, t, { rate = 1, from = 0, len = 9, g = .75, dly = 0, rv = 0, back = false, out = this.b.fx, hp = 120, pan = 0 } = {}) {
    if (pan) { const x = this.c.createStereoPanner(); x.pan.value = pan; x.connect(out); out = x }
    const T = this.take(n); if (!T) return 0; let [buf, a, l] = T; if (back) { const k = n + '<'; buf = (this.backs ||= {})[k] ||= (() => { const r = buf.sampleRate, s = buf.getChannelData(0).slice(a * r | 0, (a + l) * r | 0).reverse(), b = this.c.createBuffer(1, s.length, r); b.copyToChannel(s, 0); return b })(); a = 0 }
    len = Math.min(len, l - from); if (len <= .01) return 0; const s = this.c.createBufferSource(), d = len / rate, e = this.hold(t, .003, g, d - .012, .012, out); s.buffer = buf; s.playbackRate.value = rate; s.connect(this.filt('highpass', hp, .6, e)); if (dly) this.send(e, this.dly, dly); if (rv) this.send(e, this.rev, rv); s.start(t, a + from, len + .02); return d }
  // 声を、サイコロで決めた鳴らし方で出す
  // AI のスクラッチ：手の動き（どこからどこへ、何歩で）から波形を作り、拍にぴったり置く。返り値の v は1秒100点の皿の速さで、画面の皿と絵がこれに合わせて動く
  cutUp(n = dice(this.short), art = dice(CUTS), t = this.c?.currentTime + .004, steps = 8, g = .95) {
    const T = this.c && this.take(n); if (!T) return null; const x = this.cue(n), xr = T[0].sampleRate, R = this.c.sampleRate, st = this.st, N = Math.ceil((steps + 5) * st * R), b = this.c.createBuffer(1, N, R), y = b.getChannelData(0), v = new Float32Array(Math.ceil(N / R * 100) + 1);
    let a0 = 0, pk = 0; for (const s of x) pk = Math.max(pk, Math.abs(s)); while (a0 < x.length && Math.abs(x[a0]) < pk * .12) a0++; const len = x.length / xr, s0 = a0 / xr, D = Math.min(.3, (len - s0) * .7), M = [];
    // 1手＝[何歩目, 長さ, どこから, どこへ, つまみの切り方]
    const mv = { BABY: i => [[i, 1, 0, D * .7, 0], [i + 1, 1, D * .7, 0, 0]], CHIRP: i => [[i, 1, 0, D * .8, 'c'], [i + 1, 1, D * .8, 0, 'o']], FLARE: i => [[i, 1, 0, D, 2], [i + 1, 1, D, 0, 2]], TRANSFORM: i => [[i, 2, i % 4 ? D * 1.3 : 0, i % 4 ? 0 : D * 1.3, 4]], TEAR: i => [[i, 1, 0, D, 0], [i + 1, .5, D, D * .5, 0], [i + 1.5, .5, D * .5, 0, 0]], SCRIBBLE: i => [0, .5, 1, 1.5].map((q, j) => [i + q, .5, j % 2 ? D * .35 : 0, j % 2 ? 0 : D * .35, 0]) };
    const other = dice(CUTS.filter(c => c != art)); for (let i = 0; i < steps - 2; i += 2) M.push(...mv[steps > 8 && (i >> 2) % 2 ? other : art](i)); M.push([steps - 2, 1, 0, D, 'c'], [steps - 1, 1, D, 0, 0], [steps, 4.5, 0, 0, 'go']);   // 最後に手を離して、声を言い切る
    let f = 0; for (const [at, l, p0, p1, cut] of M) { const i0 = at * st * R | 0, n1 = Math.min(N - i0, l * st * R | 0); let q0 = p0; for (let i = 0; i < n1; i++) {
      const u = i / n1, go = cut == 'go', p = go ? i / R : p0 + (p1 - p0) * (1 - Math.cos(Math.PI * u)) / 2, w = (p - q0) * R, k = (s0 + p) * xr, j = k | 0; q0 = p; if (!(i % 64)) v[(i0 + i) / R * 100 | 0] = w;
      const open = go ? 1 : cut == 'c' ? +(u < .72) : cut == 'o' ? +(u > .28) : cut ? +((u * (cut + (cut == 4 ? 0 : 1)) % 1) < .72) : 1; f += (open * Math.min(1, Math.abs(w) * 1.6) - f) * .02;
      y[i0 + i] = j + 1 < x.length ? Math.tanh(((x[j] + (x[j + 1] - x[j]) * (k - j)) / pk + (go ? 0 : (Math.random() * 2 - 1) * .03)) * 1.3) * f : 0 } }
    const s = this.c.createBufferSource(), e = this.G(g * .8), h = this.filt('highpass', 150, .7, e); s.buffer = b; s.connect(h); e.connect(this.b.fx); this.send(e, this.dly, .16); this.send(e, this.rev, .1); s.start(t);
    this.q.push({ t, p: 'shot', v: 'voice', g: 1, say: n, art, loud: true }); return { n, art: steps > 8 ? art + ' ' + other : art, t, v, end: t + (steps + 1) * st, stop: () => { const c = this.c.currentTime; e.gain.setTargetAtTime(0, c, .008); s.stop(c + .06) } };
  }
  speak(n = dice(this.short), art = dice(ARTS), t = this.c?.currentTime + .004, out = this.b?.fx, g = .8) {
    const T = this.c && this.take(n); if (!T) return null; const L = T[2], st = this.st, o = { out, g, dly: .22, rv: .15 }, B = (x, p = {}) => this.bit(n, t + x, { ...o, ...p }), c = this.comp.at(this.bar % 4, 0), up = i => { const m = ((c.tones[i % c.tones.length] - c.r + 12) % 12) + 12 * (i / c.tones.length | 0); return 2 ** ((m > 9 ? m - 12 : m) / 12) };
    if (L > 1.3 && ['STUTTER', 'BUILD UP', 'SUNG', 'CHOIR'].includes(art)) art = dice(['ECHO', 'LOW', 'GATED', 'CHOPPED']);
    if (art == 'STRAIGHT') B(0); if (art == 'ECHO') B(0, { dly: 1, rv: .6, len: Math.min(L, .9) }); if (art == 'LOW') B(0, { rate: .62, rv: .4, g: g * 1.1 }); if (art == 'HIGH') { B(0, { rate: 1.5 }); B(st * 3, { rate: 1.5, g: g * .6 }) }
    if (art == 'STUTTER') { const k = dice([3, 4, 6]); for (let i = 0; i < k; i++) B(i * st, { len: Math.min(st * .85, L), g: g * (.6 + .4 * i / k) }); B(k * st) }
    if (art == 'CHOPPED') { const N = dice([4, 6, 8]), w = Math.min(L / N, st * 1.9), ord = [...Array(N).keys()].sort(() => Math.random() - .5); ord.forEach((s, i) => { if (Math.random() < .88) B(i * st * (N > 6 ? 1 : 2), { from: s * L / N, len: w, rate: dice([1, 1, 1, .75, 1.33]) }) }) }
    if (art == 'BACKWARDS') { const d = Math.min(L, st * 8); B(0, { back: true, from: L - d, len: d, rv: .6 }); B(d) }
    if (art == 'CHOIR') for (let i = 0; i < 3; i++) B(i * .012, { rate: up(i), g: g * .5, rv: .7 });
    if (art == 'GATED') for (let i = 0; i * st < Math.min(L, st * 16); i++) if (i % 4 != 2) B(i * st, { from: i * st, len: st * .55, dly: .3 });
    if (art == 'SUNG') for (const [i, k] of dice([[0, 3, 6, 8, 11], [0, 2, 4, 6, 8, 12], [0, 4, 6, 10]]).entries()) B(k * st, { len: st * 2.2, rate: up(dice([0, 1, 2, 3]) + (i > 3 ? 1 : 0)), dly: .4, g: g * .85 });
    if (art == 'BUILD UP') { let x = 0; for (const [m, w] of [[2, 4], [2, 2], [4, 1], [4, .5]]) for (let i = 0; i < m; i++) { B(x * st, { len: Math.min(st * w * .9, L), rate: 1 + x / 28, g: g * (.5 + x / 32) }); x += w } B(x * st, { rate: 1, dly: .8 }) }
    if (art == 'ANSWER') { B(0, { len: Math.min(L, st * 7) }); B(st * 8, { rate: .7, rv: .6, dly: .5, g: g * .8 }) }
    this.q.push({ t, p: 'shot', v: 'voice', g: 1, say: n, art, loud: out == this.b.fx }); return [n, art];
  }
  bufs(o) { const r = {}; for (const k in o) { const b = this.c.createBuffer(1, o[k].length, SR); b.copyToChannel(o[k], 0); r[k] = b } return r }
  // LO-FI の太鼓を録音に差し替える。読み込めるまでは、計算で作った音が代わりに鳴る
  real(o = {}, dry = DRY) { const K = this.kit('lofi'), all = { ...REAL, ...o }; this.dry = dry; for (const v in all) { const x = this.cue(all[v]), b = this.c.createBuffer(1, x.length, this.more.sampleRate); b.copyToChannel(x, 0); if (dry && (v == 'snare' || v == 'rim')) parch(b.getChannelData(0), b.sampleRate, dry); K[v] = b } this.isReal = true }
  // 録音した鍵盤を、いちばん近い高さの音から弾く
  key(set, n, t, pk, d, r, out) { const [k, m] = set.find(x => n <= x[2]), T = this.more && this.take(k); if (!T) return false; const [buf, a, l] = T, rate = 2 ** ((n + shift - m) / 12), s = this.c.createBufferSource(), L = Math.min(d, l / rate - r - .01); s.buffer = buf; s.playbackRate.value = rate; s.connect(this.hold(t, .001, pk, L, r, out)); s.start(t, a, l); s.stop(t + L + r + .02); return true }
  kit(g) { const k = GENRES[g].kit; return this.kits[k] ||= this.bufs(KITS[k]()) }
  async initScratch() {
    const C = this.c;
    try { await C.audioWorklet.addModule(new URL('scratch.js?v=29c851fa40', import.meta.url)); this.scr = new AudioWorkletNode(C, 'scratch', { outputChannelCount: [2] }); this.scr.port.onmessage = e => this.disc = e.data; this.tape = d => this.scr.port.postMessage(d) }
    catch { const s = makeScratch(C.sampleRate); this.scr = C.createScriptProcessor(512, 2, 2); this.scr.onaudioprocess = e => { const i = e.inputBuffer, o = e.outputBuffer; s.run(i.getChannelData(0), i.getChannelData(1), o.getChannelData(0), o.getChannelData(1)); this.disc = s.state() }; this.tape = d => s.set(d) }
    this.disc = [0, 0, 0, 0, 0];
  }
  // ── 動かす
  // iPhone は、消音スイッチが入っていると Web Audio を黙らせる。「曲を流すページ」だと名乗れば鳴る。古い iOS には、無音の曲を裏で流して同じ扱いにさせる
  loud() {
    const as = navigator.audioSession; try { if (as) { as.type = 'playback'; if (as.type == 'playback') return } } catch { } // 別のページに埋め込まれていると、黙って無視される。読み返して確かめる
    if (this.hush || !/iP(hone|ad|od)|Mac/.test(navigator.platform) || navigator.maxTouchPoints < 2) return; const n = 8000, d = new DataView(new ArrayBuffer(44 + n)), w = (o, s) => [...s].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
    w(0, 'RIFF'); d.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true); d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true); w(36, 'data'); d.setUint32(40, n, true); for (let i = 0; i < n; i++) d.setUint8(44 + i, 128);
    const a = this.hush = document.createElement('audio'); a.loop = true; a.setAttribute('playsinline', ''); a.src = URL.createObjectURL(new Blob([d], { type: 'audio/wav' })); a.play().catch(() => { this.hush = null })
  }
  // 音を起こすのは、指が触れたその場で（待ってからでは iPhone が許さない）
  async start() {
    this.loud(); if (!this.c) { const p = this.init(); this.c.resume().catch(() => { }); await p } await this.c.resume(); await this.ready(this.g); if (this.running) return; this.running = true; this.next = this.c.currentTime + .08; this.set('volume', this.v.volume);
    if (!this.clock) { const beat = () => this.running && this.pump(); try { this.clock = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),25)']))); this.clock.onmessage = beat; this.clock.onerror = () => { setInterval(beat, 25) } } catch { this.clock = setInterval(beat, 25) } } this.pump();
  }
  stop() { if (!this.running) return; this.running = false; if (this.hush) { this.hush.pause(); this.hush = null } this.master.gain.setTargetAtTime(0, this.c.currentTime, .06); this.hush1(this.c.currentTime + .15, .05) }
  pump() { const ahead = document.hidden ? .6 : .12, now = this.c.currentTime; if (this.next < now - .3) this.next = now + .05; while (this.next < now + ahead) this.tick() }
  atBar(f) { this.todo.push(f) }
  // ── 録音の曲（DEEP）。次に入る8小節が届くのを待つ。遅ければ待たずに始め、届くまでは文法の音で弾く
  ready(g) { if (!GENRES[g].tape || !this.c) return null; return Promise.race([this.roll(g).load(this.comp.g == g ? this.comp.pos >> 3 : this.comp.gateOf(g)), new Promise(r => setTimeout(r, 5000))]) }
  roll(g = this.g) { const R = this.reels ||= {}; if (R[g]) return R[g]; if (!this.tape2) { this.tape2 = this.G(0); this.tape2.connect(this.dly) } R[g] = new Reel(this.c, this.youG, TAPES[g], g); R[g].gate.drums.connect(this.tape2); return R[g] }
  hush1(t, r, but) { for (const g in this.reels) if (g != but) this.reels[g].halt(t, r) }   // but 以外の録音を止める
  // いま録音で鳴らすパートを決めて、録音を1歩進める。録音にできないこと（半分の速さ・借りた部品・弾き直し）は文法の音に渡す
  spin(t, st, k) {
    const M = this.comp, R = this.roll(), b = this.bar, i = M.pos >> 3, on = {}; if (this.poor && k) { R.load(i); return null }
    if (this.heartUntil < b) for (const p of PARTS) on[p] = !M.src[p] && !!this.on({ p }); if (this.half >= b) on.drums = false; if (this.solo >= b) on.bass = false; if (this.own) on.keys = false; if (this.front >= b || M.melodic) on.lead = false;
    const a = Math.max(0, M.acc * 2 - 1) ** 2, bits = []; for (const p of PARTS) if (on[p]) { const x = Math.random(); if (x < .06 * a && !(p == 'drums' && k % 4 == 0)) on[p] = false; else if (x < .2 * a) bits.push(p) }   // 偶然：抜ける・割れる
    if (this.poor = !R.step(t, st, M.pos, k, on)) return null; for (const p of bits) R.chip(p, t, st);
    if (this.dub >= b && (k == 4 || k == 12)) { const g = this.tape2.gain; g.setValueAtTime(.7, t); g.setValueAtTime(.7, t + st); g.linearRampToValueAtTime(0, t + st * 1.4) } return on;
  }
  // 録音が鳴らしている音は、絵のためにだけ数える。AI の音は、録音のキックに合わせて沈める
  byHand(p) { const M = this.comp, b = this.bar; return M.src[p] || p == 'drums' && this.half >= b || p == 'bass' && this.solo >= b || p == 'keys' && this.own || p == 'lead' && M.melodic }   // 偶然で抜けた所を、文法の音で埋めない
  mime(e, t, st) { this.q.push({ t, p: e.p, v: e.v, g: e.g, n: e.n, d: (e.l || 1) * st }); if (e.v == 'kick') { this.kickAt = t; const g = this.duck2.gain; g.cancelScheduledValues(t); g.setValueAtTime(.65, t); g.linearRampToValueAtTime(1, t + st * 2.5) } }
  tick() {
    // 2台目の曲に合わせる：小節の頭で、早ければ待ち、遅ければ途中から入る。小さなずれは1歩ごとに少しずつ寄せる
    const F = this.guide?.(), M = this.comp; let k = this.step % 16, t = this.next, er = 0; if (F) { this.bpm = F.bpm; er = this.next - k * this.st - F.t0; er -= Math.round(er / F.m) * F.m; if (!k && er < -.3 * this.st) { this.next -= er; return } }
    if (k == 0) {
      this.bar++; const T = this.todo; this.todo = []; T.forEach(f => f(t)); this.onBar(this.bar, t); this.evs = M.next(this.bar); if (this.front >= this.bar) this.evs = this.evs.filter(e => e.p != 'lead').concat(M.hook(this.bar));
      if (this.half >= this.bar) { const h = this.bar % 2 * 8; this.evs = this.evs.flatMap(e => e.p != 'drums' ? [e] : e.v == 'snare' || e.v == 'clap' || e.v == 'rim' ? [] : e.k >= h && e.k < h + 8 ? [{ ...e, k: (e.k - h) * 2 }] : []).concat({ p: 'drums', v: 'snare', k: 8, g: 1 }) }
      const s = this.songs[0]; if (s) { for (const e of s.ev) if (e.b == s.at) this.evs = this.evs.concat({ p: 'vault', v: 'vault', k: e.k, g: s.loud ? 1.15 : .7, n: e.n, l: e.l, hex: e.hex, i: e.i, note: s.note, loud: s.loud, old: s.old || 0, ghost: e.ghost }); if (++s.at >= s.bars) this.songs.shift() }
    }
    if (F && !k && er > .3 * this.st) { const n = Math.min(15, Math.round(er / this.st)); this.step += n; k += n; er -= n * this.st }
    if (!F) this.bpm += (GENRES[this.g].bpm * this.pitch * (1 + this.breath * (M.G.tape ? .3 : 1)) - this.bpm) * .05; const st = this.st; this.onStep(this.step, t); let on = null; this.hush1(t, .005, M.G.tape && this.g); if (M.G.tape) { shift = 12 * Math.log2(this.bpm / M.G.bpm); on = this.spin(t, st, k) } else { shift = 0; this.poor = false }
    if (this.heartUntil >= this.bar) { if (k % 8 == 0) this.heart(t); if (k == 0) this.riser(t, st * 16) }
    else { for (const e of this.evs) if ((e.k | 0) == k && this.on(e)) if (on?.[e.p] && !e.front) this.mime(e, t + (e.k - k) * st, st); else if (!on || !(e.p in this.you) || e.front || this.byHand(e.p)) this.play(e, t + (e.k - k) * st + (M.late(e, st) || 0), st); this.extras(k, t, st) }
    this.step++; this.next += st - (F && Math.abs(er) < .5 * st ? clamp(er * .2, -.01, .01) : 0);
  }
  on(e) { const p = e.p; if (p == 'vault' || e.front) return true; if (this.solo >= this.bar && ['keys', 'lead', 'horns', 'strings'].includes(p)) return false; const thin = this.thin >= this.bar; if (p in this.ai) return this.ai[p] && !thin || this.hot >= this.bar && p != 'voice'; if (this.mute >= this.bar && (p == 'drums' || p == 'bass')) return false; if (p == 'drums' && this.cut) return false; return this.you[p] && !(thin && (p == 'keys' || p == 'lead')) }
  // ジャンルの色を替える
  look(tc = .4) { const t = this.c.currentTime, G = GENRES[this.g], [rv, d, top, lv] = ROOM[this.g], to = (p, v) => tc ? p.setTargetAtTime(v, t, tc) : p.setValueAtTime(v, t); to(this.revG.gain, rv * 1.5); to(this.dly.delayTime, d * 15 / (this.guide?.()?.bpm || G.bpm * this.pitch)); to(this.tone.frequency, top); to(this.wowG.gain, G.wow ? .0011 : 0); to(this.pre.gain, .8 * lv); to(this.dust.gain, { lofi: .09, hiphop: .015, funk: .05, jazz: .03 }[this.g] || 0); this.kit(this.g) }
  go(g) { this.comp.go(g); if (GENRES[g].tape && !this.guide?.()) this.bpm = GENRES[g].bpm * this.pitch; if (this.kits) { this.kit(g); this.look() } }   // START の前は音の部品がまだ無い。init がいまのジャンルで作る
  // ── つまみ（0..1）
  set(name, v) {
    this.v[name] = v; if (name == 'tempo') { const d = v - .5, p = Math.abs(d) < .02 ? 1 : 2 ** d; if (!this.guide?.()) this.bpm *= p / this.pitch; this.pitch = p } // 手の動きは待たせない（ゆっくり寄せるのは息とジャンル替えだけ）
    if (name == 'swing') this.comp.swing = v; if (name == 'accident') this.comp.acc = v; if (!this.c) return;
    const t = this.c.currentTime, to = (p, x, c = .02) => p.setTargetAtTime(x, t, c);
    if (name == 'tempo') to(this.dly.delayTime, ROOM[this.g][1] * 15 / (this.guide?.()?.bpm || GENRES[this.g].bpm * this.pitch), .15);
    if (name == 'filter') {
      const d = v - .5, x = Math.abs(d) < .035 ? 0 : (Math.abs(d) - .035) / .465, f = d < 0 ? 20000 * (110 / 20000) ** x : 20 * (5200 / 20) ** x, q = x ? 3 + 19 * Math.sin(Math.min(1, x * 1.15) * Math.PI) ** .8 : .7;
      to(this.lp.frequency, d < 0 && x ? f : 20000, .012); to(this.hp.frequency, d > 0 && x ? f : 20, .012); to(this.lp.Q, d < 0 ? q : .7); to(this.hp.Q, d > 0 ? q : .7);
      const now = performance.now(), sp = Math.abs(v - (this.lastF?.[0] ?? v)) / Math.max(8, now - (this.lastF?.[1] ?? now - 50)) * 1000; this.lastF = [v, now]; this.scream = Math.min(1, sp / 2.4);
      if (x) { const c = clamp(d < 0 ? f * .5 : f * .7, 70, 4200), G = this.cryG.gain; to(this.cry.frequency, c, .015); to(this.cryF.frequency, c * 2, .015); G.cancelScheduledValues(t); G.setTargetAtTime(.42 * Math.min(1, sp / .9) ** .8, t, .012); G.setTargetAtTime(0, t + .09, .11) }
    }
    if (name == 'melt') { const x = (v - .5) * 2, a = Math.abs(x) < .07 ? 0 : (Math.abs(x) - .07) / .93; this.set('echo', x < 0 ? a : 0); this.set('crush', x > 0 ? a : 0) }
    if (name == 'echo') { to(this.throw.gain, v * .8); to(this.fb.gain, .38 + v * .4) } if (name == 'crush') this.tape({ crush: v }); if (name == 'volume') { this.two?.vol(v); if (this.running) to(this.master.gain, v * v * 1.25) } if (['hands', 'nature', 'secret'].includes(name)) this.levels();
  }
  levels() { const t = this.c.currentTime, x = this.v.hands, to = (p, v) => p.setTargetAtTime(v, t, .03); const s = clamp(Math.abs(x - .5) * 2), dn = (1 - s) ** 1.6, up = 1 + 1.2 * s, ai = x > .5; to(this.youG.gain, ai ? .1 + .9 * dn : 1 + .12 * s); to(this.aiG.gain, .855 * (ai ? up : dn)); /* 真ん中は両方。少し動かしただけで片方が前に出る */ const N = this.v.nature, ramp = (a, b) => clamp((N - a) / (b - a)); to(this.b.nature.gain, N * 1.2); if (this.rain) { const R = (n, v) => to(this.rain[n].gain, v); R('CLOTH', 1.1 * ramp(.2, .4)); R('SOFT', .8 * ramp(.3, .6)); R('EAVES', .9 * ramp(.42, .7)); R('STEADY', 1.1 * ramp(.68, .92)) } to(this.b.vault.gain, this.v.secret) }
  // ── 皿
  scratch(on, rate, mix) { this.tape?.({ hand: on, rate, src: mix ? 'mix' : 'wax' }) }
  cue(name) { const [b, a, d] = this.take(name), r = b.sampleRate; return b.getChannelData(0).slice(a * r | 0, (a + d) * r | 0) }
  pickWax(name) { if (name == 'OWN' && this.own) this.tape({ wax: this.own }); else if (this.take(name)) this.tape({ wax: this.cue(name) }); else return; this.wax = name }
  say(name) { if (!this.c) return; if (this.wax != name) this.pickWax(name); this.tape({ hit: 1 }); this.q.push({ t: this.c.currentTime, p: 'shot', v: name, g: 1 }) }
  load(buf) { const n = Math.min(buf.length, buf.sampleRate * 30), a = new Float32Array(n); for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < n; i++) a[i] += d[i] / buf.numberOfChannels } let pk = .01; for (const x of a) pk = Math.max(pk, Math.abs(x)); let s = 0; while (s < n - 1 && Math.abs(a[s]) < pk * .06) s++; this.own = a.slice(Math.max(0, s - 200)).map(x => x / pk * .85); this.ownB = this.c.createBuffer(1, this.own.length, buf.sampleRate); this.ownB.copyToChannel(this.own, 0); this.pickWax('OWN') }
  // ── 部品
  env(t, a, pk, d, out) { const e = this.c.createGain(); e.gain.setValueAtTime(.0001, t); e.gain.linearRampToValueAtTime(pk, t + a); e.gain.exponentialRampToValueAtTime(.0001, t + a + d); e.connect(out); return e }
  hold(t, a, pk, d, r, out) { const e = this.c.createGain(); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(pk, t + a); e.gain.setValueAtTime(pk, t + Math.max(a, d)); e.gain.linearRampToValueAtTime(0, t + Math.max(a, d) + r); e.connect(out); return e }
  osc(type, f, t, d, out, det = 0) { const o = this.c.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.detune.value = det; o.connect(out); o.start(t); o.stop(t + d + .05); return o }
  filt(type, f, q, out) { const b = this.c.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; if (out) b.connect(out); return b }
  send(n, out, v) { const s = this.G(v); n.connect(s).connect(out) }
  nz(t, d, pk, type, f, q, out, a = .001) { const s = this.c.createBufferSource(); s.buffer = this.noise; s.loop = true; s.connect(this.filt(type, f, q, this.env(t, a, pk, d, out))); s.start(t, Math.random()); s.stop(t + a + d + .05) }
  vib(o, t, d, amt, hzv = 5.5) { const l = this.osc('sine', hzv, t, d, null || this.G(0)), g = this.G(0); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amt, t + Math.min(.35, d)); l.connect(g).connect(o.detune) }
  sweep(f, t, a, b, d, c = b) { f.frequency.setValueAtTime(a, t); f.frequency.exponentialRampToValueAtTime(b, t + d * .3); f.frequency.exponentialRampToValueAtTime(Math.max(60, c), t + d) }
  hit(v, t, g, out, rate = 1) { const s = this.c.createBufferSource(); s.buffer = this.kit(this.comp.src.drums || this.g)[v] || this.common[v] || this.common.tom; s.playbackRate.value = rate; const e = this.G(g * (GAIN[v] || .4)); s.connect(e).connect(out); s.start(t); return e }

  // ── 1つの音
  play(e, t, st) {
    t = Math.max(t, this.c.currentTime + .002); const d = (e.l || 1) * st, B = this.b, g = e.g, G = this.g, n = e.n, W = this.dub >= this.bar; this.q.push({ t, p: e.p, v: e.v, g, n, hex: e.hex, i: e.i, note: e.note, d });
    if (e.p == 'drums') {
      const LK = GENRES[this.comp.src.drums || G].kit == 'dust', v = LK && this.isReal && e.v == 'snare' && g <= .7 ? 'ghost' : e.v, x = this.hit(v, t, g * (LOUD[G]?.[v] || 1), B.drums, e.v == 'tom' && n != null ? hz(n) / hz(45) : 1 + rnd() * .012);
      if (e.v == 'kick') { this.kickAt = t; const D = GENRES[G].duck; for (const k of [this.duck, this.duck2]) { k.gain.cancelScheduledValues(t); k.gain.setValueAtTime(1 - D, t); k.gain.linearRampToValueAtTime(1, t + Math.min(.32, st * 3)) } }
      if (LK && e.v == 'snare' && g > .7) for (const k of [this.duck, this.duck2]) { k.gain.cancelScheduledValues(t); k.gain.setValueAtTime(.7, t); k.gain.setValueAtTime(.7, t + .04); k.gain.linearRampToValueAtTime(1, t + .2) } // 「かっ」の間だけ、和音と歌が半歩さがる
      if (['snare', 'rim', 'clap'].includes(e.v)) { const wet = LK && this.isReal && this.dry && v != 'ghost' ? this.dry[3] : .22; if (wet) this.send(x, this.rev, wet); if (W) this.send(x, this.dly, .85) } else if (W && e.v == 'open') this.send(x, this.dly, .5); return;
    }
    if (e.p == 'bass') return this.bass(e.v, t, this.solo >= this.bar ? (x => x < 28 ? x + 12 : x)(24 + this.comp.root()) : n, g, d, B.bass, this.solo >= this.bar ? {} : e);
    if (e.p == 'keys') { if (this.own && !(this.step % 32 < 4)) return this.slice(t, d, g, e.k); return this.keys(e.v, t, n, g, d, B.keys) }
    if (e.p == 'lead') return this.lead(e.v, t, n, g, d, B.lead, st, e);
    if (e.p == 'horns') return this.brass(t, n, g, d, B.horns);
    if (e.p == 'strings') { const x = this.hold(t, Math.min(.5, d * .3), .05 * g, d, .35, B.strings), f = this.filt('lowpass', G == 'funk' ? 850 : 2600, .4, x); this.send(x, this.rev, .8); for (const m of n) for (const c of [-8, 7]) this.osc('sawtooth', hz(m), t, d + .4, f, c); return }
    if (e.p == 'perc') { const x = this.hit(e.v, t, g, B.perc, 2 ** ((n - 63) / 12)); this.send(x, this.rev, .3); return }
    if (e.p == 'voice') { if (e.art) return void this.speak(e.v, e.art, t, B.voice, .8 * g); this.bit(e.v, t, { rate: 2 ** ((((n + 6) % 12) - 6) / 24), len: .9, g: .75 * g, dly: .3, out: B.voice, hp: 160 }); return }
    if (e.p == 'vault') { // 暗号の旋律：ガラスの音に、打刻の小さなクリック
      const x = this.env(t, .004, .2 * g, Math.max(.5, d * 1.4), B.vault); this.send(x, this.dly, .5); this.send(x, this.rev, .55 + .6 * (e.old || 0)); if (e.loud && !e.ghost) this.osc('sine', hz(n) / 2, t, d + .6, this.env(t, .01, .13, Math.max(.5, d * 1.2), B.vault)); this.osc('sine', hz(n), t, d + 1, x); this.osc('triangle', hz(n) * 2.003, t, .4, this.env(t, .002, .07, .3, B.vault)); this.osc('sine', hz(n) * 5.01, t, .12, this.env(t, .001, .05, .09, B.vault)); this.osc('square', 2000 + (e.i * 137) % 2400, t, .012, this.env(t, .001, .035, .012, B.vault)) }
  }
  slice(t, d, g, k) { const s = this.c.createBufferSource(), n = 16, L = this.ownB.duration; s.buffer = this.ownB; const x = this.hold(t, .004, .55 * g, Math.min(d * 1.2, .8), .03, this.b.keys); s.connect(x); s.start(t, L * (((this.bar % 4) * 4 + k * 5) % n) / n * .92) }
  bass(v, t, n, g, d, out, e = {}) {
    const f = hz(n), slide = (o, x = 1.5, s = .03) => { o.frequency.setValueAtTime(o.f0 * x, t); o.frequency.exponentialRampToValueAtTime(o.f0, t + s) }, S = (type, f0, dd, dest, det) => { const o = this.osc(type, f0, t, dd, dest, det); o.f0 = f0; return o };
    if (v == 'sub') { const e = this.hold(t, .006, .62 * g, d * .9, .06, out); slide(S('sine', f, d + .1, e), 1.35, .04); const x = this.hold(t, .006, .13 * g, d * .8, .05, out); S('triangle', f * 2, d + .1, this.filt('lowpass', 700, 1, x)) }
    if (v == 'upright') { const e = this.env(t, .006, .75 * g, .62, out), l = this.filt('lowpass', 900, 1.2, e); this.sweep(l, t, 1500, 700, .5, 260); slide(S('triangle', f, .7, l), 1.06, .05); S('sine', f, .7, this.env(t, .004, .3 * g, .5, out)); this.nz(t, .03, .06, 'bandpass', 1700, 1.5, out) }
    if (v == 'reese') { const e = this.hold(t, .012, .3 * g, d * .94, .04, out), l = this.filt('lowpass', 500, 4, e); this.sweep(l, t, 260, 500 + 900 * this.brain().focus, d, 300); for (const x of [-22, 0, 19]) S('sawtooth', f * 2, d + .1, l, x); S('sine', f, d + .1, this.hold(t, .01, .5 * g, d * .94, .04, out)) }
    if (v == 'pick') { const e = this.env(t, .003, .5 * g, Math.min(.34, d * 1.3), out), l = this.filt('lowpass', 1500, 2, e); this.sweep(l, t, 2600, 900, .25, 300); S('sawtooth', f, .4, l); S('sine', f, .4, this.env(t, .003, .4 * g, .3, out)) }
    if (v == 'dub') { const e = this.hold(t, .012, .75 * g, d * .85, .08, out); slide(S('sine', f, d + .1, e), 1.12, .04); S('triangle', f, d + .1, this.filt('lowpass', 260, 1, this.hold(t, .01, .4 * g, d * .8, .07, out))) }
    if (v == 'moog') { // 太くうねる低音。前の音から滑ってくる
      const x = this.hold(t, .005, .5 * g, d * .93, .035, out), l2 = this.filt('lowpass', 400, .9, x), l = this.filt('lowpass', 400, 4.5, l2), gl = o => { if (e.from != null) { o.frequency.setValueAtTime(hz(e.from) * o.m, t); o.frequency.exponentialRampToValueAtTime(o.f0, t + .06) } return o }, O = (type, m, dest, det) => { const o = S(type, f * m, d + .1, dest, det); o.m = m; return gl(o) };
      this.sweep(l, t, 1500, 620, Math.max(.16, d), 330); l2.frequency.setValueAtTime(1700, t); l2.frequency.exponentialRampToValueAtTime(700, t + Math.max(.16, d)); O('sawtooth', 1, l, -5); O('sawtooth', 1, l, 6); O('square', 2, this.filt('lowpass', 900, 1, this.hold(t, .005, .06 * g, d * .85, .04, out))); O('sine', 1, this.hold(t, .005, .5 * g, d * .93, .04, out)) }
    if (v == 'roots') { // 指で弾く、丸くて歌う低音
      const e = this.hold(t, .01, .66 * g, d * .88, .07, out); slide(S('sine', f, d + .1, e), 1.06, .03); S('triangle', f, d + .1, this.filt('lowpass', 480, .9, this.hold(t, .008, .46 * g, d * .82, .06, out))); S('sine', f * 2, d + .1, this.env(t, .008, .2 * g, Math.max(.16, d * .7), out)); this.nz(t, .02, .05 * g, 'bandpass', 700, 1.4, out) }
    if (v == 'round') { S('sine', f, d + .2, this.hold(t, .02, .6 * g, d * .9, .12, out)); S('sine', f * 2, d + .1, this.env(t, .01, .13 * g, .35, out)) }
    if (v == 'crush') { const b = this.brain(), e = this.env(t, .004, .85 * g, d, this.stair), c = S('sine', f * 2, d + .05, e), m = this.G(0); slide(S('sine', f, d + .05, this.env(t, .004, .5 * g, d, out)), 1.6, .035); m.gain.setValueAtTime(f * (3 + 7 * b.focus), t); m.gain.exponentialRampToValueAtTime(f * .3, t + d); m.connect(c.frequency); this.osc('sine', f * [1, 3, 1.5, 2][(this.step >> 2) % 4], t, d + .05, m); this.sweep(this.stLp, t, 260, 500 + 2600 * b.focus + 900 * b.pulse, d, 240) }
    if (v == 'acid') this.squelch('sawtooth', t, f, g, d, this.fuzz, e, 1), S('sine', f, d + .05, this.hold(t, .004, .34 * g, d * .85, .03, out));
    if (v == 'slap') { const a = e.art || 'T'; // T＝親指、P＝はじく、g＝音程のない打音、F・A＝指
      if (a == 'g') { this.nz(t, .035, .3 * g, 'bandpass', 420, 2, out); S('sine', f, .06, this.env(t, .002, .3 * g, .045, out)); return }
      const pop = a == 'P', x = this.hold(t, .003, (pop ? .42 : .5) * g, Math.max(.05, d * .9), .035, out), h = this.filt('highpass', pop ? 170 : 40, .7, x), l = this.filt('lowpass', 1200, pop ? 5 : 3.5, h); this.sweep(l, t, pop ? 5600 : a == 'T' ? 2900 : 1300, pop ? 2300 : 880, Math.max(.12, d), 420);
      const o = S('sawtooth', f, d + .1, l); if (pop) slide(o, .944, .03); if (a == 'A') slide(o, .944, .07); S('square', f, d + .1, l, 4); if (!pop) S('sine', f, d + .1, this.hold(t, .003, .42 * g, Math.max(.05, d * .85), .04, out)); if (a == 'T' || pop) this.nz(t, .016, (pop ? .34 : .22) * g, 'bandpass', pop ? 3400 : 1900, 1.2, out) }
  }
  // 303 のうねり。鋭い低域通過を2段。集中と、ゆっくりした波で開く。強い音は大きく開き、from があれば前の音から滑ってくる
  squelch(type, t, f, g, d, out, e, up) {
    const b = this.brain(), op = clamp(.12 + .5 * b.focus + .22 * Math.sin(this.step / 91) + .16 * Math.sin(this.step / 37) + .2 * b.pulse), c = 210 * up * 2 ** (op * 3.3), x = this.hold(t, .004, (e.acc ? .62 : .42) * g, d * .9, .025, out), l2 = this.filt('lowpass', c, 2, x), l = this.filt('lowpass', c, 13 + 7 * op, l2), top = Math.min(9500, c * (e.acc ? 4.6 : 2.5)), dd = Math.max(.1, e.acc ? d * .8 : d);
    for (const [k, m] of [[l, 1], [l2, 1.5]]) { k.frequency.setValueAtTime(top * m, t); k.frequency.exponentialRampToValueAtTime(c * m, t + dd) }
    const o = this.osc(type, f, t, d + .06, l); if (e.from != null) { o.frequency.setValueAtTime(hz(e.from), t); o.frequency.exponentialRampToValueAtTime(f, t + .06) } return x }
  keys(v, t, ns, g, d, out) {
    const N = ns.length ** -.6;
    if (v == 'chop') { const e = this.hold(t, .004, .19 * g * N, d * .9, .03, out), l = this.filt('lowpass', 2300, 1.5, e); this.sweep(l, t, 3600, 2000, d, 1100); this.send(e, this.rev, .4); for (const n of ns) { for (const c of [-13, 11]) { const o = this.osc('sawtooth', hz(n), t, d + .1, l, c); o.detune.setValueAtTime(c - 60, t); o.detune.linearRampToValueAtTime(c, t + .05) } this.osc('triangle', hz(n + 12), t, d + .1, l) } }
    if (v == 'piano' || v == 'rhodes') ns.forEach((n, i) => { const rh = v == 'rhodes', a = t + (rh ? i * .012 : i * .004), dd = rh ? Math.max(1.4, d) : Math.max(.5, Math.min(1.8, d * 2)), e = this.env(a, .003, (rh ? .24 : .26) * g * N, dd, out), c = this.osc('sine', hz(n), a, dd, e), m = this.G(0), top = rh ? 1.1 : 2.6; m.gain.setValueAtTime(hz(n) * top * g, a); m.gain.exponentialRampToValueAtTime(hz(n) * .12, a + (rh ? .5 : .25)); m.connect(c.frequency); this.osc('sine', hz(n) * (rh ? 1 : 2), a, dd, m); this.osc('sine', hz(n) * (rh ? 14 : 4), a, .1, this.env(a, .001, .035 * g * N, .08, out)); this.send(e, this.rev, .4) });
    if (v == 'velvet') { // やわらかい電気ピアノ：2本の弦のうなり、ゆっくりした震え、丸い打鍵。下から上へ少しずつずらして置く
      const tr = this.G(1), lf = this.osc('sine', 3.9, t, Math.max(2.2, d) + .4, this.G(0)), la = this.G(.13); lf.connect(la).connect(tr.gain); const lp = this.filt('lowpass', 3400, .3, tr); tr.connect(out); this.send(tr, this.rev, .5); this.send(tr, this.dly, .07);
      if (this.more) { ns.forEach((n, i) => this.key(EP, n, t + i * .017, .4 * g * N * (i == ns.length - 1 ? 1.12 : .9), Math.max(1.7, d), .3, lp)); return }
      ns.forEach((n, i) => { const a = t + i * .017, dd = Math.max(2, d), f = hz(n), e = this.env(a, .006, .3 * g * N * (i == ns.length - 1 ? 1.12 : .9), dd, lp), m = this.G(0); m.gain.setValueAtTime(f * .95 * g, a); m.gain.exponentialRampToValueAtTime(f * .16, a + .7); this.osc('sine', f, a, dd, m); m.connect(this.osc('sine', f, a, dd, e, -3).frequency); const c2 = this.G(.4); c2.connect(e); this.osc('sine', f, a, dd, c2, 5); this.osc('sine', f * 2, a, .9, this.env(a, .004, .05 * g * N, .7, lp)); this.osc('sine', f * 7.01, a, .12, this.env(a, .001, .02 * g * N, .1, lp)) }); this.nz(t, .03, .03 * g, 'lowpass', 520, .7, out) }
    if (v == 'pluck' || v == 'nylon') { const ny = v == 'nylon', dc = ny ? .85 : .13, e = this.env(t, .002, (ny ? .26 : .3) * g * N, dc, out), l = this.filt('lowpass', 1500, ny ? .8 : 2.6, e); this.sweep(l, t, ny ? 2600 : 3000, ny ? 1100 : 1300, dc, 420); this.send(e, this.rev, ny ? .45 : .2); this.send(e, this.dly, ny ? .16 : .1); for (const n of ns) { this.osc('triangle', hz(n), t, dc + .05, l); this.osc('sawtooth', hz(n), t, dc + .05, l, 4).detune.value = 4; this.nz(t, .01, .05 * g, 'bandpass', 2300, 1.2, out) } }
    if (v == 'roots') { // 裏を刻むギター。下から上へ払い、ピアノを薄く重ねる
      const e = this.env(t, .002, .3 * g * N, Math.max(.05, Math.min(.095, d)), out), h = this.filt('highpass', 460, .7, e), l = this.filt('lowpass', 4200, .8, h); this.send(e, this.rev, .3); if (this.dub >= this.bar || Math.random() < .07) this.send(e, this.dly, .7); ns.forEach((n, i) => { this.osc('sawtooth', hz(n), t + i * .004, .14, l, -4); this.osc('sawtooth', hz(n + 12), t + i * .004, .14, l, 5); this.osc('triangle', hz(n + 12), t, .16, this.env(t, .002, .07 * g * N, .13, out)) }) }
    if (v == 'rave') { const e = this.hold(t, .003, .12 * g * N, d * .85, .03, out), l = this.filt('lowpass', 4200, 3, e); this.sweep(l, t, 7500, 4000, d, 1500); this.send(e, this.dly, .25); for (const n of ns) for (const c of [-24, 0, 22]) this.osc('sawtooth', hz(n), t, d + .1, l, c) }
    if (v == 'skank') { const e = this.env(t, .002, .34 * g * N, .1, out), h = this.filt('highpass', 420, .8, e); this.send(e, this.rev, .35); for (const n of ns) for (const o of [0, 12]) this.osc('sawtooth', hz(n + o), t + (n % 3) * .003, .13, h) }
    if (v == 'organ' || v == 'bubble') { const e = this.hold(t, .004, (v == 'organ' ? .16 : .09) * g * N, d * .8, .02, out); this.send(e, this.rev, .3); if (this.dub >= this.bar || Math.random() < .12) this.send(e, this.dly, .8); for (const n of ns) for (const [m, a] of [[1, 1], [2, .7], [3, .35], [4, .2]]) { const x = this.G(a); x.connect(e); this.osc('sine', hz(n) * m, t, d + .05, x) } }
    if (v == 'stab') { const e = this.env(t, .006, .17 * g * N, d * 1.2, out), l = this.filt('lowpass', 1100, 3, e); this.sweep(l, t, 2600, 1500, d, 660); this.send(e, this.dly, .5); this.send(e, this.rev, .6); for (const n of ns) for (const c of [-9, 8]) this.osc('sawtooth', hz(n), t, d * 1.3, l, c) }
    if (v == 'wire') { const e = this.env(t, .003, .2 * g * N, .24, out), l = this.filt('lowpass', 900, 12, e), c = 700 + 1900 * this.brain().focus; this.sweep(l, t, c * 2.4, c, .22, 380); this.send(e, this.dly, .7); this.send(e, this.rev, .4); for (const n of ns) for (const c of [-14, 13]) this.osc('sawtooth', hz(n + 12), t, .3, l, c) }
    if (v == 'clav') { const e = this.env(t, .002, .4 * g * N, Math.max(.07, Math.min(.2, d * 1.4)), out), h = this.filt('highpass', 330, .7, e), w = this.filt('bandpass', 1200, 2.4, h), c = 620 + 1500 * (.5 + .5 * Math.sin(this.step * .37)) * (.55 + .6 * this.brain().focus); this.sweep(w, t, c * .75, c * 1.7, .16, c); this.send(e, this.rev, .12); for (const n of ns.slice(-3)) { this.osc('square', hz(n), t, .26, w); this.osc('sawtooth', hz(n), t, .26, w, 7) } this.nz(t, .012, .06 * g, 'bandpass', 2600, 1.5, out) }
  }
  lead(v, t, n, g, d, out, st, e = {}) {
    const f = hz(n), dd = Math.max(.12, d);
    if (v == 'flute') { const e = this.hold(t, .04, .17 * g, dd, .1, out); this.send(e, this.dly, .35); this.send(e, this.rev, .5); const o = this.osc('triangle', f, t, dd + .15, e); this.vib(o, t, dd, 16); this.nz(t, dd, .035 * g, 'bandpass', f * 2, 3, out, .02) }
    if (v == 'mute') { const e = this.hold(t, .018, .3 * g, dd * .8, .05, out), l = this.filt('bandpass', 1450, 2.2, e); this.send(e, this.rev, .5); const o = this.osc('sawtooth', f, t, dd + .1, l); this.vib(o, t, dd, 14, 5) }
    if (v == 'arp') { const e = this.env(t, .002, .15 * g, st * 1.3, out), l = this.filt('lowpass', 900, 11, e), c = 700 + 3200 * this.brain().focus; this.sweep(l, t, c * 1.8, c, st * 1.4, 320); this.osc('square', f, t, st * 1.5, l); this.send(e, this.dly, .22) }
    if (v == 'brass') this.brass(t, [n], g * 1.3, dd, out);
    if (v == 'melodica') { const e = this.hold(t, .03, .14 * g, dd * .9, .06, out), l = this.filt('lowpass', 2400, 1, e); this.send(e, this.dly, .55); const o = this.osc('square', f, t, dd + .1, l); this.osc('sawtooth', f, t, dd + .1, l, 6); this.vib(o, t, dd, 12, 5.8) }
    if (v == 'mallet') { const e = this.env(t, .003, .26 * g, .8, out); this.send(e, this.rev, .6); this.osc('sine', f, t, .9, e); this.osc('sine', f * 3.98, t, .15, this.env(t, .001, .07 * g, .12, out)) }
    if (v == 'bell') { const e = this.env(t, .003, .16 * g, .8, out), c = this.osc('sine', f, t, .9, e), m = this.G(0); m.gain.setValueAtTime(f * 2.2, t); m.gain.exponentialRampToValueAtTime(1, t + .28); this.osc('sine', f * 2, t, .9, m); m.connect(c.frequency); this.send(e, this.dly, .5); this.send(e, this.rev, .6) }
    const glide = (o, s, m = 1) => { if (e.from != null) { o.frequency.setValueAtTime(hz(e.from) * m, t); o.frequency.exponentialRampToValueAtTime(f * m, t + s) } return o };
    if (v == 'felt') { // 布ごしに弾くピアノ
      const L = Math.max(1.1, d * 1.7), x = this.G(1), lp = this.filt('lowpass', this.more ? 2100 : 3000, .3, x); x.connect(out); this.send(x, this.rev, .55); this.send(x, this.dly, .2); if (this.key(PIANO, n, t, .62 * g, L, .35, lp)) return; for (const [m, a, k] of [[1, .25, 1], [2, .085, .6], [3, .035, .36], [4.02, .014, .22]]) { const y = this.env(t, .005, a * g, L * k, lp); this.osc('sine', f * m, t, L * k, y, -2); if (m < 3) this.osc('sine', f * m, t, L * k, y, 3) } this.nz(t, .035, .035 * g, 'lowpass', 900, .7, out) }
    if (v == 'whine') { // 高く滑る、笛のような音
      const x = this.hold(t, .014, .15 * g, dd * .97, .08, out), l = this.filt('lowpass', 3600, .8, x), a = glide(this.osc('sine', f, t, dd + .15, x), .085), b = this.G(.3); b.connect(l); const c = glide(this.osc('sawtooth', f, t, dd + .15, b, 5), .085); for (const o of [a, c]) if (dd > .22) this.vib(o, t, dd, 20, 5.7); this.send(x, this.dly, .28); this.send(x, this.rev, .36) }
    if (v == 'croon') { // 歌う声のような音。口の形を2つの帯域で作る
      const x = this.hold(t, .045, .36 * g, dd * .95, .1, out), a = glide(this.osc('sawtooth', f, t, dd + .15, this.G(0)), .075), src = this.G(.8); a.disconnect(); a.connect(src); for (const [q, w, v] of [[680, 3.2, 1], [1180, 4.5, .6], [2500, 5, .14]]) { const y = this.G(v); src.connect(this.filt('bandpass', q, w, y)); y.connect(x) } const s1 = this.G(.3); s1.connect(x); const s = glide(this.osc('sine', f, t, dd + .15, s1), .075); for (const o of [a, s]) this.vib(o, t, dd, 26, 5.3); this.send(x, this.rev, .42); this.send(x, this.dly, .26) }
    if (v == 'oohs') { const x = this.hold(t, .13, .085 * g, dd * .92, .28, out), y = this.filt('lowpass', 1500, .5, x); this.send(x, this.rev, .85); for (const c of [-8, 7]) this.vib(this.osc('sawtooth', f, t, dd + .3, this.filt('bandpass', 520, 1.6, y), c), t, dd, 10, 4.8); this.osc('sine', f, t, dd + .3, x) }
    if (v == 'twin') { const x = this.squelch('square', t, f, g, d, this.fuzz2, e, 2.2); this.send(x, this.dly, .3) }
    if (v == 'wah') { const x = this.hold(t, .006, .5 * g, dd * .85, .05, out), w = this.filt('bandpass', 900, 2.6, x); this.sweep(w, t, 560, 1900, Math.max(.16, dd), 820); this.send(x, this.rev, .16); this.send(x, this.dly, .1); const o = this.osc('sawtooth', f, t, dd + .1, w), o2 = this.osc('square', f, t, dd + .1, w, -6); for (const q of [o, o2]) if (e.from != null) { q.frequency.setValueAtTime(hz(e.from), t); q.frequency.exponentialRampToValueAtTime(f, t + .07) } if (dd > .2) this.vib(o, t, dd, 18, 5.2) }
  }
  brass(t, ns, g, d, out) { const e = this.hold(t, .022, .17 * g * ns.length ** -.6, Math.max(.1, d * .85), .06, out), l = this.filt('lowpass', 1500, 1.6, e); this.sweep(l, t, 700, 3600, Math.max(.2, d), 1500); this.send(e, this.rev, .45); for (const n of ns) for (const c of [-7, 6]) { const o = this.osc('sawtooth', hz(n), t, d + .15, l, c); o.detune.setValueAtTime(c - 45, t); o.detune.linearRampToValueAtTime(c, t + .045) } }
  // ── 脳波・自然・心臓
  extras(k, t, st) {
    const b = this.brain(), N = this.b.nature, A = this.air;
    if (k % 2 == 0 && Math.random() < .1 + b.focus * .28 && !this.songs.length) { const c = this.comp.at(this.bar % 4, k), n = 72 + ((c.tones[b.note % c.tones.length] + 12) % 12), e = this.env(t, .003, .13 + .08 * b.calm, .6, this.b.mind); this.osc('sine', hz(n), t, .7, e); this.osc('sine', hz(n) * 2.76, t, .2, this.env(t, .001, .04, .14, this.b.mind)); this.send(e, this.dly, .5); this.send(e, this.rev, .6); this.q.push({ t, p: 'mind', g: 1, n }) }
    this.weather(k, t);
    if (k % 4 == 0) { this.wind.gain.setTargetAtTime((.012 + .05 * b.calm) * (.5 + this.v.nature), t, .6); this.windF.frequency.setTargetAtTime(260 + 380 * b.calm + 120 * Math.sin(this.step / 13), t, .5) }
    // コオロギ：気温で鳴く速さが決まる（1分に 40+7×(気温−10) 回）
    const per = 60 / Math.max(12, 40 + 7 * (A.temp - 10)); this.cr ??= t; if (t >= this.cr) { this.cr = t + per * (.97 + Math.random() * .06); if (this.day < .75 || Math.random() < .4) { for (let i = 0; i < 3; i++) this.osc('sine', 4300 + A.temp * 22, t + i * .034, .022, this.env(t + i * .034, .005, .05, .02, N)); this.q.push({ t, p: 'nature', v: 'cricket', g: .5 }) } }
    // 雨粒：湿度が高いほど多い
    if (Math.random() < clamp((A.hum - 30) / 90) * .3) { const g = .16 + .5 * Math.random() ** 3; this.plip(t + Math.random() * st, g, N, 'rain') }
  }
  // NATURE のつまみ：左から、虫 → ぽつぽつ → しとしと → 軒のしずく → 雷雨。どれも本物の録音で、右へ行くほど重なる
  // 1滴：録音から切り出したしずく。澄んだ音のしずく（587Hz＝レ）は、いまの和音の音に合わせて落とす
  plip(t, g, out = this.b.nature, v = 'drop') { const n = dice(PLIPS), c = this.comp.at(Math.max(0, this.bar) % 4, 0), m = ((dice(c.tones) - 2 + 18) % 12) - 6; this.bit(n, t, { rate: n == 'PLIP2' || n == 'PLIP3' ? 2 ** (m / 12) : .82 + Math.random() * .46, g, rv: .55, dly: .12, pan: rnd() * .8, out }); this.q.push({ t, p: 'nature', v, g }) }
  water(t = this.c.currentTime + .004, g = .8, out = this.b.fx) { const n = dice(['PLIP1', 'PLIP2', 'PLIP5', 'DROP', 'SPLASH', 'CAVE']); this.bit(n, t, { rate: dice([.7, .85, 1, 1, 1.2]), g: n == 'CAVE' ? g * .8 : g, dly: .55, rv: .9, out }); this.q.push({ t, p: 'nature', v: 'drop', g }) }
  thunder(t = this.c.currentTime + .004, g = .95, out = this.b.fx) { this.bit('THUNDER', t, { rate: .72 + Math.random() * .4, g, rv: .5, out, hp: 30 }); this.q.push({ t, p: 'nature', v: 'thunder', g }) }
  weather(k, t) { const v = this.v.nature; if (!this.more) return; if (v > .12 && Math.random() < .03 + .16 * v * v) this.plip(t + Math.random() * this.st, .3 + .4 * Math.random()); if (k == 0 && v > .82 && Math.random() < .16) this.thunder(t, .8, this.b.nature); if (k == 8 && v > .3 && v < .8 && Math.random() < .03) this.bit('BIRD', t, { g: .35, rv: .5, out: this.b.nature }); if (k == 0 && v > .4 && v < .8 && Math.random() < .03) this.bit('WAVES', t, { g: .5, rv: .3, out: this.b.nature }) }
  // HOOK：いまの曲が自分で作った節を、4小節だけ前に出す。押したその場で、いまの和音がこぼれて始まる
  hook(t = this.c?.currentTime + .004) {
    if (!this.c || !this.running) return false; const M = this.comp, b = Math.max(0, this.bar) % 4, k = this.step % 16, v = M.at(b, k).v; [...v, v[0] + 12, v[1] + 12].forEach((n, i) => this.keys('velvet', t + i * .055, [n + 12], .6, .5, this.b.fx)); this.q.push({ t, p: 'shot', v: 'hook', g: 1 });
    this.front = this.bar + 4; this.evs = (this.evs || []).filter(e => e.p != 'lead').concat(M.hook(b).filter(e => e.k >= k + 3)); return true;
  }
  bird() { if (!this.running) return; const t0 = this.c.currentTime + .01; for (let i = 0; i < 4; i++) { const t = t0 + i * .075, f = 2300 + (i % 2) * 700 + Math.random() * 300, e = this.env(t, .006, .16, .07, this.b.nature), o = this.osc('sine', f, t, .09, e); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + .035); o.frequency.exponentialRampToValueAtTime(f * .9, t + .08); this.send(e, this.rev, .8) } }
  heart(t) { for (const [d, v] of [[0, .95], [.22, .6]]) { const o = this.osc('sine', 80, t + d, .25, this.env(t + d, .008, v, .2, this.b.fx)); o.frequency.exponentialRampToValueAtTime(40, t + d + .14) } this.kickAt = t; this.q.push({ t, p: 'heart', g: 1 }) }
  // 変わり目の「ざーっ」。静かなジャンルほど飛び出すので、曲の大きさに合わせて抑える
  riser(t, d) { const w = WASH[this.g] ?? .68, e = this.c.createGain(); e.gain.setValueAtTime(.001, t); e.gain.exponentialRampToValueAtTime(.24 * w, t + d * .98); e.gain.linearRampToValueAtTime(0, t + d); e.connect(this.b.fx); const f = this.filt('bandpass', 300, 1.6, e); f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(7500, t + d); const s = this.c.createBufferSource(); s.buffer = this.noise; s.loop = true; s.connect(f); s.start(t); s.stop(t + d + .02); const o = this.osc('sawtooth', 110, t, d, this.filt('lowpass', 3000, 6, this.hold(t, d * .8, .05 * w, d * .95, .02, this.b.fx))); o.frequency.exponentialRampToValueAtTime(880, t + d); this.q.push({ t, p: 'rise', d, g: 1 }) }
  crash(t) { this.hit('crash', t, 1.3 * (WASH[this.g] ?? .68), this.b.fx) }
  fill(t, st) { for (let i = 0; i < 8; i++) if (Math.random() < .85) { const x = t + (8 + i) * st; this.hit(i % 3 == 2 ? 'snare' : 'tom', x, .55 + i * .05, this.b.drums, 2 ** ((7 - i * 2) / 12)); this.q.push({ t: x, p: 'drums', v: 'snare', g: .5 + i * .06 }) } }
  // ── 効果音
  shot(id, t = this.c?.currentTime + .004) {
    if (!this.c) return; const o = this.b.fx; if (VOICES[id]) return this.say(VOICES[id]); this.q.push({ t, p: 'shot', v: id, g: 1 });
    if (id == 'airhorn') { let x = t; for (const d of [.11, .11, .11, .75]) { const e = this.hold(x, .008, .17, d, .05, o), l = this.filt('bandpass', 1300, .5, e); this.send(e, this.dly, .35); for (const f of [440, 554.4, 659.3]) for (const c of [-9, 9]) { const s = this.osc('sawtooth', f, x, d + .1, l, c); s.frequency.setValueAtTime(f * .93, x); s.frequency.exponentialRampToValueAtTime(f, x + .03); if (d > .5) s.frequency.linearRampToValueAtTime(f * .94, x + d + .05) } x += d + .06 } }
    if (id == 'zun') { const e = this.env(t, .003, .95, .62, o), w = this.c.createWaveShaper(), cv = new Float32Array(257); for (let i = 0; i < 257; i++) cv[i] = Math.tanh((i / 128 - 1) * 2.6) * .85; w.curve = cv; w.connect(e); const s = this.osc('sine', 170, t, .8, w); s.frequency.exponentialRampToValueAtTime(49, t + .11); s.frequency.exponentialRampToValueAtTime(38, t + .7); this.nz(t, .03, .3, 'lowpass', 1400, .7, o); this.send(e, this.rev, .25) }
    if (id == 'don') { const e = this.env(t, .002, .75, 1.05, o), s = this.osc('sine', 128, t, 1.2, e), s2 = this.osc('sine', 204, t, .5, this.env(t, .002, .22, .34, o)); s.frequency.exponentialRampToValueAtTime(66, t + .09); s2.frequency.exponentialRampToValueAtTime(108, t + .08); this.nz(t, .05, .4, 'bandpass', 900, .8, o); this.send(e, this.rev, .8); this.bit('BOOM', t, { rate: .9, g: .7, rv: .5, hp: 30 }) }
    if (id == 'water') this.water(t, .95); if (id == 'thunder') this.thunder(t);
    if (id == 'sub808') { const e = this.env(t, .004, 1, 1.9, o), w = this.c.createWaveShaper(), c = new Float32Array(257); for (let i = 0; i < 257; i++) c[i] = Math.tanh((i / 128 - 1) * 2.2) * .8; w.curve = c; w.connect(e); const f = hz(24 + (this.comp.root() + 4) % 12 + 4), s = this.osc('sine', 120, t, 2, w); s.frequency.exponentialRampToValueAtTime(f, t + .09) }
    if (id == 'orch') { const r = 48 + this.comp.root(); const e = this.env(t, .004, .2, .55, o), l = this.filt('lowpass', 5200, 1, e); this.sweep(l, t, 7000, 3000, .5, 700); this.send(e, this.rev, .9); for (const oc of [-12, 0, 12]) for (const n of [0, 3, 7]) for (const c of [-9, 8]) this.osc('sawtooth', hz(r + oc + n), t, .6, l, c); this.nz(t, .12, .2, 'bandpass', 2200, .6, o) }
    // BLEEP：いまの和音を、丸い電子の音が16分で駆け上がって、こだまへ消える
    if (id == 'bleep') { const v = this.comp.at(Math.max(0, this.bar) % 4, this.step % 16).v, s2 = this.st, up = [...v, ...v.map(n => n + 12), v[0] + 24]; [...up, up.at(-2), up.at(-1)].forEach((n, i) => { const x = t + i * s2, e = this.env(x, .002, .13, s2 * 1.5, o); this.osc('triangle', hz(n + 12), x, s2 * 1.6, this.filt('lowpass', 3200, 1, e)); this.send(e, this.dly, .5) }) }
    if (id == 'laser') { const e = this.env(t, .002, .22, .2, o), s = this.osc('sawtooth', 3000, t, .24, this.filt('lowpass', 6000, 3, e)); s.frequency.exponentialRampToValueAtTime(120, t + .18); this.send(e, this.dly, .7) }
  }
  // 押している間だけのもの
  holdOn(id) {
    if (!this.c || this.held[id]) return; const t = this.c.currentTime, st = this.st; this.held[id] = 1;
    if (/^st\d/.test(id)) this.tape({ loop: 16 / +id.slice(2) * st }); if (id == 'brake') this.tape({ brake: 1 }); if (id == 'trans') this.tape({ gate: 1 / (st * 2) }); if (id == 'cut') this.cut = true;
    if (id == 'siren') { const e = this.G(0); e.gain.setTargetAtTime(.2, t, .02); e.connect(this.b.fx); this.send(e, this.dly, .8); const o = this.c.createOscillator(), l = this.c.createOscillator(), a = this.G(300); o.type = 'square'; o.frequency.value = 620; l.frequency.setValueAtTime(2, t); l.frequency.linearRampToValueAtTime(6, t + 2.5); l.connect(a).connect(o.frequency); o.connect(this.filt('lowpass', 2400, 2, e)); o.start(); l.start(); this.held[id] = () => { const x = this.c.currentTime; e.gain.setTargetAtTime(0, x, .03); o.stop(x + .3); l.stop(x + .3) } }
    if (id == 'rain' && this.shower) { this.shower.gain.setTargetAtTime(1.9, t, .35); for (let i = 0, x = 0; i < 9; i++, x += .3 / (1 + i * .35)) this.plip(t + x, .35 + .3 * Math.random(), this.b.fx) } // 降り始めの数滴のあとに、雨が来る
    // NEEDLE：押している間、拍の升目にぴったり乗った針の音を、左右に散らして鳴らす
    if (id == 'needle') {
      const R = this.c.sampleRate, n = Math.round(16 * st * R), b = this.c.createBuffer(2, n, R), F = [1900, 2500, 3100, 3700, 4300];
      for (let i = 0; i < 32; i++) { const roll = i > 27; if (!roll && (i * 5) % 13 > 7) continue; for (let r = 0; r < (roll ? 2 : 1); r++) { const at = Math.round((i + r / 2) * st / 2 * R), f = F[(i * 3 + r) % 5], pan = Math.sin(i * 2.4), g = .13 + .09 * (i % 4 == 0); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c), a = g * Math.sqrt(.5 + (c ? .5 : -.5) * pan); for (let j = 0; j < R * .012; j++) d[(at + j) % n] += a * Math.exp(-j / R / .0035) * (Math.sin(6.2832 * f * j / R) + .12 * (Math.random() * 2 - 1)) } } }
      const s = this.c.createBufferSource(), e = this.G(1); s.buffer = b; s.loop = true; s.connect(e).connect(this.b.fx); this.send(e, this.dly, .18); const at = Math.max(t, this.next); s.start(at, (this.step % 16) * st % b.duration); this.held[id] = () => { const x = this.c.currentTime; e.gain.setTargetAtTime(0, x, .012); s.stop(Math.max(x, at) + .1) }
    }
    if (id == 'echoout') { this.throw.gain.setTargetAtTime(1, t, .01); this.fb.gain.setTargetAtTime(.82, t, .01); this.pre0.gain.value = 0; this.youG.gain.setTargetAtTime(0, t + st, .02); this.aiG.gain.setTargetAtTime(0, t + st, .02) }
    this.q.push({ t, p: 'shot', v: id, g: 1 });
  }
  holdOff(id) { const h = this.held[id]; if (!h) return; delete this.held[id]; if (id == 'rain') this.shower?.gain.setTargetAtTime(0, this.c.currentTime, .6); if (/^st\d/.test(id)) this.tape({ loop: 0 }); if (id == 'brake') this.tape({ brake: 0 }); if (id == 'trans') this.tape({ gate: 0 }); if (id == 'cut') { this.cut = false; this.crash(this.c.currentTime + .004) } if (typeof h == 'function') h(); if (id == 'echoout') { this.set('echo', this.v.echo); this.levels() } }
  rewind() { this.tape?.({ rewind: 1 }); this.q.push({ t: this.c.currentTime, p: 'shot', v: 'rewind', g: 1 }) }
  // ── 絵のための耳
  drain(now = this.c?.currentTime || 0) { const out = []; this.q = this.q.filter(e => e.t <= now ? (out.push(e), false) : true); return out }
  bands() { if (!this.an) return [0, 0, 0]; this.an.getByteFrequencyData(this.spec); const f = this.c.sampleRate / 2048, a = (lo, hi) => { let s = 0, i = lo / f | 0; const j = Math.max(i + 1, hi / f | 0); for (let k = i; k < j; k++) s += this.spec[k]; return s / (j - i) / 255 }; return [a(30, 130), a(300, 2200), a(5000, 12000)] }
}
