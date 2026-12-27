# mlbox

**The browser workbench for LLM tokenizers, training intuition, and API pricing.**
Four tools, one static page, zero dependencies — every number measured in your own browser, none remembered from a blog post.

<p>
  <a href="https://github.com/mohittt-vermaa/mlbox/actions/workflows/ci.yml"><img src="https://github.com/mohittt-vermaa/mlbox/actions/workflows/ci.yml/badge.svg" alt="CI status"></a>
  <img src="https://img.shields.io/badge/license-MIT-green.svg" alt="MIT license">
  <img src="https://img.shields.io/badge/build-no%20build%20step-blue.svg" alt="no build step">
  <img src="https://img.shields.io/badge/runtime%20deps-0-blue.svg" alt="zero runtime dependencies">
  <img src="https://img.shields.io/badge/tokenizers-exact%20match%20vs%20Rust-orange.svg" alt="tokenizers verified token-for-token against the upstream Rust implementations">
  <img src="https://img.shields.io/badge/tests-218,877%20tokens%20%2B%20e2e%20browser-blueviolet.svg" alt="tested">
</p>

**Live: <https://mohittt-vermaa.github.io/mlbox/>** — no install, no API key, no GPU, no backend. Your text never leaves your machine.

> ⭐ **If mlbox is useful to you, star the repo** — it's the single best way to help other people find it. [→ github.com/mohittt-vermaa/mlbox](https://github.com/mohittt-vermaa/mlbox)

---

## What's inside

| Tool | What it does |
|---|---|
| 🧮 **Tokenizer lens** | Paste any text. Watch 7 real LLM tokenizers cut it up, token by token — counts, $/million chars, a language cost matrix, a **boundary diff between any two tokenizers**, and a shareable link that freezes the whole comparison. |
| 🕹️ **Micro playground** | A neural net with hand-written backprop training live on canvas. Watch gradient descent solve XOR — and honestly get stuck in the spiral. |
| 🐢 **No-GPU recipes** | 12 curated ML projects that genuinely finish on a laptop or a free Colab session, each with its one gotcha spelled out. |
| 💸 **LLM price bench** | 13 current models from 5 providers, transcribed from each provider's own pricing page (with per-row source links), a workload calculator, and a **real-prompt estimator** that tokenizes the prompt you actually ship. |

## The number that motivates all of this

Paste *"नमस्ते दुनिया"* ("hello world" in Hindi — 13 characters) and the tokenizers disagree:

| Tokenizer | Tokens | chars/token |
|---|---:|---:|
| o200k (GPT-4o / 4.1 / 5) | **5** | 2.60 |
| DeepSeek V3 | 7 | 1.86 |
| Llama 3.1 | 9 | 1.44 |
| cl100k (GPT-3.5 / 4) | **13** | 1.00 |
| Mistral 7B | 14 | 0.93 |

Same two words, nearly **3× the bill** depending on which tokenizer sits in front. A full Hindi
paragraph is starker: 176 characters → 185 tokens on cl100k but 64 on o200k — almost one token
per character versus ~0.19 for English. Token choice is a cost multiplier and a context-window
multiplier, and almost nobody looks at it. Now you can, in one link.

<p align="center">
  <img src="docs/screenshot-tokenizer.png" width="760" alt="Tokenizer lens comparing models on Hindi text">
</p>

<details>
<summary><b>More screenshots</b> — playground &amp; price bench</summary>
<p align="center">
  <img src="docs/screenshot-playground.png" width="760" alt="Micro playground training a neural net on canvas">
  <br>
  <img src="docs/screenshot-prices.png" width="760" alt="LLM price bench with workload calculator">
</p>
</details>

---

## New in v0.2.0

- **An Android app.** Grab `mlbox-v0.2.0-lite-universal.apk` from
  [Releases](https://github.com/mohittt-vermaa/mlbox/releases), open it, allow installs from that
  source — a 9.7 MB offline package, no Play Store, no account. It is the same static site in a
  `WebView`, minus the Playground tab and with one tokenizer loaded on a cold start instead of
  two (see [The Android build](#the-android-build)).
- **A desktop app.** Grab `mlbox-v0.2.0-win32-x64.zip` from
  [Releases](https://github.com/mohittt-vermaa/mlbox/releases), unzip it, double-click
  `mlbox.exe` — all four tools, offline, no browser tab needed. Build it yourself with
  `npm run build:exe` (Windows) or `node scripts/build-desktop.mjs linux|darwin`.
- **Your session is remembered.** Text, selected tokenizers, diff pair, calculator inputs,
  estimator prompt, recipe filter and the tab you were on all persist in `localStorage`, so
  closing the app (or the tab) and coming back restores your working state. A share link still
  wins when you open one.
- **Prompt-cache pricing in the calculator.** Set the share of input tokens served from cache
  and every row is repriced with that provider's own cached-input rate; rows without one stay
  at full price rather than being given an invented discount.

## From v0.1.0

- **Tokenizer boundary diff.** Pick any two models: the same text is rendered with every token
  start marked, and positions where only one model splits are highlighted — the exact places
  where your bill and your context window diverge.
- **Shareable comparisons.** One click encodes your text, model selection, and view into the URL
  (`#tab=tokenizer&data=…`). Send the link; the recipient sees your exact comparison.
- **Real-prompt cost estimator.** Paste the system prompt you actually ship, set requests/month
  and average output tokens, and every model is priced with a **measured** input-token count
  (each model priced with its own tokenizer where we ship one; remaining rows are labelled
  *(est.)* rather than pretending).
- **Shareable state across tabs** — the hash scheme (`#tab=…`) makes any tab deep-linkable.

## The tokenizer engine is verified, not approximate

`js/tokenizer.js` re-implements both BPE families — tiktoken's rank-merge BPE and Hugging Face's
byte-level / metaspace BPE, including added tokens, byte-fallback, and preprocessing — in ~550
lines of dependency-free JavaScript. `npm test` asserts it **token-for-token against the upstream
Rust implementations** (`tiktoken` 0.14, HF `tokenizers` 0.23) over a 1,251-string multilingual
corpus:

```
  PASS  gemma3    1251 strings   27,557 tokens
  PASS  o200k     1251 strings   28,626 tokens
  PASS  qwen25    1251 strings   28,358 tokens
  PASS  llama3    1251 strings   31,434 tokens
  PASS  deepseek  1251 strings   29,394 tokens
  PASS  cl100k    1251 strings   36,394 tokens
  PASS  mistral   1251 strings   37,114 tokens

  ✓ 218,877 tokens, exact match on all seven models, zero dropped characters
```

The playground is asserted too: `npm run test:playground` fails unless the MLP actually converges
on every bundled dataset (and *fails to* converge where it should, e.g. one hidden unit on the spiral).
`npm run test:browser` drives the served site in headless Chrome — 22 end-to-end checks,
including the diff view, share-link round-trip, and zero console errors.

## Run it on any device

There is nothing to compile. Any of these gets you a running mlbox in under a minute — pick whatever your machine already has.

| You have… | Do this | Works on |
|---|---|---|
| Windows (or macOS/Linux desktop) | Download the zip from [Releases](https://github.com/mohittt-vermaa/mlbox/releases), unzip, run `mlbox.exe` | Windows 10/11 x64 — other platforms: `node scripts/build-desktop.mjs linux\|darwin` |
| An Android phone | Download `mlbox-v0.2.0-lite-universal.apk` from [Releases](https://github.com/mohittt-vermaa/mlbox/releases) and open it (allow that one source) | Android 8.0+ (API 26), works fully offline |
| Nothing to install | Open <https://mohittt-vermaa.github.io/mlbox/> | every device with a browser |
| Python 3 (macOS, most Linux) | `git clone https://github.com/mohittt-vermaa/mlbox && cd mlbox && python3 -m http.server 8000` → open `http://localhost:8000` | macOS · Linux · Windows (with Python) |
| Python 2 | `python -m SimpleHTTPServer 8000` | older systems |
| Node.js | `git clone https://github.com/mohittt-vermaa/mlbox && cd mlbox && npm run serve:node` | any OS |
| PHP | `git clone https://github.com/mohittt-vermaa/mlbox && cd mlbox && php -S localhost:8000` | any OS |
| Docker | `git clone https://github.com/mohittt-vermaa/mlbox && cd mlbox && docker run --rm -p 8000:80 -v "$PWD:/usr/share/nginx/html:ro" nginx:alpine` | any OS with Docker |
| Ruby | `cd mlbox && ruby -run -e httpd . -p 8000` | macOS / Linux |
| Just the files | `git clone …` and double-click `index.html`* | Windows · macOS · Linux |
| A phone / tablet | Open the live link → browser menu → **Add to Home Screen** | iOS · Android |

\* Opening `index.html` directly (`file://`) works for the playground, recipes and prices tabs.
The tokenizer tabs load vocabulary JSON, which browsers block over `file://` — use any of the
one-liners above instead.

**Windows (PowerShell) in full, copy-paste:**

```powershell
git clone https://github.com/mohittt-vermaa/mlbox
cd mlbox
python -m http.server 8000     # or: npm run serve:node
start http://localhost:8000
```

**macOS / Linux (terminal), copy-paste:**

```bash
git clone https://github.com/mohittt-vermaa/mlbox
cd mlbox
python3 -m http.server 8000    # or: npm run serve:node
open http://localhost:8000     # Linux: xdg-open http://localhost:8000
```

Want it on your own URL instead of localhost? Push your fork to GitHub and enable **Pages**
(it's a plain static site; `.nojekyll` is included) — or drop the folder on Netlify/Vercel/S3.
There is no build step anywhere. The live site deploys exactly that way, straight from the
repo; [`tools/deploy-pages.yml`](tools/deploy-pages.yml) is an *inactive* template for
Actions-based deploys, with the safe activation steps in its header — don't move it into
`.github/workflows/` without switching the Pages source first, or the two deployments race.

## Architecture

```
index.html          single-page shell, 4 tabs
css/styles.css      dark UI, no framework
js/lib.js           tiny DOM/chart helpers, no chart library, + the localStorage store
js/tokenizer.js     the BPE engine (tiktoken + byte-level + metaspace, added tokens, offsets)
js/*-tab.js         one module per tab; lazy-mounted on first visit
data/models.json    manifest (which tokenizers exist, vocab file per model)
data/tok/*.json     vocab bundles, loaded on demand and cached (~24 MB total)
data/pricing.json   13 models, per-row source URL + check date
data/recipes.json   the no-GPU project list
electron/           desktop shell: loopback static server + one window
scripts/serve.mjs           zero-dependency dev server (reuses the desktop shell's)
scripts/check.mjs           repo gate: syntax, zero runtime deps, data integrity
scripts/build-desktop.mjs   packages the Windows/Linux/macOS desktop build
.github/workflows/ci.yml    check + test on Node 22/24, no install step
android/            the Android app: manifest, one WebView Activity, theme, signing key
scripts/build-apk.mjs       aapt2 + javac + d8 + apksigner (no Gradle) → dist/*.apk
tests/              engine-vs-Rust, convergence, full browser e2e
tools/              python scripts to regenerate all data from primary sources
```

### The desktop build

```bash
npm run build:exe        # → dist/mlbox-v0.2.0-win32-x64.zip + SHA256SUMS.txt
```

The script stages the app files and unpacks the **official prebuilt Electron runtime** over
them, so a Windows `.exe` can be built on Linux or macOS with no wine, no Windows SDK and no
cross-compiler. The entry point is a real `PE32+ (GUI) x86-64` executable named `mlbox.exe`;
the shell (`electron/main.cjs`) serves the folder over loopback HTTP and opens one window —
that is the whole desktop app. The same static files run on GitHub Pages, so the two builds
cannot drift apart.

### The Android build

```bash
bash .sdk/setup.sh      # once: JDK 17 + Android SDK into ./.sdk — no root, ~950 MB
npm run build:apk       # → dist/mlbox-v0.2.0-lite-universal.apk + SHA256SUMS.txt
```

No Gradle and no Android Studio: `scripts/build-apk.mjs` links the manifest, resources and
assets with `aapt2`, compiles the single `Activity` with `javac`, converts it with `d8`, then
`zipalign`s and `signs` with `apksigner`. The result is `com.mlbox.app`, minSdk 26, 9.7 MB,
pure Java + web assets (no native code), and it verifies with `apksigner verify`.

The app is one `WebView` (`android/src/com/mlbox/app/MainActivity.java`) that answers every
request for `https://mlbox.app/` out of its own assets through `shouldInterceptRequest`, so the
page runs on a real https origin and `fetch`, `localStorage` and ES modules behave exactly as
they do in a browser — with nothing ever leaving the phone. External links open in the system
browser; the back button walks the tab history.

It ships the **lite** build of the site, generated at build time (the repo's `index.html` is
untouched, and the build fails loudly if the patches it applies stop matching): the Playground
tag — the only tab with a live training loop — is stripped, and a cold start loads one
tokenizer (~1 MB) instead of two (~3.6 MB); the other six are one tap away. Everything else
(tokenizer lens, boundary diff, share links, prices, cache pricing, recipes, persistence) is
identical to the web build.

The signing key (`android/mlbox-release.jks`, password in the build script) is committed on
purpose: future releases then install as upgrades instead of forcing an uninstall.

Design decisions, in one line each:

- **No build, no deps.** Vanilla ES modules; `git clone` and open. The engine is readable in one sitting.
- **Lazy loading.** Only the vocabularies you select are fetched; the browser cache does the rest.
- **No backend, no analytics, no runtime CDN.** Nothing leaves your machine.
- **Honest numbers.** Prices are transcribed from official pages on a stated date, with sources;
  estimators say *estimated* when they estimate.

## Tests

The site itself needs no Node at all. For development, Node ≥ 22.12 (the floor in
`package.json` `engines`, set by the puppeteer devDependency) is enough — and the
first two commands need **no install step**, which is the zero-dependency claim
being tested, not just stated:

```bash
npm run check              # syntax of every JS file, zero runtime deps, data/manifest integrity
npm test                   # tokenizer vs upstream Rust (218,877 tokens, exact)
                           # + MLP convergence on all bundled datasets
```

CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)) runs exactly those two
on Node 22 and 24 for every push and PR.

The browser suite is the one part that needs an install (puppeteer downloads
Chrome), so it is separate — and in CI it runs on demand ("Run workflow") rather
than on every push:

```bash
npm ci                     # installs the puppeteer devDependency only
npm run serve:node         # terminal 1: http://127.0.0.1:8000/
npm run test:browser       # terminal 2: e2e checks in headless Chrome
                           # URL=https://... runs it against any deployment instead
```

## Contributing

Issues and PRs are welcome — a new tokenizer, a price correction with its source
link, or a recipe that genuinely finishes without a GPU are all great first
contributions. Two ground rules keep mlbox what it is:

- **Zero runtime dependencies, no build step.** Vanilla ES modules that run by
  opening the folder; `npm run check` enforces the dependency half of that.
- **Measured, sourced numbers.** Prices cite the provider's own page and check
  date; tokenizer behaviour is asserted against the upstream implementation
  (`npm test`), not eyeballed.

## Regenerating data

```bash
python3 tools/fetch_models.py       # download upstream tokenizer artifacts (~70 MB, gitignored)
python3 tools/build_tokenizers.py   # rebuild data/tok/*.json + data/models.json
python3 tools/gen_reference.py      # rebuild the ground-truth corpus for tests
```

## Roadmap

- More tokenizers (Claude's BPE, Cohere Command).
- Cache-hit scenarios in the real-prompt estimator (the workload calculator already has one).
- Signed Windows installer / start-menu shortcut instead of a plain zip.

## License & data

Code is **MIT**. Vocabulary bundles in `data/tok/` are derived from upstream model artifacts and
remain under their original licenses (Llama 3.1 Community, Apache-2.0, MIT, Gemma ToU) — see
[`NOTICE.md`](NOTICE.md). Pricing is transcribed from providers' own pages on the date shown in
the app and is for reference only — check the source link before you invoice anything.

---

<p align="center">
  <b>If this tool helped you, please ⭐ <a href="https://github.com/mohittt-vermaa/mlbox">star the repo</a> — it's free, and it's how this project reaches the next person.</b><br>
  Found a bug or want another tokenizer? <a href="https://github.com/mohittt-vermaa/mlbox/issues">Open an issue</a> — every one gets read.
</p>
