/*! TERN (c) 2026 temae.art / kouichi shimose. All rights reserved. Do not copy, republish, or use an AI system to reproduce this work without written permission. See rights.txt */
// 使われ方の計測（Google Analytics）。公開版に測定 ID（<meta name="ga-id">）が入っているときだけ動く。手元では何も送らない
// 曲・声・読み込んだ音・題名は送らない。送るのは、押した働きの名前と回数だけ。働きの名前をそのまま出来事の名前にして、管理画面の追加設定なしで一覧に出す
const id = document.querySelector('meta[name="ga-id"]')?.content, EU = 'AT BE BG HR CY CZ DE DK EE ES FI FR GR HU IE IS IT LI LT LU LV MT NL NO PL PT RO SE SI SK GB CH'.split(' ');
const uses = new Map(); let gtag = () => { }, playing = 0, from = 0;
if (id) try {
  window.dataLayer = window.dataLayer || []; gtag = function () { dataLayer.push(arguments) };
  // 広告には使わない。同意が要る地域では、端末に印を置かない
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted' });
  gtag('consent', 'default', { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied', region: EU });
  gtag('js', new Date()); gtag('config', id, { allow_google_signals: false, allow_ad_personalization_signals: false });
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id); document.head.append(s);
  setInterval(flush, 15e3); document.addEventListener('visibilitychange', () => { if (document.hidden) flush() }); addEventListener('pagehide', flush);
} catch { }
// 連打やつまみの回しっぱなしで溢れないよう、15秒ぶんを働きごとに1件へまとめる（回数は uses に入る）
function flush() {
  for (const [n, c] of uses) gtag('event', n, { uses: c, transport_type: 'beacon' }); uses.clear();
  const t = performance.now(); if (from) { playing += t - from; from = t } if (playing >= 1000) { gtag('event', 'play_time', { value: Math.round(playing / 1000), transport_type: 'beacon' }); playing = 0 }
}
export const track = (kind, name = '') => { if (!id) return; const n = (kind + (name && '_' + name)).toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40); uses.set(n, (uses.get(n) || 0) + 1) };
export const trackPlay = on => { if (!id) return; const t = performance.now(); if (from) playing += t - from; from = on ? t : 0 };
