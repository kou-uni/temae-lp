/*! TERN (c) 2026 temae.art / kouichi shimose. All rights reserved. Do not copy, republish, or use an AI system to reproduce this work without written permission. See rights.txt */
// DJ 台（Numark DJ2GO2）の部品表・働きの表・信号の読み取り。
// 絵の画面（index.html）と割り当ての画面（deck.html）の両方が、これ1枚を見る。

// 部品：位置は本人の写真（IMG_1845）を真上から見た形に直した値。1600×424 が台の全体
const pads = side => [[0, 264], [1, 264], [2, 353], [3, 353]].map(([i, y]) => ({ id: `pad${side}${i + 1}`, n: `${side == 'L' ? 'LEFT' : 'RIGHT'} PAD ${i + 1}`, t: 'pad', x: (side == 'L' ? 455 : 1045) + (i % 2) * 116, y, w: 88, h: 60 }));
export const CTL = [
  { id: 'pitchL', n: 'LEFT PITCH FADER', t: 'slide', x: 70, y: 164, w: 92, h: 192, k: 'c0.9' },
  { id: 'jogL', n: 'LEFT JOG', t: 'jog', x: 270, y: 162, w: 226, k: 'c0.6', touch: 'n0.6' },
  { id: 'syncL', n: 'LEFT SYNC', t: 'push', x: 78, y: 355, w: 92, h: 46, k: 'n0.2' },
  { id: 'cueL', n: 'LEFT CUE', t: 'push', x: 200, y: 355, w: 92, h: 46, k: 'n0.1' },
  { id: 'playL', n: 'LEFT PLAY', t: 'push', x: 322, y: 355, w: 92, h: 46, k: 'n0.0' },
  { id: 'master', n: 'MASTER LEVEL', t: 'turn', x: 456, y: 76, w: 74, k: 'c15.10' },
  { id: 'levelL', n: 'LEVEL 1', t: 'turn', x: 583, y: 76, w: 74, k: 'c0.22' },
  { id: 'hpL', n: 'HEADPHONE 1', t: 'push', x: 456, y: 171, w: 50, h: 50, k: 'n0.27', round: 1 },
  ...pads('L'),
  { id: 'load1', n: 'LOAD 1', t: 'push', x: 707, y: 79, w: 42, h: 42, k: 'n15.2', round: 1 },
  { id: 'browse', n: 'BROWSE', t: 'dial', x: 806, y: 80, w: 104, k: 'c15.0' },
  { id: 'browsePush', n: 'BROWSE PUSH', t: 'push', x: 806, y: 80, w: 56, h: 56, k: 'n15.6', round: 1, on: 'browse' },
  { id: 'load2', n: 'LOAD 2', t: 'push', x: 905, y: 79, w: 42, h: 42, k: 'n15.3', round: 1 },
  { id: 'cross', n: 'CROSSFADER', t: 'cross', x: 807, y: 356, w: 266, h: 88, k: 'c15.8' },
  { id: 'levelR', n: 'LEVEL 2', t: 'turn', x: 1030, y: 76, w: 74, k: 'c1.22' },
  { id: 'cueLevel', n: 'CUE LEVEL', t: 'turn', x: 1156, y: 76, w: 74, k: 'c15.12' },
  { id: 'hpR', n: 'HEADPHONE 2', t: 'push', x: 1156, y: 171, w: 50, h: 50, k: 'n1.27', round: 1 },
  ...pads('R'),
  { id: 'jogR', n: 'RIGHT JOG', t: 'jog', x: 1336, y: 162, w: 226, k: 'c1.6', touch: 'n1.6' },
  { id: 'pitchR', n: 'RIGHT PITCH FADER', t: 'slide', x: 1536, y: 164, w: 92, h: 192, k: 'c1.9' },
  { id: 'syncR', n: 'RIGHT SYNC', t: 'push', x: 1280, y: 355, w: 92, h: 46, k: 'n1.2' },
  { id: 'cueR', n: 'RIGHT CUE', t: 'push', x: 1402, y: 355, w: 92, h: 46, k: 'n1.1' },
  { id: 'playR', n: 'RIGHT PLAY', t: 'push', x: 1524, y: 355, w: 92, h: 46, k: 'n1.0' },
];
export const MODES = ['CUES', 'AUTO', 'MANUAL', 'SAMPLER'];
const BASE = [1, 17, 33, 49];
export const byId = Object.fromEntries(CTL.map(c => [c.id, c]));
export const isPad = id => id.startsWith('pad');
export const kindOf = id => ({ slide: 'abs', turn: 'abs', cross: 'abs', jog: 'rel', dial: 'rel' })[byId[id.split('@')[0]].t] || 'push';
// 割り当ての単位（slot）。パッドは「どのモードのときか」まで含めて1つ
export const SLOTS = CTL.flatMap(c => c.t == 'pad' ? MODES.map((_, m) => `${c.id}@${m}`) : [c.id]);
const CODE = {}; for (const s of SLOTS) { const [id, m] = s.split('@'), c = byId[id]; CODE[s] = m === undefined ? c.k : `n${id[3] == 'L' ? 4 : 5}.${BASE[m] + +id[4] - 1}` }

// 働き：[呼び名, 種類, 持ち主, ひとこと, 押している間だけ?]
export const OWNER = { YOU: '#F4EAD8', AI: '#6C86FF', MIND: '#FF4B2B', NATURE: '#9BD13C', VAULT: '#F0C75E', STAGE: '#C9CED6', 'DECK 2': '#D9B8FF' };
export const FN = {
  scratch: ['SCRATCH', 'rel', 'YOU', 'Drag the voice under the beat.'],
  camera: ['ORBIT', 'rel', 'STAGE', 'Swing the camera around the world.'],
  warp: ['WARP', 'rel', 'STAGE', 'Twist the world out of shape.'],
  tune: ['GENRE', 'rel', 'STAGE', 'Turn for the next genre. Hold LOAD 2 and turn for the look. Hold LOAD 1 and turn to fly the vault.'],
  looks: ['LOOK', 'rel', 'STAGE', 'Turn to change how the picture is printed.'],
  travel: ['TRAVEL', 'rel', 'VAULT', 'Fly from note to note in the vault.'],
  filter: ['SCREAM', 'abs', 'YOU', 'Resonant sweep. Left goes dark, right goes thin.'],
  tempo: ['TEMPO', 'abs', 'YOU', 'Push or drag the whole track. The middle is the original speed.'],
  swing: ['SWING', 'abs', 'YOU', 'From straight to stumbling.'],
  volume: ['VOLUME', 'abs', 'YOU', 'Overall loudness.'],
  melt: ['MELT / BREAK', 'abs', 'YOU', 'Left melts sound and picture into echo. Right breaks both into blocks.'],
  echo: ['ECHO', 'abs', 'YOU', 'Throw the music into the distance.'],
  crush: ['CRUSH', 'abs', 'YOU', 'Fewer bits, more dirt.'],
  hands: ['YOU / AI', 'abs', 'AI', 'Who is leading right now. Lean toward AI and one of its parts steps in.'],
  accident: ['ACCIDENT', 'abs', 'AI', 'Push it up and something breaks right now. High up, it keeps breaking.'],
  mind: ['MIND', 'abs', 'MIND', 'Calm on the left, hyped on the right.'],
  nature: ['NATURE', 'abs', 'NATURE', 'From crickets to a few drops, to soft rain, to a storm.'],
  secret: ['SECRET', 'abs', 'VAULT', 'How often your notes speak up, and how loudly. Zero keeps them silent.'],
  play: ['PLAY', 'push', 'YOU', 'Start or stop.'],
  cut: ['CUT DRUMS', 'push', 'YOU', 'Hold to drop the drums out. Let go to slam them back.', 1],
  rebeat: ['NEW BEAT', 'push', 'YOU', 'Write the next four bars again.'],
  wax: ['NEXT RECORD', 'push', 'YOU', 'Change what is under the left jog.'],
  drums: ['DRUMS', 'push', 'YOU', 'Drums in or out.'], bass: ['BASS', 'push', 'YOU', 'Bass in or out.'], keys: ['KEYS', 'push', 'YOU', 'Chords in or out.'], lead: ['LEAD', 'push', 'YOU', 'Melody in or out.'],
  st4: ['STUTTER 1/4', 'push', 'YOU', 'Hold to repeat a beat.', 1], st8: ['STUTTER 1/8', 'push', 'YOU', 'Hold to repeat half a beat.', 1], st16: ['STUTTER 1/16', 'push', 'YOU', 'Hold for a machine gun.', 1], st32: ['STUTTER 1/32', 'push', 'YOU', 'Hold for a buzz.', 1],
  brake: ['BRAKE', 'push', 'YOU', 'Stop the record like a power cut.', 1], rewind: ['REWIND', 'push', 'YOU', 'Pull it back, then drop.'], trans: ['TRANSFORMER', 'push', 'YOU', 'Hold to chop the sound on and off.', 1], echoout: ['ECHO OUT', 'push', 'YOU', 'Leave only the tail behind.'],
  airhorn: ['AIR HORN', 'push', 'YOU', 'Three short, one long.'], siren: ['DUB SIREN', 'push', 'YOU', 'Hold to wail.', 1], sub808: ['808 DROP', 'push', 'YOU', 'One long low boom.'], orch: ['ORCHESTRA HIT', 'push', 'YOU', 'The stab from every old record.'], laser: ['LASER', 'push', 'YOU', 'One falling zap.'],
  hey: ['HEY!', 'push', 'YOU', 'A woman\'s voice. Hit it, then scratch it.'], letsgo: ['LET\'S GO!', 'push', 'YOU', 'A woman\'s voice. Hit it, then scratch it.'], wow: ['WOW', 'push', 'YOU', 'A woman\'s voice. Hit it, then scratch it.'], lalala: ['LA LA LA', 'push', 'YOU', 'A woman\'s voice. Hit it, then scratch it.'], oohbaby: ['OOH BABY', 'push', 'YOU', 'A woman\'s voice. Hit it, then scratch it.'], dropbeat: ['DROP THE BEAT', 'push', 'YOU', 'A woman\'s voice. Hit it, then scratch it.'], giggle: ['GIGGLE', 'push', 'YOU', 'A woman\'s voice. Hit it, then scratch it.'],
  ahh: ['AHH', 'push', 'YOU', 'Hit it, then scratch it.'], fresh: ['FRESH', 'push', 'YOU', 'Hit it, then scratch it.'], awyeah: ['AW YEAH', 'push', 'YOU', 'Hit it, then scratch it.'], ohyeah: ['OH YEAH', 'push', 'YOU', 'Hit it, then scratch it.'],
  moon: ['TO THE MOON', 'push', 'YOU', 'Houston, 1962.'], step: ['ONE SMALL STEP', 'push', 'YOU', 'The Moon, 1969.'], houston: ['HOUSTON', 'push', 'YOU', 'Apollo 13, 1970.'], liftoff: ['LIFT OFF', 'push', 'YOU', 'Apollo 11, 1969.'],
  ainow: ['AI NOW', 'push', 'AI', 'Make the AI move on the next bar.'], undo: ['UNDO', 'push', 'AI', 'Take back its last move.'], love: ['LOVE IT', 'push', 'AI', 'Do more of that.'], way: ['NEXT STYLE', 'push', 'AI', 'Change how the AI thinks as a DJ.'], hold: ['HOLD AI', 'push', 'AI', 'Keep its hands off for now.'],
  horns: ['AI HORNS', 'push', 'AI', 'Horns in or out.'], strings: ['AI STRINGS', 'push', 'AI', 'Strings in or out.'], perc: ['AI PERCUSSION', 'push', 'AI', 'Percussion in or out.'], voice: ['AI VOICE', 'push', 'AI', 'Chopped voices in or out.'],
  zun: ['ZUN', 'push', 'YOU', 'A deep skin drum, bent down.'], don: ['DON', 'push', 'YOU', 'A big drum in a big room.'], needle: ['NEEDLE', 'push', 'YOU', 'Hold to prick the beat with needles, left and right.', 1], bleep: ['BLEEP', 'push', 'YOU', 'An old computer runs up the chord.'], lick: ['HOOK', 'push', 'YOU', 'Brings the tune of this song to the front for four bars.'],
  say: ['SAY IT', 'push', 'YOU', 'A dice roll picks the voice and how it is cut.'],
  water: ['WATER', 'push', 'NATURE', 'One real drop, somewhere in a cave.'], rain: ['RAIN', 'push', 'NATURE', 'Hold for a shower. It starts with a few drops.', 1], thunder: ['THUNDER', 'push', 'NATURE', 'Far away, then not.'],
  melody: ['MELODIC', 'push', 'YOU', 'The tune sings all the way through, with a second voice.'],
  spell: ['CAST', 'push', 'VAULT', 'Encrypt a line from here and sing it.'],
  peak: ['PEAK', 'push', 'MIND', 'Go straight to the heartbeat.'],
  genre: ['NEXT GENRE', 'push', 'STAGE', 'Move to the next genre on the list.'], world: ['NEXT WORLD', 'push', 'STAGE', 'Change the landscape.'], look: ['NEXT LOOK', 'push', 'STAGE', 'Change how the picture is printed.'],
  mirror: ['MIRROR', 'push', 'STAGE', 'Hold to fold the picture.', 1], blocks: ['BLOCKS', 'push', 'STAGE', 'Hold to break it into tiles.', 1], invert: ['NEGATIVE', 'push', 'STAGE', 'Hold to flip light and dark.', 1], zoom: ['DIVE', 'push', 'STAGE', 'Hold to fall into it.', 1],
  rec: ['RECORD', 'push', 'STAGE', 'Start or stop the film.'],
  // 2台目のデッキ（別のタブの曲）が載っているときの働き
  mix: ['MIX', 'abs', 'DECK 2', 'TERN on the left, the second song on the right. The bass changes hands in the middle.'],
  filter2: ['SCREAM 2', 'abs', 'DECK 2', 'The same sweep, on the second song only.'],
  scratch2: ['SCRATCH 2', 'rel', 'DECK 2', 'Grab the second song itself. Let go and it is back on time. Hold right CUE and turn to swing the world instead.'],
  play2: ['IN / OUT 2', 'push', 'DECK 2', 'Echo the second song out, or bring it back.'],
  sync2: ['SYNC 2', 'push', 'DECK 2', 'TERN follows the second song, beat for beat.'],
  tap2: ['TAP THE ONE', 'push', 'DECK 2', 'Press on beat one if the two drift apart. Four presses set the tempo. Hold it and turn the right jog to swing the world.'],
  bar2: ['LOOP 1 BAR', 'push', 'DECK 2', 'Hold to repeat a bar of the second song.', 1], half2: ['LOOP 2 BEATS', 'push', 'DECK 2', 'Hold to repeat two beats.', 1], beat2: ['LOOP 1 BEAT', 'push', 'DECK 2', 'Hold to repeat one beat.', 1], tick2: ['LOOP 1/4', 'push', 'DECK 2', 'Hold for a roll.', 1],
  brake2: ['BRAKE 2', 'push', 'DECK 2', 'Stop the second song like a power cut.', 1],
};
const P = (side, m, ids) => Object.fromEntries(ids.split(' ').map((f, i) => [`pad${side}${i + 1}@${m}`, f]));
export const DEFAULT = {
  pitchL: 'tempo', jogL: 'scratch', syncL: 'rebeat', cueL: 'cut', playL: 'play', master: 'volume', levelL: 'filter', hpL: 'wax', load1: 'melody', browse: 'tune', browsePush: 'spell', load2: 'look', cross: 'hands',
  levelR: 'melt', cueLevel: 'nature', hpR: 'hold', jogR: 'camera', pitchR: 'accident', syncR: 'love', cueR: 'undo', playR: 'ainow',
  ...P('L', 0, 'drums bass keys lead'), ...P('L', 1, 'st4 st8 st16 st32'), ...P('L', 2, 'brake rewind trans echoout'), ...P('L', 3, 'zun don airhorn siren'),
  ...P('R', 0, 'horns strings perc voice'), ...P('R', 1, 'ahh fresh awyeah ohyeah'), ...P('R', 2, 'mirror blocks invert zoom'), ...P('R', 3, 'water thunder lick say'),
};
// 2台目が載っているあいだだけ、上に重なる割り当て。ここに無い部品は、いつもの働きのまま
export const DECK2 = { cross: 'mix', levelR: 'filter2', jogR: 'scratch2', pitchR: 'hands', syncR: 'sync2', cueR: 'tap2', playR: 'play2', ...P('R', 1, 'bar2 half2 beat2 tick2') };

const KEY = 'brain-dj-deck';
export class Deck {
  // onsig({slot,id,mode,kind,v,d,on,key})：働きが決まっている信号　onraw({key})：どの部品か分からない信号
  constructor({ onsig = () => {}, onraw = () => {}, onport = () => {}, onchange = () => {} } = {}) {
    Object.assign(this, { onsig, onraw, onport, onchange, port: '', mode: [0, 0], down: {}, steps: {}, out: null, teach: null, two: false }); this.load();
    try { addEventListener('storage', e => { if (e.key == KEY) { this.load(); this.onchange() } }) } catch { }
  }
  load() { let s = {}; try { s = JSON.parse(localStorage.getItem(KEY)) || {} } catch { } this.code = { ...CODE, ...s.code }; this.fn = { ...DEFAULT }; for (const k in s.fn || {}) if (k in DEFAULT && (s.fn[k] == '' || FN[s.fn[k]])) this.fn[k] = s.fn[k]; this.fn2 = { ...DECK2 }; for (const k in s.fn2 || {}) if (k in DEFAULT && (s.fn2[k] == '' || FN[s.fn2[k]])) this.fn2[k] = s.fn2[k]; this.seen = s.seen || {}; this.flip = s.flip || {}; this.reach = s.reach || {}; this.index() }
  index() { this.by = {}; for (const s of SLOTS) this.by[this.code[s]] = s; for (const c of CTL) if (c.touch) this.by[c.touch] = c.id + '!' }
  // 端から端まで届いているか：[いちばん小さい値, いちばん大きい値, 届いた値の種類]。台のせいか、効かせ方のせいかを見分ける
  span(slot, b) {
    const r = this.reach[slot] ||= [b, b, 0], n = (this.steps[slot] ||= new Set()).add(b).size; if (b >= r[0] && b <= r[1] && n <= r[2]) return;
    r[0] = Math.min(r[0], b); r[1] = Math.max(r[1], b); r[2] = Math.max(r[2], n); clearTimeout(this.wait); this.wait = setTimeout(() => this.save(true), 1500);
  }
  save(quiet) {
    const diff = (a, b) => Object.fromEntries(Object.entries(a).filter(([k, v]) => b[k] !== v)), s = { code: diff(this.code, CODE), fn: diff(this.fn, DEFAULT), fn2: diff(this.fn2, DECK2), seen: this.seen, flip: this.flip, reach: this.reach };
    try { localStorage.setItem(KEY, JSON.stringify(s)) } catch { } this.index(); if (!quiet) this.onchange();
    if (location.port) fetch('deck.json', { method: 'POST', body: JSON.stringify(s) }).catch(() => {});   // 手元の控え（Mac の中だけ）
  }
  at(slot) { return this.two && slot in this.fn2 ? this.fn2[slot] : this.fn[slot] }
  assign(slot, f) { (this.two ? this.fn2 : this.fn)[slot] = f; this.save() }
  reset() { this.fn = { ...DEFAULT }; this.fn2 = { ...DECK2 }; this.code = { ...CODE }; this.flip = {}; this.reach = {}; this.steps = {}; this.save() }
  learn(slot, key) { const old = this.by[key], was = this.code[slot]; if (old && old != slot && !old.endsWith('!')) this.code[old] = was; this.code[slot] = key; for (const s of [slot, old]) { delete this.reach[s]; delete this.steps[s] } this.save() }

  async open() {
    if (!navigator.requestMIDIAccess) return this.onport('', 'unsupported');
    try { const m = await navigator.requestMIDIAccess(); const scan = () => { const p = [...m.inputs.values()].filter(i => i.state == 'connected' && !/IAC|Network|Session/i.test(i.name)); for (const i of m.inputs.values()) i.onmidimessage = p.includes(i) ? e => this.feed(e.data) : null; this.port = p[0]?.name || ''; this.out = [...m.outputs.values()].find(o => o.name == this.port) || null; this.onport(this.port, p.length ? 'live' : 'none') }; m.onstatechange = scan; scan() } catch { this.onport('', 'denied') }
  }
  // 台の灯り（同じ番号へ音符を送り返すと点く、という公開の割り当て表に沿う。実機では未確認）
  led(slot, on) { const k = this.code[slot]; if (!this.out || k?.[0] != 'n') return; const [c, n] = k.slice(1).split('.').map(Number); try { this.out.send([0x90 | c, n, on ? 127 : 0]) } catch { } }

  feed([st, a, b]) {
    const hi = st >> 4, ch = st & 15; if (hi != 8 && hi != 9 && hi != 11) return;
    const key = (hi == 11 ? 'c' : 'n') + ch + '.' + a; let on = hi == 9 && b > 0;
    if (hi != 11) { // MANUAL の 1・2 は押すと離すが逆に来る。先に来たほうを「押した」と読む
      if ((ch == 4 || ch == 5) && (a == 33 || a == 34)) on = !this.down[key]; if (!!this.down[key] == on) return; this.down[key] = on }
    if (this.teach) { const s = this.teach, want = kindOf(s), is = key[0] == 'n' ? 'push' : 'cc'; if ((want == 'push') == (is == 'push') && (on || is == 'cc') && !CTL.some(c => c.touch == key)) { this.teach = null; this.learn(s, key) } else return }
    const slot = this.by[key]; if (!slot) return this.onraw({ key, v: b, on });
    if (slot.endsWith('!')) return this.onsig({ slot: slot.slice(0, -1), id: slot.slice(0, -1), touch: true, on, key, kind: 'touch' });
    const [id, m] = slot.split('@'), kind = kindOf(slot); if (m !== undefined) this.mode[id[3] == 'L' ? 0 : 1] = +m;
    const first = !this.seen[slot]; if (first) this.seen[slot] = key;
    if (kind == 'push') this.onsig({ slot, id, mode: m, kind, on, key, v: on ? 1 : 0 });
    else if (kind == 'rel') { const d = b == 64 || !b ? 0 : b < 64 ? b : b - 128; this.onsig({ slot, id, kind, d, key }) }
    else { this.span(slot, b); this.onsig({ slot, id, kind, v: this.flip[slot] ? 1 - b / 127 : b / 127, key }) }
    if (first) this.save();
  }
}
