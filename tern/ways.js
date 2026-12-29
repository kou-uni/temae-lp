// AI の流儀。よく知られた DJ の「決め方」を6つに分けたもの（中身は ai/dj.py、出典は README）
export const WAYS = {
  cuts: ['CUTTER', 'Talks in scratched voices.'],
  punch: ['PUNCHER', 'One short hit, over and over the break.'],
  desk: ['DUB DESK', 'Takes parts out and echoes what is left.'],
  peel: ['PEELER', 'Lets a part in only to peel it away.'],
  space: ['SPACE', 'Leaves room for you. No words.'],
  journey: ['JOURNEY', 'Holds it back, then lets go.'],
};
// そのジャンルで出やすい流儀。3回に1回は、ここに無いものが来る
export const SUITS = { hiphop: ['cuts', 'punch'], jazz: ['space', 'journey'], paranoia: ['peel', 'journey'], ska: ['punch', 'journey'], reggae: ['desk'], lofi: ['space', 'cuts'], origin: ['peel', 'space'], acid: ['peel', 'journey'], funk: ['punch', 'space'], deep: ['peel', 'space'] };
