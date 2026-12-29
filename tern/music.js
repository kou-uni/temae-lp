// 作曲。録ったループは使わず、ジャンルごとの「文法」から毎回その場で4小節を書く。
// ここは音を鳴らさない。「何を・いつ・どれくらい」の表だけを返す。
const Q = { m: [0, 3, 7], M: [0, 4, 7], m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], M7: [0, 4, 7, 11], M9: [0, 4, 7, 11, 14], d7: [0, 4, 7, 10], d9: [0, 4, 7, 10, 14], d13: [0, 4, 10, 14, 21], alt: [0, 4, 10, 13, 20], h7: [0, 3, 6, 10], o7: [0, 3, 6, 9], s4: [0, 5, 7, 10], m6: [0, 3, 7, 9] };
const MIN = [0, 2, 3, 5, 7, 8, 10], DOR = [0, 2, 3, 5, 7, 9, 10], MAJ = [0, 2, 4, 5, 7, 9, 11], PEN = [0, 3, 5, 7, 10], PHR = [0, 1, 3, 5, 7, 8, 10], ACI = [0, 1, 3, 5, 7, 10];

// drums の文字：9＝必ず鳴る、1〜8＝その割合で鳴る（ACCIDENT が高いほど鳴りやすい）、0＝鳴らない
// chords：[根音, 種類, 次に行ける番号…]。同じ番号を2回書くと、行きやすくなる
export const GENRES = {
  // 西海岸のヒップホップの特徴だけを借りる：太くうねる低音、重いキックと手拍子、少ない和音のくり返し、滑る高い音。節も進行も自作
  hiphop: { name: 'HIP HOP', bpm: 94, key: 2, sw16: .555, scale: DOR, kit: 'west', bass: 'moog', keys: 'west', lead: 'whine', duck: .3, off: { snare: 5, hat: 2 },
    chords: [[0, 'm9', 0, 0, 1, 2, 3], [5, 'd9', 0, 0, 2], [8, 'M7', 3, 3, 0], [7, 'm7', 0, 0, 1], [3, 'M9', 2, 1], [10, 'd9', 0, 4]], from: [0, 2], per: 1, loop: .9,
    drums: [{ kick: '9000009090000020', snare: '0000900000009000', hat: '9090909290909093', open: '0000000000000040' }, { kick: '9090000000900010', snare: '0000900000009001', hat: '9290929092909290' }, { kick: '9000002090009000', snare: '0000900000009000', hat: '9393939393939393', bell: '9000009000009000' }, { kick: '9000900090009000', snare: '0000900000009000', hat: '0090009000900092', open: '0000003000000030' }] },
  jazz: { name: 'JAZZ', bpm: 138, key: 10, sw8: .64, scale: MAJ, kit: 'brush', bass: 'upright', keys: 'piano', lead: 'mute', duck: 0, off: {},
    chords: [[2, 'm9', 1, 1, 1, 6], [7, 'd13', 2, 2, 3, 7], [0, 'M9', 3, 0, 4], [9, 'alt', 0, 0, 5], [5, 'M7', 7, 3, 0], [8, 'd9', 1, 2], [1, 'd9', 2, 2], [4, 'm7', 3, 3], [6, 'h7', 1, 5]], from: [0, 7], per: 1, loop: .25,
    drums: [{ ride: '9000909090009090', pedal: '0000900000009000', kick: '3000200030002000', snare: '0020003000200030' }, { ride: '9000900090909000', pedal: '0000900000009000', kick: '2000000300200000', snare: '0000002000300020' }, { ride: '9000909090009090', pedal: '0000900000009000', kick: '2000200020002030', snare: '0030000000300000' }] },
  paranoia: { name: 'PARANOIA', bpm: 180, key: 9, scale: PHR, kit: 'hard', bass: 'reese', keys: 'rave', lead: 'arp', duck: .6, crush: 1, off: {},
    chords: [[0, 'm', 0, 1, 2, 3], [1, 'M', 0, 0, 2], [8, 'M', 3, 1, 0], [10, 'M', 0, 0, 4], [3, 'M', 1, 2], [6, 'o7', 0]], from: [0, 2], per: 2, loop: .5,
    drums: [{ kick: '9000000000900000', snare: '0000900302009003', hat: '9595959595959595', crash: '1000000000000000' }, { kick: '9000900090009000', snare: '0000900000009002', hat: '0090009000900090', open: '0060006000600060' }, { kick: '9020000000990000', snare: '0000900900209009', hat: '9090909090909090' }, { kick: '9009009000900900', snare: '0000900000009033', hat: '9393939393939393' }] },
  ska: { name: 'SKA', bpm: 154, key: 7, scale: MAJ, kit: 'live', bass: 'pick', keys: 'skank', lead: 'brass', duck: 0, off: {},
    chords: [[0, 'M', 1, 2, 3, 3], [9, 'm', 2, 4, 3], [5, 'M', 3, 3, 0], [7, 'd7', 0, 0, 1], [2, 'm', 3, 3], [4, 'm', 2, 1], [10, 'M', 2, 0]], from: [0, 1], per: 1, loop: .4,
    drums: [{ kick: '9000000090000000', snare: '0000900000009000', hat: '3090309030903090' }, { kick: '9000000290200000', snare: '0000900000009003', hat: '2090209020902090', open: '0000000000000050' }, { kick: '0000900000009000', rim: '0000900000009000', hat: '9090909090909090' }] },
  // 70年代のルーツ・レゲエの特徴だけを借りる：頭を抜く太鼓、裏で刻むギターとオルガンの泡、歌う低音、明るい長調、合いの手のコーラス。節も進行も自作
  reggae: { name: 'REGGAE', bpm: 76, key: 9, sw16: .6, scale: MAJ, kit: 'dub', bass: 'roots', keys: 'roots', lead: 'croon', duck: 0, off: { rim: 6, snare: 6, hat: 3 },
    chords: [[0, 'M', 1, 1, 1, 3], [5, 'M', 0, 0, 2, 3], [7, 'M', 1, 1, 0], [2, 'm', 2, 1, 1], [9, 'm', 3, 3, 1], [10, 'M', 1, 0]], from: [0, 4], per: 1, loop: .75,
    drums: [{ kick: '0000900000009000', rim: '0000900000009000', hat: '9060906090609062' }, { kick: '0000900000009000', rim: '0000900300009030', hat: '9390939093909390', open: '0000000000000040' }, { kick: '0000900000009000', snare: '0000900000009000', rim: '0003000300300003', hat: '9060906090609060' }, { kick: '9000900090009000', rim: '0000900000009002', hat: '9090909090909090' }] },
  // 夜に流しっぱなしにできる音。主役は2拍目と4拍目の「かっ」。音の数は少なく、和音は 7th・9th の II-V-I、鍵盤は長くやわらかく置く
  lofi: { name: 'LO-FI', bpm: 75, key: 5, sw16: .59, scale: MAJ, kit: 'dust', bass: 'round', keys: 'velvet', lead: 'felt', duck: .22, wow: 1, off: { snare: 7, rim: 7, hat: 16, kick: 4 },
    chords: [[2, 'm9', 1, 1, 1, 4], [7, 'd13', 2, 2, 3], [0, 'M9', 3, 4, 6], [9, 'm9', 0, 0, 4], [5, 'M9', 6, 7, 0], [11, 'h7', 6], [4, 'm7', 3, 8], [5, 'm6', 2, 2], [9, 'alt', 0]], from: [0, 4], per: 1, loop: .7,
    drums: [{ kick: '9000000009000000', snare: '0000900000009000', hat: '4080408040804080' }, { kick: '9000000090500000', snare: '0000900000009002', hat: '0080308000803080' }, { kick: '9000003009000000', snare: '0000900200009000', hat: '5080508050805083' }, { kick: '9000000000900000', snare: '0000900000009000', hat: '0090009000900090' }, { kick: '9002000009000020', snare: '0000900000009010', hat: '4080438040804380' }] },
  origin: { name: 'ORIGIN', bpm: 124, key: 2, scale: DOR, kit: 'machine', bass: 'crush', keys: 'stab', lead: 'bell', duck: .75, off: {},
    chords: [[0, 'm9', 1, 2, 5], [8, 'M9', 2, 3, 4], [5, 'm9', 3, 0], [7, 'm7', 0, 0, 1], [10, 'M', 0, 1], [3, 'M7', 1, 2]], from: [0, 1], per: 1, loop: .3,
    drums: [{ kick: '9000900090009000', clap: '0000900000009000', hat: '3020302030203020', open: '0090009000900090' }, { kick: '9000900090009020', clap: '0000900000009002', hat: '9393939393939393', open: '0090009000900090' }, { kick: '9000009000900900', clap: '0000900100009000', hat: '3090309030903090' }] },
  // 和音はほとんど動かない。動くのは、低音の節の1音ずつと、つまみ（集中すると開く）
  acid: { name: 'ACID', bpm: 128, key: 9, scale: ACI, kit: 'nine', bass: 'acid', keys: 'wire', lead: 'twin', duck: .5, off: {},
    chords: [[0, 'm', 0, 0, 0, 1, 2], [0, 's4', 0, 0, 0], [1, 'M', 0, 0], [10, 'M', 0, 0]], from: [0, 0], per: 1, loop: .85,
    drums: [{ kick: '9000900090009000', clap: '0000900000009000', open: '0090009000900090', hat: '9393939393939393' }, { kick: '9000900090009000', clap: '0000900000009001', open: '0090009000900090', hat: '6050605060506050', rim: '0003002003000200' }, { kick: '9000900090009003', snare: '0000900200209012', hat: '9595959595959595', open: '0090000000900000' }, { kick: '9000900090009000', open: '0090009000900090', tom: '0003000200300020' }] },
  // 乾いた16分。拍の頭を太く、あとは間とゴースト。甘い進行へは行かず、1つの和音の上で半音だけ滑る
  funk: { name: 'FUNK', bpm: 97, key: 4, sw16: .545, scale: DOR, kit: 'dry', bass: 'slap', keys: 'clav', lead: 'wah', duck: 0, off: { snare: 9, hat: -3, rim: 9 },
    chords: [[0, 'm9', 0, 0, 1, 2, 3], [5, 'd13', 0, 0, 2], [1, 'd9', 0, 0], [10, 'd9', 0, 0, 4], [7, 'alt', 0]], from: [0, 1], per: 1, loop: .8,
    drums: [{ kick: '9009000000900100', snare: '0000900203029003', hat: '9595959595959595', open: '0000000000000050' }, { kick: '9000003000920000', snare: '0020900103009020', hat: '9090939090909390' }, { kick: '9010000900900300', snare: '0000902003020090', hat: '9393939393939390' }, { kick: '9000000000900000', snare: '0203002030020300', rim: '0000900000009000', hat: '9000900090009000' }] },
  // 作業に潜る deep house。本人が選んだ「DEEP 122」の録音を reel.js が回す。下の文法は、録音が来るまでの代役と、他のジャンルへの部品の貸し出し用
  deep: { name: 'DEEP', bpm: 122, key: 5, tape: 1, sw16: .53, scale: MIN, kit: 'machine', bass: 'house', keys: 'stab', lead: 'felt', duck: .5, off: {},
    chords: [[0, 'm9', 1], [8, 'M9', 2], [5, 'm9', 3], [10, 'd9', 0]], from: [0, 2], per: 1, loop: 0,
    drums: [{ kick: '9000900090009000', clap: '0000900000009000', open: '0090009000900090', hat: '5605560556055605' }, { kick: '9000900090009000', clap: '0000900000009000', open: '0090009000900090', conga: '0003003000300302' }] },
};
export const ORDER = Object.keys(GENRES);

// 伴奏の型（段）。1つの4小節で1つ選び、そのまま繰り返す
const COMP = { chop: [[0, 6], [0, 3, 10], [0, 7, 10], [2, 8, 11]], piano: [[0, 6], [6, 14], [2, 10], [4, 14], [0, 10]], rave: [[0, 3, 6, 10, 13], [0, 6, 12], [0, 3, 8, 11]], skank: [[2, 6, 10, 14]], organ: [[2, 6, 10, 14]], rhodes: [[0], [0, 10], [0, 7], [0, 11]], velvet: [[0], [0, 7], [0, 10], [0, 11]], stab: [[3, 10], [3, 10, 14], [2, 7, 13]], wire: [[6], [3, 11], [6, 14], [10]], clav: [[2, 3, 6, 10, 11, 14], [0, 3, 6, 7, 10, 13], [3, 6, 11, 14], [1, 4, 7, 10, 14, 15], [2, 6, 7, 11, 13]] };
// FUNK の低音の型。T＝親指、P＝はじく、F＝和音の上のほう、g＝音程のないゴースト、A＝次の根音へ寄る、.＝休み
const SLAP = ['T..gP..T..TgP.A.', 'T.gT..P...T.FgP.', 'T...gTP.g.T..PA.', 'T.....gP..TgT.F.', 'T.gP..T..g.TP.A.', 'T..F..gP.T....PA'];
// 低音の節（2小節で1つ）。上の太鼓の型と、同じ番号どうしで組む。R 根音、3 5 6 7 8 は和音からの高さ、A＝次の根音へ寄る、-＝のばす、.＝休み
const LINE = { moog: [['R---..R-8-R-..7-', 'R---..R-5-7-8-A-'], ['R-R-..8-..R-7-R-', 'R-R-..8-5-..7-A-'], ['R-----R-8---7-5-', 'R-----R-..5-7-A-'], ['R-..R-..R-..R-8-', 'R-..R-..7-..5-A-']],
  roots: [['..R-R-..3-5-..5-', '..R-R-..6-5-3-A-'], ['R-..R-3-5---..3-', 'R-..5-6-5---..A-'], ['R---..5-6-5-3-..', 'R---..3-5-8-..A-'], ['R-R-..R-5-..3-R-', 'R-R-..5-6-..5-A-']] };
LINE.house = [['..RR..R-..R8..R-', '..RR..R-..R8..5-']];
// DEEP の録音の中身（compose/deep.py と同じ）。1文字＝8小節：C 低くつぶやく、A 主題、B 高く上がる、- 旋律なし。旋律は [頭からの16分, 高さ, 長さ] を2小節ずつ
export const TAPE = {"bpm":122,"bars":176,"form":"-CCAABCABBCAABCABBACC-","doors":[2,6,14],"ch":[{"r":5,"q":"m9","tones":[5,8,0,3,7],"v":[56,60,63,67]},{"r":1,"q":"M9","tones":[1,8,0,3,5],"v":[56,60,63,65]},{"r":10,"q":"m9","tones":[10,8,0,1,5],"v":[56,60,61,65]},{"r":3,"q":"d9","tones":[3,7,10,1,5],"v":[55,58,61,65]}],"dom":{"r":0,"q":"d7","tones":[0,10,1,4,7],"v":[58,61,64,67]},"mel":{"A":[[[4,72,2],[6,75,2],[8,79,5],[14,77,2],[16,75,3],[19,72,6]],[[4,72,2],[6,75,2],[8,80,5],[14,79,2],[16,75,6],[24,77,3]],[[0,77,3],[3,80,3],[6,84,7],[14,82,2],[16,80,3],[19,77,6]],[[2,79,2],[4,77,2],[6,73,5],[14,75,2],[16,77,3],[19,79,3],[22,70,6]]],"B":[[[0,84,6],[7,82,2],[10,79,6],[18,75,2],[20,77,2],[22,79,8]],[[0,80,6],[7,79,2],[10,75,6],[18,72,2],[20,75,2],[22,77,8]],[[0,73,3],[3,77,3],[6,80,3],[9,82,3],[12,84,8],[22,85,3],[25,84,5]],[[0,82,4],[5,79,3],[9,76,3],[13,73,6],[20,70,2],[22,73,2],[24,76,6]]],"C":[[[6,60,2],[8,63,2],[10,67,5],[22,65,2],[24,63,5]],[[6,60,2],[8,63,2],[10,68,6]],[[6,61,2],[8,65,2],[10,68,3],[13,72,6],[24,70,5]],[[6,67,2],[8,65,2],[10,61,7]]]}};
// ミュートしたギターの刻み。[段, 和音の何番め]
const PLUCK = [[[2, 0], [3, 1], [6, 2], [10, 0], [11, 1], [14, 2]], [[3, 2], [6, 1], [7, 0], [11, 2], [14, 1]], [[2, 1], [6, 1], [7, 2], [10, 1], [14, 0], [15, 1]], [[6, 0], [7, 1], [10, 2], [14, 1]]];
// 歌い方。sc＝節に使う音、lo＝まん中の高さ、a＝言いかけの刻み、b＝のばして待つ所、by＝8小節ごとの役（S 歌う、R 黙って最後だけ返す、I そのジャンルの弾き方、B 両方）、ooh＝合いの手のコーラス
const MP = [0, 2, 4, 7, 9], SONG = {
  hiphop: { v: 'whine', sc: PEN, lo: 77, glide: 1, by: 'SSRS', a: [[0, 3, 6, 8], [0, 6, 7, 8], [2, 3, 6, 8, 11], [0, 3, 4, 8, 10]], b: [[0], [0, 6], [2, 4]] },
  jazz: { v: 'mute', sc: MAJ, lo: 72, by: 'SIIS', a: [[0, 2, 4, 6, 10], [2, 4, 6, 8, 12], [0, 4, 6, 10, 12], [0, 6, 8, 10]], b: [[0, 4], [2, 6], [0]] },
  paranoia: { v: 'bell', sc: PHR, lo: 76, by: 'IBIB', a: [[0, 6, 12], [0, 8, 12], [0, 6, 8, 14]], b: [[0], [0, 8]] },
  ska: { v: 'brass', sc: MAJ, lo: 69, third: 1, by: 'SISS', a: [[0, 2, 4, 8, 10], [2, 4, 6, 8, 12], [0, 4, 6, 8, 12]], b: [[0, 4], [0, 2, 4], [2, 4]] },
  reggae: { v: 'croon', sc: MP, lo: 69, glide: 1, ooh: 1, by: 'SSRS', a: [[2, 4, 6, 8, 11], [0, 2, 6, 8], [2, 3, 4, 8, 10], [4, 6, 7, 8, 12]], b: [[0, 4], [0], [2, 4]] },
  lofi: { v: 'felt', sc: MP, lo: 74, by: 'SRSI', a: [[0, 3, 6, 10], [2, 6, 7, 10], [0, 2, 6, 11], [2, 3, 6, 8]], b: [[0, 6], [2, 8], [0]] },
  origin: { v: 'bell', sc: DOR, lo: 76, by: 'SRSI', a: [[0, 3, 6, 10], [0, 6, 8, 11, 14], [2, 6, 8, 12]], b: [[0, 6], [0], [2, 8]] },
  acid: { v: 'twin', sc: ACI, lo: 67, by: 'IIII', a: [[0, 3, 6, 8, 11], [0, 2, 6, 10]], b: [[0, 6], [2]] },
  deep: { v: 'felt', sc: MIN, lo: 74, by: 'SSSS', a: [[4, 6, 8, 14], [0, 3, 6]], b: [[0, 3], [0, 6]] },
  funk: { v: 'wah', sc: PEN, lo: 67, by: 'IIII', a: [[0, 3, 6, 7], [2, 3, 6, 10]], b: [[0], [2, 6]] },
};
const CELLS = [[0, 4, 6, 8], [0, 3, 6, 12], [2, 4, 8, 10, 12], [0, 6, 8, 14], [0, 2, 4, 8], [4, 6, 10, 12], [0, 8, 10], [0, 3, 6, 8, 11], [6, 8, 12], [0, 4, 8, 11, 14]];
const pc = n => ((n % 12) + 12) % 12, VO = ['AHH', 'FRESH', 'OH YEAH', 'YEAH', 'HEY', 'YO', 'YO, LOW', 'WOOH', "LET'S GO", 'TURN IT UP', 'AW YEAH', 'IN THE MIX', 'LOOO', 'CHOIR'];

export class Composer {
  constructor(rand = Math.random) { this.r = rand; this.acc = .35; this.dens = .5; this.swing = .5; this.bend = 0; this.src = {}; this.lift = 0; this.melodic = false; this.pos = 0; this.bi = 0; this.door = 0; this.go('hiphop') }
  pick(a) { return a[Math.min(a.length - 1, Math.floor(this.r() * a.length))] }
  get G() { return GENRES[this.g] }
  of(part) { return GENRES[this.src[part] || this.g] }  // 他のジャンルから借りている部品
  go(g) { this.g = g; this.src = {}; this.prev = null; if (this.G.tape) { this.pos = this.gate * 8; this.door++; this.bi = 0; this.fresh = true } this.newSong(); this.write() }
  root() { return pc(this.G.key + (this.G.tape ? 0 : this.lift)) }  // 録音は移調できない
  get gate() { return TAPE.doors[this.door % TAPE.doors.length] }   // 次に DEEP へ入る所（何番めの8小節か）
  tapeAt(p) { p = (p % TAPE.bars + TAPE.bars) % TAPE.bars; return TAPE.form[p >> 3] == 'B' && p % 8 > 5 ? TAPE.dom : TAPE.ch[p % 8 >> 1] }
  // 録音の旋律を、譜面として返す（弾き直す時と、絵のため）
  tapeLead(F = TAPE.form[this.pos >> 3]) { const h = this.pos % 2, L = TAPE.mel[F]; return L ? L[this.pos % 8 >> 1].filter(x => x[0] >> 4 == h).map(([k, n, l]) => ({ p: 'lead', v: 'felt', k: k % 16, g: k % 4 ? .8 : .95, n, l, sung: 1 })) : [] }

  // ── 1曲＝8小節の段が4つ（A A B A）。A に戻るたびに、同じ節と同じ和音が帰ってくる。終わったら、和音も節も新しい曲にする
  newSong() { this.sec = 0; this.uses = 0; this.part = [0, 1].map(i => this.section(this.G.from[i])) }
  section(from) {
    const G = this.G, n = 4 * G.per, seq = [from]; let s = from; while (seq.length < n) seq.push(s = this.pick(G.chords[s].slice(2)));
    if (this.r() < G.loop) for (let i = n / 2; i < n - 1; i++) seq[i] = seq[i - n / 2];      // 2小節をくり返し、最後だけ外す
    return { seq, tune: this.newTune(), n: Math.floor(this.r() * 4), peg: this.r(), pluck: this.pick(PLUCK) };
  }
  get P() { return this.part[this.sec == 2 ? 1 : 0] }
  get last() { return this.uses >= (this.acc > .7 ? 1 : 2) }   // 段の終わりの4小節か

  // ── 4小節を書く（和音と節は段が持っている。太鼓・伴奏・合いの手は、書くたびに変わる）
  write() {
    const G = this.G, P = this.P; if (!G.tape) this.ch = P.seq.map(i => { const [d, q] = G.chords[i], r = pc(this.root() + d); return { r, q, tones: Q[q].map(x => pc(r + x)), v: this.voice(r, q) } });
    const D = this.of('drums').drums, K = this.of('keys').keys; this.dr = D[P.n % D.length]; this.co = this.pick(COMP[K] || [[0]]); this.cell = this.pick(CELLS); this.cell2 = this.pick(CELLS);
    this.peg = P.peg; this.hornR = this.pick([[0, 3], [6, 8], [0, 3, 6], [10, 12, 14], [14], [4, 7, 12]]); this.eu = [3 + Math.floor(this.r() * 5), Math.floor(this.r() * 16), Math.floor(this.r() * 3)];
    this.vo = this.pick([[0], [0, 8], [6, 8], [12, 14], [0, 3, 6], [14]]); this.voN = this.pick(VO); this.voA = this.r() < .55 ? this.pick(['STUTTER', 'CHOPPED', 'SUNG', 'CHOIR', 'HIGH', 'LOW', 'ECHO']) : '';
    this.lastBass = 36 + this.at(this.bi, 0).r % 12; this.lastLead = 72; this.motif = null; this.riff = null; this.line303(); this.sl = this.pick(SLAP); this.song = [0, 1].map(e => this.sung(P.tune, e)); this.bars = [0, 1, 2, 3].map(i => this.bar(i));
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
  at(b, k) { if (this.G.tape) { const d = b - this.bi; return this.tapeAt(this.pos + (d < 0 ? d + 4 : d)) } const p = this.G.per; return this.ch[(b % 4) * p + (p > 1 && k >= 8 ? 1 : 0)] }
  near(n, tones, dir = 0) { for (let d = 0; d < 12; d++) for (const s of dir < 0 ? [-d, d] : [d, -d]) if (tones.includes(pc(n + s))) return n + s; return n }
  scaleAt(c) { const base = this.G.scale.map(x => pc(this.root() + x)), t = c.tones; return [...new Set([...t, ...base.filter(x => !t.includes(pc(x - 1)))])] }

  bar(b) {
    const ev = [], A = this.acc, add = (p, v, k, g, n, l) => { const e = { p, v, k, g, n, l }; ev.push(e); return e }, last = b == 3;
    // 太鼓
    const D = this.of('drums'), dr = b == 3 && this.r() < .3 + A * .5 ? this.pick(D.drums) : this.dr;
    for (const v in dr) for (let k = 0; k < 16; k++) { const d = +dr[v][k]; if (d == 9 || (d && this.r() < d / 9 * (.45 + A * .9))) add('drums', v, k, d == 9 ? (k % 4 && v == 'hat' ? .7 : 1) : .3 + d * .05) }
    if (last && this.r() < .35 + A * .4) for (let k = 12 - 4 * Math.floor(this.r() * 2); k < 16; k++) if (this.r() < .7) add('drums', this.pick(['snare', 'tom', 'tom', 'kick']), k, .4 + (k - 8) * .06, 52 - (k - 8) * 2);
    this.bassBar(b, add); this.keysBar(b, add); if (this.plays) this.leadBar(b, add);
    // AI の手
    for (const k of this.hornR) if (b % 2 == 0 || k > 7 || this.r() < A) add('horns', 'brass', k, .8, this.at(b, k).v.map(n => n + 12), k == 14 ? 1.5 : 1.8);
    for (let h = 0; h < this.G.per; h++) add('strings', 'strings', h * 8, .8, this.at(b, h * 8).v.map(n => n + 12), 16 / this.G.per);
    for (let k = 0; k < 16; k++) if ((k * this.eu[0] + this.eu[1]) % 16 < this.eu[0]) add('perc', ['conga', 'block', 'bell'][this.eu[2]], k, k % 4 ? .6 : .9, 60 + (k * 5 + b * 3) % 7);
    if (this.voA) { if (b % 2) { add('voice', this.r() < .3 ? this.pick(VO) : this.voN, this.vo[0], .9, this.at(b, 0).r); ev.at(-1).art = this.voA } } else for (const k of this.vo) if (b == 1 || b == 3 || this.r() < A * .6) add('voice', this.r() < .18 ? this.pick(VO) : this.voN, k, .9, this.at(b, k).r);
    // 偶然：抜ける・ずれる・割れる
    return ev.flatMap(e => {
      const x = this.r(), a = A * A; if (e.p == 'strings') return [e]; const strong = e.v == 'kick' && e.k == 0 || this.g == 'lofi' && e.v == 'snare' && e.k % 8 == 4;
      if (!strong && x < .07 * a) return []; if (!strong && x < .13 * a) return [{ ...e, k: (e.k + 15) % 16 }];
      if (x < .2 * a && e.p != 'keys' && !(strong && this.g == 'lofi')) return [e, { ...e, k: e.k + .5, g: e.g * .6 }, ...(this.r() < .4 ? [{ ...e, k: e.k + .25, g: e.g * .4 }] : [])]; return [e] });
  }
  bassBar(b, add) {
    const G = this.of('bass'), s = G.bass, c = this.at(b, 0), low = r => { const n = 24 + r; return n < 28 ? n + 12 : n }, R = low(c.r), nx = low(this.at(b + 1, 0).r), five = R + (c.tones.includes(pc(c.r + 7)) ? 7 : 6);
    if (s == 'upright') { // 歩く低音：4分で、次の根音の半音となりへ寄っていく
      const c2 = this.at(b, 8); let n = R; const w = [R]; for (let i = 1; i < 4; i++) { const t = i == 2 && c2 != c ? [c2.r] : this.scaleAt(c); n = i == 3 ? nx + (this.r() < .5 ? 1 : -1) : this.near(n + this.pick([2, 3, 4, -2, -3]), t); if (n > 50) n -= 12; if (n < 28) n += 12; w.push(n) } w.forEach((n, i) => { add('bass', s, i * 4, .9, n, 3.6); if (this.r() < .16 + this.acc * .2) add('bass', s, i * 4 + 2, .5, n, 1) }); return }
    if (s == 'pick') { const up = c.tones.includes(pc(c.r + 4)) ? 4 : 3, w = this.pick([[0, up, 7, up], [0, 7, 9, 7], [0, up, 7, 12], [0, 0, 7, 7]]); w.forEach((x, i) => { const n = R + x > 48 ? R + x - 12 : R + x; add('bass', s, i * 4, .95, n, 1.8); add('bass', s, i * 4 + 2, .75, i == 3 ? nx + (nx > R ? -1 : 1) : n, 1.6) }); return }
    if (s == 'reese') { if (this.peg < .5) { add('bass', s, 0, .9, R, 7.5); add('bass', s, 8, .9, low(this.at(b, 8).r), 5.5); add('bass', s, 14, .8, R + 12, 1.5) } else for (const k of [0, 3, 6, 8, 11, 14]) add('bass', s, k, .85, low(this.at(b, k).r) + (k == 6 || k == 14 ? 12 : 0), 1.6); return }
    if (s == 'acid') { let was = null; this.p303.forEach((q, k) => { const o = b == 3 && k > 11 && this.r() < .3 + this.acc * .4 ? { ...q, on: true, o: this.r() < .5 ? 12 : 0, sl: this.r() < .5 } : q; if (!o.on) { was = null; return } const r = low(this.at(b, k).r), n = r + o.d + o.o, e = add('bass', s, k, o.acc ? 1 : .7, n, o.sl ? 1.15 : .62); e.acc = o.acc; if (was != null && was != n) e.from = was; was = o.sl ? n : null }); return }
    if (s == 'slap') { const t = b == 3 && this.r() < .6 ? this.pick(SLAP) : this.sl; [...t].forEach((x, k) => { if (x == '.' || x == 'g' && this.r() < .2) return; const cc = this.at(b, k), r = low(cc.r), n = x == 'P' ? r + 12 : x == 'F' ? r + (cc.tones.includes(pc(cc.r + 10)) ? 10 : 7) : x == 'A' ? nx + (nx > r ? -1 : 1) : r; let l = 1; while (l < 4 && t[k + l] == '.') l++; add('bass', s, k, x == 'g' ? .5 : x == 'P' ? .85 : k ? .85 : 1, n, x == 'P' ? .7 : x == 'g' ? .3 : Math.min(2.6, l * .82)).art = x }); return }
    if (LINE[s]) { // 決まった節を弾く。同じ太鼓の型と組むので、キックと一緒に「ずん」と来る
      const L = LINE[s][this.P.n % LINE[s].length][b % 2], glide = s == 'moog'; let was = null;
      [...L].forEach((x, k) => { if (x == '-' || x == '.') return; let l = 1; while (L[k + l] == '-') l++; const cc = this.at(b, k), r = low(cc.r), t = i => cc.tones.includes(pc(cc.r + i)), up = x == '3' ? (t(4) ? 4 : 3) : x == '5' ? 7 : x == '6' ? (t(3) ? 10 : 9) : x == '7' ? 10 : x == '8' ? 12 : 0;
        let n = x == 'A' ? nx + (nx > r ? -1 : 1) : r + up; if (x == '7' && r - 2 >= 28) n = r - 2; if (x == '5' && glide && r - 5 >= 28) n = r - 5; if (n > 48) n -= 12; const e = add('bass', s, k, k ? .88 : 1, n, l * (glide ? .97 : .84)); if (glide && was != null && was != n) e.from = was; was = n }); return }
    const P = { sub: [[0, 6, 10], [0, 7, 10, 14], [0, 3, 10], [0, 8, 11]], dub: [[0, 3, 6, 11], [2, 4, 8, 11, 14], [0, 6, 8, 14], [3, 6, 8, 10]], round: [[0, 7, 10], [0, 9, 10], [0, 11]], crush: [[2, 3, 6, 10, 11, 13, 14], [0, 3, 6, 8, 11, 14], [2, 6, 7, 10, 14, 15]] }[s];
    const p = P[Math.floor(this.peg * P.length) % P.length]; p.forEach((k, i) => { const cc = this.at(b, k), r = low(cc.r), x = i == 0 ? r : i == p.length - 1 && this.r() < .4 ? (nx > r ? nx - 1 : nx + 1) : this.pick([r, r, five, r + 12, this.near(r + 4, cc.tones)]); add('bass', s, k, i ? .8 : 1, x > 50 ? x - 12 : x, Math.min(5, ((p[i + 1] ?? 16) - k) * (s == 'crush' ? .8 : .92))) });
  }
  keysBar(b, add) {
    const kk = this.of('keys').keys;
    if (kk == 'west') { // 電気ピアノは長く置くだけ。その上で、ミュートしたギターが同じ節を刻みつづける
      for (const k of b % 2 ? [0, 10] : [0]) add('keys', 'rhodes', k, k ? .55 : .8, this.at(b, k).v, k ? 6 : b % 2 ? 9 : 15); for (const [k, i] of this.P.pluck) { const v = this.at(b, k).v; add('keys', 'pluck', k, k % 4 == 2 ? .9 : .65, [v[Math.min(i, v.length - 1)] + 12], .7) } return }
    if (kk == 'roots') { // ギターは裏だけ。オルガンの泡がその前後をうめる
      for (const k of [2, 6, 10, 14]) { const c = this.at(b, k); add('keys', 'roots', k, k == 6 || k == 14 ? 1 : .88, c.v, .6); if (this.r() < .12) add('keys', 'roots', k + 1, .45, c.v, .4) } for (const k of [1, 3, 5, 7, 9, 11, 13, 15]) if (k % 4 == 3 || this.r() < .35) add('keys', 'bubble', k, k % 4 == 3 ? .6 : .4, this.at(b, k).v, .6); return }
    const s = this.of('keys').keys, jit = this.r() < this.acc * .5 && COMP[s].length > 1 ? this.pick(COMP[s]) : this.co;
    for (const k of jit) { const c = this.at(b, k), l = { chop: 2.6, piano: this.r() < .4 ? 3 : 1, rave: 1.4, skank: .7, organ: .8, rhodes: 16 / jit.length, velvet: 16 / jit.length + 1, stab: 1.6, wire: 1.2, clav: .5 }[s]; add('keys', s, k, k % 8 ? .8 : 1, s == 'rave' ? c.v.map(n => n + 12) : c.v, l) }
    if (s == 'velvet' && this.sec == 2) for (const [k, i] of this.P.pluck) if (k % 8 != 4) { const v = this.at(b, k).v; add('keys', 'nylon', k, .7, [v[Math.min(i + 1, v.length - 1)] + 12], 3) }
    if (s == 'clav' && b % 2 == 0) add('keys', 'rhodes', 0, .42, this.at(b, 0).v, 12);   // 奥で1回だけ、夜の電気ピアノ
    if (s == 'organ') for (const k of [3, 7, 11, 15]) if (this.r() < .6) add('keys', 'bubble', k, .5, this.at(b, k).v, .6);
  }
  leadBar(b, add) {
    const s = this.of('lead').lead;
    if (s == 'arp') { // PARANOIA：16分の追いかけっこ。型は4小節ずっと同じで、和音だけ動く
      const o = this.peg < .33 ? [0, 1, 2, 1, 3, 2, 1, 2] : this.peg < .66 ? [0, 3, 2, 3, 1, 3, 2, 3] : [0, 0, 1, 0, 2, 0, 3, 1]; for (let k = 0; k < 16; k++) { const c = this.at(b, k), t = [...c.v.slice(0, 3), c.v[0] + 12]; if (this.r() < .93) add('lead', s, k, k % 4 ? .7 : 1, t[o[k % 8]] + 12, .9) } return }
    if (s == 'mute') { // JAZZ：8分の長い息。休みも旋律のうち
      if (this.r() < .3) return; let n = this.lastLead, d = this.r() < .5 ? 1 : -1; const from = this.pick([0, 2, 4, 6]), to = this.pick([10, 12, 14, 16]); for (let k = from; k < to; k += 2) { if (this.r() < .14) { if (this.r() < .5) k += 2; continue } if (n > 82) d = -1; if (n < 66) d = 1; if (this.r() < .22) d = -d; const c = this.at(b, k); n = k % 4 == 0 ? this.near(n + d * 2, c.tones, d) : this.r() < .2 ? this.near(n + d * 2, c.tones, d) - d : this.near(n + d * 2, this.scaleAt(c), d); add('lead', s, k, k % 8 ? .7 : .95, n, k + 2 >= to ? 4 : 1.8) } this.lastLead = n; return }
    if (s == 'twin') { // ACID：もう1台が、低音の節の後ろ半分だけを上で返す。2小節に1回は黙る
      if (b % 2 == 0 && this.peg < .7) return; let was = null; this.p303.forEach((q, i) => { const k = (i + 3) % 16; if (!q.on || !q.acc && k % 4 > 1 || k < (this.peg < .4 ? 8 : 4)) return void (was = null); const n = 57 + pc(this.at(b, k).r + q.d - 57) + q.o, e = add('lead', s, k, q.acc ? .95 : .65, n, q.sl ? 1.15 : .6); if (was != null) e.from = was; was = q.sl ? n : null }); return }
    if (s == 'wah') { // FUNK：短い合いの手。同じ音をしつこく刻んで、半音から入って、すぐ黙る。歌い上げない
      if (this.r() < (b % 2 ? .12 : .6)) return; const F = this.riff ||= { at: this.pick([[6, 7, 10, 11], [8, 10, 11, 14], [2, 3, 6, 10], [10, 11, 13, 14], [7, 8, 10, 14]]), up: Math.floor(this.r() * 5), mv: Array.from({ length: 5 }, () => this.r() < .55 ? this.pick([-3, -2, 3]) : 0) }, at = F.at, c0 = this.at(b, 0), blues = [0, 3, 5, 6, 7, 10].map(x => pc(this.root() + x)); let n = this.near(67 + F.up, c0.tones); at.forEach((k, i) => { const c = this.at(b, k); if (i && F.mv[i]) n = this.near(n + F.mv[i], k % 4 == 0 ? c.tones : blues); if (k % 4 == 0) n = this.near(n, c.tones); if (n > 77) n -= 12; const e = add('lead', s, k, i ? .75 : .95, n, i == at.length - 1 ? 1.8 : .6); if (!i) e.from = n - 1 }); this.lastLead = n; return }
    // ほか：1小節目の節を、2小節目で答え、3小節目でくり返し、4小節目で終わる
    const cell = b == 1 ? this.cell2 : b == 3 ? this.cell2.slice(0, 2) : this.cell; if (b == 1 && this.peg < .3) return;
    if (!this.motif) { let n = 0; this.motif = this.cell.map(() => n += this.pick([-2, -1, 1, 2, 0, 3])) }
    const lo = { flute: 74, brass: 67, melodica: 69, mallet: 77, bell: 74, felt: 74 }[s] || 72; let i = 0; for (const k of cell) { const c = this.at(b, k), sc = this.scaleAt(c), want = lo + (this.motif[i % this.motif.length] + (b == 1 ? 1 : 0)) * 2, n = this.near(want, k % 4 == 0 || k == cell.at(-1) ? c.tones : sc); add('lead', s, k, k % 8 ? .75 : .95, n, Math.min(6, ((cell[i + 1] ?? 16) - k) * .85)); i++ }
  }

  // ── 歌：4小節で1つの文。言いかけ a（1小節）→ のばして待つ b → もう一度 a → 閉じる。1回目は開いたまま止まり、2回目は根音で終わる
  // 節は「刻みと、音の段の上がり下がり」だけで覚える。だから和音や調が変わっても、同じ節だと分かる
  newTune() {
    const S = SONG[this.g], a = this.pick(S.a), b = this.pick(S.b), s = this.r() < .5 ? 1 : -1, turn = 1 + Math.floor(this.r() * (a.length - 1)), jump = this.pick([2, 2, 3, 3, 4]), flat = this.r() < .3;
    const up = a.map((_, i) => !i ? 0 : i == turn ? s * jump : i == turn + 1 ? -s : this.pick([-s, -s, s, flat ? 0 : -s])); return { a, b, up, from: this.pick([-1, 0, 1, 2]) * (s > 0 ? -1 : 1), tail: b.map((_, i) => !i ? this.pick([-1, 1, -s]) : this.pick([-1, -1, 1])), end: this.pick([[0, 2, 4], [0, 3, 6], [0, 4], [2, 4, 6, 8], [0, 2, 4, 8]]), down: this.r() < .7 ? 1 : -1 };
  }
  // 節を、いまの和音の上で音にする。くじは引かない（同じ節と和音なら、いつも同じ歌になる）
  sung(T, closed) {
    const S = SONG[this.g], pcs = S.sc.map(x => pc(this.root() + x)), L = []; for (let n = S.lo - 9; n <= S.lo + 10; n++) if (pcs.includes(pc(n))) L.push(n);
    const at = n => L.reduce((m, x, i) => Math.abs(x - n) < Math.abs(L[m] - n) ? i : m, 0), clip = i => Math.max(0, Math.min(L.length - 1, i)), out = [[], [], [], []]; let p, was = null, end = 0;
    const put = (b, k, l, i, lock) => { // 強い所と長い音は、和音の音に寄せる。弱い所でも、和音の音の半音上には止まらない
      const c = this.at(b, k); let n = L[p = clip(i)]; if (lock) n = this.near(n, lock, -1); else if (!c.tones.includes(pc(n)) && (k % 8 == 0 || l >= 3.5 || c.tones.includes(pc(n - 1)))) n = this.near(n, c.tones, i % 2 ? 1 : -1); p = at(n);
      const e = { p: 'lead', v: S.v, k, g: k % 4 ? .82 : .95, n, l, sung: 1 }, t = b * 16 + k; if (S.glide && was != null && was != n && Math.abs(was - n) < 10 && t - end < 1.5) e.from = was; was = n; end = t + l; out[b].push(e) };
    const first = clip(at(this.near(S.lo, this.at(0, 0).tones)) + T.from);
    for (let b = 0; b < 4; b++) { const cell = b == 3 ? T.end : b == 1 ? T.b : T.a, len = i => (cell[i + 1] ?? 16) - cell[i];
      if (b == 3) { const c = this.at(3, 8), home = closed ? (c.tones.includes(this.root()) ? [this.root()] : [c.r]) : [c.tones[2] ?? c.r], z = at(this.near(L[p], home)), m = cell.length - 1; cell.forEach((k, i) => i == m ? put(b, k, Math.min(9, len(i)), z, [...home].filter(x => this.at(3, k).tones.includes(x)).concat(this.at(3, k).tones.includes(home[0]) ? [] : [this.at(3, k).r])) : put(b, k, len(i) * .96, z + (m - i) * T.down)) }
      else cell.forEach((k, i) => put(b, k, Math.min(b == 1 && i == cell.length - 1 ? 9 : 6, len(i) * .96), b == 1 ? p + T.tail[i] : i ? p + T.up[i] : first)) }
    return out;
  }
  // 1小節ぶんの歌。full＝合いの手とハモリまで付ける（MELODIC と HOOK）
  sings(b, full = this.melodic) {
    if (this.G.tape && !this.src.lead) { const L = this.tapeLead(full && TAPE.form[this.pos >> 3] == '-' ? 'A' : undefined); return full ? L.concat(L.filter(e => e.l >= 5).map(e => ({ ...e, g: e.g * .42, n: this.near(e.n - 4, this.at(b, e.k).tones, -1) }))) : L }
    const S = SONG[this.g], by = full ? 'S' : SONG[this.src.lead || this.g].by[this.sec], line = this.song[this.last ? 1 : 0][b]; if (by == 'I' || by == 'R' && b != 3) return []; const out = [...line];
    for (const e of line) if ((full || S.third) && e.l >= (full ? 2.8 : 1.8)) out.push({ ...e, from: undefined, g: e.g * .42, n: this.near(e.n - 4, this.at(b, e.k).tones, -1) });
    if ((S.ooh || full) && b % 2) { const k = b == 1 ? 6 : 8, c = this.at(b, k); for (const x of c.tones.slice(0, 3)) out.push({ p: 'lead', v: 'oohs', k, g: .8, n: this.near(S.lo - 7, [x], -1), l: b == 1 ? 8 : 6, sung: 1 }) }
    return out;
  }
  hook(b) { if (this.G.tape && !this.src.lead) return this.sings(b, true).flatMap(e => [e, { ...e, g: e.g * .4, n: e.n + (e.n < 76 ? 12 : -12), v: 'bell' }]).map(e => ({ ...e, front: 1 })); const L = this.sings(b % 4, true), v = SONG[this.src.lead || this.g].v; return [...L, ...this.song[this.last ? 1 : 0][b % 4].map(e => ({ ...e, from: undefined, g: e.g * .4, n: e.n + (e.n < 76 ? 12 : -12), v: v == 'whine' || v == 'croon' ? 'felt' : 'bell' }))].map(e => ({ ...e, front: 1 })) }
  // そのジャンルらしい弾き方（即興・追いかけっこ・合いの手）を弾く段か
  get plays() { if (this.G.tape && !this.src.lead) return false; const by = SONG[this.src.lead || this.g].by[this.sec]; return !this.melodic && (by == 'I' || by == 'B') || this.g == 'acid' }

  // ── 演奏：小節の頭で1小節ぶんを渡す。8小節で書き直し、偶然が強いほど早く書き直す
  next(i) {
    if (this.G.tape) { if (!this.fresh) this.pos = (this.pos + 1) % TAPE.bars; this.bi = i % 4; if (this.bi == 0 || this.fresh) { if (++this.uses > 2) { this.sec = (this.sec + 1) % 4; this.uses = 1 } this.write() } this.fresh = false; return this.bars[this.bi].concat(this.sings(this.bi)) }
    const b = i % 4; if (b == 0 && ++this.uses > (this.acc > .7 ? 1 : 2)) { if (++this.sec > 3) this.newSong(); this.uses = 1; this.write() } else if (this.r() < this.acc * .5) this.bars[b] = this.bar(b);
    return this.bars[b].concat(this.sings(b));
  }
  steal(part, g) { this.src[part] = g; this.write() }
  // ずれ（秒）。st＝16分音符の長さ、swing＝0..1（.5 がそのジャンルの素のノリ）
  late(e, st) { const G = this.of(e.p == 'drums' ? 'drums' : 'keys'), k = Math.floor(e.k), more = (this.swing - .5) * .3; let d = 0; if (this.G.sw8) { if (k % 4 >= 2) d = (2 * Math.min(.72, this.G.sw8 + more) - 1) * 2 * st } else if (k % 2) d = Math.max(0, 2 * Math.min(.7, (this.G.sw16 || .5) + more) - 1) * st; return Math.max(0, d + (G.off[e.v] || 0) / 1000 + (this.swing > .7 ? (Math.random() - .5) * .05 * (this.swing - .7) : 0)) }

  // ── 暗号を歌にする：数字の並びを、いまの和音の中に置き直す（A A B A）
  // form＝ノートの種類。問いは終わらない音で止まり、概念は音が少なく長く、関心は1音ごとに高いこだまが付く
  sing(cipher, mood = 'warm', form = '') {
    if (this.G.tape && !this.ahead) { const p = this.pos, i = this.bi; this.pos = (p + 1) % TAPE.bars; this.bi = 0; this.ahead = true; try { return this.sing(cipher, mood, form) } finally { this.pos = p; this.bi = i; this.ahead = false } } // 歌うのは次の小節から
    const B = i => cipher[i % cipher.length], lo = { warm: 69, tense: 71, bright: 76, hollow: 64 }[mood] ?? 69, part = o => ({ cell: CELLS[B(o) % CELLS.length], up: Array.from({ length: 8 }, (_, i) => (B(o + 1 + i) % 7) - 3) }), A = part(0), M = part(10), out = [];
    for (let b = 0; b < 4; b++) { const P = b == 2 ? M : A, cell = (c => form == 'concepts' ? c.filter((k, i) => k % 4 == 0 || !i) : form == 'questions' && b == 3 ? [...c.filter(k => k < 6), 7] : c)(b == 3 ? P.cell.slice(0, -1) : P.cell); let deg = 0; cell.forEach((k, i) => { const c = this.at(b, k), ask = form == 'questions', end = b == 3 && i == cell.length - 1; deg = Math.max(-3, Math.min(6, deg + P.up[i % 8])); const n = this.near(lo + deg * 2, end ? (ask ? [pc(c.r + 2), pc(c.r + 10)] : [c.r, c.tones[1]]) : k % 4 == 0 ? c.tones : this.scaleAt(c)); out.push({ p: 'vault', v: 'vault', b, k, g: k % 4 ? .75 : 1, n, l: end ? (ask ? 14 : 8) : Math.min(form == 'concepts' ? 9 : 5, ((cell[i + 1] ?? 16) - k) * .95), hex: B((b == 2 ? 10 : 0) + i), i: out.length }) }) }
    if (form == 'interests') return out.flatMap(e => [e, { ...e, k: e.k + 1, n: e.n + 12, g: .4, l: 1, ghost: 1 }]);
    return out;
  }
}
