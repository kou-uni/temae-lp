/*! TERN (c) 2026 temae.art / kouichi shimose. All rights reserved. Do not copy, republish, or use an AI system to reproduce this work without written permission. See rights.txt */
// 録音の曲を回す（1曲に1つ）。曲は TERN のために書き下ろして書き出したもの（compose/）で、4パート（太鼓・低音・鍵盤・旋律）に分けて8小節ずつ置いてある。
// レコードと同じで、速さを変えると高さも動く。録音がまだ来ていない所は false を返し、呼んだ側が文法の音で代わりに弾く
export const PARTS = ['drums', 'bass', 'keys', 'lead'];
const HEAD = .2, PRE = .03, POST = .12;   // compose/stems.py と同じ数
export class Reel {
  constructor(c, out, T, dir) {
    this.dir = dir; this.S0 = 15 / T.bpm; this.N = T.form.length; this.LEN = 128 * this.S0; this.CELL = PRE + this.LEN + POST;
    this.c = c; this.box = new Map(); this.cur = null; this.open = {}; this.gate = {};
    // 出口の棚（低い所 -3dB、高い所 +6dB）を先に打ち消して、書き出した時の音色のまま出す
    const hs = c.createBiquadFilter(), ls = c.createBiquadFilter(), g = c.createGain(); ls.type = 'lowshelf'; ls.frequency.value = 110; ls.gain.value = 3; hs.type = 'highshelf'; hs.frequency.value = 3800; hs.gain.value = -6; g.gain.value = .9; ls.connect(hs).connect(g).connect(out);
    for (const p of PARTS) { const x = this.gate[p] = c.createGain(); x.connect(ls) }
  }
  // 8小節ぶんを取ってきて、印のパルスを探す（mp3 の頭には、決まらない長さの隙間が入る）
  load(i) {
    const { N } = this; i = (i % N + N) % N; const had = this.box.get(i); if (had && !(had.bad && this.c.currentTime > had.bad + 5)) return had.p; const o = {}; this.box.set(i, o);
    return o.p = (async () => { try {
      const r = await fetch(`${this.dir}/${String(i).padStart(2, '0')}.mp3`); if (!r.ok) throw 0; const b = await this.c.decodeAudioData(await r.arrayBuffer()), d = b.getChannelData(0); let at = 0; for (let k = 0; k < b.sampleRate * .25; k++) if (d[k] > d[at]) at = k;
      if (d[at] < .3) throw 0; o.at = at / b.sampleRate + HEAD; o.buf = b; return true } catch { o.bad = this.c.currentTime || .001; return false } })();
  }
  ready(i) { return !!this.box.get((i % this.N + this.N) % this.N)?.buf }
  keep(...L) { for (const i of this.box.keys()) if (!L.includes(i)) this.box.delete(i) }
  // 16分ごとに呼ぶ。t＝鳴らす時刻、st＝いまの16分の長さ、pos＝曲の何小節目か、on＝どのパートを鳴らすか
  step(t, st, pos, k, on) {
    const { S0, N, LEN, CELL } = this, i = pos >> 3, x = ((pos & 7) * 16 + k) * S0, nx = (i + 1) % N, o = this.box.get(i), cur = this.cur; this.load(i); this.load(nx); this.keep(i, nx);
    if (!o?.buf) { this.halt(t); return false }
    let rate = S0 / st; const off = cur ? cur.x + (t - cur.t) * cur.rate - x : 9;       // 録音のいまの位置と、いるべき位置の差（秒）
    const same = cur?.i == i && Math.abs(off) < .02, next = cur && nx != i && (cur.i + 1) % N == i && !x && Math.abs(off - LEN) < .02;
    if (same) { if (Math.abs(off) > .001) rate *= 1 - Math.max(-.01, Math.min(.01, off / (S0 * 8))); for (const s of cur.src) s.playbackRate.setValueAtTime(rate, t) }
    else { this.halt(t, .005); this.cur = { i, src: [] };  this.cur.gs = PARTS.map((p, j) => { const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = o.buf; s.playbackRate.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + (next ? .005 : .001)); s.connect(g).connect(this.gate[p]); s.start(t, o.at + j * CELL + PRE + x, LEN + POST - x); this.cur.src.push(s); return g }) }
    Object.assign(this.cur, { x, t, rate });
    for (const p of PARTS) if (this.open[p] !== !!on[p]) { this.open[p] = !!on[p]; this.gate[p].gain.setTargetAtTime(on[p] ? 1 : 0, t, .003) }
    return true;
  }
  // 割れる：いま鳴った半歩ぶんを、すぐ後ろでもう一度
  chip(p, t, st, g = .55) { const { S0, CELL } = this, c = this.cur, o = c && this.box.get(c.i); if (!o?.buf) return; const s = this.c.createBufferSource(), e = this.c.createGain(), d = st / 2, j = PARTS.indexOf(p); s.buffer = o.buf; s.playbackRate.value = c.rate; e.gain.setValueAtTime(0, t + d); e.gain.linearRampToValueAtTime(g, t + d + .002); e.gain.setValueAtTime(g, t + d * 1.9); e.gain.linearRampToValueAtTime(0, t + d * 2); s.connect(e).connect(this.gate[p]); s.start(t + d, o.at + j * CELL + PRE + c.x, S0) }
  halt(t = this.c.currentTime, r = .005) { const c = this.cur; if (!c) return; this.cur = null; for (const g of c.gs) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(1, t); g.gain.linearRampToValueAtTime(0, t + r) } for (const s of c.src) s.stop(t + r + .01) }
}
