/**
 * How to read the "đọc …" column of a word table: each respelling of src/core/decoder/tables.ts with the IPA sound it
 * stands for and one example. Shown by RespellKey.tsx and by the static lesson pages (src/site).
 */
export const RESPELL_TABLE: readonly (readonly [spell: string, ipa: string, example: string])[] = [
  ['ei', '/eɪ/', 'heit = hate'],
  ['ai', '/aɪ/', 'kait = kite'],
  ['oh', '/oʊ/', 'hohp = hope'],
  ['ee', '/i/', 'peet = Pete'],
  ['i', '/ɪ/', 'kit'],
  ['oo', '/u/', 'skool = school'],
  ['yoo', '/ju/', 'kyoot = cute'],
  ['u', '/ʌ/ (cut), /ʊ/ (put)', 'luv = love'],
  ['a', '/æ/ (hat), /ɑ/ (hop)', 'hap = hop'],
  ['e', '/ɛ/', 'pet'],
  ['o', '/ɔ/', 'gon = gone'],
  ['au · oi', '/aʊ/ · /ɔɪ/', 'nau = now, boi = boy'],
  ['ə', '/ə/', 'ə-BAUT = about'],
  ['er', '/ɝ/', 'berd = bird'],
  ['ar · or', '/ɑr/ · /ɔr/', 'kar = car, for'],
  ['eer · eər', '/ɪr/ · /ɛr/', 'neer = near, heər = hair'],
];
