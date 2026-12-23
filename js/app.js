import { SETS, GROUPS } from './words.js';
import { toHiragana, toRomaji, sameKana } from './kana.js';

const MODES = [
  { id: 'kana', short: 'あ → a', label: 'Type romaji', input: 'romaji' },
  { id: 'romaji', short: 'a → あ', label: 'Type hiragana', input: 'kana' },
  // flip first and swipe right / left for know / don't know; "Type it" switches a card to typing
  { id: 'kanji', short: '漢 ⇄ あ', label: 'Kanji cards', input: 'kana', needsKanji: true, swipe: true },
];

// same size and stroke so the list and close icons look alike
const svg = (paths) =>
  `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
const ICONS = {
  list: svg('<path d="M4 7h16M4 12h16M4 17h16"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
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
if (settings.mode === 'cards') settings.mode = 'kanji'; // flashcards were merged into the kanji mode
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

let selection = { kind: 'set', index: savedSetIndex() }; // or { kind: 'random' }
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

  let html = '';
  GROUPS.forEach((g, gi) => {
    if (gi > 0) html += '<span class="chip-divider" aria-hidden="true"></span>';
    SETS.forEach((s, i) => {
      if (s.group !== g.id) return;
      const score = best[s.id];
      const mark = score === 100 ? '<span class="chip-done">✓</span>' : '';
      html += chip(
        selection.kind === 'set' && selection.index === i,
        `data-action="select-set" data-set="${i}"`,
        `${esc(s.name)}${mark}`,
      );
    });
  });
  html += '<span class="chip-divider" aria-hidden="true"></span>';
  html += chip(selection.kind === 'random', 'data-action="select-random"', 'Random 20');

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
  if (quiz.summary) renderResults(quiz.summary);
  else { renderQuizShell(); updateQuiz(); }
}

function startPractice() {
  const mode = currentMode();
  if (selection.kind === 'set') {
    const s = SETS[selection.index];
    startQuiz(s.words, s.name, selection.index);
  } else {
    startQuiz(shuffle(wordsFor(ALL_WORDS, mode)).slice(0, 20), 'Random 20');
  }
}

// Progress through the round: answered words / all words.
function progressHtml() {
  return `<div class="bar-fill" style="width: ${(quiz.results.size / quiz.words.length) * 100}%"></div>`;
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
          <span class="wl-kanji" lang="ja">${esc(w.kanji)}</span>
          <span class="wl-text">
            <span class="wl-read"><span lang="ja">${w.readings.map(esc).join(' / ')}</span>
              <span class="muted">${w.readings.map((r) => esc(toRomaji(r))).join(' / ')}</span></span>
            <span class="wl-meaning">${esc(w.meaning)}</span>
          </span>
        </li>`).join('')}
    </ul>`;
}

// ---------- quiz ----------
function startQuiz(words, title, setIndex = null) {
  const mode = currentMode();
  const pool = wordsFor(words, mode);
  if (!pool.length) {
    quiz = null;
    $('stage').innerHTML = `<p class="empty muted">No words to practice here.</p>`;
    return;
  }
  quiz = {
    title,
    setIndex,
    mode,
    words: pool,
    queue: settings.shuffle ? shuffle(pool) : [...pool],
    results: new Map(),   // word id -> known (true) / not known (false); each word is asked once
    revealed: false,
    correct: false,
    typed: '',
    showFront: false,     // card mode: flipped back to the kanji after revealing
    typing: !mode.swipe,  // swipe mode: false until "Type it" is tapped for the current card
    summary: null,        // set when the round is finished
  };
  sessions.set(sessionKey(), quiz);
  renderQuizShell();
  updateQuiz();
}

function renderQuizShell() {
  const { mode } = quiz;
  const answerRow = `
        <div class="answer-row">
          <input id="answer" type="text" lang="${mode.input === 'kana' ? 'ja' : 'en'}"
            placeholder="${mode.input === 'kana' ? 'ひらがな' : 'romaji'}"
            autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go">
        </div>`;

  // every mode is a flashcard: the prompt on the front, the answer on the back
  const body = `
      <div class="fc-wrap" id="card">
        <div class="flashcard" data-action="flip" role="button" aria-label="Flip card">
          <div class="fc-inner">
            <div class="fc-face fc-front">
              <div class="fc-prompt ${mode.id === 'romaji' ? 'latin' : ''}" id="prompt"></div>
            </div>
            <div class="fc-face fc-back" id="feedback"></div>
          </div>
        </div>
        <div id="typeArea">${answerRow}</div>
        ${mode.swipe ? `
        <div class="swipe-area" id="swipeArea">
          <button class="link" id="typeIt" data-action="type-it">Type it</button>
          <p class="swipe-hint muted" id="swipeHint">Swipe → know it · ← don't know</p>
        </div>` : ''}
      </div>`;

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
    ${body}
    <div class="action-bar">
      <button class="btn primary" id="go" data-action="submit">Check</button>
      ${mode.swipe ? `
      <div class="judge" id="judge">
        <button class="btn ghost" data-action="judge" data-known="0">Don't know</button>
        <button class="btn ghost" data-action="judge" data-known="1">Know it</button>
      </div>` : ''}
    </div>`;

  // keep focus (and the phone keyboard) on the input when the button is tapped
  const go = $('go');
  go.addEventListener('pointerdown', (e) => e.preventDefault());
  // tapping the card shouldn't take focus from the input either
  document.querySelector('.flashcard').addEventListener('pointerdown', (e) => e.preventDefault());
  go.addEventListener('mousedown', (e) => e.preventDefault());

  if (mode.swipe) attachSwipe(document.querySelector('.flashcard'));

  const input = $('answer');
  // while the answer is shown the typed answer stays as it is (Go / Enter moves on)
  input.addEventListener('beforeinput', (e) => { if (quiz.revealed) e.preventDefault(); });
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
  const total = quiz.words.length;

  const fill = $('bar').querySelector('.bar-fill');
  if (fill) fill.style.width = `${(quiz.results.size / total) * 100}%`; // animates
  else $('bar').innerHTML = progressHtml();

  const prompt = $('prompt');
  prompt.textContent = { kana: w.kana, romaji: romajiOf(w), kanji: w.kanji }[mode.id];
  prompt.lang = mode.id === 'romaji' ? 'en' : 'ja';
  fitPrompt(prompt);

  const input = $('answer');
  const card = $('card');
  card.classList.toggle('ok', quiz.revealed && quiz.correct);
  card.classList.toggle('bad', quiz.revealed && quiz.correct === false);
  card.classList.toggle('flipped', quiz.revealed && !quiz.showFront);
  $('go').textContent = quiz.revealed ? 'Next' : 'Check';
  $('go').dataset.action = quiz.revealed ? 'next' : 'submit';
  $('feedback').innerHTML = quiz.revealed ? feedbackHtml(w) : '';

  // swipe mode: until "Type it", there's no input — tap flips, then swipe (or the buttons) to judge
  const swiping = mode.swipe && !quiz.typing;
  $('typeArea').hidden = swiping;
  if (mode.swipe) {
    $('swipeArea').hidden = !swiping;
    $('typeIt').hidden = quiz.revealed;
    $('swipeHint').hidden = !quiz.revealed;
    $('judge').hidden = !(swiping && quiz.revealed);
    $('go').hidden = swiping;
    card.classList.toggle('swipeable', swiping && quiz.revealed);
  }
  if (swiping) { input.blur(); return; }

  // after Check the input loses focus, so the phone keyboard closes and the answer side is fully
  // visible; Next focuses it again
  if (quiz.revealed) {
    input.value = quiz.typed;
    input.blur();
  } else {
    input.value = '';
    // no preventScroll: if Safari's keyboard / address bar would cover the input, let it nudge the page
    if (document.activeElement !== input) input.focus();
  }
}

// Shrink long prompts so they stay on one line inside the card.
function fitPrompt(prompt) {
  const avail = $('card').clientWidth - 40;
  const text = prompt.textContent;
  const em = prompt.classList.contains('latin') ? text.length * 0.6 : [...text].length;
  const cardHeight = document.querySelector('.flashcard').clientHeight;
  // hiragana prompts are kept smaller than kanji / romaji ones
  const cap = quiz.mode.id === 'kana' ? 60 : 120;
  const max = Math.min(cap, window.innerWidth * 0.2, cardHeight * 0.6);
  prompt.style.fontSize = `${Math.max(24, Math.floor(Math.min(max, avail / em)))}px`;
}

function feedbackHtml(w) {
  const state = quiz.correct === null ? null : quiz.correct ? 'ok' : quiz.typed ? 'bad' : 'skip';
  const icon = { ok: '✓', bad: '✗', skip: '?' }[state];
  const label = { ok: 'Known', bad: 'Not known', skip: 'Skipped' }[state];
  const kana = w.readings.map(esc).join(' / ');
  const romaji = w.readings.map((r) => esc(toRomaji(r))).join(' / ');
  return `
    <div class="feedback">
      ${state ? `<span class="verdict-icon ${state}" role="img" aria-label="${label}" title="${label}">${icon}</span>` : ''}
      ${w.hasKanji ? `
        <div class="r-top">
          <span class="r-kanji" lang="ja">${esc(w.kanji)}</span>
          <span class="r-romaji">${romaji}</span>
        </div>
        <div class="r-answer"><span lang="ja">${kana}</span><span class="r-meaning">${esc(w.meaning)}</span></div>` : `
        <div class="r-answer">
          <span lang="ja">${kana}</span><span class="r-romaji">${romaji}</span><span class="r-meaning">${esc(w.meaning)}</span>
        </div>`}
      ${w.hasKanji ? '' : '<div class="r-note muted">usually written in kana only</div>'}
      ${w.readings.length > 1 ? '<p class="muted small">Any of the readings is accepted.</p>' : ''}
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
  quiz.queue.shift();
  quiz.revealed = false;
  quiz.typed = '';
  quiz.showFront = false;
  quiz.typing = !quiz.mode.swipe;
  if (!quiz.queue.length) finishQuiz();
  else updateQuiz();
}

// swipe mode: flip without typing; the result comes from the swipe / buttons
function revealCard() {
  if (!quiz || quiz.revealed) return;
  quiz.revealed = true;
  quiz.correct = null; // not judged yet
  quiz.typed = '';
  updateQuiz();
}

function judgeCard(known) {
  if (!quiz || !quiz.revealed || quiz.typing) return;
  const card = document.querySelector('.flashcard');
  quiz.results.set(quiz.queue[0].id, known);
  // fly off in the swipe direction, then show the next card
  card.style.transition = 'transform 0.25s ease-in, opacity 0.25s ease-in';
  card.style.transform = `translateX(${known ? 120 : -120}%) rotate(${known ? 12 : -12}deg)`;
  card.style.opacity = '0';
  setTimeout(() => {
    card.style.transition = 'none';
    card.style.transform = '';
    card.style.opacity = '';
    card.classList.remove('to-know', 'to-skip');
    $('card').classList.add('instant'); // the next card appears front side up without flipping back
    nextWord();
    void card.offsetWidth;
    $('card').classList.remove('instant');
    card.style.transition = '';
  }, 250);
}

// drag the card sideways; past the threshold it counts as know (right) / don't know (left)
function attachSwipe(card) {
  let startX = 0, startY = 0, dx = 0, dragging = false;
  card.addEventListener('pointerdown', (e) => {
    if (!quiz.revealed || quiz.typing) return;
    dragging = true; dx = 0;
    startX = e.clientX; startY = e.clientY;
    card.setPointerCapture(e.pointerId);
    card.style.transition = 'none';
  });
  card.addEventListener('pointermove', (e) => {
    if (!dragging) return;
    dx = e.clientX - startX;
    if (Math.abs(dx) < Math.abs(e.clientY - startY) && Math.abs(dx) < 10) return; // vertical move
    if (Math.abs(dx) > 6) quiz.swipeMoved = true;
    card.style.transform = `translateX(${dx}px) rotate(${dx / 20}deg)`;
    card.classList.toggle('to-know', dx > 40);
    card.classList.toggle('to-skip', dx < -40);
  });
  const end = () => {
    if (!dragging) return;
    dragging = false;
    const threshold = Math.min(110, card.offsetWidth * 0.28);
    if (Math.abs(dx) > threshold) { judgeCard(dx > 0); return; }
    card.style.transition = 'transform 0.2s ease';
    card.style.transform = '';
    card.classList.remove('to-know', 'to-skip');
  };
  card.addEventListener('pointerup', end);
  card.addEventListener('pointercancel', end);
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
  quiz.summary = { score, right, total, missed: quiz.missed };
  renderChips();
  renderResults(quiz.summary);
}

function renderResults({ score, right, total, missed }) {
  const hasNext = selection.kind === 'set' && selection.index < SETS.length - 1;
  $('stage').innerHTML = `
    <div class="results">
      <p class="muted">${esc(quiz.title)} · ${quiz.mode.label}</p>
      <div class="score ${score === 100 ? 'perfect' : ''}">${score}%</div>
      <div class="tally">
        <span class="tally-ok"><strong>${right}</strong> known</span>
        <span class="tally-bad"><strong>${total - right}</strong> not known</span>
      </div>

      <div class="result-actions">
        <button class="btn primary" data-action="restart">Restart</button>
        ${missed.length ? `<button class="btn ghost" data-action="retry-missed">Practice not known (${missed.length})</button>` : ''}
        ${hasNext ? `<button class="btn ghost" data-action="select-set" data-set="${selection.index + 1}">Next set →</button>` : ''}
      </div>

      ${missed.length ? `
        <h2>Not known</h2>
        <ul class="word-list">
          ${missed.map((w) => `
            <li>
              <span class="wl-kanji" lang="ja">${esc(w.kanji)}</span>
              <span class="wl-text">
                <span class="wl-read"><span lang="ja">${esc(w.kana)}</span> <span class="muted">${esc(romajiOf(w))}</span></span>
                <span class="wl-meaning">${esc(w.meaning)}</span>
              </span>
            </li>`).join('')}
        </ul>` : '<p class="big-emoji">🎉</p>'}

      <p class="foot muted">Progress is saved in this browser. <button class="link" data-action="reset">Reset progress</button></p>
    </div>`;
}

// ---------- events ----------
app.addEventListener('change', (e) => {
  if (e.target.id !== 'modeSelect' || e.target.value === settings.mode) return;
  settings.mode = e.target.value;
  store.set('settings', settings);
  renderChips();
  openPractice();
});

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  switch (el.dataset.action) {
    case 'select-set': select({ kind: 'set', index: Number(el.dataset.set) }); break;
    case 'select-random': select({ kind: 'random' }); break;
    case 'restart': startPractice(); break;
    case 'list': renderList(); break;
    case 'resume': renderQuizShell(); updateQuiz(); break;
    case 'submit': submitAnswer(); break;
    case 'next': nextWord(); break;
    case 'flip':
      if (quiz.swipeMoved) { quiz.swipeMoved = false; break; } // the end of a drag, not a tap
      if (!quiz.revealed && quiz.mode.swipe && !quiz.typing) revealCard();
      // before answering: check whatever is typed (empty = "I don't know"); after: flip back and forth
      else if (!quiz.revealed) submitAnswer();
      else { quiz.showFront = !quiz.showFront; updateQuiz(); }
      break;
    case 'type-it':
      quiz.typing = true;
      updateQuiz();
      break;
    case 'judge': judgeCard(el.dataset.known === '1'); break;
    case 'retry-missed': startQuiz(quiz.missed, `${quiz.title} · not known`); break;
    case 'reset':
      if (confirm('Reset all scores?')) {
        localStorage.removeItem('jw.progress');
        for (const k of Object.keys(progress)) delete progress[k];
        renderChips();
      }
      break;
  }
});

// swipe mode on a computer: Space / Enter flips, → know it, ← don't know
document.addEventListener('keydown', (e) => {
  if (!quiz?.mode.swipe || quiz.typing || quiz.summary || !$('card') || e.metaKey || e.ctrlKey) return;
  if (e.target.closest?.('input, select')) return;
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    if (!quiz.revealed) revealCard();
  } else if (quiz.revealed && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
    e.preventDefault();
    judgeCard(e.key === 'ArrowRight');
  }
});

// Enter → next word while the answer is shown (the input is not focused then)
document.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.defaultPrevented || e.isComposing || !quiz?.revealed) return;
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
