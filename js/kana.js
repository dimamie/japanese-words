// Romaji <-> hiragana conversion.
// The first romaji listed for a kana is the one used when displaying romaji (Hepburn).
const PAIRS = [
  ['a', 'あ'], ['i', 'い'], ['u', 'う'], ['e', 'え'], ['o', 'お'],
  ['ka', 'か'], ['ki', 'き'], ['ku', 'く'], ['ke', 'け'], ['ko', 'こ'],
  ['ga', 'が'], ['gi', 'ぎ'], ['gu', 'ぐ'], ['ge', 'げ'], ['go', 'ご'],
  ['sa', 'さ'], ['shi', 'し'], ['si', 'し'], ['su', 'す'], ['se', 'せ'], ['so', 'そ'],
  ['za', 'ざ'], ['ji', 'じ'], ['zi', 'じ'], ['zu', 'ず'], ['ze', 'ぜ'], ['zo', 'ぞ'],
  ['ta', 'た'], ['chi', 'ち'], ['ti', 'ち'], ['tsu', 'つ'], ['tu', 'つ'], ['te', 'て'], ['to', 'と'],
  ['da', 'だ'], ['di', 'ぢ'], ['du', 'づ'], ['de', 'で'], ['do', 'ど'],
  ['na', 'な'], ['ni', 'に'], ['nu', 'ぬ'], ['ne', 'ね'], ['no', 'の'],
  ['ha', 'は'], ['hi', 'ひ'], ['fu', 'ふ'], ['hu', 'ふ'], ['he', 'へ'], ['ho', 'ほ'],
  ['ba', 'ば'], ['bi', 'び'], ['bu', 'ぶ'], ['be', 'べ'], ['bo', 'ぼ'],
  ['pa', 'ぱ'], ['pi', 'ぴ'], ['pu', 'ぷ'], ['pe', 'ぺ'], ['po', 'ぽ'],
  ['ma', 'ま'], ['mi', 'み'], ['mu', 'む'], ['me', 'め'], ['mo', 'も'],
  ['ya', 'や'], ['yu', 'ゆ'], ['yo', 'よ'],
  ['ra', 'ら'], ['ri', 'り'], ['ru', 'る'], ['re', 'れ'], ['ro', 'ろ'],
  ['wa', 'わ'], ['wo', 'を'],
  ['kya', 'きゃ'], ['kyu', 'きゅ'], ['kyo', 'きょ'],
  ['gya', 'ぎゃ'], ['gyu', 'ぎゅ'], ['gyo', 'ぎょ'],
  ['sha', 'しゃ'], ['shu', 'しゅ'], ['sho', 'しょ'], ['she', 'しぇ'],
  ['sya', 'しゃ'], ['syu', 'しゅ'], ['syo', 'しょ'],
  ['ja', 'じゃ'], ['ju', 'じゅ'], ['jo', 'じょ'], ['je', 'じぇ'],
  ['jya', 'じゃ'], ['jyu', 'じゅ'], ['jyo', 'じょ'], ['zya', 'じゃ'], ['zyu', 'じゅ'], ['zyo', 'じょ'],
  ['cha', 'ちゃ'], ['chu', 'ちゅ'], ['cho', 'ちょ'], ['che', 'ちぇ'],
  ['cya', 'ちゃ'], ['cyu', 'ちゅ'], ['cyo', 'ちょ'], ['tya', 'ちゃ'], ['tyu', 'ちゅ'], ['tyo', 'ちょ'],
  ['dya', 'ぢゃ'], ['dyu', 'ぢゅ'], ['dyo', 'ぢょ'],
  ['nya', 'にゃ'], ['nyu', 'にゅ'], ['nyo', 'にょ'],
  ['hya', 'ひゃ'], ['hyu', 'ひゅ'], ['hyo', 'ひょ'],
  ['bya', 'びゃ'], ['byu', 'びゅ'], ['byo', 'びょ'],
  ['pya', 'ぴゃ'], ['pyu', 'ぴゅ'], ['pyo', 'ぴょ'],
  ['mya', 'みゃ'], ['myu', 'みゅ'], ['myo', 'みょ'],
  ['rya', 'りゃ'], ['ryu', 'りゅ'], ['ryo', 'りょ'],
  ['fa', 'ふぁ'], ['fi', 'ふぃ'], ['fe', 'ふぇ'], ['fo', 'ふぉ'],
  ['thi', 'てぃ'], ['dhi', 'でぃ'], ['wi', 'うぃ'], ['we', 'うぇ'],
  ['vu', 'ゔ'], ['va', 'ゔぁ'], ['vi', 'ゔぃ'], ['ve', 'ゔぇ'], ['vo', 'ゔぉ'],
  ['xa', 'ぁ'], ['xi', 'ぃ'], ['xu', 'ぅ'], ['xe', 'ぇ'], ['xo', 'ぉ'],
  ['la', 'ぁ'], ['li', 'ぃ'], ['lu', 'ぅ'], ['le', 'ぇ'], ['lo', 'ぉ'],
  ['xya', 'ゃ'], ['xyu', 'ゅ'], ['xyo', 'ょ'], ['lya', 'ゃ'], ['lyu', 'ゅ'], ['lyo', 'ょ'],
  ['xtsu', 'っ'], ['xtu', 'っ'], ['ltsu', 'っ'], ['ltu', 'っ'],
  ['xn', 'ん'], ['-', 'ー'],
];

const R2K = Object.fromEntries(PAIRS);
const K2R = {};
for (const [r, k] of PAIRS) if (!(k in K2R)) K2R[k] = r;
// Hepburn writes ぢ/づ like じ/ず
Object.assign(K2R, { 'ぢ': 'ji', 'づ': 'zu', 'ぢゃ': 'ja', 'ぢゅ': 'ju', 'ぢょ': 'jo' });

const VOWEL_OR_Y = /[aiueoy]/;
const DOUBLABLE = /[bcdfghjkmpqrstvwxyz]/;

// Convert romaji to hiragana. Kana and other characters pass through unchanged.
// With final=false a trailing "n" (or unfinished syllable) is kept as latin, for live typing.
export function toHiragana(input, { final = true } = {}) {
  const s = input.toLowerCase();
  let out = '';
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (!/[a-z'-]/.test(c)) { out += c; i++; continue; }

    // kk, tt, ss… → っ ; tch → っち
    if (DOUBLABLE.test(c) && (s[i + 1] === c || (c === 't' && s[i + 1] === 'c' && s[i + 2] === 'h'))) {
      out += 'っ'; i++; continue;
    }

    if (c === 'n') {
      const next = s[i + 1];
      if (next === undefined) { out += final ? 'ん' : 'n'; i++; continue; }
      if (next === "'") { out += 'ん'; i += 2; continue; }
      if (next === 'n') {
        // "onna" → おんな (one n is ん, the other starts な); "kannji" → かんじ; "honnya" → ほんや
        const after = s[i + 2];
        if (after === undefined && !final) { out += 'nn'; i += 2; continue; }
        out += 'ん';
        i += after !== undefined && /[aiueo]/.test(after) ? 1 : 2;
        continue;
      }
      if (!VOWEL_OR_Y.test(next)) { out += 'ん'; i++; continue; }
    }

    let matched = false;
    for (let len = 4; len >= 1; len--) {
      const chunk = s.slice(i, i + len);
      if (chunk.length === len && R2K[chunk]) {
        out += R2K[chunk]; i += len; matched = true; break;
      }
    }
    if (!matched) { out += c; i++; }
  }
  return out;
}

function syllableAt(kana, i) {
  const two = kana.slice(i, i + 2);
  if (two.length === 2 && K2R[two]) return K2R[two];
  return K2R[kana[i]] || null;
}

// Convert hiragana to Hepburn romaji (long vowels spelled as in kana: とうきょう → toukyou).
export function toRomaji(kana) {
  let out = '';
  let i = 0;
  while (i < kana.length) {
    const ch = kana[i];
    if (ch === 'っ') {
      const next = syllableAt(kana, i + 1);
      out += next ? (next.startsWith('ch') ? 't' : next[0]) : 'xtsu';
      i++; continue;
    }
    if (ch === 'ん') {
      const next = syllableAt(kana, i + 1);
      out += next && VOWEL_OR_Y.test(next[0]) ? "n'" : 'n';
      i++; continue;
    }
    const two = kana.slice(i, i + 2);
    if (two.length === 2 && K2R[two]) { out += K2R[two]; i += 2; continue; }
    out += K2R[ch] ?? ch;
    i++;
  }
  return out;
}

// ず/づ and じ/ぢ sound the same and are typed the same way, so treat them as equal.
const normKana = (s) => s.replace(/づ/g, 'ず').replace(/ぢ/g, 'じ');
export const sameKana = (a, b) => normKana(a) === normKana(b);
