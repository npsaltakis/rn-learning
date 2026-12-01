# 📱 rn-learning

[![Έλεγχος](https://github.com/npsaltakis/rn-learning/actions/workflows/check.yml/badge.svg)](https://github.com/npsaltakis/rn-learning/actions/workflows/check.yml)

A free, hands-on path from JavaScript to **two published React Native apps**: 20 weeks, 1 hour a day.

- **Part 1 (weeks 1–10): The foundations.** JavaScript → TypeScript → React → React Native → backend → publishing.
- **Part 2 (weeks 11–20): In depth.** Advanced JS/TS/React, UI and animations, device features and backend in depth, testing, production, and a second app from scratch.

**Stack:** TypeScript · React · React Native · Expo · Expo Router · TanStack Query · Zustand · Supabase · Reanimated · Jest · Maestro · Sentry · EAS

> 🇬🇷 The lessons are written in **Greek**, with English technical terms where you'll meet them at work. The code, the tooling and this documentation are in English.

🔄 **Updated often:** fixes, clearer explanations and extra exercises as the course is being taken. My own exercise solutions live in the repo too, so you can see the progress as it happens. Star or watch the repo to follow along.

---

## 📅 The curriculum

| Weeks | Topic | Where the code goes |
|---|---|---|
| 1 | Modern JavaScript: `const`/`let`, arrow functions, destructuring, spread/rest, `?.`/`??`, `map`/`filter`/`reduce`, `async`/`await` | `week01/dayXX/index.js` |
| 2 | TypeScript basics: types, interfaces, unions, generics, modules | `week02/dayXX/index.ts` |
| 3–5 | React: components, props, state, effects, forms, refs, context, reducers, custom hooks (Vite) | `projects/react-lab`, `projects/todo-web` |
| 6–7 | React Native and Expo: core components, Flexbox, `FlatList`, Expo Router (stack, tabs, dynamic routes) | `projects/rn-lab`, `projects/todo-app` |
| 8–10 | Data and backend: AsyncStorage, TanStack Query, Zustand, React Hook Form + Zod, camera, notifications, Supabase (auth, RLS), EAS Build, Play Store | `projects/movies-app` |
| 11–12 | JavaScript and TypeScript in depth: closures, classes, event loop, narrowing, utility types, generics | `week11/dayXX/index.ts`, `week12/dayXX/index.ts` |
| 13–19 | React in depth, design system and accessibility, Reanimated and gestures, maps and deep links, offline, Supabase Storage/Realtime/RPC/Edge Functions, Jest/Testing Library/Maestro, EAS Update, Sentry, performance | `projects/movies-app` (and `rn-lab` for experiments) |
| 20 | Your own app, from idea to store | `projects/<your-app>` |

Every week has 5 lessons plus a weekend project (120 in total). Each lesson is **20 minutes of theory** with examples and **40 minutes of exercise**, and ends with a commit. Every week closes with a **quiz** (true/false and multiple choice, with explanations) in `weekXX/QUIZ.md`.

---

## 🚀 Quick start

| I want to… | Open |
|---|---|
| see where I am | the site on the VPS, or locally **https://rn-learning.ddev.site** after `npm run site` |
| mark a day as done | click the checkbox on the dashboard or at the end of a lesson (needs a server, see below) |
| test myself on a week | the «📝 Κουίζ εβδομάδας» link under each week on the dashboard (best score is remembered) |
| look up a term (e.g. `??`, `useEffect`, RLS) | **`glossary.html`**: searchable glossary (111 terms). New terms go in [`GLOSSARY.md`](GLOSSARY.md) |
| read today's lesson | the «▶ Συνέχισε» (Continue) button on the dashboard, or `weekXX/dayYY/README.md` |

### The dashboard (`index.html`)
- **You are here:** the next lesson, with a Continue button
- Overall progress, weeks completed, **estimated finish date**
- **The journey:** the 10 phases of the course and the progress of each
- All 20 weeks, with ✅ / ▶️ / ⬜ for every day, and 📖 how much of each lesson you have read
- 🔎 **Search** across every lesson, weekend project and step guide (`index.html?q=useMemo` opens with a search)
- 🔁 **Review your mistakes:** every quiz question you answer wrong goes to `review/`, and leaves it when you get it right
- 🔥 **Streak:** how many days in a row you studied (reading at least 10% of a lesson, a quiz, a step-guide tick or «Το ολοκλήρωσα»), your best streak and the last 14 days
- 📝 **Quiz history:** best score, number of attempts and the scores of the last 10 (`★ 8/10 · 3×`)

### On every page
- **Reading bar** at the top, and «↓ Continue where you left off» when you reopen a half-read lesson
- **Sync across devices:** reading progress, position, step-guide ticks, quiz scores and the review list follow you between phone and computer (`api/state.php`, same key as the checkboxes)
- **Install it on your phone and read offline:** the site is a PWA. Open it in the phone's browser and choose «Add to Home screen». Every lesson is saved for offline reading (needs https, so on the VPS)

Every lesson is also an **HTML page** with syntax highlighting and Previous / Next buttons.

**The HTML pages are not in git.** `npm run site` generates them from the Markdown sources (the VPS does this on every deploy). After a fresh clone or `git pull`, run `npm install` and `npm run site` before opening them locally.

🌙 / ☀️ The button in the bottom-right corner switches between dark and light mode and remembers your choice.

---

## 📸 Screenshots

| Dashboard | Search across all lessons |
|---|---|
| ![Dashboard with progress ring, Continue button and search](docs/screenshots/dashboard.png) | ![Search results for useMemo with highlighted snippets](docs/screenshots/search.png) |
| **Lesson (dark mode)** | **Step guide for a weekend project** |
| ![A lesson in dark mode with code blocks and the reading bar](docs/screenshots/lesson-dark.png) | ![Step guide with checkboxes, hints and progress bar](docs/screenshots/guide.png) |
| **Weekly quiz** | **On the phone** |
| ![Weekly quiz with right and wrong answers explained](docs/screenshots/quiz-dark.png) | <img src="docs/screenshots/mobile-dashboard.png" alt="Dashboard on a phone" width="195"> <img src="docs/screenshots/mobile-lesson.png" alt="A lesson on a phone in dark mode" width="195"> |

---

## 🛠️ Setup

```bash
git clone https://github.com/npsaltakis/rn-learning.git
cd rn-learning
npm install
```

### 🏗️ Generate the HTML pages

The HTML pages (dashboard, lessons, quizzes, step guides, glossary) are **not in git**. They are generated from the Markdown sources. Without this step the folder has no pages to open.

```bash
npm install      # once, and whenever package.json changes
npm run site     # generates every page
```

Run `npm run site` again:
- after `git clone` or `git pull`
- after editing a lesson (`README.md`), `PROGRAM.md`, `GLOSSARY.md`, a quiz (`QUIZ.md`) or a step guide (`guide.src.html`)
- after changing anything in `tools/`

It prints a summary when it is done, e.g. `✅ 120 μαθήματα + dashboard`. The pages it writes (`index.html`, `glossary.html`, `weekXX/*/index.html`, `weekXX/weekend/guide.html`, `tools/hljs.css`) are listed in `.gitignore`, so they never get committed.

On the **VPS** this runs automatically on every deploy, with your progress file: see [DEPLOY.md](DEPLOY.md).

On **GitHub**, every push runs the same build (plus `npm run check`) in [.github/workflows/check.yml](.github/workflows/check.yml). Check for a ✅ next to the commit before you deploy.

**Ticking days from the page** needs a small PHP server, because `api/toggle.php` saves the tick and rebuilds all pages.

**Progress is never stored in git.** `PROGRAM.md` keeps every box as `[ ]`. Ticks go to a JSON file instead: on the VPS the file set by `RN_PROGRESS_FILE` (outside the code), locally `progress.local.json` in the repo root (git-ignored).

With **[DDEV](https://ddev.com)** (recommended):
```bash
ddev start
```
Then open **https://rn-learning.ddev.site**.

With **WAMP / XAMPP**: clone into your web root (e.g. `C:\wamp64\www\rn-learning`), run `npm install`, and open **http://localhost/rn-learning/**. Node.js must be installed (the endpoint also looks in `C:\Program Files\nodejs\`).

**Without a server** (double-click `index.html` after `npm run site`): pages open fine, but the checkboxes don't save.

**On a public server (VPS)** the endpoint is locked with a key. When `RN_PROGRESS_FILE` is set, `api/toggle.php` only accepts requests that send the right key, and refuses everything (HTTP 503) until a key exists. The server keeps only a hash of the key, in a file named `.rn-api-key` next to the progress file. That file lives outside the release folders, so it survives every deploy. To set or change the key, run this once on the VPS, in the folder of the progress file:
```bash
read -rs -p "New key: " K; echo; php -r 'echo password_hash($argv[1], PASSWORD_DEFAULT);' "$K" > .rn-api-key; unset K
chmod 640 .rn-api-key   # readable by the PHP user, not world-readable
```
The first time you tick a box, the page asks for the key and remembers it in that browser. Locally (WAMP / DDEV) no key is needed. To require one locally too, point `RN_API_KEY_FILE` at a key file. Never commit the key or the `.rn-api-key` file.

Full deploy steps (releases, key, checks, rollback, **daily backups of your progress** with `tools/backup.sh`): **[DEPLOY.md](DEPLOY.md)**.

---

## 🛠️ Commands

| Command | What it does |
|---|---|
| `node week01/day01/index.js` | runs a JavaScript exercise |
| `node week02/day01/index.ts` | runs a TypeScript exercise (Node 24 runs `.ts` directly) |
| `npm run check` | type-checks all TypeScript exercises (`tsc --noEmit`) |
| `npm run site` | generates the HTML pages and the dashboard (not in git) |

---

## 📂 Structure

```
rn-learning/
├── PROGRAM.md              ← the curriculum (all boxes stay [ ]: progress lives outside git)
├── GLOSSARY.md             ← the glossary (→ glossary.html)
├── index.html              ← dashboard (generated, not in git)
├── week01/
│   ├── day01/
│   │   ├── README.md       ← theory + exercise
│   │   ├── index.html      ← the same lesson for the browser (generated, not in git)
│   │   └── index.js        ← my solution
│   ├── day02/ … day05/
│   └── weekend/            ← the weekend project
│       ├── README.md       ← the assignment
│       ├── guide.src.html  ← step guide, content only (edit this one)
│       └── guide.html      ← the step guide page (generated, not in git)
├── week02/ … week20/
├── projects/               ← the apps (created along the way)
│   ├── react-lab/          ← weeks 3–5: React practice (Vite)
│   ├── todo-web/           ← week 4: Todo app for the web
│   ├── rn-lab/             ← weeks 6–8: React Native practice (Expo)
│   ├── todo-app/           ← weeks 7–8: Todo app for mobile
│   ├── movies-app/         ← weeks 8–19: the big app 🎬
│   └── <your-app>/         ← week 20: your own app from scratch
├── api/
│   ├── toggle.php          ← saves checkbox ticks to the progress JSON and rebuilds the site
│   ├── state.php           ← sync between devices (reading, guides, quiz scores, review)
│   └── _guard.php          ← shared protection: JSON only, same site, key on the VPS
├── manifest.webmanifest    ← PWA: install on the phone
├── review/, search-index.json, sw.js  ← review page, search index, service worker (generated, not in git)
├── docs/screenshots/       ← the screenshots in this README
└── tools/                  ← site generator (Markdown → HTML), styles, dark mode
```

## 🔁 Daily routine
```bash
git pull                         # before you start
npm run site                     # regenerate the HTML pages (only if you open them locally)
# … read the lesson, write the exercise …
git add .
git commit -m "Week 1 – Day 2"
git push                         # when you're done
```

**Not committed** (recreate them on each machine):
- `node_modules/`: run `npm install` in each project after the first `git pull`
- `.env`: API keys (TMDB, Supabase). Copy them by hand. Never commit them.

## 🤝 Contributing

Found a mistake or something unclear? Open an issue or a pull request. Lesson sources are the `README.md` files inside each `weekXX/dayYY/` folder; run `npm run site` to regenerate the HTML.

## 📚 Further reading

[react.dev/learn](https://react.dev/learn) · [reactnative.dev](https://reactnative.dev/docs/getting-started) · [docs.expo.dev](https://docs.expo.dev) · [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
