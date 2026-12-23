# 日本語 words

Practice 717 common Japanese words: 7 "Basics" sets where every word is a single kanji, then 35 themed sets of 20.

Modes:
1. **Hiragana → Romaji**: see hiragana, type romaji, then see the kanji and meaning.
2. **Romaji → Hiragana**: see romaji, type hiragana, then see the kanji and meaning.
3. **Kanji cards**: a flashcard with kanji on the front. Type the reading in hiragana, or just tap to flip. The back shows the hiragana and meaning, and cards you didn't know come back later.

Plain HTML/CSS/JS, no build step. Progress is saved in the browser's localStorage.

## Run locally

```
node dev-server.mjs
```
Then open http://localhost:8000. The page refreshes by itself when you save a file; CSS changes apply without a reload. Opening `index.html` directly from disk won't work, because the browser blocks JS modules on `file://`.

## Deploy
1. Create a private GitHub repo and upload `index.html`, `style.css`, `README.md` and the `js/` folder. `tests/` and `dev-server.mjs` are only for local use.
2. In Vercel: **Add New → Project → Import** the repo, keep Framework Preset = **Other**, then **Deploy**.

## Editing words
Words live in `js/words.js`, one per line as `kanji|hiragana|meaning`.
Run `node tests/check.mjs` to check the list.
