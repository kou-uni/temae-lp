// 著作権の切れた有名な節。録音は使わず、音の並びだけを書いて、こちらの楽器で弾く。[主音からの高さ, 16分の位置, 長さ]
const q = (s, d = 2) => { let k = 0; return s.split(' ').map(x => { const [n, l] = x.split(':'), L = +(l || 1) * d, e = [+n, k, L]; k += L; return n == '_' ? null : e }).filter(Boolean) };
export const TUNES = [
  { n: 'BEETHOVEN, FIFTH', by: 'Beethoven, 1808', m: 0, ev: q('_ 7 7 7 3:4 _ 5 5 5 2:4') },
  { n: 'FUR ELISE', by: 'Beethoven, 1810', m: 0, ev: q('7 6 7 6 7 2 5 3 0:4 _:4') },
  { n: 'MOUNTAIN KING', by: 'Grieg, 1875', m: 0, ev: q('0 2 3 5 7 3 7:2 6 2 6:2 5 1 5:2') },
  { n: 'TOCCATA IN D MINOR', by: 'attributed to Bach', m: 0, ev: q('7:.5 5:.5 7:5 _:2 5:.5 3:.5 2:.5 0:.5 -1:2 0:4') },
  { n: 'SWAN LAKE', by: 'Tchaikovsky, 1876', m: 0, ev: q('7:4 0 2 3 5 7:3 3 7:3 _') },
  { n: 'STREETS OF CAIRO', by: 'traditional', m: 0, ev: q('0 2 3 2 0:4 0 2 3 7 2 3 0:2') },
  { n: 'SAKURA', by: 'traditional, Japan', m: 0, ev: q('0:2 0:2 2:4 0:2 0:2 2:4') },
  { n: 'ZARATHUSTRA', by: 'R. Strauss, 1896', m: 1, ev: q('0:4 7:4 12:6 16:.5 15:1.5') },
  { n: 'CANON IN D', by: 'Pachelbel', m: 1, ev: q('16:2 14:2 12:2 11:2 9:2 7:2 9:2 11:2') },
  { n: 'NACHTMUSIK', by: 'Mozart, 1787', m: 1, ev: q('12:2 _ 7 12:2 _ 7 12 7 12 16 19:4') },
  { n: 'WILLIAM TELL', by: 'Rossini, 1829', m: 1, ev: q('7:.5 7:.5 7 7:.5 7:.5 7 7:.5 7:.5 12 14 16 7:.5 7:.5 7 7:.5 7:.5 12:.5 _:.5 16:.5 16:.5 14 11 7') },
];
