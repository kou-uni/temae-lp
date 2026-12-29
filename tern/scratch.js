/*! TERN (c) 2026 temae.art / kouichi shimose. All rights reserved. Do not copy, republish, or use an AI system to reproduce this work without written permission. See rights.txt */
// 皿の芯。ふだんは素通しで直近4秒を覚える。声のレコード（wax）は別の溝に載っていて、ビートを下げて手で引く。
export function makeScratch(sr) {
  const N = sr * 4 | 0, L = new Float32Array(N), R = new Float32Array(N);
  let w = 0, pos = 0, rate = 0, tr = 0, m = 0, mode = '', t = 0, len = 0, t0 = 0;                // 曲のほう
  let W = null, wp = 0, wr = 0, wt = 1, hand = 0, play = 0, wg = 0, duck = 1, dir = 0, thump = 0, tph = 0, idle = 9, hp = 0, open = 0;  // 声のほう
  let gate = 0, gp = 0, gg = 1, hold = 1, steps = 0, hc = 0, hl = 0, hr = 0;
  const S = {
    set(d) {
      if ('wax' in d) { W = d.wax; wp = 0; play = 0; wg = 0 }
      if (d.hit) { wp = 0; wt = d.rate || 1; wr = wt; play = 1; idle = 0 }
      if ('hand' in d) { const on = d.hand; if (d.src == 'mix' || !W) { if (on && mode != 'hand') { mode = 'hand'; pos = (w - sr * .02 + N) % N; rate = 1 } if (!on && mode == 'hand') mode = ''; tr = d.rate || 0 }
        else { if (on && !hand && (idle > .5 || wp >= W.length - 1)) wp = 0; if (on) { play = 1; idle = 0 } hand = on; wt = on ? d.rate || 0 : 1 } }
      if ('loop' in d) { if (d.loop) { mode = 'loop'; len = Math.max(64, Math.min(N - 1, d.loop * sr | 0)); t0 = w; t = 0 } else if (mode == 'loop') mode = '' }
      if ('brake' in d) { if (d.brake) { mode = 'brake'; pos = (w - 2 + N) % N; rate = 1; t = 0 } else if (mode == 'brake') mode = '' }
      if (d.rewind) { mode = 'rew'; pos = w; rate = -.6; t = 0 }
      if ('gate' in d) { gate = d.gate; gp = 0 }
      if ('crush' in d) { hold = 1 + d.crush * 11; steps = d.crush > .02 ? 2 ** (12 - d.crush * 8.5) : 0 }
    },
    state: () => [W ? wp / W.length : 0, wr, hand || play ? 1 : 0, mode ? 1 : 0, rate],
    run(il, ir, ol, or) {
      for (let i = 0; i < ol.length; i++) {
        const a = il ? il[i] : 0, b = ir ? ir[i] : a; let x = a, y = b, tape = mode && !(mode == 'loop' && t < len);
        if (!tape && m < .01 || mode == 'brake') { L[w] = a; R[w] = b; w = (w + 1) % N }
        if (mode) {
          t++;
          if (mode == 'loop') { if (t >= len) pos = (t0 + t % len) % N }
          else { if (mode == 'hand') rate += (tr - rate) * .005; else if (mode == 'brake') rate = Math.max(0, 1 - t / (sr * 1.05)) ** 1.4; else { rate = -.6 - 3.6 * Math.min(1, t / (sr * .7)); if (t > sr * .9) mode = '' } pos = (pos + rate + N * 5) % N }
        } else if (m > .01) pos = (pos + rate) % N;
        m += ((tape ? 1 : 0) - m) * (tape ? .012 : .006);
        if (m > .001) {
          const k = pos | 0, f = pos - k, k2 = (k + 1) % N, ds = Math.abs(pos - w), e = mode == 'loop' ? Math.min(1, (t % len) / 90, (len - t % len) / 90) : mode == 'hand' ? Math.min(1, Math.min(ds, N - ds) / 300) * Math.min(1, Math.abs(rate) * 3) : Math.min(1, Math.abs(rate) * 4);
          x = a * (1 - m) + (L[k] + (L[k2] - L[k]) * f) * e * m; y = b * (1 - m) + (R[k] + (R[k2] - R[k]) * f) * e * m;
        }
        if (gate) { gp += gate / sr; gg += ((gp % 1 < .5 ? 1 : 0) - gg) * .02; x *= gg; y *= gg } else gg = 1;
        if (steps) { if (++hc >= hold) { hc = 0; hl = Math.round(x * steps) / steps; hr = Math.round(y * steps) / steps } x = hl; y = hr }
        // 声のレコード
        if (W && (hand || play)) {
          wr += (wt - wr) * (hand ? .0045 : .0012); const n = W.length - 1; wp += wr; if (wp < 0) { wp = 0; if (!hand) wr = 1 } if (wp > n) { wp = n; if (!hand) play = 0 }
          const s = Math.abs(wr), d = wr > .12 ? 1 : wr < -.12 ? -1 : dir; if (hand && d != dir) { thump = 1; tph = 0 } dir = d;
          open += ((hand ? Math.min(1, Math.max(0, s - .06) * 3.2) : 1) - open) * .008;
          const k = wp | 0, f = wp - k, v = (W[k] + (W[Math.min(n, k + 1)] - W[k]) * f) * open * (wp > 0 && wp < n ? 1 : 0);
          const nz = Math.random() * 2 - 1; hp += (nz - hp) * .25; const rub = hand ? (nz - hp) * Math.min(1, s * .5) * .035 : 0;
          tph += 90 / sr; const th = thump > .001 ? Math.sin(tph * 6.283) * thump * .34 : 0; thump *= 1 - 26 / sr;
          wg += (1 - wg) * .02; const o = Math.tanh((v * 1.25 + rub + th) * 1.1) * wg; duck += ((hand ? .5 : .74) - duck) * .0009; x = x * duck + o; y = y * duck + o;
        } else { idle += 1 / sr; wg = 0; if (duck < 1) { duck += (1.001 - duck) * .0004; if (duck > 1) duck = 1 } x *= duck; y *= duck }
        ol[i] = x; or[i] = y;
      }
    }
  };
  return S;
}
if (typeof registerProcessor != 'undefined') registerProcessor('scratch', class extends AudioWorkletProcessor {
  constructor() { super(); this.s = makeScratch(sampleRate); this.n = 0; this.port.onmessage = e => this.s.set(e.data) }
  process(i, o) { const a = i[0], b = o[0]; this.s.run(a[0], a[1], b[0], b[1] || b[0]); if (++this.n % 8 == 0) this.port.postMessage(this.s.state()); return true }
});
