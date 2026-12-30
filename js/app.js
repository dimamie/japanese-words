import { SETS, GROUPS } from './words.js';
import { KANJI_INFO } from './kanji-info.js';
import { toHiragana, toRomaji, sameKana } from './kana.js';

const MODES = [
  { id: 'kana', short: 'あ → a', label: 'Type romaji', input: 'romaji' },
  { id: 'hiragana', short: '漢 → あ', label: 'Type hiragana', input: 'kana', needsKanji: true },
  // no typing: tap to flip, ✗ / ✓ for don't know / know
  { id: 'kanji', short: '漢 ⇄ あ', label: 'Kanji cards', needsKanji: true, flip: true },
];
const PROMPT = { kana: (w) => w.kana, hiragana: (w) => w.kanji, kanji: (w) => w.kanji };

// same size and stroke so the list and close icons look alike
const svg = (paths) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  list: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  // verdict marks: drawn, so they look the same in every browser (text ✓ ✗ vary by font); sized by font-size
  check: '<svg class="mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  cross: '<svg class="mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/></svg>',
  back: '<svg class="mark" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 6l-6 6 6 6"/></svg>',
  chevron: '<svg class="mode-chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
};

// some words appear both in a Basics set and in a themed set
const WORD_BY_ID = new Map(SETS.flatMap((s) => s.words).map((w) => [w.id, w]));
const ALL_WORDS = [...WORD_BY_ID.values()];

// ---------- storage ----------
const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(`jw.${key}`)) ?? fallback; } catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(`jw.${key}`, JSON.stringify(value)); },
};
const settings = { mode: 'kana', shuffle: true, set: SETS[0].id, ...store.get('settings', {}) };
// older mode ids: flashcards were merged into Kanji cards; romaji → hiragana became kanji → hiragana
settings.mode = { cards: 'kanji', romaji: 'hiragana' }[settings.mode] ?? settings.mode;
const progress = store.get('progress', {}); // progress[modeId][setId] = best % known
// older versions keyed scores by position among the themed sets
const THEMED = SETS.filter((s) => s.group === 'main');
for (const byMode of Object.values(progress)) {
  for (const key of Object.keys(byMode)) {
    if (/^\d+$/.test(key)) {
      if (THEMED[key]) byMode[THEMED[key].id] ??= byMode[key];
      delete byMode[key];
    }
  }
}

// ---------- helpers ----------
const app = document.getElementById('app');
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const currentMode = () => MODES.find((m) => m.id === settings.mode) || MODES[0];
const wordsFor = (words, mode) => (mode.needsKanji ? words.filter((w) => w.hasKanji) : words);
const romajiOf = (w) => toRomaji(w.kana);
const savedSetIndex = () => Math.max(0, SETS.findIndex((s) => s.id === settings.set));

let selection = { kind: 'set', index: savedSetIndex() }; // or { kind: 'random' } / { kind: 'completed' }
let quiz = null;
const sessions = new Map(); // "mode:set" -> quiz, so switching chips keeps each set where you left it
const sessionKey = () =>
  `${currentMode().id}:${selection.kind === 'set' ? SETS[selection.index].id : selection.kind}`;

// ---------- shell: mode dropdown + set chips ----------
function renderShell() {
  app.innerHTML = `
    <header class="top-bar">
      <div class="chips" id="chips" role="tablist" aria-label="Word sets"></div>
    </header>
    <main class="stage" id="stage"></main>`;
  $('chips').addEventListener('scroll', updateChipsFade, { passive: true });
}

// mode picker: a plain native dropdown (text + chevron) in the practice header
function modeSelectHtml() {
  const mode = currentMode();
  return `
    <label class="mode-select">
      <span class="mode-current">${mode.short}  ${mode.label}</span>${ICONS.chevron}
      <!-- invisible native select on top: opens the system picker, but the label above sets the width -->
      <select id="modeSelect" aria-label="Practice mode">
        ${MODES.map((m) => `<option value="${m.id}" ${m.id === mode.id ? 'selected' : ''}>${m.short}  ${m.label}</option>`).join('')}
      </select>
    </label>`;
}

function renderChips({ smooth = false } = {}) {
  const mode = currentMode();
  const best = progress[mode.id] || {};
  const chip = (active, attrs, content) =>
    `<button class="chip ${active ? 'active' : ''}" role="tab" aria-selected="${active}" ${attrs}>${content}</button>`;

  // Type hiragana: "Completed" (words of the ✓ sets) first; Type romaji: "Random 50" first
  let html = '';
  if (mode.id === 'hiragana') {
    html += chip(selection.kind === 'completed', 'data-action="select-completed"',
      `Completed <span class="chip-count">${completedWords(mode).length}</span>`);
  }
  if (mode.id === 'kana') html += chip(selection.kind === 'random', 'data-action="select-random"', 'Random 50');
  if (html) html += '<span class="chip-divider" aria-hidden="true"></span>';
  GROUPS.forEach((g, gi) => {
    if (gi > 0) html += '<span class="chip-divider" aria-hidden="true"></span>';
    SETS.forEach((s, i) => {
      if (s.group !== g.id) return;
      const score = best[s.id];
      // completed status is shown only in Type hiragana
      const mark = mode.id === 'hiragana' && score === 100 ? `<span class="chip-done">${ICONS.check}</span>` : '';
      html += chip(
        selection.kind === 'set' && selection.index === i,
        `data-action="select-set" data-set="${i}"`,
        `${esc(s.name)}${mark}`,
      );
    });
  });

  const box = $('chips');
  box.innerHTML = html;
  updateChipsFade();
  const active = box.querySelector('.chip.active');
  if (active) {
    box.scrollTo({ left: active.offsetLeft - (box.clientWidth - active.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto' });
  }
}

function updateChipsFade() {
  const box = $('chips');
  box.classList.toggle('at-end', box.scrollLeft + box.clientWidth >= box.scrollWidth - 2);
}

function select(next) {
  selection = next;
  if (next.kind === 'set') {
    settings.set = SETS[next.index].id;
    store.set('settings', settings);
  }
  renderChips({ smooth: true });
  openPractice();
}

// Resume the saved session for the current chip + mode (or its summary), else start fresh.
function openPractice() {
  const saved = sessions.get(sessionKey());
  if (!saved) { startPractice(); return; }
  quiz = saved;
  quiz.done ??= []; // sessions started before the back button existed
  if (quiz.summary) renderResults(quiz.summary);
  else { renderQuizShell(); updateQuiz(); }
}

function startPractice() {
  const mode = currentMode();
  if (selection.kind === 'set') {
    const s = SETS[selection.index];
    startQuiz(s.words, s.name, selection.index);
  } else if (selection.kind === 'completed') {
    startQuiz(completedWords(mode), 'Completed');
  } else {
    startQuiz(shuffle(wordsFor(ALL_WORDS, mode)).slice(0, 50), 'Random 50');
  }
}

// Words from every set finished at 100% in this mode, without duplicates
function completedWords(mode) {
  const best = progress[mode.id] || {};
  const seen = new Set();
  return wordsFor(SETS.filter((s) => best[s.id] === 100).flatMap((s) => s.words), mode)
    .filter((w) => !seen.has(w.id) && seen.add(w.id));
}

// Progress through the round: answered words / all words.
function progressHtml() {
  return `<div class="bar-fill" style="width: ${(quiz.results.size / quiz.words.length) * 100}%"></div>`;
}

// One word-list row, styled like the Kanji cards back: kanji | romaji | hiragana | meaning
function wordRowHtml(w) {
  return `
    <span class="wl-kanji" lang="ja">${esc(w.kanji)}</span>
    <span class="wl-romaji">${w.readings.map((r) => esc(toRomaji(r))).join(' / ')}</span>
    <span class="wl-kana" lang="ja">${w.readings.map(esc).join(' / ')}</span>
    <span class="wl-meaning">${esc(w.meaning)}</span>`;
}

// ---------- word list ----------
function renderList() {
  const words = selection.kind === 'set' ? SETS[selection.index].words : quiz.words;
  $('stage').innerHTML = `
    <div class="stage-sticky with-divider">
      <div class="bar">${progressHtml()}</div>
      <div class="stage-head">
        <div class="stage-title muted">${words.length} words</div>
        <div class="tools">
          <button class="tool" data-action="resume" aria-label="Close word list" title="Close">${ICONS.close}</button>
        </div>
      </div>
    </div>
    <ul class="word-list">
      ${words.map((w) => `
        <li>
          ${wordRowHtml(w)}
        </li>`).join('')}
    </ul>
    ${selection.kind === 'set' && currentMode().id === 'hiragana' ? completeButtonHtml(SETS[selection.index]) : ''}`;
}

// Sets, Type hiragana only: mark the set as completed (✓ on its chip, its words join "Completed"), or undo
function completeButtonHtml(set) {
  const done = (progress[currentMode().id] || {})[set.id] === 100;
  return `<button class="btn ghost list-complete" data-action="toggle-complete">${done ? 'Mark as not completed' : 'Mark as completed'}</button>`;
}

function toggleComplete() {
  const set = SETS[selection.index];
  const byMode = (progress[currentMode().id] ||= {});
  if (byMode[set.id] === 100) delete byMode[set.id];
  else byMode[set.id] = 100;
  store.set('progress', progress);
  renderChips();
  renderList();
}

// ---------- quiz ----------
function startQuiz(words, title, setIndex = null) {
  const mode = currentMode();
  const pool = wordsFor(words, mode);
  if (!pool.length) {
    quiz = null;
    $('stage').innerHTML = `<p class="empty muted">${selection.kind === 'completed'
      ? 'Finish a set with every word known to collect its words here.'
      : 'No words to practice here.'}</p>`;
    return;
  }
  quiz = {
    title,
    setIndex,
    mode,
    words: pool,
    queue: settings.shuffle ? shuffle(pool) : [...pool],
    results: new Map(),   // word id -> known (true) / not known (false); each word is asked once
    done: [],             // words already answered, most recent last (Kanji cards: back button)
    revealed: false,
    correct: false,
    typed: '',
    showFront: false,     // flipped back to the front after revealing
    summary: null,        // set when the round is finished
  };
  sessions.set(sessionKey(), quiz);
  renderQuizShell();
  updateQuiz();
}

function renderQuizShell() {
  const { mode } = quiz;
  // typing modes: answer input under the card, Check / Next right under it (always visible);
  // Kanji cards: no input, ✗ / ✓ at the bottom
  const answerRow = mode.flip ? '' : `
      <div class="answer-box">
        <div class="answer-row">
          <input id="answer" type="text" lang="${mode.input === 'kana' ? 'ja' : 'en'}"
            placeholder="${mode.input === 'kana' ? 'ひらがな' : 'Type romaji'}"
            autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go">
        </div>
        <button class="btn primary check-btn" id="go" data-action="submit">Check</button>
      </div>`;
  const actions = mode.flip ? `
      <div class="judge">
        <button class="verdict-icon back judge-btn" id="prevCard" data-action="prev-card" aria-label="Previous card" title="Previous card">${ICONS.back}</button>
        <button class="verdict-icon bad judge-btn" data-action="judge" data-known="0" aria-label="Don't know" title="Don't know">${ICONS.cross}</button>
        <button class="verdict-icon ok judge-btn" data-action="judge" data-known="1" aria-label="Know it" title="Know it">${ICONS.check}</button>
      </div>` : '';

  $('stage').innerHTML = `
    <div class="stage-sticky">
      <div class="bar" id="bar"></div>
      <div class="stage-head">
        <div class="stage-title muted">${modeSelectHtml()}</div>
        <div class="tools">
          <button class="link tool-link" data-action="restart">Restart</button>
          <button class="tool" data-action="list" aria-label="Word list" title="Word list">${ICONS.list}</button>
        </div>
      </div>
    </div>
    <div class="fc-wrap ${mode.flip ? 'flip-mode' : ''}" id="card">
      <div class="flashcard" data-action="flip" role="button" aria-label="Flip card">
        <div class="fc-inner">
          <div class="fc-face fc-front"><div class="fc-prompt" id="prompt" lang="ja"></div></div>
          <div class="fc-face fc-back" id="feedback"></div>
        </div>
      </div>
      ${answerRow}
    </div>
    ${actions ? `<div class="action-bar">${actions}</div>` : ''}`;
  if (mode.flip) return;

  // keep focus (and the phone keyboard) on the input when the button is tapped
  // (not the card: its text stays selectable)
  $('go').addEventListener('pointerdown', (e) => e.preventDefault());
  $('go').addEventListener('mousedown', (e) => e.preventDefault());

  const input = $('answer');
  // while the answer is shown the typed answer stays as it is (Go / Enter moves on)
  input.addEventListener('beforeinput', (e) => { if (quiz.revealed) e.preventDefault(); });
  input.addEventListener('focus', () => { if (quiz.revealed && !quiz.leaving) input.blur(); }); // not while the answer shows
  let composing = false;
  input.addEventListener('compositionstart', () => { composing = true; });
  input.addEventListener('compositionend', () => { composing = false; liveConvert(input); });
  input.addEventListener('input', (e) => { if (!composing && !e.isComposing) liveConvert(input); });
  input.addEventListener('keydown', (e) => {
    // keyCode 229 = Enter used to confirm an IME composition (Safari)
    if (e.key !== 'Enter' || e.isComposing || e.keyCode === 229) return;
    e.preventDefault();
    quiz.revealed ? nextWord() : submitAnswer();
  });
}

function liveConvert(input) {
  if (quiz.revealed || quiz.mode.input !== 'kana') return;
  const converted = toHiragana(input.value, { final: false });
  if (converted !== input.value) input.value = converted;
}

function updateQuiz() {
  const { mode } = quiz;
  const w = quiz.queue[0];

  const fill = $('bar').querySelector('.bar-fill');
  if (fill) fill.style.width = `${(quiz.results.size / quiz.words.length) * 100}%`; // animates
  else $('bar').innerHTML = progressHtml();

  const prompt = $('prompt');
  prompt.textContent = PROMPT[mode.id](w);
  fitPrompt(prompt);
  document.querySelector('.flashcard').classList.toggle('has-info', mode.flip && !!KANJI_INFO[w.kanji]);

  // typing modes, next word: the answer card slides out to the left and the new front card slides in
  // from the right (keyframes, so they run together; the faces then sit in their resting positions)
  const card = $('card');
  const nextCard = !quiz.revealed && !mode.flip && card.classList.contains('flipped');
  // Check (or tapping back and forth) animates with the transitions; a new word must not, since the
  // keyframes below do that, so transitions are switched off just for that switch
  if (nextCard) card.classList.add('instant');
  card.classList.toggle('flipped', quiz.revealed && !quiz.showFront);
  if (nextCard) { void card.offsetWidth; card.classList.remove('instant'); }
  if (nextCard) {
    card.classList.remove('next-card');
    void card.offsetWidth; // restart the animations
    card.classList.add('next-card');
    clearTimeout(quiz.slideTimer);
    quiz.slideTimer = setTimeout(() => {
      card.classList.remove('next-card');
      if (!quiz.revealed) $('feedback').innerHTML = '';
    }, 400);
  }
  // the answer content stays on the outgoing face until its slide-out is over
  if (quiz.revealed) $('feedback').innerHTML = feedbackHtml(w);
  else if (!nextCard) $('feedback').innerHTML = '';
  if (mode.flip) { $('prevCard').disabled = !quiz.done.length; return; }

  $('go').textContent = quiz.revealed ? 'Next' : 'Check';
  $('go').dataset.action = quiz.revealed ? 'next' : 'submit';
  const input = $('answer');
  // Check closes the phone keyboard (the answer is fully visible); Next opens it again
  // (nextWord() focuses the input during the tap, which iOS requires to open the keyboard)
  input.value = quiz.revealed ? quiz.typed : '';
  input.readOnly = quiz.revealed;
  if (quiz.revealed) {
    input.blur();
    // while typing, the phone keyboard makes Safari scroll the page up to keep the input visible, which
    // pushes the card under the sticky header; the practice screen fits on one screen, so go back to the
    // top once the keyboard is closing, and again after its closing animation
    const toTop = () => window.scrollTo(0, 0);
    requestAnimationFrame(() => {
      input.blur(); // in case the key / tap that triggered Check refocuses it
      toTop();
    });
    setTimeout(toTop, 350);
  } else if (document.activeElement !== input) input.focus({ preventScroll: true });
}

// Shrink long prompts so they stay on one line inside the card.
function fitPrompt(prompt) {
  const avail = $('card').clientWidth - 40;
  const cardHeight = document.querySelector('.flashcard').clientHeight;
  const em = [...prompt.textContent].length;
  // hiragana prompts are kept smaller than kanji ones
  const cap = quiz.mode.id === 'kana' ? 60 : 120;
  const max = Math.min(cap, window.innerWidth * 0.2, cardHeight * 0.6);
  prompt.style.fontSize = `${Math.max(24, Math.floor(Math.min(max, avail / em)))}px`;
}

// ✓ for a correct answer, ✗ for a wrong or empty one
function verdictIconHtml(correct) {
  const label = correct ? 'Correct' : 'Wrong';
  return `<span class="verdict-icon ${correct ? 'ok' : 'bad'}" role="img" aria-label="${label}" title="${label}">${correct ? ICONS.check : ICONS.cross}</span>`;
}

// Kanji cards, Basics: history + memory tip for the kanji, opens a bottom sheet. Part of the back
// face, so it turns into view together with the answer.
const infoLinkHtml = (w) => KANJI_INFO[w.kanji]
  ? '<button class="link kanji-info-link" data-action="kanji-info">About this kanji</button>' : '';

function feedbackHtml(w) {
  const kana = `<span lang="ja">${w.readings.map(esc).join(' / ')}</span>`;
  const romaji = w.readings.map((r) => esc(toRomaji(r))).join(' / ');
  const meaning = `<span class="r-meaning-serif">${esc(w.meaning)}</span>`;
  // Kanji cards: hiragana / big romaji / meaning.
  // Typing modes: small kanji on top, what you typed big in the middle, the other reading + meaning below.
  if (quiz.mode.flip) return `
    <div class="feedback">
      <div class="r-small" lang="ja">${kana}</div>
      <div class="r-romaji-big">${romaji}</div>
      <div class="r-small r-meaning-serif">${esc(w.meaning)}</div>
    </div>
    ${infoLinkHtml(w)}`;
  const typedKana = quiz.mode.input === 'kana';
  return `
    <div class="feedback">
      ${w.hasKanji ? `<div class="r-kanji-small" lang="ja">${esc(w.kanji)}</div>` : ''}
      <div class="r-big"><span ${typedKana ? 'lang="ja"' : ''}>${typedKana ? kana : romaji}</span>${verdictIconHtml(quiz.correct)}</div>
      <div class="r-answer">${typedKana ? `<span class="r-romaji-plain">${romaji}</span>` : kana}${meaning}</div>
    </div>`;
}

function judge(w, value, mode) {
  const raw = value.normalize('NFKC').trim().toLowerCase().replace(/\s+/g, '');
  if (!raw) return { ok: false, shown: '' };
  const kana = toHiragana(raw, { final: true });
  if (mode.input === 'romaji') {
    // also compare romaji directly, so "genin" works for げんいん (gen'in)
    const plain = raw.replace(/'/g, '');
    const ok = w.readings.some((r) => sameKana(r, kana) || toRomaji(r).replace(/'/g, '') === plain);
    return { ok, shown: raw };
  }
  return { ok: w.readings.some((r) => sameKana(r, kana)), shown: kana };
}

function submitAnswer() {
  if (!quiz || quiz.revealed) return;
  const w = quiz.queue[0];
  const input = $('answer');
  const { ok, shown } = judge(w, input.value, quiz.mode);
  input.value = shown;

  quiz.revealed = true;
  quiz.correct = ok;
  quiz.typed = shown;
  quiz.results.set(w.id, ok);
  updateQuiz();
}

function nextWord() {
  if (!quiz || !quiz.revealed) return;
  if (!quiz.mode.flip && quiz.queue.length > 1) {
    // focus right away, inside the tap — iOS only opens the keyboard for a focus during a user gesture
    quiz.leaving = true; // lets the focus through while the answer is still on screen
    const input = $('answer');
    input.readOnly = false;
    input.focus({ preventScroll: true });
    quiz.leaving = false;
  }
  advance();
}

function advance() {
  quiz.done.push(quiz.queue.shift());
  quiz.revealed = false;
  quiz.typed = '';
  quiz.showFront = false;
  if (!quiz.queue.length) finishQuiz();
  else updateQuiz();
}

// Kanji cards: flip without typing; the result comes from the ✗ / ✓ buttons
function revealCard() {
  if (!quiz || quiz.revealed) return;
  quiz.revealed = true;
  quiz.correct = null; // not judged yet
  quiz.typed = '';
  updateQuiz();
}

function judgeCard(known) {
  if (!quiz) return; // works on either side of the card
  quiz.results.set(quiz.queue[0].id, known);
  // the next card appears front side up without flipping back
  $('card').classList.add('instant');
  advance();
  void $('card').offsetWidth;
  $('card').classList.remove('instant');
}

// Kanji cards: go back one card (front side up); its result is cleared so it can be judged again
function previousCard() {
  if (!quiz?.done.length) return;
  const w = quiz.done.pop();
  quiz.results.delete(w.id);
  quiz.queue.unshift(w);
  quiz.revealed = false;
  quiz.showFront = false;
  $('card').classList.add('instant');
  updateQuiz();
  void $('card').offsetWidth;
  $('card').classList.remove('instant');
}

// ---------- kanji info bottom sheet ----------
function openKanjiInfo(w) {
  const info = KANJI_INFO[w.kanji];
  if (!info) return;
  closeSheet();
  document.body.insertAdjacentHTML('beforeend', `
    <div class="sheet-backdrop" id="sheetBackdrop" data-action="close-sheet"></div>
    <div class="sheet" id="sheet" role="dialog" aria-modal="true" aria-labelledby="sheetKanji">
      <div class="sheet-head">
        <span class="sheet-kanji" id="sheetKanji" lang="ja">${esc(w.kanji)}</span>
        <button class="tool sheet-close" data-action="close-sheet" aria-label="Close">${ICONS.close}</button>
      </div>
      <h3>Origin</h3>
      <p>${esc(info.origin)}</p>
      <h3>How to remember</h3>
      <p>${esc(info.tip)}</p>
    </div>`);
  // the sheet lives outside #app, so wire its clicks here
  for (const el of document.querySelectorAll('#sheet [data-action="close-sheet"], #sheetBackdrop')) {
    el.addEventListener('click', closeSheet);
  }
  requestAnimationFrame(() => document.body.classList.add('sheet-open'));
}

function closeSheet() {
  if (!$('sheet')) return;
  document.body.classList.remove('sheet-open');
  const sheet = $('sheet'), backdrop = $('sheetBackdrop');
  setTimeout(() => { sheet.remove(); backdrop.remove(); }, 250);
}

function finishQuiz() {
  const { mode } = quiz;
  const total = quiz.words.length;
  const right = [...quiz.results.values()].filter(Boolean).length;
  const score = Math.round((right / total) * 100);

  if (quiz.setIndex != null) {
    const byMode = (progress[mode.id] ||= {});
    const setId = SETS[quiz.setIndex].id;
    byMode[setId] = Math.max(byMode[setId] ?? 0, score);
    store.set('progress', progress);
  }

  quiz.missed = quiz.words.filter((w) => quiz.results.get(w.id) === false);
  quiz.summary = { missed: quiz.missed };
  renderChips();
  renderResults(quiz.summary);
}

function renderResults({ missed }) {
  const hasNext = selection.kind === 'set' && selection.index < SETS.length - 1;
  // every word of the round, not-known ones first
  const words = [...missed, ...quiz.words.filter((w) => quiz.results.get(w.id))];
  $('stage').innerHTML = `
    <div class="results">
      <div class="result-actions">
        <button class="btn primary" data-action="restart">Restart</button>
        ${missed.length ? `<button class="btn ghost" data-action="retry-missed">Practice not known (${missed.length})</button>` : ''}
        ${hasNext ? `<button class="btn ghost" data-action="select-set" data-set="${selection.index + 1}">Next set →</button>` : ''}
      </div>
      <ul class="word-list">
        ${words.map((w) => {
          const known = quiz.results.get(w.id);
          return `
          <li>
            ${wordRowHtml(w)}
            <span class="verdict-icon wl-mark ${known ? 'ok' : 'bad'}" role="img" aria-label="${known ? 'Known' : 'Not known'}">${known ? ICONS.check : ICONS.cross}</span>
          </li>`;
        }).join('')}
      </ul>
    </div>`;
}

// ---------- events ----------
app.addEventListener('change', (e) => {
  if (e.target.id !== 'modeSelect' || e.target.value === settings.mode) return;
  settings.mode = e.target.value;
  store.set('settings', settings);
  // Completed exists only in Type hiragana, Random 50 only in Type romaji
  if ((selection.kind === 'completed' && settings.mode !== 'hiragana') ||
      (selection.kind === 'random' && settings.mode !== 'kana')) {
    selection = { kind: 'set', index: savedSetIndex() };
  }
  renderChips();
  openPractice();
});

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  switch (el.dataset.action) {
    case 'select-set': select({ kind: 'set', index: Number(el.dataset.set) }); break;
    case 'select-random': select({ kind: 'random' }); break;
    case 'select-completed': select({ kind: 'completed' }); break;
    case 'toggle-complete': toggleComplete(); break;
    case 'restart': startPractice(); break;
    case 'list': renderList(); break;
    case 'resume': renderQuizShell(); updateQuiz(); break;
    case 'submit': submitAnswer(); break;
    case 'next': nextWord(); break;
    case 'flip':
      if (e.target.closest('.kanji-info-link')) break; // the info link sits on the card's back face
      // only Kanji cards flip by tapping; typing modes use Check / Go
      if (!quiz.mode.flip || String(window.getSelection())) break; // (or finishing a text selection)
      if (!quiz.revealed) revealCard();
      else { quiz.showFront = !quiz.showFront; updateQuiz(); }
      break;
    case 'judge': judgeCard(el.dataset.known === '1'); break;
    case 'prev-card': previousCard(); break;
    case 'kanji-info': openKanjiInfo(quiz.queue[0]); break;
    case 'close-sheet': closeSheet(); break;
    case 'retry-missed': startQuiz(quiz.missed, `${quiz.title} · not known`); break;
  }
});

document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeSheet(); });

// Kanji cards on a computer: Space / Enter flips, → know it, ← don't know
document.addEventListener('keydown', (e) => {
  if (!quiz?.mode.flip || quiz.summary || !$('card') || e.metaKey || e.ctrlKey) return;
  if (e.target.closest?.('input, select')) return;
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (!quiz.revealed) revealCard();
  } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    judgeCard(e.key === 'ArrowRight');
  }
});

// typing modes: Enter → next word while the answer is shown (the input is not focused then)
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.defaultPrevented || e.isComposing || !quiz?.revealed || quiz.mode.flip) return;
  if (e.target.closest?.('button, a, input')) return; // let focused controls handle their own Enter
  e.preventDefault();
  nextWord();
});

renderShell();

// the progress row sticks right under the top bar, so it needs the bar's height
const topBar = document.querySelector('.top-bar');
new ResizeObserver(() => {
  document.documentElement.style.setProperty('--topbar-h', `${topBar.offsetHeight}px`);
}).observe(topBar);
renderChips();
startPractice();
