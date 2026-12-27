// 作曲。録ったループは使わず、ジャンルごとの「文法」から毎回その場で4小節を書く。
// ここは音を鳴らさない。「何を・いつ・どれくらい」の表だけを返す。
const Q = { m: [0, 3, 7], M: [0, 4, 7], m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], M7: [0, 4, 7, 11], M9: [0, 4, 7, 11, 14], d7: [0, 4, 7, 10], d9: [0, 4, 7, 10, 14], d13: [0, 4, 10, 14, 21], alt: [0, 4, 10, 13, 20], h7: [0, 3, 6, 10], o7: [0, 3, 6, 9], s4: [0, 5, 7, 10], m6: [0, 3, 7, 9] };
const MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], MAJ = [0, 2, 4, 5, 7, 9, 11], PEN = [0, 3, 5, 7, 10], PHR = [0, 1, 3, 5, 7, 8, 10], ACI = [0, 1, 3, 5, 7, 10];

// drums の文字：9＝必ず鳴る、1〜8＝その割合で鳴る（ACCIDENT が高いほど鳴りやすい）、0＝鳴らない
// chords：[根音, 種類, 次に行ける番号…]。同じ番号を2回書くと、行きやすくなる
export const GENRES = {
  hiphop: { name: 'HIP HOP', bpm: 92, key: 2, sw16: .58, scale: PEN, kit: 'boom', bass: 'sub', keys: 'chop', lead: 'flute', duck: .45, crush: 1, off: { snare: 6, hat: 4 },
    chords: [[0, 'm9', 1, 2, 2, 4, 5], [8, 'M7', 3, 2, 0], [5, 'm9', 3, 0, 1], [7, 'alt', 0, 0, 1], [3, 'M7', 1, 2, 5], [10, 'd9', 0, 4], [1, 'M7', 0]], per: 1, loop: .7,
    drums: [{ kick: '9000009000900100', snare: '0000900200009001', hat: '9050905090509053', open: '0000000000000030' }, { kick: '9010000200900020', snare: '0000900100019000', hat: '9090909290909092' }, { kick: '9000000900902000', snare: '0000900000209002', hat: '9050925090509250', open: '0000002000000000' }, { kick: '9001003000950000', snare: '0000900300009010', hat: '9393909390939393' }] },
  jazz: { name: 'JAZZ', bpm: 138, key: 10, sw8: .64, scale: MAJ, kit: 'brush', bass: 'upright', keys: 'piano', lead: 'mute', duck: 0, off: {},
    chords: [[2, 'm9', 1, 1, 1, 6], [7, 'd13', 2, 2, 3, 7], [0, 'M9', 3, 0, 4], [9, 'alt', 0, 0, 5], [5, 'M7', 7, 3, 0], [8, 'd9', 1, 2], [1, 'd9', 2, 2], [4, 'm7', 3, 3], [6, 'h7', 1, 5]], per: 1, loop: .25,
    drums: [{ ride: '9000909090009090', pedal: '0000900000009000', kick: '3000200030002000', snare: '0020003000200030' }, { ride: '9000900090909000', pedal: '0000900000009000', kick: '2000000300200000', snare: '0000002000300020' }, { ride: '9000909090009090', pedal: '0000900000009000', kick: '2000200020002030', snare: '0030000000300000' }] },
  paranoia: { name: 'PARANOIA', bpm: 180, key: 9, scale: PHR, kit: 'hard', bass: 'reese', keys: 'rave', lead: 'arp', duck: .6, crush: 1, off: {},
    chords: [[0, 'm', 0, 1, 2, 3], [1, 'M', 0, 0, 2], [8, 'M', 3, 1, 0], [10, 'M', 0, 0, 4], [3, 'M', 1, 2], [6, 'o7', 0]], per: 2, loop: .5,
    drums: [{ kick: '9000000000900000', snare: '0000900302009003', hat: '9595959595959595', crash: '1000000000000000' }, { kick: '9000900090009000', snare: '0000900000009002', hat: '0090009000900090', open: '0060006000600060' }, { kick: '9020000000990000', snare: '0000900900209009', hat: '9090909090909090' }, { kick: '9009009000900900', snare: '0000900000009033', hat: '9393939393939393' }] },
  ska: { name: 'SKA', bpm: 154, key: 7, scale: MAJ, kit: 'live', bass: 'pick', keys: 'skank', lead: 'brass', duck: 0, off: {},
    chords: [[0, 'M', 1, 2, 3, 3], [9, 'm', 2, 4, 3], [5, 'M', 3, 3, 0], [7, 'd7', 0, 0, 1], [2, 'm', 3, 3], [4, 'm', 2, 1], [10, 'M', 2, 0]], per: 1, loop: .4,
    drums: [{ kick: '9000000090000000', snare: '0000900000009000', hat: '3090309030903090' }, { kick: '9000000290200000', snare: '0000900000009003', hat: '2090209020902090', open: '0000000000000050' }, { kick: '0000900000009000', rim: '0000900000009000', hat: '9090909090909090' }] },
  reggae: { name: 'REGGAE', bpm: 75, key: 9, sw16: .57, scale: MIN, kit: 'dub', bass: 'dub', keys: 'organ', lead: 'melodica', duck: 0, off: { rim: 5 },
    chords: [[0, 'm', 0, 1, 1, 2], [10, 'M', 0, 0, 3], [5, 'm', 0, 1], [8, 'M', 1, 2, 0], [7, 'm7', 0], [3, 'M', 1, 2]], per: 1, loop: .7,
    drums: [{ kick: '0000900000009000', rim: '0000900000009000', hat: '9060906290609062' }, { kick: '0000900000009000', rim: '0003900300309000', hat: '9393939393939393', open: '0000000000000040' }, { kick: '9000900090009000', rim: '0000900000009002', hat: '0090009000900090' }] },
  lofi: { name: 'LO-FI', bpm: 78, key: 5, sw16: .6, scale: MAJ, kit: 'dust', bass: 'round', keys: 'rhodes', lead: 'mallet', duck: .35, wow: 1, off: { snare: -12, hat: 18, kick: 4 },
    chords: [[2, 'm9', 1, 1, 4], [7, 'd13', 2, 2, 3], [0, 'M9', 3, 4, 6], [9, 'm9', 0, 0, 4], [5, 'M9', 6, 7, 0], [11, 'h7', 6], [4, 'm7', 3, 8], [5, 'm6', 2, 2], [9, 'alt', 0]], per: 1, loop: .6,
    drums: [{ kick: '9000000007900000', snare: '0000900000009000', hat: '9060906090609060' }, { kick: '9000000090600020', snare: '0000900000009001', hat: '9050905390509050' }, { kick: '9002000000920000', snare: '0000900100009000', hat: '9060906090609060', open: '0000000000000020' }] },
  origin: { name: 'ORIGIN', bpm: 124, key: 2, scale: DOR, kit: 'machine', bass: 'crush', keys: 'stab', lead: 'bell', duck: .75, off: {},
    chords: [[0, 'm9', 1, 2, 5], [8, 'M9', 2, 3, 4], [5, 'm9', 3, 0], [7, 'm7', 0, 0, 1], [10, 'M', 0, 1], [3, 'M7', 1, 2]], per: 1, loop: .3,
    drums: [{ kick: '9000900090009000', clap: '0000900000009000', hat: '3020302030203020', open: '0090009000900090' }, { kick: '9000900090009020', clap: '0000900000009002', hat: '9393939393939393', open: '0090009000900090' }, { kick: '9000009000900900', clap: '0000900100009000', hat: '3090309030903090' }] },
  // 和音はほとんど動かない。動くのは、低音の節の1音ずつと、つまみ（集中すると開く）
  acid: { name: 'ACID', bpm: 128, key: 9, scale: ACI, kit: 'nine', bass: 'acid', keys: 'wire', lead: 'twin', duck: .5, off: {},
    chords: [[0, 'm', 0, 0, 0, 1, 2], [0, 's4', 0, 0, 0], [1, 'M', 0, 0], [10, 'M', 0, 0]], per: 1, loop: .85,
    drums: [{ kick: '9000900090009000', clap: '0000900000009000', open: '0090009000900090', hat: '9393939393939393' }, { kick: '9000900090009000', clap: '0000900000009001', open: '0090009000900090', hat: '6050605060506050', rim: '0003002003000200' }, { kick: '9000900090009003', snare: '0000900200209012', hat: '9595959595959595', open: '0090000000900000' }, { kick: '9000900090009000', open: '0090009000900090', tom: '0003000200300020' }] },
  // 乾いた16分。拍の頭を太く、あとは間とゴースト。甘い進行へは行かず、1つの和音の上で半音だけ滑る
  funk: { name: 'FUNK', bpm: 97, key: 4, sw16: .545, scale: DOR, kit: 'dry', bass: 'slap', keys: 'clav', lead: 'wah', duck: 0, off: { snare: 9, hat: -3, rim: 9 },
    chords: [[0, 'm9', 0, 0, 1, 2, 3], [5, 'd13', 0, 0, 2], [1, 'd9', 0, 0], [10, 'd9', 0, 0, 4], [7, 'alt', 0]], per: 1, loop: .8,
    drums: [{ kick: '9009000000900100', snare: '0000900203029003', hat: '9595959595959595', open: '0000000000000050' }, { kick: '9000003000920000', snare: '0020900103009020', hat: '9090939090909390' }, { kick: '9010000900900300', snare: '0000902003020090', hat: '9393939393939390' }, { kick: '9000000000900000', snare: '0203002030020300', rim: '0000900000009000', hat: '9000900090009000' }] },
};
export const ORDER = Object.keys(GENRES);

// 伴奏の型（段）。1つの4小節で1つ選び、そのまま繰り返す
const COMP = { chop: [[0, 6], [0, 3, 10], [0, 7, 10], [2, 8, 11]], piano: [[0, 6], [6, 14], [2, 10], [4, 14], [0, 10]], rave: [[0, 3, 6, 10, 13], [0, 6, 12], [0, 3, 8, 11]], skank: [[2, 6, 10, 14]], organ: [[2, 6, 10, 14]], rhodes: [[0], [0, 10], [0, 7], [0, 11]], stab: [[3, 10], [3, 10, 14], [2, 7, 13]], wire: [[6], [3, 11], [6, 14], [10]], clav: [[2, 3, 6, 10, 11, 14], [0, 3, 6, 7, 10, 13], [3, 6, 11, 14], [1, 4, 7, 10, 14, 15], [2, 6, 7, 11, 13]] };
// FUNK の低音の型。T＝親指、P＝はじく、F＝和音の上のほう、g＝音程のないゴースト、A＝次の根音へ寄る、.＝休み
const SLAP = ['T..gP..T..TgP.A.', 'T.gT..P...T.FgP.', 'T...gTP.g.T..PA.', 'T.....gP..TgT.F.', 'T.gP..T..g.TP.A.', 'T..F..gP.T....PA'];
const CELLS = [[0, 4, 6, 8], [0, 3, 6, 12], [2, 4, 8, 10, 12], [0, 6, 8, 14], [0, 2, 4, 8], [4, 6, 10, 12], [0, 8, 10], [0, 3, 6, 8, 11], [6, 8, 12], [0, 4, 8, 11, 14]];
const pc = n => ((n % 12) + 12) % 12, VO = ['AHH', 'FRESH', 'OH YEAH', 'YEAH', 'HEY', 'YO', 'YO, LOW', 'WOOH', "LET'S GO", 'TURN IT UP', 'AW YEAH', 'IN THE MIX', 'LOOO', 'CHOIR'];

export class Composer {
  constructor(rand = Math.random) { this.r = rand; this.acc = .35; this.dens = .5; this.swing = .5; this.bend = 0; this.src = {}; this.lift = 0; this.melodic = false; this.go('hiphop') }
  pick(a) { return a[Math.min(a.length - 1, Math.floor(this.r() * a.length))] }
  get G() { return GENRES[this.g] }
  of(part) { return GENRES[this.src[part] || this.g] }  // 他のジャンルから借りている部品
  go(g) { this.g = g; this.src = {}; this.prev = null; this.state = 0; this.write() }
  root() { return pc(this.G.key + this.lift) }

  // ── 4小節を書く
  write() {
    const G = this.G, n = 4 * G.per; let s = this.state; const seq = [];
    for (let i = 0; i < n; i++) { seq.push(s); s = this.pick(G.chords[s].slice(2)) } this.state = s;
    if (this.r() < G.loop) for (let i = n / 2; i < n - 1; i++) seq[i] = seq[i - n / 2];      // 2小節をくり返し、最後だけ外す
    this.ch = seq.map(i => { const [d, q] = G.chords[i], r = pc(this.root() + d); return { r, q, tones: Q[q].map(x => pc(r + x)), v: this.voice(r, q) } });
    this.dr = this.pick(this.of('drums').drums); this.co = this.pick(COMP[this.of('keys').keys]); this.cell = this.pick(CELLS); this.cell2 = this.pick(CELLS);
    this.peg = this.r(); this.hornR = this.pick([[0, 3], [6, 8], [0, 3, 6], [10, 12, 14], [14], [4, 7, 12]]); this.eu = [3 + Math.floor(this.r() * 5), Math.floor(this.r() * 16), Math.floor(this.r() * 3)];
    this.vo = this.pick([[0], [0, 8], [6, 8], [12, 14], [0, 3, 6], [14]]); this.voN = this.pick(VO); this.voA = this.r() < .55 ? this.pick(['STUTTER', 'CHOPPED', 'SUNG', 'CHOIR', 'HIGH', 'LOW', 'ECHO']) : ''; if (!this.tune || ++this.tuneN > 2) this.newTune();
    this.lastBass = 36 + this.ch[0].r % 12; this.lastLead = 72; this.motif = null; this.line303(); this.sl = this.pick(SLAP); this.bars = [0, 1, 2, 3].map(i => this.bar(i)); this.uses = 0;
  }
  // ACID の節：16個の升目に、音・高さ・強さ・滑り。毎回書き直さず、1〜3升だけ替える。だから、気づくと違う曲になっている
  line303() {
    const one = k => { const x = this.r(); return { on: k == 0 || this.r() < .72, d: x < .5 ? 0 : x < .6 ? 1 : x < .75 ? 3 : x < .84 ? 5 : x < .92 ? 7 : 10, o: this.r() < .24 ? 12 : 0, acc: this.r() < .3, sl: this.r() < .27 } };
    if (!this.p303 || this.r() < .12) this.p303 = Array.from({ length: 16 }, (_, k) => one(k)); else for (let i = 0, n = 1 + Math.floor(this.r() * (1 + this.acc * 4)); i < n; i++) { const k = Math.floor(this.r() * 16); this.p303[k] = one(k) }
  }
  // なめらかにつながる押さえ方（前の和音からいちばん動かない形）
  voice(r, q) {
    let t = Q[q].map(x => x % 12); if (t.length > 4) t = t.slice(1); const c = this.prev || [55, 58, 62, 65]; let best, bs = 1e9;
    for (let inv = 0; inv < t.length; inv++) for (const o of [48, 60]) { const v = []; let last = o - 1; for (let i = 0; i < t.length; i++) { let n = o + pc(r + t[(i + inv) % t.length]); while (n <= last) n += 12; v.push(n); last = n } const s = v.reduce((a, n, i) => a + Math.abs(n - (c[i] ?? c.at(-1) + 3)), 0) + (v[0] < 50 ? 8 : 0) + (last > 77 ? 14 : 0); if (s < bs) { bs = s; best = v } }
    return this.prev = best;
  }
  at(b, k) { const p = this.G.per; return this.ch[(b % 4) * p + (p > 1 && k >= 8 ? 1 : 0)] }
  near(n, tones, dir = 0) { for (let d = 0; d < 12; d++) for (const s of dir < 0 ? [-d, d] : [d, -d]) if (tones.includes(pc(n + s))) return n + s; return n }
  scaleAt(c) { const base = this.G.scale.map(x => pc(this.root() + x)), t = c.tones; return [...new Set([...t, ...base.filter(x => !t.includes(pc(x - 1)))])] }

  bar(b) {
    const ev = [], A = this.acc, add = (p, v, k, g, n, l) => { const e = { p, v, k, g, n, l }; ev.push(e); return e }, last = b == 3;
    // 太鼓
    const D = this.of('drums'), dr = b == 3 && this.r() < .3 + A * .5 ? this.pick(D.drums) : this.dr;
    for (const v in dr) for (let k = 0; k < 16; k++) { const d = +dr[v][k]; if (d == 9 || (d && this.r() < d / 9 * (.45 + A * .9))) add('drums', v, k, d == 9 ? (k % 4 && v == 'hat' ? .7 : 1) : .3 + d * .05) }
    if (last && this.r() < .35 + A * .4) for (let k = 12 - 4 * Math.floor(this.r() * 2); k < 16; k++) if (this.r() < .7) add('drums', this.pick(['snare', 'tom', 'tom', 'kick']), k, .4 + (k - 8) * .06, 52 - (k - 8) * 2);
    this.bassBar(b, add); this.keysBar(b, add); this.leadBar(b, add);
    // AI の手
    for (const k of this.hornR) if (b % 2 == 0 || k > 7 || this.r() < A) add('horns', 'brass', k, .8, this.at(b, k).v.map(n => n + 12), k == 14 ? 1.5 : 1.8);
    for (let h = 0; h < this.G.per; h++) add('strings', 'strings', h * 8, .8, this.at(b, h * 8).v.map(n => n + 12), 16 / this.G.per);
    for (let k = 0; k < 16; k++) if ((k * this.eu[0] + this.eu[1]) % 16 < this.eu[0]) add('perc', ['conga', 'block', 'bell'][this.eu[2]], k, k % 4 ? .6 : .9, 60 + (k * 5 + b * 3) % 7);
    if (this.voA) { if (b % 2) { add('voice', this.r() < .3 ? this.pick(VO) : this.voN, this.vo[0], .9, this.at(b, 0).r); ev.at(-1).art = this.voA } } else for (const k of this.vo) if (b == 1 || b == 3 || this.r() < A * .6) add('voice', this.r() < .18 ? this.pick(VO) : this.voN, k, .9, this.at(b, k).r);
    // 偶然：抜ける・ずれる・割れる
    return ev.flatMap(e => {
      const x = this.r(), a = A * A; if (e.p == 'strings' || e.p == 'lead' && this.melodic) return [e]; const strong = e.v == 'kick' && e.k == 0;
      if (!strong && x < .07 * a) return []; if (!strong && x < .13 * a) return [{ ...e, k: (e.k + 15) % 16 }];
      if (x < .2 * a && e.p != 'keys') return [e, { ...e, k: e.k + .5, g: e.g * .6 }, ...(this.r() < .4 ? [{ ...e, k: e.k + .25, g: e.g * .4 }] : [])]; return [e] });
  }
  bassBar(b, add) {
    const G = this.of('bass'), s = G.bass, c = this.at(b, 0), low = r => { const n = 24 + r; return n < 28 ? n + 12 : n }, R = low(c.r), nx = low(this.at(b + 1, 0).r), five = R + (c.tones.includes(pc(c.r + 7)) ? 7 : 6);
    if (s == 'upright') { // 歩く低音：4分で、次の根音の半音となりへ寄っていく
      const c2 = this.at(b, 8); let n = R; const w = [R]; for (let i = 1; i < 4; i++) { const t = i == 2 && c2 != c ? [c2.r] : this.scaleAt(c); n = i == 3 ? nx + (this.r() < .5 ? 1 : -1) : this.near(n + this.pick([2, 3, 4, -2, -3]), t); if (n > 50) n -= 12; if (n < 28) n += 12; w.push(n) } w.forEach((n, i) => { add('bass', s, i * 4, .9, n, 3.6); if (this.r() < .16 + this.acc * .2) add('bass', s, i * 4 + 2, .5, n, 1) }); return }
    if (s == 'pick') { const up = c.tones.includes(pc(c.r + 4)) ? 4 : 3, w = this.pick([[0, up, 7, up], [0, 7, 9, 7], [0, up, 7, 12], [0, 0, 7, 7]]); w.forEach((x, i) => { const n = R + x > 48 ? R + x - 12 : R + x; add('bass', s, i * 4, .95, n, 1.8); add('bass', s, i * 4 + 2, .75, i == 3 ? nx + (nx > R ? -1 : 1) : n, 1.6) }); return }
    if (s == 'reese') { if (this.peg < .5) { add('bass', s, 0, .9, R, 7.5); add('bass', s, 8, .9, low(this.at(b, 8).r), 5.5); add('bass', s, 14, .8, R + 12, 1.5) } else for (const k of [0, 3, 6, 8, 11, 14]) add('bass', s, k, .85, low(this.at(b, k).r) + (k == 6 || k == 14 ? 12 : 0), 1.6); return }
    if (s == 'acid') { let was = null; this.p303.forEach((q, k) => { const o = b == 3 && k > 11 && this.r() < .3 + this.acc * .4 ? { ...q, on: true, o: this.r() < .5 ? 12 : 0, sl: this.r() < .5 } : q; if (!o.on) { was = null; return } const r = low(this.at(b, k).r), n = r + o.d + o.o, e = add('bass', s, k, o.acc ? 1 : .7, n, o.sl ? 1.15 : .62); e.acc = o.acc; if (was != null && was != n) e.from = was; was = o.sl ? n : null }); return }
    if (s == 'slap') { const t = b == 3 && this.r() < .6 ? this.pick(SLAP) : this.sl; [...t].forEach((x, k) => { if (x == '.' || x == 'g' && this.r() < .2) return; const cc = this.at(b, k), r = low(cc.r), n = x == 'P' ? r + 12 : x == 'F' ? r + (cc.tones.includes(pc(cc.r + 10)) ? 10 : 7) : x == 'A' ? nx + (nx > r ? -1 : 1) : r; let l = 1; while (l < 4 && t[k + l] == '.') l++; add('bass', s, k, x == 'g' ? .5 : x == 'P' ? .85 : k ? .85 : 1, n, x == 'P' ? .7 : x == 'g' ? .3 : Math.min(2.6, l * .82)).art = x }); return }
    const P = { sub: [[0, 6, 10], [0, 7, 10, 14], [0, 3, 10], [0, 8, 11]], dub: [[0, 3, 6, 11], [2, 4, 8, 11, 14], [0, 6, 8, 14], [3, 6, 8, 10]], round: [[0, 7, 10], [0, 9, 10], [0, 11]], crush: [[2, 3, 6, 10, 11, 13, 14], [0, 3, 6, 8, 11, 14], [2, 6, 7, 10, 14, 15]] }[s];
    const p = P[Math.floor(this.peg * P.length) % P.length]; p.forEach((k, i) => { const cc = this.at(b, k), r = low(cc.r), x = i == 0 ? r : i == p.length - 1 && this.r() < .4 ? (nx > r ? nx - 1 : nx + 1) : this.pick([r, r, five, r + 12, this.near(r + 4, cc.tones)]); add('bass', s, k, i ? .8 : 1, x > 50 ? x - 12 : x, Math.min(5, ((p[i + 1] ?? 16) - k) * (s == 'crush' ? .8 : .92))) });
  }
  keysBar(b, add) {
    const s = this.of('keys').keys, jit = this.r() < this.acc * .5 && COMP[s].length > 1 ? this.pick(COMP[s]) : this.co;
    for (const k of jit) { const c = this.at(b, k), l = { chop: 2.6, piano: this.r() < .4 ? 3 : 1, rave: 1.4, skank: .7, organ: .8, rhodes: 16 / jit.length, stab: 1.6, wire: 1.2, clav: .5 }[s]; add('keys', s, k, k % 8 ? .8 : 1, s == 'rave' ? c.v.map(n => n + 12) : c.v, l) }
    if (s == 'clav' && b % 2 == 0) add('keys', 'rhodes', 0, .42, this.at(b, 0).v, 12);   // 奥で1回だけ、夜の電気ピアノ
    if (s == 'organ') for (const k of [3, 7, 11, 15]) if (this.r() < .6) add('keys', 'bubble', k, .5, this.at(b, k).v, .6);
  }
  leadBar(b, add) {
    const s = this.of('lead').lead; if (this.melodic) return this.sings(b, add, s == 'arp' ? 'bell' : s);
    if (s == 'arp') { // PARANOIA：16分の追いかけっこ。型は4小節ずっと同じで、和音だけ動く
      const o = this.peg < .33 ? [0, 1, 2, 1, 3, 2, 1, 2] : this.peg < .66 ? [0, 3, 2, 3, 1, 3, 2, 3] : [0, 0, 1, 0, 2, 0, 3, 1]; for (let k = 0; k < 16; k++) { const c = this.at(b, k), t = [...c.v.slice(0, 3), c.v[0] + 12]; if (this.r() < .93) add('lead', s, k, k % 4 ? .7 : 1, t[o[k % 8]] + 12, .9) } return }
    if (s == 'mute') { // JAZZ：8分の長い息。休みも旋律のうち
      if (this.r() < .3) return; let n = this.lastLead, d = this.r() < .5 ? 1 : -1; const from = this.pick([0, 2, 4, 6]), to = this.pick([10, 12, 14, 16]); for (let k = from; k < to; k += 2) { if (this.r() < .14) { if (this.r() < .5) k += 2; continue } if (n > 82) d = -1; if (n < 66) d = 1; if (this.r() < .22) d = -d; const c = this.at(b, k); n = k % 4 == 0 ? this.near(n + d * 2, c.tones, d) : this.r() < .2 ? this.near(n + d * 2, c.tones, d) - d : this.near(n + d * 2, this.scaleAt(c), d); add('lead', s, k, k % 8 ? .7 : .95, n, k + 2 >= to ? 4 : 1.8) } this.lastLead = n; return }
    if (s == 'twin') { // ACID：もう1台が、低音の節の後ろ半分だけを上で返す。2小節に1回は黙る
      if (b % 2 == 0 && this.peg < .7) return; let was = null; this.p303.forEach((q, i) => { const k = (i + 3) % 16; if (!q.on || !q.acc && k % 4 > 1 || k < (this.peg < .4 ? 8 : 4)) return void (was = null); const n = 57 + pc(this.at(b, k).r + q.d - 57) + q.o, e = add('lead', s, k, q.acc ? .95 : .65, n, q.sl ? 1.15 : .6); if (was != null) e.from = was; was = q.sl ? n : null }); return }
    if (s == 'wah') { // FUNK：短い合いの手。同じ音をしつこく刻んで、半音から入って、すぐ黙る。歌い上げない
      if (this.r() < (b % 2 ? .12 : .6)) return; const at = this.pick([[6, 7, 10, 11], [8, 10, 11, 14], [2, 3, 6, 10], [10, 11, 13, 14], [7, 8, 10, 14]]), c0 = this.at(b, 0), blues = [0, 3, 5, 6, 7, 10].map(x => pc(this.root() + x)); let n = this.near(67 + Math.floor(this.r() * 5), c0.tones); at.forEach((k, i) => { const c = this.at(b, k); if (i && this.r() < .55) n = this.near(n + this.pick([-3, -2, 3]), k % 4 == 0 ? c.tones : blues); if (k % 4 == 0) n = this.near(n, c.tones); if (n > 77) n -= 12; const e = add('lead', s, k, i ? .75 : .95, n, i == at.length - 1 ? 1.8 : .6); if (!i) e.from = n - 1 }); this.lastLead = n; return }
    // ほか：1小節目の節を、2小節目で答え、3小節目でくり返し、4小節目で終わる
    const cell = b == 1 ? this.cell2 : b == 3 ? this.cell2.slice(0, 2) : this.cell; if (b == 1 && this.peg < .3) return;
    if (!this.motif) { let n = 0; this.motif = this.cell.map(() => n += this.pick([-2, -1, 1, 2, 0, 3])) }
    const lo = { flute: 74, brass: 67, melodica: 69, mallet: 77, bell: 74 }[s] || 72; let i = 0; for (const k of cell) { const c = this.at(b, k), sc = this.scaleAt(c), want = lo + (this.motif[i % this.motif.length] + (b == 1 ? 1 : 0)) * 2, n = this.near(want, k % 4 == 0 || k == cell.at(-1) ? c.tones : sc); add('lead', s, k, k % 8 ? .75 : .95, n, Math.min(6, ((cell[i + 1] ?? 16) - k) * .85)); i++ }
  }

  // ── MELODIC：4小節で1つの文。問い（1・2小節）は5度か3度で開いたまま止まり、答え（3・4小節）は同じ節で始まって根音で閉じる
  newTune() { this.tuneN = 0; const mv = () => this.pick([1, 1, -1, -1, 1, -1, 0, 2, -2]), cell = this.pick([[0, 4, 6, 8, 12], [0, 6, 8, 12], [0, 2, 4, 8, 12], [2, 4, 6, 8, 12, 14], [0, 3, 6, 8, 12], [4, 6, 8, 12]]), leap = Math.floor(this.r() * (cell.length - 1)) + 1, up = this.pick([3, 4, 4, 5]);
    this.tune = { cell, step: cell.map((_, i) => i == 0 ? 0 : i == leap ? up : i == leap + 1 ? -1 : mv()), from: this.pick([0, 1, 2]), seq: this.pick([1, 1, -1, 2]), close: this.pick([[0, 4, 6, 8], [0, 4, 8], [0, 2, 4, 8]]) } }
  sings(b, add, v) {
    const T = this.tune, lo = { flute: 74, brass: 66, melodica: 69, mallet: 76, bell: 74, mute: 69, twin: 66, wah: 67 }[v] || 72, sc = this.G.scale.map(x => pc(this.root() + x)), walk = (n, d) => { for (let i = 0; i < Math.abs(d); i++) do n += Math.sign(d); while (!sc.includes(pc(n))); return n }, put = (k, n, l, g = 1) => { while (n > lo + 13) n -= 12; while (n < lo - 7) n += 12; add('lead', v, k, g, n, l); if (b >= 2 && l >= 3) add('lead', v, k, g * .42, this.near(n - 4, this.at(b, k).tones, -1), l); this.lastLead = n; return n };
    if (b == 0) this.first = this.near(walk(lo, T.from), this.at(0, 0).tones); const cell = b == 3 ? T.close : b == 1 ? T.cell.slice(0, -1) : T.cell; let n = b == 1 ? walk(this.first, T.seq) : b == 3 ? this.lastLead : this.first;
    cell.forEach((k, i) => { const c = this.at(b, k), end = i == cell.length - 1; if (b == 3) n = end ? this.near(n, [this.at(b, k).r], -1) : walk(n, i ? -1 : 0); else if (i) n = walk(n, T.step[i]); if (!end && k % 8 == 0 || !end && b != 3 && !i) n = this.near(n, c.tones, i && T.step[i] < 0 ? -1 : 1); if (end && b == 1) n = this.near(n, [c.tones[2] ?? c.r, c.tones[1]]); n = put(k, n, Math.min(end ? 7 : 6, ((cell[i + 1] ?? 16) - k) * .96), k % 4 ? .82 : 1) });
  }

  // ── 演奏：小節の頭で1小節ぶんを渡す。8小節で書き直し、偶然が強いほど早く書き直す
  next(i) { const b = i % 4; if (b == 0 && ++this.uses > (this.acc > .7 ? 1 : 2)) this.write(); else if (this.r() < this.acc * .5) this.bars[b] = this.bar(b); return this.bars[b] }
  steal(part, g) { this.src[part] = g; this.write() }
  // ずれ（秒）。st＝16分音符の長さ、swing＝0..1（.5 がそのジャンルの素のノリ）
  late(e, st) { const G = this.of(e.p == 'drums' ? 'drums' : 'keys'), k = Math.floor(e.k), more = (this.swing - .5) * .3; let d = 0; if (this.G.sw8) { if (k % 4 >= 2) d = (2 * Math.min(.72, this.G.sw8 + more) - 1) * 2 * st } else if (k % 2) d = Math.max(0, 2 * Math.min(.7, (this.G.sw16 || .5) + more) - 1) * st; return Math.max(0, d + (G.off[e.v] || 0) / 1000 + (this.swing > .7 ? (Math.random() - .5) * .05 * (this.swing - .7) : 0)) }

  // ── 暗号を歌にする：数字の並びを、いまの和音の中に置き直す（A A B A）
  // form＝ノートの種類。問いは終わらない音で止まり、概念は音が少なく長く、関心は1音ごとに高いこだまが付く
  sing(cipher, mood = 'warm', form = '') {
    const B = i => cipher[i % cipher.length], lo = { warm: 69, tense: 71, bright: 76, hollow: 64 }[mood] ?? 69, part = o => ({ cell: CELLS[B(o) % CELLS.length], up: Array.from({ length: 8 }, (_, i) => (B(o + 1 + i) % 7) - 3) }), A = part(0), M = part(10), out = [];
    for (let b = 0; b < 4; b++) { const P = b == 2 ? M : A, cell = (c => form == 'concepts' ? c.filter((k, i) => k % 4 == 0 || !i) : form == 'questions' && b == 3 ? [...c.filter(k => k < 6), 7] : c)(b == 3 ? P.cell.slice(0, -1) : P.cell); let deg = 0; cell.forEach((k, i) => { const c = this.at(b, k), ask = form == 'questions', end = b == 3 && i == cell.length - 1; deg = Math.max(-3, Math.min(6, deg + P.up[i % 8])); const n = this.near(lo + deg * 2, end ? (ask ? [pc(c.r + 2), pc(c.r + 10)] : [c.r, c.tones[1]]) : k % 4 == 0 ? c.tones : this.scaleAt(c)); out.push({ p: 'vault', v: 'vault', b, k, g: k % 4 ? .75 : 1, n, l: end ? (ask ? 14 : 8) : Math.min(form == 'concepts' ? 9 : 5, ((cell[i + 1] ?? 16) - k) * .95), hex: B((b == 2 ? 10 : 0) + i), i: out.length }) }) }
    if (form == 'interests') return out.flatMap(e => [e, { ...e, k: e.k + 1, n: e.n + 12, g: .4, l: 1, ghost: 1 }]);
    return out;
  }
}
