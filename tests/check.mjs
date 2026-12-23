// Run with:  node tests/check.mjs
import assert from 'node:assert/strict';
import { toHiragana, toRomaji, sameKana } from '../js/kana.js';
import { SETS } from '../js/words.js';

const cases = {
  konnichiwa: 'こんにちわ', onna: 'おんな', kannji: 'かんじ', kanji: 'かんじ',
  "hon'ya": 'ほんや', honnya: 'ほんや', gakkou: 'がっこう', kippu: 'きっぷ', matcha: 'まっちゃ',
  shinbun: 'しんぶん', sinbun: 'しんぶん', tsukue: 'つくえ', tukue: 'つくえ', chizu: 'ちず',
  kyou: 'きょう', ryokou: 'りょこう', jisho: 'じしょ', zisyo: 'じしょ', fune: 'ふね', hune: 'ふね',
  benkyou: 'べんきょう', shucchou: 'しゅっちょう', kekkonsuru: 'けっこんする', n: 'ん',
};
for (const [r, k] of Object.entries(cases)) assert.equal(toHiragana(r), k, r);

// live typing keeps a trailing n / unfinished syllable as latin
assert.equal(toHiragana('kan', { final: false }), 'かn');
assert.equal(toHiragana('かny', { final: false }), 'かny');
assert.equal(toHiragana('かnya', { final: false }), 'かにゃ');
assert.equal(toHiragana('onn', { final: false }), 'おnn');
assert.equal(toHiragana('おnna', { final: false }), 'おんな');
assert.equal(toHiragana('ほnnya', { final: false }), 'ほんや');
assert.equal(toHiragana('きょう'), 'きょう');

assert.equal(toRomaji('げんいん'), "gen'in");
assert.equal(toRomaji('ほんや'), "hon'ya");
assert.equal(toRomaji('まっちゃ'), 'matcha');
assert.equal(toRomaji('しゅっちょう'), 'shutchou');
assert.equal(toRomaji('つづける'), 'tsuzukeru');
assert(sameKana('つずける', 'つづける'));

// every reading must be pure hiragana and survive romaji -> kana round trip
const unique = new Map();
assert.equal(new Set(SETS.map((s) => s.id)).size, SETS.length, 'duplicate set id');
for (const set of SETS) {
  const inSet = new Set();
  for (const w of set.words) {
    assert(!inSet.has(w.id), `duplicate ${w.id} in ${set.label}`);
    inSet.add(w.id);
    const other = unique.get(w.id);
    if (other) assert.equal(other.meaning, w.meaning, `same word, different meaning: ${w.id}`);
    unique.set(w.id, w);
    if (set.group === 'basic') assert.match(w.kanji, /^[一-鿿]$/, `not a single kanji: ${w.id}`);
    assert(w.meaning, `missing meaning ${w.id}`);
    for (const r of w.readings) {
      assert.match(r, /^[ぁ-ゖー]+$/, `not hiragana: ${w.id}`);
      assert(sameKana(toHiragana(toRomaji(r)), r), `round trip failed: ${r} -> ${toRomaji(r)}`);
    }
  }
}
console.log(`OK — ${SETS.length} sets, ${unique.size} unique words, sizes: ${SETS.map((s) => s.words.length).join(',')}`);
