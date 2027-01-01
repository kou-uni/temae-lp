/*! TERN (c) 2026 temae.art / kouichi shimose. All rights reserved. Do not copy, republish, or use an AI system to reproduce this work without written permission. See rights.txt */
// 舞台。手（DJ 台・指・鍵盤）、AI、脳波、部屋、Vault の5つをつなぎ、音と絵へ渡す。
// ?sec=5 で録画の長さ、window.__dj は試験の入口。
import { Sound, VOICES, ARTS, CUTS } from './audio.js?v=29c851fa40';
import { GENRES, ORDER } from './music.js?v=29c851fa40';
import { WAYS, SUITS } from './ways.js?v=29c851fa40';
import { ADDED } from './genres.js?v=29c851fa40';
import { Visual, WORLDS, LOOKS, FLOCK } from './vj.js?v=29c851fa40';
import { track, trackPlay } from './track.js?v=29c851fa40';
import { Deck, FN, OWNER, isPad } from './deck.js?v=29c851fa40';
const $ = i => document.getElementById(i), clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), pick = a => a[Math.random() * a.length | 0], now = () => performance.now();
const S = new Sound(), V = new Visual($('stage')), still = matchMedia('(prefers-reduced-motion:reduce)').matches, phone = matchMedia('(max-width:760px)');
const later = (t, f) => setTimeout(f, Math.max(0, (t - S.c.currentTime) * 1000)), C = { bone: '#F4EAD8', ai: OWNER.AI, mind: OWNER.MIND, nature: OWNER.NATURE, vault: OWNER.VAULT, stage: OWNER.STAGE };
let live = false, server = false;

// ── 脳波（いまは作り物）。本物が届いたら brain.feed(マイクロボルト) を呼び、brain.real = true にする
const FSR = 250, BUF = 1500, SEC = BUF / FSR, MODE = [[26, 3, 62], [11, 5, 74], [4, 13, 112]];
const brain = { real: false, mode: .5, buf: new Float32Array(BUF), w: 0, calm: .4, focus: .3, jaw: 0, hr: 74, t: 0, al: 11, be: 5, bT: -9, jT: -9, nextBlink: 4, seen: -9, jawOn: 0, lo: 0,
  feed(y) { this.t += 1 / FSR; this.buf[this.w] = y; this.w = (this.w + 1) % BUF; this.lo += (y - this.lo) * .12; if (this.lo > 55 && this.t - this.seen > .6 && this.t - this.jT > 1.2) { this.seen = this.t; onBlink() } },
  last(n) { return Float32Array.from({ length: n }, (_, i) => this.buf[(this.w - n + i + BUF) % BUF]) },
  dice() { return (Math.abs(this.last(1)[0]) * 7.31) % 1 } };
let xp = 0, yp = 0, pk = 0; const ph = [14.5, 17, 20, 23.5, 27].map(f => [f, Math.random() * 6]);
function fake() {
  const b = brain, m = b.mode * 2, i = Math.min(1, m | 0), [a, be, hr] = MODE[i].map((v, j) => v + (MODE[i + 1][j] - v) * (m - i)); b.al += (a - b.al) / 400; b.be += (be - b.be) / 400; b.hr += (hr + 25 * heat - b.hr) / 2500;
  if (b.t > b.nextBlink) { b.bT = b.t; b.nextBlink = b.t + 5 + Math.random() * 8 }
  const t = b.t; pk = pk * .97 + (Math.random() - .5) * 5; let x = pk + b.al * (.65 + .35 * Math.sin(t * 1.7)) * Math.sin(6.2832 * 10 * t + .6 * Math.sin(t * .9)) + 4 * Math.sin(6.2832 * 6 * t);
  for (const p of ph) { p[1] += (Math.random() - .5) * .15; x += b.be * .6 * Math.sin(6.2832 * p[0] * t + p[1]) }
  x += 230 * Math.exp(-(((t - b.bT - .15) / .06) ** 2)); if (t - b.jT < .9) x += (Math.random() - .5) * 150;
  const y = .921 * (yp + x - xp); xp = x; yp = y; b.feed(y);
}
let slowF = .3, slowC = .4, upT = -99;
function bands() { // 2秒の窓で、8–13Hz（休息）・13–30Hz（集中）・30Hz〜（筋肉）を測る
  const n = 500, x = brain.last(n); let T = 0, a = 0, b = 0, g = 0; for (let i = 0; i < n; i++) x[i] *= .5 - .5 * Math.cos(6.2832 * i / n);
  for (let k = 8; k <= 110; k += 2) { let c = 0, s = 0; const w = 6.2832 * k / n; for (let i = 0; i < n; i++) { c += x[i] * Math.cos(w * i); s += x[i] * Math.sin(w * i) } const p = c * c + s * s, f = k / 2; if (f < 8) T += p; else if (f < 13) a += p; else if (f < 30) b += p; else g += p }
  const all = T + a + b + 1, m = Math.min(1, g / (all + g) * 2.2), q = m > .45 ? .02 : .2; brain.calm += (a / all - brain.calm) * q; brain.focus += (b / all - brain.focus) * q; brain.jaw += (m - brain.jaw) * .5;
  if (brain.jaw > .5 && !brain.jawOn) { brain.jawOn = 1; onJaw() } if (brain.jaw < .25) brain.jawOn = 0;
  // ゆっくりした変化：いつもの自分より上がった・落ち着いた、だけを拾う
  slowF += (brain.focus - slowF) * .012; slowC += (brain.calm - slowC) * .012; if (!live || brain.t - upT < 12) return;
  if (brain.focus > slowF + .14) { upT = brain.t; S.breath = .035; setTimeout(() => S.breath = 0, 15000); mark('FOCUS UP: FASTER', C.mind) }
  else if (brain.calm > slowC + .16) { upT = brain.t; S.breath = -.03; setTimeout(() => S.breath = 0, 15000); S.dub = S.bar + 2; mark('SETTLED: ECHO', C.mind) }
}
S.brain = () => ({ note: clamp(Math.round(4.5 + brain.last(1)[0] / 9 + brain.focus * 3), 0, 9), focus: clamp(brain.focus), calm: clamp(brain.calm), pulse: V.f.pulse });

// 効いた瞬間の印。波と一緒に左へ流れる
let marks = [], mrow = 0;
function mark(text, col = C.bone) { marks.push({ t: brain.t, text, col, row: text ? mrow++ % 2 : 0 }); marks = marks.filter(m => brain.t - m.t < SEC) }
function onBlink() { if (!live) return; V.blink(); S.bird(); mark('BLINK', C.mind) }
function onJaw() { if (!live) return; mark('CLENCH', C.mind); heat = clamp(heat + .22); if (S.running) S.shot('orch'); fx.blk = now() + 900 }

// ── 右上のひとこと：いま誰が何をしたか
let told = ['', 0]; const tell = t => told = [t, now()]; let mT = 0; function msg(t, ms = 4310) { $('msg').textContent = t; $('msg').classList.add('on'); clearTimeout(mT); mT = setTimeout(() => $('msg').classList.remove('on'), ms) }

// ── 高ぶり：満タンで1小節だけ鼓動になり、そのあと8小節、別のジャンルの太鼓と別の色になる
let heat = 0, busy = 0;
const hot = () => S.hot >= S.bar && S.bar > S.heartUntil;
function peak() { if (S.hot >= S.bar || !S.running) return; heat = 1; const g = pick(ORDER.filter(x => x != S.g)); setTimeout(() => S.kit(g), 0);
  S.atBar(t => { S.heartUntil = S.bar; S.hot = S.bar + 8; later(t, () => mark('OVERFLOW', C.mind)); S.atBar(t => { S.comp.steal('drums', g); S.crash(t); later(t, () => { V.to(V.other(), 1); V.shout(GENRES[g].name + ' DRUMS', C.bone, 2) }) }) }) }
function heatStep(dt) {
  if (S.hot >= S.bar && S.running) { heat = clamp((S.hot - S.bar + 1) / 9); if (S.hot == S.bar) land = true; return } if (land) { land = false; heat = 0; S.comp.src = {}; S.comp.write(); mark('LANDED', C.mind) }
  heat = clamp(heat + ((clamp((brain.hr - 78) / 40) * .075 + clamp(brain.focus - .45) * .06) + busy * .13 - .022) * dt); busy *= Math.exp(-dt * 1.5); if (heat >= 1) peak();
}
let land = false;

// ── AI：8小節ごとに、DJ 専用の小さな AI が3つの手順を書く → Laya が確率をつける → 脳波がサイコロを振って1つ選ぶ
const A = { way: 'cuts', wayAt: 0, kept: false, rows: null, plans: [], p: [], src: '', t: 0, pick: -1, now: false, ev: [], at: 0, asking: false, hold: false, last: [], love: [], undo: [], since: 0, sing: 0, state: '', plan: '', before: null };
const LIKE = { hiphop: 'ahh fresh sub808 +horns +voice strip brake', jazz: '+horns modulate fill +perc ohyeah', paranoia: 'drop drop laser +strings half sub808', lofi: 'strip +strings spell echo moon', origin: 'spell +strings +perc moon echo', acid: 'drop laser rise +perc half echo', funk: '+horns strip fill +perc fresh orch brake', deep: 'strip echo dub +strings +perc strip fill moon' };
for (const g in ADDED) { LIKE[g] = ADDED[g].like; SUITS[g] = ADDED[g].suits }
const POS = { fill: [3, 7], drop: [4], strip: [0, 2], dub: [0, 4], half: [4], modulate: [4], spell: [0, 4], brake: [3, 7], echo: [3, 7], rise: [3, 7] };
// 流儀：32小節ごとと、ジャンルが替わったときに、脳波が選び直す。自分で選んだら、次にジャンルが替わるまでそのまま
function setWay(w, mine) { A.wayAt = S.bar; A.kept = !!mine; if (w == A.way) return; A.way = w; if (live) { mark('AI STYLE: ' + WAYS[w][0], C.ai); tell('AI STYLE: ' + WAYS[w][0]) } }
function newWay() { const d = brain.dice(), fit = SUITS[S.g], all = Object.keys(WAYS), l = d < .67 ? fit : all.filter(w => !fit.includes(w)); setWay(l[Math.random() * l.length | 0]) }
let table = null; // 裏方がいない版（スマホ・公開ページ）は、育てた DJ モデルが先に書いておいた手順から選ぶ
function fromTable() {
  const near = h => [1, 4, 8].sort((a, b) => Math.abs(a - h) - Math.abs(b - h)), h = near(Math.round(heat * 9)), k = handNow() == 'scratch' ? 's' : 'n', ok = p => parse(p).every(e => !(e.k == 'layer' && e.on == !!S.ai[e.x]) && !A.undo.includes(e.x) && !(e.k == 'genre' && (S.bar - A.since < stay() || S.v.hands < .25 || e.x == S.g)) && !(e.k == 'spell' && S.v.secret <= .05));
  let L = []; for (const x of h) { L = L.concat((table[`${A.way} ${S.g} ${x} ${k}`] || []).filter(p => ok(p) && !L.includes(p))); if (L.length >= 6) break } if (L.length < 3) return null;
  const w = L.map(p => parse(p).reduce((a, e) => a * (A.love.includes(e.x) ? 2.5 : A.last.includes(nameOf(e)) ? .3 : 1), 1)), P = []; while (P.length < 3) { let c = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while (i < L.length - 1 && (c -= w[i]) > 0) i++; P.push([L[i], w[i]]); L.splice(i, 1); w.splice(i, 1) }
  return { plans: P.map(p => p[0]), p: P.map(p => p[1]), src: 'table' };
}
function houseRules() { // 手順の控えも読めなかったときの決まり
  const one = () => { const n = 1 + (Math.random() * (1 + 3 * S.v.hands * (.4 + heat)) | 0), ev = [], pool = LIKE[S.g].split(' ').concat('fill', 'dub', '+' + pick(Object.keys(S.ai)));
    for (let i = 0; i < n; i++) { let x = pick(pool); if (ev.some(e => e[2] == x) || A.last.includes(x) || A.undo.includes(x)) continue; if (x[0] == '+') { if (S.ai[x.slice(1)]) x = '-' + x.slice(1); ev.push([pick([0, 4]), x, x]) } else if (POS[x]) { const b = pick(POS[x]); if (x == 'drop') ev.push([b - 1, 'rise', 'rise']); ev.push([b, x, x]) } else ev.push([pick([3, 4, 7]), 'shot ' + x, x]) }
    if (S.bar - A.since > stay() && Math.random() < .6) ev.push([4, 'genre ' + pick(ORDER.filter(g => g != S.g)), 'genre']); return ev.sort((a, b) => a[0] - b[0]).map(e => `${e[0]} ${e[1]}`).join('; ') || '0 hold' };
  const P = [one()]; for (let i = 0; P.length < 3; i++) { const x = one(); if (i > 20 || !P.includes(x)) P.push(x) } return { plans: P, p: [1 / 3, 1 / 3, 1 / 3], src: 'house' };
}
const handNow = () => now() - hand.t < 5000 ? hand.k : 'none', hand = { k: 'none', t: -9e9 }, touch = k => { hand.k = k; hand.t = now(); busy = Math.min(1.3, busy + (k == 'pads' ? .12 : .02)) };
const snap = () => ({ genre: S.g, way: A.way, bar: Math.max(0, S.bar - A.since), you: Object.keys(S.you).filter(k => S.you[k]), ai: Object.keys(S.ai).filter(k => S.ai[k]), heat: Math.round(heat * 9), calm: Math.round(clamp(brain.calm * 1.4) * 9), hand: handNow(), lead: Math.round(S.v.hands * 9), air: S.air.hum > 60 ? 'rain' : S.air.temp < 18 ? 'cold' : S.air.temp > 27 ? 'hot' : 'dry', last: A.last, love: A.love, undo: A.undo, wild: S.v.accident ?? .35 });
const stay = () => ADDED[S.g]?.stay || (GENRES[S.g].tape ? 64 : 24); // DEEP は潜る曲なので、AI は長くとどまる
// 録音の曲は転調できないので、代わりに響かせる。育てた DJ モデルは DEEP を習っていないので、近いジャンルから出るときの行き先に時々混ぜる
const NEAR = { deep: ['origin', 'acid', 'lofi'] }; for (const g in ADDED) NEAR[g] = ADDED[g].near;   // DJ の AI が習っていないジャンルへは、となりから3割で誘う
const fitDeep = p => { const L = Object.keys(NEAR).filter(g => g != S.g && NEAR[g].includes(S.g)); if (GENRES[S.g].tape) p = p.replace(/modulate/g, 'dub'); return L.length && Math.random() < .3 ? p.replace(/genre \w+/, 'genre ' + pick(L)) : p };
async function ask(soon) {
  if (A.asking) return; A.asking = true; let r = null;
  if (server) try { const q = await fetch('plan', { method: 'POST', signal: AbortSignal.timeout(3500), body: JSON.stringify(snap()) }); if (q.ok) r = await q.json() } catch { }
  r ??= table && fromTable() || houseRules(); r.plans = r.plans.map(fitDeep); Object.assign(A, { asking: false, plans: r.plans, p: r.p, src: r.src, cutP: r.cut || null, state: r.state || '', t: now(), pick: -1, now: !!soon }); const T = r.p.reduce((a, b) => a + b, 0) || 1; A.rows = r.plans.map((x, i) => `${String(Math.round(r.p[i] / T * 100)).padStart(2)}% ${x}`);
}
// AI のスクラッチ：8小節ごとに、判断モデル（Laya）が「しない／4小節目で合いの手／8小節目でつなぐ／両方」に確率をつけ、脳波のサイコロが1つ選ぶ。裏方がいない版は、流儀ごとの決まった確率を使う
const CUTP = { cuts: [.2, .27, .27, .26], punch: [.3, .3, .24, .16], desk: [.45, .2, .28, .07], peel: [.45, .2, .28, .07], space: [.6, .2, .18, .02], journey: [.4, .15, .38, .07] }, CUTAT = [[], [3], [7], [3, 7]]; let cut = null, saidC = [];
const cutRate = () => { if (!cut || S.c.currentTime < cut.t) return null; if (S.c.currentTime > cut.end) return cut = null; return clamp(cut.v[(S.c.currentTime - cut.t) * 100 | 0] || 0, -6, 6) };
function chooseCut() { const p = A.cutP || CUTP[A.way], T = p.reduce((a, b) => a + b, 0) || 1; let d = brain.dice() * T, i = 0; while (i < 3 && (d -= p[i]) > 0) i++; A.cuts = CUTAT[i]; A.cutBy = A.cutP ? 'laya' : 'table' }
function scratchAt(k, t) { // 4小節目は後ろ半分だけ、8小節目は1小節まるごと
  if (!A.cuts?.includes(k) || jog.on || A.hold || songOn || S.v.hands < .06 || S.solo >= S.bar || A.ev.some(e => e.k == 'brake' && A.at + e.b == S.bar + 1)) return; const long = k == 7, at = t + (long ? 0 : 8 * S.st), art = fresh(CUTS, saidC), c = S.cutUp(fresh(S.short, saidN), art, at, long ? 16 : 8); if (!c) return;
  cut = c; saidC = [...saidC, art].slice(-3); saidN = [...saidN, c.n].slice(-5); sayAt = S.bar; later(at, () => mark('AI SCRATCH: ' + c.art, C.ai)) }
const TOK = /^(\d) (?:([+-])(\w+)|shot (\w+)|genre (\w+)|(\w+))$/, parse = l => l.split(';').map(x => TOK.exec(x.trim())).filter(Boolean).map(m => ({ b: +m[1], k: m[2] ? 'layer' : m[4] ? 'shot' : m[5] ? 'genre' : m[6], on: m[2] == '+', x: m[3] || m[4] || m[5] || m[6] }));
const nameOf = e => e.k == 'layer' ? (e.on ? '+' : '-') + e.x : e.x;
function choose(bar, t) {
  const d = brain.dice(), T = A.p.reduce((a, b) => a + b, 0) || 1; let c = 0, i = 0; for (; i < A.p.length - 1; i++) { c += A.p[i] / T; if (d < c) break }
  A.before = { ai: { ...S.ai }, g: S.g, lift: S.comp.lift }; A.pick = i; A.now = false; chooseCut(); A.plan = A.plans[i]; A.ev = parse(A.plan); A.at = bar; for (const e of A.ev) if (e.k == 'genre' && GENRES[e.x]) S.ready(e.x); const ans = asked; asked = false; later(t, () => { A.t2 = now(); mark(ans ? 'AI ANSWERS IN SOUND' : 'MIND PICKS ' + (i + 1), ans ? C.ai : C.mind) });
}
const LABEL = { fill: 'DRUM FILL', drop: 'DROP', rise: 'RISE', strip: 'STRIP', dub: 'DUB', half: 'HALF TIME', modulate: 'KEY CHANGE', spell: 'CAST', brake: 'BRAKE', echo: 'ECHO' };
function exec(e, bar, t) { // 小節の頭で1手
  const st = S.st, n = nameOf(e); if (e.k == 'hold' || bar < A.sing && (e.k == 'strip' || e.k == 'half')) return;
  if (e.k == 'layer') { S.ai[e.x] = e.on; later(t, paint) } if (e.k == 'genre' && GENRES[e.x]) { if (GENRES[S.g].tape && bar - A.since < stay()) return; genre(e.x, t) }
  if (e.k == 'shot') { if (VOICES[swap(e.x)]) e = { ...e, x: swap(e.x) }; if (VOICES[e.x] && (A.way != 'cuts' || Math.random() < .4)) { if (jog.on) return; const r = voice(t, Math.random() < .5 ? VOICES[e.x] : null); if (r) later(t, () => mark('AI VOICE: ' + r, C.ai)); A.last = [...A.last, n].slice(-3); return } if (VOICES[e.x]) { if (jog.on) return; const was = S.wax; later(t, () => S.shot(e.x)); later(t + 1.6, () => { if (!jog.on && S.wax == VOICES[e.x] && was && was != S.wax) S.pickWax(was) }) } else if (e.x == 'siren') { later(t, () => S.holdOn('siren')); later(t + st * 8, () => S.holdOff('siren')) } else S.shot(e.x, t) }
  if (e.k == 'fill') S.fill(t, st); if (e.k == 'rise') S.riser(t, st * 16); if (e.k == 'drop') { S.thin = -1; S.crash(t); S.shot('sub808', t); later(t, () => fx.push = 1) } if (e.k == 'strip') S.thin = bar + 1; if (e.k == 'dub') S.dub = bar + 1; if (e.k == 'half') S.half = bar + 3;
  if (e.k == 'modulate' && !two?.key && !GENRES[S.g].tape) { S.comp.lift = (S.comp.lift + pick([2, 5])) % 12; S.comp.write() } if (e.k == 'spell') spell(t, aired - spokeAt < gap()); if (e.k == 'brake') later(t, () => S.holdOff('brake'));
  if (e.k != 'genre') A.last = [...A.last, n].slice(-3); later(t, () => mark('AI ' + (e.k == 'layer' ? `${e.on ? 'IN' : 'OUT'}: ${e.x.toUpperCase()}` : e.k == 'shot' ? FN[e.x][0] : e.k == 'genre' ? GENRES[e.x].name.toUpperCase() : LABEL[e.k]), C.ai));
}
function undo() { const b = A.before; if (!b) return tell('NOTHING TO UNDO'); S.ai = { ...S.ai, ...b.ai }; S.comp.lift = b.lift; if (b.g != S.g) S.atBar(t => genre(b.g, t)); S.thin = S.dub = S.half = S.mute = -1; S.holdOff('echoout'); S.holdOff('brake'); A.undo = [...new Set([...A.ev.map(e => e.x), ...A.undo])].slice(0, 2); A.love = A.love.filter(x => !A.undo.includes(x)); log({ undo: true }); A.before = null; A.ev = []; A.rows = null; mark('YOU SAID NO', C.bone); paint() }
function love() { if (!A.plan) return tell('NOTHING YET'); A.love = [...new Set([...A.ev.filter(e => A.at + e.b <= S.bar).map(e => e.x), ...A.love])].slice(0, 2); A.undo = A.undo.filter(x => !A.love.includes(x)); heat = clamp(heat + .06); log({ love: true }); mark('YOU LOVED IT', C.bone) }
const log = o => server && A.state && fetch('log', { method: 'POST', body: JSON.stringify({ state: A.state, plan: A.plan, ...o }) }).catch(() => { });

// ── 偶発：つまみの分だけ、わざと事故を起こす
let borrowed = 0; // 借りてきた部品を返す小節
function accident(t) {
  const g = pick(ORDER.filter(x => x != S.g)), G = GENRES[g].name.toUpperCase(), part = pick(S.bar < A.sing ? ['bass', 'drums'] : ['bass', 'keys', 'lead', 'drums']), f = pick([
    () => { S.comp.steal(part, g); borrowed ||= S.bar + 8; later(t, () => mark(`ACCIDENT: ${G} ${part.toUpperCase()}`, C.stage)) }, () => { S.comp.steal(part, g); borrowed ||= S.bar + 8; later(t, () => mark(`ACCIDENT: ${G} ${part.toUpperCase()}`, C.stage)) },
    () => later(t, () => { fx.mir = now() + S.st * 16e3; mark('ACCIDENT: MIRROR', C.stage) }), () => later(t, () => { fx.blk = now() + S.st * 8e3; mark('ACCIDENT: TILES', C.stage) }), () => later(t, () => { fx.lookN = pick([1, 2, 3, 4, 5, 6].filter(i => i != lookN)); fx.look = now() + S.st * 32e3; mark('ACCIDENT: ' + LOOKS[fx.lookN], C.stage) }),
    () => { later(t + S.st * 12, () => S.holdOn('st16')); later(t + S.st * 15.8, () => S.holdOff('st16')); later(t + S.st * 12, () => mark('ACCIDENT: SKIP', C.stage)) }, () => { S.half = S.bar; later(t, () => mark('ACCIDENT: HALF', C.stage)) }]); if (part == 'drums') S.kit(g); f();
}

// 事故のレバーは、上げた瞬間にも起こす。いまの音が刻まれて絵が裂け、次の小節で本当に何かが入れ替わる。いちばん下まで下げると元に戻す
const jolt = { v: .35, t: 0 };
function wild(v) {
  if (v < jolt.v) jolt.v = v; if (v < .03 && borrowed) { borrowed = 0; S.atBar(() => { if (hot()) return; S.comp.src = {}; S.comp.write(); S.kit(S.g) }); return 'BACK TO PLAN' }
  if (v - jolt.v < .1 || now() - jolt.t < 700 || !S.running) return ''; jolt.v = v; jolt.t = now();
  if (!Object.values(S.held).some(Boolean)) { const id = v > .75 ? 'st32' : v > .45 ? 'st16' : 'st8'; S.holdOn(id); setTimeout(() => S.holdOff(id), S.st * 1e3 * (1.5 + 2.5 * v)) }
  V.f.tear = Math.max(V.f.tear || 0, .3 + .5 * v); S.atBar(t => songOn?.say || accident(t)); return `ACCIDENT ${PCT(v)}`;
}
// AI 側へ倒したのに AI の楽器が1つも鳴っていないときは、その場で1つ入る
let ledBy = .5, ledSay = ['', 0];
function lead(v) {
  const over = v >= .6 && ledBy < .6; ledBy = v; if (!over || A.hold || !S.running || Object.values(S.ai).some(Boolean)) return v >= .6 && now() - ledSay[1] < 1800 ? ledSay[0] : '';
  const x = pick((LIKE[S.g].match(/\+\w+/g) || ['+strings']).map(x => x.slice(1))); S.ai[x] = true; mark(`AI STEPS IN: ${x.toUpperCase()}`, C.ai); ledSay = [`${x.toUpperCase()} IN`, now()]; return ledSay[0];
}

// ── 声：小節の変わり目で、出すか・誰の声か・どう鳴らすかを決める。直前に出たものは避ける
let saidN = [], saidA = [], sayAt = 0; const fresh = (l, seen) => { const r = l.filter(x => !seen.includes(x)); return r[(brain.dice() * 997 + Math.random() * r.length | 0) % r.length] };
function voice(t, name) { const r = S.speak(name || fresh(brain.dice() < .7 ? S.short : S.lines, saidN), fresh(ARTS, saidA), t); if (!r) return null; saidN = [...saidN, r[0]].slice(-5); saidA = [...saidA, r[1]].slice(-4); sayAt = S.bar; return r.join(' / ') }
function chatter(k, bar, t) {
  if (bar < 2 || jog.on || A.hold || songOn || S.v.hands < .06 || S.solo >= bar) return; const q = ({ space: .4, peel: .55, cuts: 1.25 }[A.way] || 1) * (GENRES[S.g].tape ? .25 : 1);
  if (bar - sayAt < 2 || Math.random() > (.16 + .3 * (S.v.accident ?? .35) + (k == 7 ? .22 : k == 3 ? .08 : 0)) * q) return;
  const at = t + pick([0, 0, 8, 12]) * S.st, r = voice(at); if (r) later(at, () => mark('VOICE: ' + r, C.mind));
}
// 旅の案内（街のあるジャンルだけ）：いまの節と、次のドロップまでの小節
const trip = () => { const M = S.comp, T = M?.T, F = T?.form; if (!S.running || !(ADDED[S.g]?.fx.city || ADDED[S.g]?.fx.aero) || !F || !M.G.tape) return null; const i = M.pos >> 3, e = M.pos % 8, D = j => 'DW'.includes(F[j % F.length]); let n = 1; while (!D(i + n) && n < F.length) n++; const now = S.step - (S.next - S.c.currentTime) / S.st, k = Math.max(0, Math.min(1, (now % 16) / 16)); return { f: F[i], u: (e + k) / 8, i, n: F.length, form: F, to: D(i) ? 0 : n * 8 - e } };
function hook() { if (!S.hook()) return ''; mark('HOOK: 4 BARS', C.bone); V.shout('HOOK', C.bone, 1); return 'HOOK: 4 BARS' }

// ── 小節と16分の時計
S.onBar = (bar, t) => {
  const k = bar % 8; if (k == 6 && bar - A.wayAt >= 30 && !A.kept) newWay(); if (A.rows && A.pick < 0 && (k == 0 || A.now)) choose(bar, t); for (const e of A.ev) if (A.at + e.b == bar) exec(e, bar, t);
  { const n = V.neo && trip(); if (n && n.f == 'U' && n.to > 0 && n.to < 4) later(t, () => V.shout(String(n.to), C.bone, 2)) }   // ドロップまで 3・2・1 を、群れが空に書く
  scratchAt(k, t); const loud = songOn?.say; aired += 16 * S.st; if (loud) stage(bar, t); else if (k == 3 && due()) spell(t);
  if (k == 6 && !A.hold && S.v.hands > .06) ask(); if (bar && !loud && Math.random() < (S.v.accident ?? .35) ** 1.5 * .8) accident(t); chatter(k, bar, t);
  if (k == 0 && bar) later(t, () => { const w = V.other(brain.dice()); if (!songOn) V.to(w, bar % 24 == 0 ? Math.random() * 3 | 0 : V.shape) }); if (borrowed && bar >= borrowed && !hot()) { borrowed = 0; S.comp.src = {}; S.comp.write() }
};
S.onStep = (step, t) => { const k = step % 16, d = S.bar - A.at; if (songOn?.say && k == 8) { const b = S.bar - songOn.b0; if (songOn.kind == 'questions' && b == 3 || songOn.kind == 'decisions' && b == 1) S.mute = S.bar } for (const e of A.ev) { if (e.k == 'drop' && e.b == d + 1 && k == 8) S.mute = S.bar; if (e.k == 'brake' && (e.b == d + 1 && k == 12)) later(t, () => S.holdOn('brake')); if (e.k == 'echo') { if (e.b == d && k == 12) later(t, () => S.holdOn('echoout')); if (e.b == d - 1 && k == 4) later(t, () => S.holdOff('echoout')) } } };

// ジャンルが替わったら、旋律を隠しているものを全部どけて、8小節は旋律を抜かせない
function genre(g, t = S.c.currentTime) { track('genre', g); S.go(g); S.thin = S.half = S.mute = S.solo = -1; S.you.lead = true; borrowed = 0; A.sing = S.bar + 8; want = g; A.since = S.bar; newWay(); later(t, () => { V.ink(g); if (!songOn) V.home(g); V.shout(GENRES[g].name.toUpperCase(), C.bone, 2); paint() }) }
const wantGenre = g => { if (S.running) { const my = ++wantN; S.kit(g); const on = () => my == wantN && S.atBar(t => my == wantN && genre(g, t)), w = S.ready(g); w ? w.then(on) : on() } else { S.go(g); S.bpm = GENRES[g].bpm * S.pitch; V.ink(g) } want = g; paint() }; let want = 'hiphop', wantN = 0;
// まんなかのつまみ：回すとジャンル。LOAD 2 を押しながら回すと見た目、LOAD 1 を押しながら回すと Vault の旅
const CLASSIC = document.documentElement.dataset.ui == 'classic'; const NEO = !!V.fl && !CLASSIC, lookName = () => LOOKS[NEO && !lookN ? FLOCK : lookN]; let lookN = 0, tuneTo = null, tuneT = 0, tuneQ = 0; const grip = {}; /* 見た目を替えても、絵のもと（FLOCK か版画か）は入口で決まったまま。替わるのは刷り方だけ */ const setLook = i => { lookN = (i % FLOCK + FLOCK) % FLOCK; fx.look = 0; skin(); tell('LOOK: ' + lookName()); mark('LOOK: ' + lookName(), C.stage); paint() };
function tune(d) { tuneQ += d; if (Math.abs(tuneQ) < 1) return; const s = Math.sign(tuneQ); tuneQ = 0; for (const k of ['look', 'melody']) if (k in grip) grip[k] = 1; if ('look' in grip) return setLook(lookN + s); if ('melody' in grip) return travel(s);
  tuneTo = ORDER[(ORDER.indexOf(tuneTo ?? want) + s + ORDER.length) % ORDER.length]; const n = GENRES[tuneTo].name.toUpperCase(); tell('NEXT: ' + n); if (live) V.shout(n, C.stage, 1); markGenre(tuneTo); clearTimeout(tuneT); tuneT = setTimeout(() => { const g = tuneTo; tuneTo = null; if (g != want) wantGenre(g); else paint() }, 260) }
// LOAD の2つと、2台目が載っているときの右の CUE は「押しながら回す」のためにも使うので、回さずに離したときだけ自分の働きをする（時刻は押した瞬間のもの）
const CLUTCH = new Set(['look', 'melody', 'tap2']);
function clutch(f, on) { if (on) { grip[f] = 0; grip['@' + f] = S.c?.currentTime; glow(f); return } const used = grip[f], t = grip['@' + f]; delete grip[f]; delete grip['@' + f]; if (used === 0) act(f, true, t) }

// ── Vault：ふだんは黙っていて、ときどき一言だけ舞台を取る。前の一言からリンクと想起をたどった先の言葉なので、1回の演奏が考えの鎖になる
// 出る間隔は VAULT のつまみ（まんなかで約100秒）。脳波が静かなほど浮かびやすく、倍の時間が過ぎたら必ず出る
// 平文は手元の画面だけ。録画中は暗号のまま開かない（V.draw の veil）
let stars = null, at = null, songOn = null, near = {};
function fakeSky() { const n = 260, p = [], e = [], d = Array(n).fill(1); for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, z = Math.random() * 2 - 1, r = .45 + .5 * Math.random(); p.push(Math.cos(a) * r * Math.sqrt(1 - z * z), z * r, Math.sin(a) * r * Math.sqrt(1 - z * z)); if (i) e.push([i, Math.random() * i | 0]) } return { p, e, d, f: Array(n).fill(0) } }
function sky(m) { stars = m; near = {}; for (const [a, b] of m.e) { (near[a] ||= []).push(b); (near[b] ||= []).push(a) } V.stars(m) }
const step1 = i => near[i]?.length ? pick(near[i]) : Math.random() * stars.f.length | 0;
let aired = 0, spokeAt = null, saidOnce = false, asked = false; const gap = () => 100 * (1.6 - S.v.secret);
function due() { spokeAt ??= aired + 40 - gap(); const w = aired - spokeAt, g = gap(); return server && S.v.secret > .05 && w > g && !songOn && !casting && !S.songs.length && !jog.on && !hot() && heat < .92 && (!saidOnce || w > 2 * g || Math.random() < (brain.calm > slowC + .03 ? .7 : .25)) }
let casting = false, led = false; async function spell(t, quiet) { // led＝皿やつまみで自分で歩いたとき。その近くの言葉を歌わせる。quiet＝さっき言ったばかりのとき。前の旋律だけをくり返す
  if (casting || !stars || songOn?.say) return; casting = true; let s = quiet && !led ? lastSpell : null, say = null, way = null; if (s) s = { ...s, kind: '' }; else if (server) try { const r = await fetch('spell' + (led ? '?at=' + at : ''), { signal: AbortSignal.timeout(2500) }); if (r.ok) { s = await r.json(); ({ line: say = null, way = null } = await (await fetch('reveal?id=' + s.id, { signal: AbortSignal.timeout(2500) })).json()) } } catch { }
  if (!s) { const path = [at ?? (Math.random() * stars.f.length | 0)]; while (path.length < 6) path.push(step1(path.at(-1))); s = { id: 'r' + Date.now(), path, kinds: [], mood: pick(['warm', 'tense', 'bright', 'hollow']), len: 24, cipher: [...crypto.getRandomValues(new Uint8Array(24))] } }
  casting = led = false; if (!S.running) return; S.atBar(t => { const ev = S.comp.sing(s.cipher, s.mood, say ? s.kind : ''); S.songs.push({ ev, at: 0, bars: 4, note: s.id, loud: !!say, old: clamp((s.days || 0) / 120) }); const me = songOn = { ...s, until: S.bar + 4, say, b0: S.bar, n3: ev.filter(e => e.b < 3 && !e.ghost).length }; if (s.kind) lastSpell = s; at = s.path.at(-1);
    if (say) { spokeAt = aired; saidOnce = true; S.solo = S.bar + 3; A.ev = []; borrowed &&= S.bar + 4 }
    later(t, () => { V.cast(me); mark(say ? 'VAULT SPEAKS' : 'VAULT SINGS', C.vault); if (!say) { if (Math.random() < .5) V.to(6); return } V.speak({ text: say.toUpperCase(), src: s.src, way: s.path.map((n, i) => ({ n, name: way?.[i] || '', kind: s.kinds[i - 1] })), hex: s.cipher, big: s.kind == 'concepts', label: ['VAULT ' + String(s.src).padStart(4, '0'), ({ insights: 'INSIGHT', questions: 'QUESTION', decisions: 'DECISION', interests: 'INTEREST', concepts: 'CONCEPT', projects: 'PROJECT', tendencies: 'HABIT' })[s.kind], ...(s.days == null ? [] : [`${s.open ? 'OPEN ' : ''}${s.days} DAYS${s.open ? '' : ' AGO'}`]), s.links + ' LINKS'] }) }) });
}
// 種類ごとに、曲のほうが言葉に合わせる。問い＝最後に全部止まり、AI が次の8小節で答える。決定＝溜めて落ち、判子のように決まる
// 気づき＝暗号のまま2小節待ち、いっぺんに開く。概念＝言葉ひとつを半分の速さで。関心＝思考の地図の中で、線の先まで聞こえる
function stage(bar, t) {
  const o = songOn, b = bar - o.b0, K = o.kind; if (b == 0) { if (K == 'decisions' || K == 'insights') S.thin = bar + 1; if (K == 'concepts') S.half = bar + 3; if (K == 'interests' || K == 'projects') later(t, () => V.to(6)) }
  if (b == 1 && K == 'insights') S.riser(t, S.st * 16); if (b == 2 && K == 'decisions') { S.thin = -1; S.crash(t); S.shot('sub808', t); later(t, () => { fx.push = 1; V.to(V.other()); V.open(99, true) }) }
  if (b == 2 && K == 'insights') { S.crash(t); later(t, () => V.open(99)) } if (b == 3) { later(t, () => V.open(99)); if (K == 'questions') asked = !A.hold && S.v.hands > .06 }
}
let genreOn = null;  // 狭い画面では帯が横に長いので、いまのジャンルを見える所へ送る
function markGenre(g, how = 'smooth') { document.body.classList.toggle('aero', !!ADDED[g]?.fx.aero); const box = $('genres'); for (const b of box.children) b.setAttribute('aria-pressed', b.dataset.g == g); if (g == genreOn) return; genreOn = g; const b = [...box.children].find(b => b.dataset.g == g); if (b && box.scrollWidth > box.clientWidth) box.scrollTo({ left: b.offsetLeft - box.offsetLeft - (box.clientWidth - b.offsetWidth) / 2, behavior: how }) }
const reMark = () => { const g = genreOn; if (g) { genreOn = null; markGenre(g, 'instant') } }; new ResizeObserver(reMark).observe($('genres')); document.fonts?.addEventListener?.('loadingdone', reMark);  // 帯が出た時、幅が変わった時、書体が届いた時に送り直す
let lastSpell = null, trail = [], tq = 0;
function travel(d) { if (!stars) return; tq += Math.abs(d); if (tq < 2) return; tq = 0; at = step1(at ?? 0); led = true; trail = [...trail, at].slice(-7); if (V.name != 'MEMORY') V.to(6); if (!songOn) V.cast({ path: trail }); tell('VAULT ' + String(at).padStart(4, '0')) }
async function reveal() { if ($('plain').hidden == false) return $('plain').hidden = true; if (!lastSpell || !server) return tell('NOTHING TO DECRYPT'); try { const r = await (await fetch('reveal?id=' + lastSpell.id)).json(); if (!r.line) return; const b = $('plain'); b.replaceChildren(); for (const [k, v] of [['small', 'ONLY ON THIS SCREEN. NOT IN THE FILM.'], ['p', r.line], ['small', r.way.map((t, i) => (i ? lastSpell.kinds[i - 1] == 'echo' ? ' ┄ RECALLED ┄ ' : ' ─ LINKED ─ ' : '') + t).join('')], ['code', lastSpell.cipher.map(x => x.toString(16).padStart(2, '0')).join(' ')]]) { const x = document.createElement(k); x.textContent = v; b.append(x) } const o = document.createElement('a'); o.textContent = 'OPEN THIS NOTE'; o.href = r.open; o.onclick = e => e.stopPropagation(); b.append(o); b.hidden = false } catch { } }
$('plain').onclick = () => $('plain').hidden = true;

// ── 働き（deck.js の表にあるもの全部）
const fx = { mir: 0, blk: 0, inv: 0, push: 0, look: 0, lookN: 0 }, heldV = {}, WAX = ['AHH', 'FRESH', 'AW YEAH', 'OH YEAH', 'TO THE MOON', 'ONE SMALL STEP', 'HOUSTON', 'LIFT OFF', 'YEAH', 'HEY', 'YO', "LET'S GO", 'TURN IT UP', 'DROP THE BASS', 'WELCOME TO RAVE', 'CHOIR', 'LOOO']; let beatWax = false, spinT = null;
const HOLD = new Set(Object.keys(FN).filter(k => FN[k][4])), TOG = new Set(['drums', 'bass', 'keys', 'lead', 'horns', 'strings', 'perc', 'voice', 'hold', 'melody', 'play2', 'sync2']), isOn = f => f == 'play2' ? two?.in : f == 'sync2' ? two?.sync : f == 'hold' ? A.hold : f == 'melody' ? S.comp.melodic : f in S.you ? S.you[f] : S.ai[f];
function act(f, on = true, at) {
  if (!FN[f]) return; if (FN[f][2] == 'DECK 2') { const t = two?.act(f, on ? 1 : 0, at); if (t) tell(t); if (on && two?.on) touch('pads'); return } if (!live && on) { if (f == 'play') return begin(); if (!S.c) return } if (on) track('use', f); if (HOLD.has(f)) { if (['mirror', 'blocks', 'invert', 'zoom'].includes(f)) heldV[f] = on; else on ? S.holdOn(f) : S.holdOff(f); if (on) { touch('pads'); tell(FN[f][0]); if (/^st|brake/.test(f)) spinT = { f, t: now(), T: clock, len: f == 'brake' ? 0 : 16 / +f.slice(2) * S.st }; } else if (spinT?.f == f) spinT = null; glow(f); return }
  if (!on) return; if (f != 'play') touch('pads'); glow(f); let said = FN[f][0];
  if (f in S.you) { S.you[f] = !S.you[f]; said += S.you[f] ? ' IN' : ' OUT' } else if (f in S.ai) { S.ai[f] = !S.ai[f]; said += S.ai[f] ? ' IN' : ' OUT' }
  else if (VOICES[f]) { beatWax = false; S.shot(f); wax() } else if (f == 'say') { const r = voice(); if (!r) return; said = r; mark('VOICE: ' + r, C.bone) } else if (f == 'lick') { said = hook(); if (!said) return } else if (f == 'look') { setLook(lookN + 1); said = 'LOOK: ' + lookName() }
  else if (f == 'melody') { S.comp.melodic = !S.comp.melodic; S.comp.P.tune = S.comp.newTune(); if (S.running) S.atBar(() => S.comp.write()); said = S.comp.melodic ? 'MELODIC: SINGING' : 'MELODIC: OFF'; mark(said, C.bone) }
  else if (['airhorn', 'sub808', 'orch', 'laser', 'zun', 'don', 'water', 'thunder', 'bleep'].includes(f)) { S.shot(f); if (f != 'airhorn') fx.push = Math.max(fx.push, .7) }
  else if (f == 'play') { S.running ? stop() : go(); said = S.running ? 'PLAY' : 'PAUSE' } else if (f == 'rebeat') { S.atBar(() => { S.comp.src = {}; S.comp.write() }); }
  else if (f == 'wax') { const l = [...WAX, 'THE BEAT', ...(S.own ? ['OWN'] : [])], i = l.indexOf(beatWax ? 'THE BEAT' : S.wax), n = l[(i + 1) % l.length]; beatWax = n == 'THE BEAT'; if (!beatWax) S.pickWax(n); wax(); said = 'RECORD: ' + (n == 'OWN' ? 'YOURS' : n) }
  else if (f == 'rewind') { S.rewind(); spinT = { f, t: now(), T: clock, len: -1 }; setTimeout(() => spinT?.f == f && (spinT = null), 750) } else if (f == 'echoout') { S.holdOn(f); setTimeout(() => S.holdOff(f), S.st * 18e3) }
  else if (f == 'ainow') { A.hold = false; ask(true) } else if (f == 'undo') undo(); else if (f == 'love') love(); else if (f == 'way') { const l = Object.keys(WAYS); setWay(l[(l.indexOf(A.way) + 1) % l.length], true); said = 'AI STYLE: ' + WAYS[A.way][0]; msg(WAYS[A.way].join(': ')) } else if (f == 'hold') { A.hold = !A.hold; if (A.hold) { A.ev = []; A.rows = null } said = A.hold ? 'AI: HANDS OFF' : 'AI: BACK IN' }
  else if (f == 'spell') spell(); else if (f == 'peak') peak(); else if (f == 'genre') { wantGenre(ORDER[(ORDER.indexOf(want) + 1) % ORDER.length]); said = 'NEXT: ' + GENRES[want].name.toUpperCase() } else if (f == 'world') { V.to(V.world + 1, Math.random() < .4 ? (V.shape + 1) % 3 : V.shape); said = V.name } else if (f == 'rec') rec ? rec.stop() : record(false);
  tell(said); paint();
}
const PCT = v => Math.round(v * 100);
function knob(f, v) { track('knob', f); if (f == 'mix' || f == 'filter2') { two?.set(f == 'mix' ? 'mix2' : f, v); face(f, v); touch('filter'); return tell(f == 'mix' ? (Math.abs(v - .5) < .03 ? 'BOTH' : v < .5 ? `TERN ${PCT(1 - v)}` : `DECK 2 ${PCT(v)}`) : `SCREAM 2 ${v < .465 ? 'DARK' : v > .535 ? 'THIN' : 'OPEN'}`) } if (f == 'tempo' && two?.lead()) { S.set(f, v); face(f, v); return tell('SYNCED TO DECK 2') } if (f == 'mind') { brain.mode = v; tell('MIND ' + PCT(v)); return paint() } if (f != 'volume' && f != 'nature') touch('filter'); S.set(f, v); face(f, v); const did = f == 'hands' ? lead(v) : f == 'accident' ? wild(v) : ''; if (f == 'hands' && did) paint(); tell(f == 'accident' && did ? did : f == 'hands' ? (v < .5 ? `YOU ${PCT(1 - v)}` : `AI ${PCT(v)}`) + (did && ' / ' + did) : f == 'tempo' ? `TEMPO ${Math.round(GENRES[S.g].bpm * S.pitch)}` : `${FN[f][0]} ${f == 'filter' ? (v < .465 ? 'DARK' : v > .535 ? 'THIN' : 'OPEN') : PCT(v)}`); if (f == 'melt') tell(v < .465 ? 'MELT ' + PCT(1 - v * 2) : v > .535 ? 'BREAK ' + PCT(v * 2 - 1) : 'MELT / BREAK: CLEAN') }
function rel(f, d) { if (f == 'scratch') return jogTick(d); if (f == 'scratch2') { if (!turning()) return jog2(d); f = 'camera'; tell('TURNING THE WORLD') } if (f == 'camera') V.f.cam += clamp(d * .22, -2, 2); if (f == 'warp') V.f.warp += clamp(d * .1, -1, 1); if (f == 'travel') travel(d); if (f == 'tune') tune(d); if (f == 'looks') setLook(lookN + Math.sign(d)) }

// ── 2台目：別のタブの曲を、その場で混ぜる（two.js。手元の裏方がいる Mac 版だけ）
let two = null; const j2 = { q: [], held: false, t: 0, turn: -1e9 };
function grab2(r, held) { if (!two?.on) return; if (held) j2.held = true; two.tape({ hand: 1, rate: clamp(r, -6, 6), src: 'mix' }); hand.k = 'scratch'; hand.t = now(); busy = Math.min(1.2, busy + Math.abs(r) * .012); V.f.tear = Math.max(V.f.tear || 0, Math.min(.6, Math.abs(r) * .12)); clearTimeout(j2.t); j2.t = setTimeout(() => j2.held ? two.tape({ hand: 1, rate: 0, src: 'mix' }) : drop2(), j2.held ? 60 : 140) }
// 右の CUE を押しながら右の皿を回すと、2台目には触らず背景が回る。CUE を先に離しても、回し終わるまでは背景のまま
function turning() { const g = 'tap2' in grip; if (!g && now() - j2.turn > 250) return false; if (g) { if (!grip.tap2) { grip.tap2 = 1; drop2() } } j2.turn = now(); return true }
function drop2() { j2.held = false; j2.q = []; clearTimeout(j2.t); two?.tape({ hand: 0, src: 'mix' }) }
function jog2(d) { if (!d || Math.abs(d) > 40) return; const n = now(); j2.q.push([n, d]); j2.q = j2.q.filter(x => n - x[0] < 60); grab2(j2.q.reduce((a, x) => a + x[1], 0) / .06 / TICKS) }
function twoUI() {
  const o = two.on; if (o != deck.two) { deck.two = o; delete grip.tap2; lit = {}; const x = document.body.classList.contains('deck') ? S.v.hands : .5; if (o) { two.set('mix2', x); two.set('filter2', .5) } face('mix', two.mix); face('filter2', two.filter); $('load').hidden = true } $('two').hidden = !o; if (!o) return paint();
  const B = two.beat, w = two.st != 'on'; $('t-n').textContent = two.st == 'listen' ? 'FINDING THE BEAT' : w ? 'WAITING FOR SOUND' : `${Math.round(B.bpm)} BPM${two.key ? '  ' + two.key.name : ''}`; $('t-s').textContent = two.st == 'listen' ? 'About six seconds' : w ? 'Press play in that tab' : 'Heard only in this room. Not in films or streams.';
  $('t-sync').setAttribute('aria-pressed', two.sync); $('t-in').setAttribute('aria-pressed', two.in); $('t-in').firstChild.textContent = two.in ? 'IN ' : 'OUT '; paint()
}
const loadTwo = () => import('./two.js?v=29c851fa40').then(m => { two = new m.Two(S, t => msg(t, 7000), twoUI); $('l-two').hidden = $('l-yt').hidden = false }).catch(() => { });
$('two').onclick = e => { const f = e.target.closest('button')?.dataset.t; if (f) { const t = two?.act(f); if (t) tell(t) } };

// ── 皿：いちばん新しい60ミリ秒の動きを、レコードの速さに直す。手を止めれば止まり、離せば戻る
const jog = { on: false, rate: 0, at: 0, held: false, q: [], touchT: 0 }, TICKS = 100;
function setJog(r) { if (cut) { cut.stop(); cut = null } if (!jog.on && S.c && !beatWax && !S.wax) S.pickWax('AHH'); if (!jog.on || now() - jog.at > 200) waxShow(); jog.on = true; jog.rate = clamp(r, -6, 6); jog.at = now(); hand.k = 'scratch'; hand.t = now(); busy = Math.min(1.2, busy + Math.abs(jog.rate) * .012); S.scratch(true, jog.rate, beatWax) }
function letGo() { jog.on = jog.held = false; jog.rate = 0; jog.q = []; S.scratch(false, 1, beatWax) }
function jogTick(d) { if (!d || Math.abs(d) > 40) return; const n = now(); jog.q.push([n, d]); jog.q = jog.q.filter(x => n - x[0] < 60); const net = jog.q.reduce((a, x) => a + x[1], 0); setJog(net / .06 / TICKS) }
function drag(el, vel) { let l = null; el.addEventListener('pointerdown', e => { if (e.button || !live) return; l = null; const v = vel(e, null); l = { e, ...v }; el.setPointerCapture(e.pointerId); jog.held = true; track('scratch'); if (!S.running) return; if (el == $('platter')) setJog(0) }); el.addEventListener('pointermove', e => { if (!jog.held || !l) return; const v = vel(e, l), dt = Math.max(4, e.timeStamp - l.e.timeStamp); if (v.d) setJog(v.d / dt * 1000); l = { e, ...v } }); for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, () => { if (l) letGo(); l = null }) }
drag($('platter'), (e, l) => { const r = $('platter').getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); let x = l ? a - l.a : 0; if (x > Math.PI) x -= 2 * Math.PI; if (x < -Math.PI) x += 2 * Math.PI; return { a, d: x / 3.49 } });
drag($('stage'), (e, l) => ({ x: e.clientX, d: l ? (e.clientX - l.x) / 420 : 0 }));
// 盤に載っている声の名前。FLOCK では、替わったときとさわったときだけ出して消す（出しっぱなしにすると、群れの上に字が居座る）
let waxT = 0; const waxShow = () => { const b = $('waxn').parentNode; b.classList.add('on'); clearTimeout(waxT); waxT = setTimeout(() => b.classList.remove('on'), 1430) };
const wax = () => { const s = beatWax ? 'THE BEAT' : S.wax == 'OWN' ? 'YOURS' : S.wax || 'AHH', new_ = $('waxn').textContent != s; $('waxn').textContent = s; if (new_ && live) waxShow() };

// ── DJ 台
const deck = new Deck({
  onsig(s) { const f = deck.at(s.slot); if (s.touch) { if (f == 'camera' || f == 'scratch2' && s.on && turning()) { if (s.on) V.f.cam = 0; return } if (f == 'scratch2') return s.on ? grab2(0, true) : drop2(); if (f != 'scratch') return; if (s.on) { jog.held = true; track('scratch'); jog.touchT = now(); setJog(0) } else if (jog.held) letGo(); return } if (!f) return; if (s.kind == 'rel') rel(f, s.d); else if (s.kind == 'abs') knob(f, s.v); else if (CLUTCH.has(f)) clutch(f, s.on); else act(f, s.on) },
  onport(name, st) { const p = $('port'); p.classList.toggle('live', st == 'live'); p.lastElementChild.textContent = st == 'live' ? name.toUpperCase() : st == 'denied' ? 'MIDI IS BLOCKED' : 'NO DECK'; document.body.classList.toggle('deck', st == 'live'); $('w-you').textContent = st == 'live' ? name : phone.matches ? 'Your fingers' : 'Keys and mouse'; paint() },
  onchange() { lit = {}; paint() } }); let lit = {};
function lights() { for (const s in deck.fn) { const f = deck.at(s); if (!TOG.has(f) && f != 'play') { if (lit[s]) { lit[s] = false; deck.led(s, false) } continue } const on = f == 'play' ? S.running : !!isOn(f); if (lit[s] !== on) { lit[s] = on; deck.led(s, on) } } }

// ── 画面
const FD = [['hands', 'YOU', 'AI', 'duo'], ['filter', 'SCREAM', '', 'mid'], ['melt', 'MELT', 'BREAK', 'mid'], ['accident', 'ACCIDENT', '35', ''], ['nature', 'NATURE', '', ''], ['volume', 'VOLUME', '80', '']], TABS = { LAYERS: ['drums bass keys lead horns strings perc voice', '12345678'], VOICE: ['say ahh fresh awyeah ohyeah moon houston liftoff', 'qwertyui'], HITS: ['zun don airhorn siren sub808 orch laser lick', 'asdfghjk'], CHOP: ['st4 st8 st16 st32 trans cut brake rewind', 'zxcvbnm,'], SKY: ['water rain thunder look world mirror blocks zoom', ''], AI: ['ainow love undo way hold melody spell peak', ''] }; let tab = 'LAYERS';
const fdH = ([f, a, b, c]) => `<div class="fd ${c}" data-f="${f}" role="slider" tabindex="0" aria-label="${FN[f][0]}" aria-valuemin="0" aria-valuemax="100" style="--c:${f == 'nature' ? C.nature : f == 'accident' ? C.ai : C.bone}"><span>${a}</span><span>${b}</span><i></i></div>`; $('faders').innerHTML = FD.map(fdH).join(''); $('t-f').innerHTML = [['mix', 'TERN', 'DECK 2', 'duo'], ['filter2', 'SCREAM 2', '', 'mid']].map(fdH).join('');
function face(f, v) { const e = document.querySelector(`.fd[data-f=${f}]`); if (!e) return; e.style.setProperty('--v', v); e.setAttribute('aria-valuenow', PCT(v)); if (f == 'accident' || f == 'volume') e.querySelector('span+span').textContent = PCT(v) }
for (const e of document.querySelectorAll('#hud .fd')) { const f = e.dataset.f; let on = false; const put = ev => { const r = e.getBoundingClientRect(); knob(f, clamp(r.height > r.width ? 1 - (ev.clientY - r.top - 20) / (r.height - 40) : (ev.clientX - r.left - 20) / (r.width - 40))) }, up = () => { if (on && (f == 'filter' || f == 'melt' || f == 'filter2')) knob(f, .5); on = false }; e.onpointerdown = ev => { on = true; e.setPointerCapture(ev.pointerId); put(ev) }; e.onpointermove = ev => on && put(ev); e.onpointerup = e.onpointercancel = up; e.onkeydown = ev => { const d = { ArrowLeft: -.05, ArrowDown: -.05, ArrowRight: .05, ArrowUp: .05 }[ev.key]; if (d) { ev.preventDefault(); ev.stopPropagation(); knob(f, clamp((f == 'mix' ? two.mix : f == 'filter2' ? two.filter : S.v[f]) + d)) } } }
$('genres').innerHTML = ORDER.map(g => `<button data-g="${g}">${GENRES[g].name}</button>`).join(''); $('genres').onclick = e => { const g = e.target.dataset.g; if (g) { wantGenre(g); tell('NEXT: ' + GENRES[g].name.toUpperCase()) } }; $('mind').onclick = e => { const m = e.target.dataset.m; if (m != null) knob('mind', +m) };
$('tabs').innerHTML = Object.keys(TABS).map(t => `<button data-t="${t}">${t}</button>`).join(''); $('tabs').onclick = e => { const t = e.target.dataset.t; if (t) { tab = t; padsUI() } };
const swap = f => ADDED[S.g]?.pads?.[f] || f; const padKey = () => ['airhorn', 'siren', 'ahh'].map(swap).join(); let padsOf = '';   // ジャンルに似合わないパッドは、同じ場所で似合うものに替わる
function padsUI() { const [ids, ks] = TABS[tab]; padsOf = padKey(); $('pads').innerHTML = ids.split(' ').map(swap).map((f, i) => `<button data-f="${f}" style="--o:${OWNER[FN[f][2]]}">${ks[i] ? `<kbd>${ks[i].toUpperCase()}</kbd>` : ''}${FN[f][0].replace(/^AI /, '')}</button>`).join(''); for (const b of $('tabs').children) b.setAttribute('aria-pressed', b.dataset.t == tab); paint() }
{ const P = $('pads'), dn = new Map(); P.onpointerdown = e => { const b = e.target.closest('button'); if (!b) return; dn.set(e.pointerId, b.dataset.f); act(b.dataset.f, true) }; for (const k of ['pointerup', 'pointercancel']) addEventListener(k, e => { const f = dn.get(e.pointerId); if (f) { dn.delete(e.pointerId); act(f, false) } }); P.onclick = e => { if (e.detail) return; const f = e.target.closest('button')?.dataset.f; if (f) { act(f, true); setTimeout(() => act(f, false), 220) } } }
function glow(f) { const b = $('pads').querySelector(`[data-f=${f}]`); if (!b) return; b.classList.add('hot'); setTimeout(() => b.classList.remove('hot'), 50) }
function paint() { if (padsOf && padsOf != padKey()) return padsUI(); for (const b of $('pads').children) if (TOG.has(b.dataset.f)) b.setAttribute('aria-pressed', !!isOn(b.dataset.f)); markGenre(tuneTo ?? want); $('lookn').textContent = lookName(); $('melb').setAttribute('aria-pressed', S.comp.melodic); for (const b of $('mind').querySelectorAll('button')) b.setAttribute('aria-pressed', Math.abs(+b.dataset.m - brain.mode) < .17); $('play').textContent = S.running ? 'PAUSE' : 'PLAY'; trackPlay(S.running); lights() }
const KEYS = Object.fromEntries(Object.values(TABS).flatMap(([ids, ks]) => [...ks].map((k, i) => [k, ids.split(' ')[i]]))), SP = { p: 'play2', o: 'tap2', ';': 'sync2', '9': 'bar2', '.': 'beat2', '/': 'tick2', ' ': 'play', Enter: 'ainow', Backspace: 'undo', l: 'love' }, kd = {};
addEventListener('keydown', e => { if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key.length == 1 ? e.key.toLowerCase() : e.key; if (!live) return; if (k == 'Escape') { $('plain').hidden = $('load').hidden = $('onbox').hidden = true; return } if (k == '0') return reveal(); if (two?.on && (k == '[' || k == ']')) return knob('mix', clamp(two.mix + (k == '[' ? -.125 : .125))); if (['Enter', ' '].includes(k) && e.target.closest?.('button,a') && e.target.matches(':focus-visible')) return; const f = SP[k] || swap(KEYS[k]); if (f) { e.preventDefault(); kd[k] = f; act(f, true) } }); addEventListener('keyup', e => { const k = e.key.length == 1 ? e.key.toLowerCase() : e.key; if (kd[k]) { act(kd[k], false); delete kd[k] } }); addEventListener('blur', () => { for (const k in kd) { act(kd[k], false); delete kd[k] } });
let hudT = 0; const hud = (ms = 3000) => { document.body.classList.add('hud'); clearTimeout(hudT); hudT = setTimeout(function off() { if ($('hud').matches(':hover') || document.querySelector('header').matches(':hover') || !$('load').hidden || !$('onbox').hidden || $('hud').querySelector(':focus-visible')) return hudT = setTimeout(off, 1200); document.body.classList.remove('hud') }, ms) };
addEventListener('pointermove', e => { if (e.pointerType == 'mouse' && (e.movementX || e.movementY) && !jog.held) hud() }); addEventListener('pointerdown', () => hud()); addEventListener('keydown', e => e.key == 'Tab' && hud());
function fit() { if (rec) return; if (air) return V.size(1920, 1080); const r = Math.min(2, devicePixelRatio || 1); if (phone.matches) return V.size(...(document.body.classList.contains('big') ? [Math.min(1080, innerWidth * r), Math.min(1080, innerWidth * r) * innerHeight / innerWidth]   : V.neo ? [Math.round(innerWidth * Math.min(r, 1.6)), Math.round(innerHeight * Math.min(r, 1.6))] : [540, 810])), dock(); const k = Math.min(1, 1920 / (Math.max(innerWidth, innerHeight) * r)); V.size(Math.round(innerWidth * r * k), Math.round(innerHeight * r * k)) }
addEventListener('resize', fit);
// ── FLOCK の画面：盤とつまみも、同じ光でできている
const skin = () => { V.source(NEO); document.body.classList.toggle('neo', !!V.neo); fit() };
function dock() { const r = $('platter').getBoundingClientRect(); V.dock = V.neo && live && r.width && !document.body.classList.contains('big') && !rec && !air ? { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight, r: r.width / 2 / innerWidth } : null }
const level = {}, combs = [];
function idle(dt) { if (!V.neo || document.hidden) return; clock += dt * (still ? .1 : .5); V.draw(dt, { time: clock, kick: 0, bands: [.12, .1, .06], eeg: brain.last(128), spec: null, calm: clamp(brain.calm), hot: false, L: [], night: 0, rate: 0, idle: true, mix: .5, zf: 5.2, clean: true }) }
// つまみ：櫛の歯が、握りに引き寄せられて立つ。パッド：鳴っている楽器の強さが、そのまま明るさになる
function glass(dt, n, on) {
  for (const k in level) level[k] *= Math.exp(-dt * 5.5); if (!V.neo || !on) return; for (const b of $('pads').children) { const v = (level[b.dataset.f] || 0).toFixed(2); if (b.lv != v) b.style.setProperty('--lv', b.lv = v) }
  if (!combs.length) for (const e of document.querySelectorAll('#hud .fd')) { const c = document.createElement('canvas'); e.prepend(c); combs.push({ e, c, x: c.getContext('2d'), v: .5, s: 0 }) }
  for (const o of combs) { const w = o.e.clientWidth, h = o.e.clientHeight; if (!w) continue; const to = +o.e.style.getPropertyValue('--v') || 0, a = (to - o.v) * 210 - o.s * 21; o.s += a * Math.min(dt, .03); o.v += o.s * Math.min(dt, .03); const r = Math.min(2, devicePixelRatio || 1), up = h > w, L = up ? h : w; if (o.w != w || o.h != h) { o.c.width = w * r; o.c.height = h * r; o.w = w; o.h = h } const x = o.x; x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, w, h);
    const f = o.e.dataset.f, duo = o.e.classList.contains('duo'), mid = o.e.classList.contains('mid'), P = 20 + o.v * (L - 40), c = getComputedStyle(o.e).getPropertyValue('--c') || '#fff', step = 6, bs = h - 14;
    for (let i = step / 2; i < L; i += step) { const d = i - P, g = Math.exp(-d * d / 900), q = 5 + g * (17 + 5 * kick), pull = i - d * g * .28, lit = mid ? (i - L / 2) * (P - L / 2) > 0 && Math.abs(i - L / 2) < Math.abs(P - L / 2) : i < P; x.fillStyle = duo ? lit ? '#f4ead8' : '#6c86ff' : lit ? c : '#ffffff'; x.globalAlpha = duo ? .4 + .6 * g : lit ? .75 + .25 * g : .22 + .5 * g; up ? x.fillRect(w - 26 - q / 2, h - pull, q, 1.5) : x.fillRect(pull, bs - q / 2, 1.5, q) } x.globalAlpha = 1 }
}
// さわった場所から、光の波が群れへ広がる
addEventListener('pointerdown', e => { if (!V.neo || still) return; const r = $('stage').getBoundingClientRect(), b = e.target.closest?.('#pads button'), c = b ? b.style.getPropertyValue('--o') : '#f4ead8'; V.hit((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, /^#[0-9a-f]{6}$/i.test(c.trim()) ? c.trim() : '#f4ead8', b ? 1.2 : .8) });
addEventListener('pointermove', e => { if (V.neo && e.pointerType == 'mouse') for (const b of document.querySelectorAll('#pads button,#hud .row .btn')) { const r = b.getBoundingClientRect(); b.style.setProperty('--mx', e.clientX - r.left + 'px'); b.style.setProperty('--my', e.clientY - r.top + 'px') } });
$('stage').addEventListener('click', () => { if ((phone.matches || walled()) && live && now() - bigT > 300 && !(walled() && now() - jog.at < 400)) wall(!walled()) }); let bigT = 0;
// 壁紙：スマホの全画面。操作を消し、使える端末ではブラウザの枠も消し、画面を眠らせない。iPhone の Safari は枠を消せないので、ホーム画面に置く方法を一度だけ伝える
const walled = () => document.body.classList.contains('big'); let wallLock = null, wallTold = false; const wallAwake = async () => { try { if (walled() && !document.hidden) { const l = await navigator.wakeLock.request('screen'); walled() ? wallLock = l : l.release() } } catch { } };
async function wall(on) {
  bigT = now(); document.body.classList.toggle('big', on); fit(); if (!on) { wallLock?.release().catch(() => { }); wallLock = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); return }
  const can = document.fullscreenEnabled, own = matchMedia('(display-mode:standalone),(display-mode:fullscreen)').matches || navigator.standalone; wallAwake(); if (can) try { await document.documentElement.requestFullscreen({ navigationUI: 'hide' }) } catch { }
  if (!wallTold) { wallTold = true; msg(can || own ? 'Tap to bring the controls back.' : 'Tap to bring the controls back. To lose the browser bars, use Share, then Add to Home Screen.', can || own ? 2600 : 5200) } }
$('wallb').onclick = () => { if (live) { track('fullscreen'); wall(true) } }; document.addEventListener('visibilitychange', wallAwake); document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && walled() && now() - bigT > 600) wall(false) });
const full = async () => { if (live && !document.fullscreenEnabled) return wall(true); try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen() } catch { msg('This browser cannot go full screen.') } }; $('full').onclick = full; $('stage').ondblclick = () => !phone.matches && full();
document.addEventListener('fullscreenchange', () => $('full').textContent = document.fullscreenElement ? 'EXIT FULL SCREEN' : 'FULL SCREEN');

// ── 始める・止める。Chrome は画面に一度さわるまで音を止める（DJ 台の操作は「さわった」に数えられない）
let wantOn = false; const wake = () => { if (S.c && wantOn && S.c.state != 'running') { S.loud(); S.c.resume().catch(() => { }) } }; for (const k of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(k, wake, true); document.addEventListener('visibilitychange', () => document.hidden || wake()); // iPhone が「さわった」と数えるのは、指を離した瞬間
setInterval(() => { $('wake').hidden = !(wantOn && S.c && S.c.state != 'running' && now() - onT > 500) }, 300); let onT = 0;
function go() { wantOn = true; onT = now(); S.start().then(() => { if (!wantOn) S.stop(); for (const k in S.v) if (k != 'melt' || S.v.melt != .5) S.set(k, S.v[k]); wax(); paint() }) } function stop() { wantOn = false; S.stop(); setTimeout(paint, 0) }
function begin() { if (live) return; live = true; track('start'); track('genre', S.g); document.body.classList.add('live'); clock = 0; fit(); go(); hud(5130); setTimeout(() => { if (!A.hold) ask(true) }, 1800); setTimeout(() => V.shout(GENRES[S.g].name.toUpperCase(), C.bone, 2), 500); if (/iP(hone|od)/.test(navigator.userAgent)) setTimeout(() => msg('No sound? Turn off silent mode and turn the volume up.', 7000), 1200); if (!phone.matches && !document.body.classList.contains('deck')) setTimeout(() => msg('Drag the picture to scratch. Move the mouse for controls.', 5200), 1400) }
$('lookb').onclick = () => act('look'); $('melb').onclick = () => act('melody'); $('start').onclick = begin; $('play').onclick = () => act('play');

// ── 載せる：ファイル・鳴っているタブ・マイク
const eject = document.createElement('button'); eject.innerHTML = 'TAKE YOURS OFF<small>Back to the built-in sounds</small>'; eject.hidden = true; $('load').append(eject); eject.onclick = () => { S.own = S.ownB = null; S.pickWax('AHH'); wax(); eject.hidden = true; $('load').hidden = true };
async function put(ab, what) { try { if (!S.c) await S.init(); S.load(await S.c.decodeAudioData(ab)); beatWax = false; wax(); eject.hidden = false; $('load').hidden = true; msg(air ? `${what} is on the record. Everyone watching hears it too.` : `${what} is on the record. Scratch it. The AI is chopping it too.`) } catch { msg('No sound could be read from that.') } }
async function listen(stream, sec, what) { const tr = stream.getAudioTracks(); if (!tr.length) { stream.getTracks().forEach(t => t.stop()); return msg('No sound came with that tab. Tick "share tab audio" and try again.', 6000) } $('load').hidden = true; const r = new MediaRecorder(new MediaStream(tr)), parts = []; r.ondataavailable = e => parts.push(e.data); r.onstop = async () => { stream.getTracks().forEach(t => t.stop()); S.loud(); put(await new Blob(parts).arrayBuffer(), what) }; r.start(); let n = sec; msg(`Listening. ${n}`, 1200); const iv = setInterval(() => { if (--n <= 0) { clearInterval(iv); r.stop() } else msg(`Listening. ${n}`, 1200) }, 1000) }
$('loadb').onclick = () => { $('onbox').hidden = true; $('load').hidden = !$('load').hidden }; $('file').onchange = async e => { const f = e.target.files[0]; if (f) put(await f.arrayBuffer(), f.name.slice(0, 40)); e.target.value = '' };
$('load').onclick = async e => { const l = e.target.closest('button')?.dataset.l; if (l) track('load', l); if (l == 'file') $('file').click(); if (l == 'yt') return open('https://www.youtube.com/', '_blank', 'noopener'); if (l == 'two') { if (!live) begin(); return two.open() } try { if (l == 'tab') listen(await navigator.mediaDevices.getDisplayMedia({ video: true, audio: { suppressLocalAudioPlayback: false } }), 12, 'That tab'); if (l == 'mic') try { navigator.audioSession.type = 'play-and-record' } catch { } if (l == 'mic') listen(await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }), 4, 'Your voice') } catch { msg(l == 'tab' ? 'Tab audio was not shared.' : 'The microphone is blocked.') } };
addEventListener('dragover', e => { e.preventDefault(); if (live) document.body.classList.add('drop') }); addEventListener('dragleave', e => { if (!e.relatedTarget) document.body.classList.remove('drop') }); addEventListener('drop', async e => { e.preventDefault(); document.body.classList.remove('drop'); const f = e.dataTransfer.files[0]; if (f && live) put(await f.arrayBuffer(), f.name.slice(0, 40)) });

// ── 録画：音つき30秒。縦（リール）か横。裏方がいるときだけ
let rec = null, recWide = false;
$('rec').onclick = e => rec ? rec.stop() : record(e.shiftKey);
async function record(wide) {
  if (!server) return msg('Recording needs the Mac version.'); if (!live) begin(); recWide = wide; V.size(...(wide ? [1920, 1080] : [1080, 1920])); if (!S.running) go(); await new Promise(r => setTimeout(r, 120));
  const a = S.c.createMediaStreamDestination(); S.master.connect(a); const st = V.out.captureStream(30); st.addTrack(a.stream.getAudioTracks()[0]); const mt = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus'].find(m => MediaRecorder.isTypeSupported(m)), parts = [], own = !!S.own;
  rec = new MediaRecorder(st, { mimeType: mt, videoBitsPerSecond: 16e6, audioBitsPerSecond: 192e3 }); const secs = +new URLSearchParams(location.search).get('sec') || 30, t0 = now(), iv = setInterval(() => { const l = Math.ceil(secs - (now() - t0) / 1000); $('rec').textContent = 'STOP ' + Math.max(0, l); if (l <= 0) rec?.stop() }, 200); $('rec').setAttribute('aria-pressed', true);
  rec.ondataavailable = e => parts.push(e.data); rec.onstop = async () => { clearInterval(iv); rec = null; S.master.disconnect(a); fit(); $('rec').textContent = 'SAVING'; try { const r = await fetch(`save?own=${+own}&wide=${+wide}`, { method: 'POST', body: new Blob(parts) }), j = await r.json(); window.__saved = j; msg(r.ok ? 'Saved: ' + j.file : 'Could not save: ' + j.error, 9000) } catch { msg('Could not save the film.') } $('rec').textContent = 'REC 30s'; $('rec').setAttribute('aria-pressed', false) }; rec.start(1000); msg(wide ? 'Recording wide, 1920 by 1080.' : 'Recording tall for Reels. Shift-click REC for wide.', 3000);
}

// ── 配信（TERN LIVE）：弾いているあいだの絵と音を、そのまま外へ。Vault の言葉は、録画と同じく暗号のまま映す
let air = null, airTry = 0, airI = {}; const post = (u, body) => fetch(u, { method: 'POST', body }), secs = s => [s / 3600 | 0, s / 60 % 60 | 0, s % 60 | 0].map(x => String(x).padStart(2, '0')).join(':').replace(/^00:/, '');
const lamp = () => { const on = !!air, n = airI.watching || 0; document.body.classList.toggle('air', on); $('golive').textContent = on ? 'ON AIR ' + n : 'GO LIVE'; $('golive').setAttribute('aria-pressed', on); $('onair').lastElementChild.textContent = 'ON AIR ' + n; $('on-b').textContent = on ? 'END STREAM' : 'GO LIVE';
  $('on-t').textContent = on ? `${secs((now() - air.t0) / 1000)}, ${n} watching` : 'TERN LIVE'; $('on-s').textContent = airI.route == 'funnel' ? 'Anyone with this address can watch and listen. Your notes stay locked.' : airI.route == 'serve' ? 'Only your own devices can watch for now. Your notes stay locked.' : 'Only this Mac can watch for now. Your notes stay locked.'; $('on-u').textContent = (airI.url || '').replace(/^https?:\/\//, '').replace(/\/$/, ''); $('on-o').hidden = !S.own };
async function airOn() {
  if (air) return; if (!live) begin(); if (!S.running) go(); const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const x = c.getContext('2d', { alpha: false }), me = air = { c, x, t0: now(), q: Promise.resolve(), wait: 0 }; fit(); lamp();
  try {
    const r = await post('live/on'), j = await r.json(); if (!r.ok) throw 0; if (air != me) return; airI = j; me.tag = j.tag; me.a = S.c.createMediaStreamDestination(); S.master.connect(me.a); const st = c.captureStream(30); st.addTrack(me.a.stream.getAudioTracks()[0]);
    me.r = new MediaRecorder(st, { mimeType: ['video/x-matroska;codecs=avc1.640028,opus', 'video/webm;codecs=h264,opus', 'video/webm;codecs=vp8,opus'].find(m => MediaRecorder.isTypeSupported(m)), videoBitsPerSecond: 14e6, audioBitsPerSecond: 192e3 });
    me.r.ondataavailable = e => { if (!e.data.size || me.dead) return; if (++me.wait > 40) return airLost(me); me.q = me.q.then(async () => { if (me.dead) return; const r = await post('live/push?tag=' + me.tag, e.data); me.wait--; if (!r.ok) throw 0 }).catch(() => airLost(me)) }; me.r.start(500); me.lock = null; awake(); msg(j.route == 'funnel' ? 'You are on air. Viewers see it a few seconds later.' : 'Streaming to your own devices. Viewers see it a few seconds later.', 5200); lamp();
  } catch { airLost(me) }
}
function airOff(me = air) { if (!me) return; const last = new Promise(r => { if (me.r?.state != 'recording') return r(); me.r.onstop = () => r(); me.r.stop() }); if (air == me) air = null; if (me.a) S.master.disconnect(me.a); me.lock?.release?.().catch(() => { }); fit(); lamp(); return last.then(() => me.q) }
function airLost(me) { if (me.dead) return; me.dead = 1; if (air != me) return; airOff(me); if (airTry++ < 3) { msg('The stream dropped. Starting it again.'); setTimeout(airOn, 1200) } else { post('live/off').catch(() => { }); msg('The stream stopped. Press GO LIVE to start again.', 9000) } }
const awake = async () => { try { if (air && !document.hidden) air.lock = await navigator.wakeLock.request('screen') } catch { } }; document.addEventListener('visibilitychange', awake); // 台だけで弾いていると、画面は「さわられていない」と思って眠る
const airLook = async () => { try { airI = await (await fetch('live')).json(); if (air && !airI.way && now() - air.t0 > 8000 && !air.told) { air.told = 1; msg('The way out did not open. Only this Mac can see the stream.', 9000) } if (air && airI.on && now() - air.t0 > 60000) airTry = 0 } catch { } lamp() };
$('golive').onclick = $('onair').onclick = () => { $('load').hidden = true; $('onbox').hidden = !$('onbox').hidden; hud(); airLook() };
$('on-b').onclick = async () => { $('onbox').hidden = true; if (!air) { airTry = 0; return airOn() } msg('Off air. Viewers see the last seconds, then it ends.', 5200); await airOff(); post('live/off').catch(() => { }) };
$('on-c').onclick = async () => { try { await navigator.clipboard.writeText(airI.url); $('on-c').textContent = 'COPIED' } catch { msg(airI.url, 9000) } setTimeout(() => $('on-c').textContent = 'COPY LINK', 1600) };
setInterval(() => { if (air) lamp() }, 1000); setInterval(() => air && airLook(), 5000);
addEventListener('beforeunload', e => { if (air) e.preventDefault() }); addEventListener('pagehide', () => { if (air) navigator.sendBeacon('live/off') });

// ── 小窓（PiP）。別の画面を見ている間も、絵と音は続く
const pipOn = () => document.pictureInPictureElement || $('pip').webkitPresentationMode == 'picture-in-picture'; $('pipb').onclick = async () => { track('pip'); const v = $('pip'); try { if (document.pictureInPictureElement) return await document.exitPictureInPicture(); if (!v.srcObject) v.srcObject = V.out.captureStream(30); await v.play(); if (v.requestPictureInPicture) await v.requestPictureInPicture(); else if (v.webkitSetPresentationMode) v.webkitSetPresentationMode('picture-in-picture'); else throw 0 } catch { msg('This browser has no picture in picture.') } };
try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)']))); w.onmessage = () => { if (document.hidden && (pipOn() || rec || air)) frame(now()) } } catch { }

// ── 1コマ
let hudH = 0; new ResizeObserver(() => hudH = $('hud').offsetHeight - 110).observe($('hud'));
let pt = now(), acc = 0, fr = 0, clock = 0, kick = 0, plat = 0;
function frame(n) {
  const dt = Math.min(.1, (n - pt) / 1000); pt = n; if (dt <= 0) return; if (!brain.real) { acc += dt * FSR; while (acc >= 1) { fake(); acc-- } } if (++fr % 6 == 0) bands(); if (!live) return idle(dt); heatStep(dt);
  if (jog.on) { const age = n - jog.at; if (jog.held) { if (age > 50 && jog.rate) { jog.rate = Math.abs(jog.rate) < .05 ? 0 : jog.rate * .6; S.scratch(true, jog.rate, beatWax) } if (jog.touchT && age > 4000) { jog.touchT = 0; letGo() } } else if (age > 140) letGo() }
  { const w = two?.where(), i = w ? w.n : -1; if (i != j2.n) { j2.n = i; [...$('t-b').children].forEach((x, k) => x.classList.toggle('on', k == i)); if (i >= 0 && two.in) kick = Math.max(kick, Math.min(1, two.mix * 1.6) * .8) } }
  kick *= Math.exp(-dt * 9); for (const e of S.c ? S.drain() : []) { if (e.p == 'drums' && e.v == 'kick' || e.p == 'heart') kick = 1; level[e.p] = Math.max(level[e.p] || 0, .45 + .55 * Math.min(1, e.g ?? .7)); if (e.p == 'mind') mark('', C.bone); if (e.p == 'vault' && !e.ghost) { V.note(e.i, e.hex); if (songOn?.say && e.note == songOn.id && !['decisions', 'insights'].includes(songOn.kind)) V.open(Math.ceil([...songOn.say].length * (e.i + 1) / songOn.n3)) } if (e.p == 'nature') { if (e.v == 'thunder') { if (!still) fx.inv = n + 70 } else if (e.g > .35) V.blink() } if (e.p == 'shot') { if (e.v == 'voice') { if (e.loud) { V.shout(e.say, C.bone, 1); V.f.say = 1 } } else if (WAX.includes(e.v)) { V.shout(e.v, C.bone, 1); V.f.say = 1 } else if (e.v == 'airhorn') V.blink(); else if (e.v == 'laser') V.f.warp = 1.2; else if (e.v != 'rewind') fx.push = Math.max(fx.push, .6) } }
  if (songOn && (S.bar >= songOn.until || !S.running && V.word)) { V.hush(); songOn.end = 1; songOn = null; trail = [] }
  // つまみと皿を、絵の形に
  const f = V.f, E = (k, to, r) => f[k] += (to - f[k]) * Math.min(1, dt * r), x = S.v.filter - .5, on = (k, t) => heldV[k] || t > n ? 1 : 0; fx.push *= Math.exp(-dt * 4);
  const cr = S.c && !still ? cutRate() : null; E('lp', x < -.035 ? clamp(-x * 2.1) : 0, 16); E('thin', x > .035 ? clamp(x * 2.1) : 0, 16); E('tear', jog.on ? clamp(jog.rate * .16, -.8, .8) : clamp((cr || 0) * .12, -.6, .6), 18); E('moz', S.v.crush || 0, 10); E('mir', on('mirror', fx.mir), 14); E('blk', on('blocks', fx.blk), 14); E('inv', on('invert', fx.inv), 30); E('melt', clamp((.5 - S.v.melt - .035) * 2.15), 10); V.source(NEO); V.look(fx.look > n ? fx.lookN : lookN); E('push', heldV.zoom ? 1 : fx.push * .5, 9); E('hold', S.held.echoout ? .86 : S.dub >= S.bar ? .62 : .12 + (S.v.echo || 0) * .5 + f.melt * .3, 6);
  let tm = jog.on ? jog.rate : cr != null ? cr * .7 : S.running ? .75 + heat * .7 : .16; if (spinT) { const a = (n - spinT.t) / 1000; tm = spinT.len < 0 ? -7 : spinT.f == 'brake' ? Math.max(0, .75 - a * 1.2) : tm; if (spinT.len > 0) { clock = spinT.T + a % spinT.len; tm = .75 } } if (still) tm *= .25; if (!(spinT?.len > 0)) clock += dt * tm;
  if (jog.on || S.running) { plat = (plat + dt * (jog.on ? jog.rate : cr ?? 1) * 200) % 360; $('platter').style.setProperty('--r', plat + 'deg') }
  let plans = null; if (A.rows && !V.word) { const age = (n - A.t) / 1000, since = A.pick < 0 ? 0 : (n - (A.t2 || n)) / 1000; if (since < 6.5) plans = { way: 'AI STYLE: ' + WAYS[A.way][0], rows: A.rows, pick: A.pick < 0 || !A.t2 || A.t2 < A.t ? -1 : A.pick, age, fade: clamp((6.5 - since) / 1.2) } }
  const open = document.body.classList.contains('hud') && !rec && !air && !phone.matches && !walled(), small = phone.matches && !document.body.classList.contains('big') && !rec && !air, hr = new Date(), day = clamp(.5 - .5 * Math.cos((hr.getHours() + hr.getMinutes() / 60 - 1) / 24 * 6.283)); S.day = day; if (small && fr % 2 && !V.neo) return; const half = small && !V.neo; glass(dt, n, open || phone.matches);
  V.draw(half ? dt * 2 : dt, { trip: trip(), beat: S.running ? S.step - (S.next - S.c.currentTime) / S.st : 0, st: S.running ? S.st : 0, tick: S.running ? S.step : 0, prick: !still && !!S.held?.needle, soft: still, heat, mix: S.v.hands, hand: jog.held, zf: 5.2, time: clock, kick: still ? 0 : kick, bands: S.running ? S.bands() : [0, 0, 0], eeg: brain.last(128), long: brain.last(BUF).filter((_, i) => i % 2 == 0), spec: S.spec, calm: clamp(brain.calm), focus: clamp(brain.focus), hot: hot(), L: Object.values(S.ai), night: 1 - day, rate: jog.on ? jog.rate : cr || 0, tm, clean: small || walled() && !rec && !air, lift: open ? hudH : 0, head: open ? null : ['TERN', n - told[1] < 1700 ? told[0] : `${GENRES[S.g].name.toUpperCase()}  ${Math.round(S.bpm)}`], marks: marks.map(m => ({ ...m, age: brain.t - m.t })), sec: SEC, veil: !!(rec || air), tag: brain.real ? 'MIND' : 'MIND (SIMULATED)', plans });
  if (air) { const { c, x } = air, o = V.out, k = Math.min(1920 / o.width, 1080 / o.height), w = o.width * k, h = o.height * k; if (w < 1919 || h < 1079) { x.fillStyle = '#050607'; x.fillRect(0, 0, 1920, 1080) } x.drawImage(o, (1920 - w) / 2, (1080 - h) / 2, w, h) }
}
(function loop(n) { frame(n ?? now()); requestAnimationFrame(loop) })();

// ── 起きる
for (let i = 0; i < BUF; i++) fake(); for (let i = 0; i < 12; i++) bands(); padsUI(); for (const k of ['hands', 'filter', 'melt', 'accident', 'nature', 'volume']) face(k, S.v[k] ?? .35); S.set('accident', .35); skin();
// 始まりのジャンルは、開くたびに選ぶ。前に開いたときと同じものは続けない。録音の曲なら最初の8小節を先に取っておく（START で待たせない）
{ let last = null; try { last = localStorage.getItem('tern-first') } catch { } const g = pick(ORDER.filter(x => x != last)); try { localStorage.setItem('tern-first', g) } catch { } wantGenre(g); V.home(g); if (GENRES[g].tape) fetch(`${g}/${String(S.comp.pos >> 3).padStart(2, '0')}.mp3`).then(r => r.arrayBuffer()).catch(() => { }) }
const home = /^(localhost|127\.0\.0\.1)$/.test(location.hostname); // よその人のページでは、台を使う許可を開いた瞬間に求めない
if (home) deck.open(); else { $('port').lastElementChild.textContent = 'CONNECT A DECK'; $('port').onclick = () => deck.port || deck.open() }
if (home) try { const h = await (await fetch('health')).json(); server = h.app == 'brain-dj' && h.v >= 2; if (server) { loadTwo(); const ai = async h => { $('w-ai').textContent = h.dj && h.laya ? 'DJ model and Laya' : h.dj ? 'DJ model' : 'Waking up'; if (!(h.dj && h.laya) && ai.n++ < 20) setTimeout(async () => { try { ai(await (await fetch('health')).json()) } catch { } }, 2000); else if (!h.dj) $('w-ai').textContent = 'House rules' }; ai.n = 0; ai(h); if (h.vault) { $('w-vb').hidden = false; $('w-vault').textContent = `${h.vault} notes, locked`; sky(await (await fetch('map')).json()) } const room = async () => { try { const r = await (await fetch('room')).json(); if (r.temp != null && r.age < 7200) { S.air = r; const t = `${r.temp.toFixed(1)}°C  ${Math.round(r.hum)}%`; $('w-room').textContent = t; document.querySelector('.fd[data-f=nature] span+span').textContent = t } } catch { } }; room(); setInterval(room, 60000) } } catch { }
if (server) { $('golive').hidden = false; airLook() } if (!server) { try { table = await (await fetch('plans.json?v=29c851fa40')).json(); $('w-ai').textContent = 'Plans by our DJ model' } catch { } $('rec').hidden = true; $('todeck').hidden = !home; $('lead').innerHTML = 'You, an AI, a simulated brain and the wind.<br>One record, never the same twice.'; $('finet').hidden = home } if (!stars) sky(fakeSky());
window.__dj = { get two() { return two }, get since() { return [aired - spokeAt, gap()] }, wait(s) { aired += s }, clutch, tune, grip, voice, hook, setLook, get want() { return want }, get lookN() { return lookN }, S, V, A, brain, deck, act, knob, marks: () => marks, get heat() { return heat }, set heat(v) { heat = v }, get live() { return live }, get air() { return air }, airOn, airOff, get server() { return server }, spell, jog, ask, peak, get song() { return songOn }, get said() { return told[0] } };
