# 📱 rn-learning

Η διαδρομή μου από τη JavaScript μέχρι **δύο δημοσιευμένες React Native εφαρμογές**: 20 εβδομάδες, 1 ώρα τη μέρα.

- **Μέρος 1 (εβδ. 1–10): Τα θεμέλια.** JS → TS → React → React Native → backend → δημοσίευση.
- **Μέρος 2 (εβδ. 11–20): Σε βάθος.** Προχωρημένα JS/TS/React, UI & animations, κινητό & backend σε βάθος, testing, production, και μια δεύτερη app από το μηδέν.

**Stack:** TypeScript · React · React Native · Expo · Expo Router · TanStack Query · Zustand · Supabase · Reanimated · Jest · Maestro · Sentry · EAS

---

## 🚀 Ξεκίνα από εδώ

| Θέλω να… | Άνοιξε |
|---|---|
| δω πού βρίσκομαι και την πρόοδό μου | **https://rn-learning.ddev.site** (ή διπλό κλικ στο `index.html`) |
| τσεκάρω μια μέρα που τελείωσα | κλικ στο κουτάκι, στο dashboard ή στο τέλος του μαθήματος (μέσω ddev) |
| βρω τι σημαίνει ένας όρος (π.χ. `??`, `useEffect`, RLS) | **`glossary.html`**: λεξικό με αναζήτηση. Νέοι όροι μπαίνουν στο [`GLOSSARY.md`](GLOSSARY.md) |
| διαβάσω το σημερινό μάθημα | κουμπί «▶ Συνέχισε» στο dashboard, ή `weekXX/dayYY/README.md` |

### Το dashboard (`index.html`)
- **Είσαι εδώ:** το επόμενο μάθημα, με κουμπί «Συνέχισε»
- Συνολική πρόοδος, εβδομάδες που ολοκληρώθηκαν, **εκτίμηση ημερομηνίας τέλους**
- **Η διαδρομή:** οι 10 φάσεις του προγράμματος με την πρόοδο της καθεμίας
- Όλες οι 20 εβδομάδες, με ✅ / ▶️ / ⬜ για κάθε μέρα

Κάθε μάθημα υπάρχει και ως **HTML σελίδα** με χρώματα στον κώδικα και κουμπιά «Προηγούμενη / Επόμενη». Δεν χρειάζεται internet ούτε `npm install`.

### Τσεκάρισμα από τη σελίδα (ddev)
```
ddev start        # μία φορά, μέσα στον φάκελο του repo (στο WSL)
```
Άνοιξε το **https://rn-learning.ddev.site**. Με κλικ σε ένα κουτάκι, το `api/toggle.php` γράφει `[x]` στο `PROGRAM.md` και ξαναφτιάχνει όλες τις σελίδες. Μετά κάνεις `git add .`, `commit`, `push` όπως πάντα.

**Με WAMP** (λάπτοπ δουλειάς): κάνε το clone μέσα στο `C:\wamp64\www\`, ώστε να υπάρχει το `C:\wamp64\www\rn-learning`, τρέξε `npm install` και άνοιξε το **http://localhost/rn-learning/**. Τα κουτάκια δουλεύουν όπως στο ddev. Χρειάζεται το Node εγκατεστημένο στο `C:\Program Files\nodejs\`.

**Χωρίς server** (διπλό κλικ στο `index.html`): οι σελίδες ανοίγουν κανονικά, αλλά τα κουτάκια δεν αποθηκεύουν. Άλλαξε το `[ ]` σε `[x]` στο `PROGRAM.md` με το χέρι και τρέξε:
```
npm run site
```

---

## 📂 Δομή

```
rn-learning/
├── PROGRAM.md              ← το πρόγραμμα με checkboxes
├── index.html              ← το ίδιο, για τον browser, με μπάρα προόδου
├── week01/
│   ├── day01/
│   │   ├── README.md       ← θεωρία + άσκηση
│   │   ├── index.html      ← το ίδιο μάθημα για τον browser
│   │   └── index.js        ← η λύση μου
│   ├── day02/ … day05/
│   └── weekend/            ← το project του Σαββατοκύριακου
├── week02/ … week20/
├── projects/               ← οι εφαρμογές (δημιουργούνται στην πορεία)
│   ├── react-lab/          ← εβδ. 3–5: εξάσκηση σε React (Vite)
│   ├── todo-web/           ← εβδ. 4: Todo app για web
│   ├── rn-lab/             ← εβδ. 6–8: εξάσκηση σε React Native (Expo)
│   ├── todo-app/           ← εβδ. 7–8: Todo app για κινητό
│   ├── movies-app/         ← εβδ. 8–19: η μεγάλη εφαρμογή 🎬
│   └── <η-app-σου>/        ← εβδ. 20: η δική σου app από το μηδέν
└── tools/                  ← το script που φτιάχνει τις HTML σελίδες και το dashboard
```

| Εβδομάδες | Θέμα | Πού γράφω κώδικα |
|---|---|---|
| 1 | Modern JavaScript | `week01/dayXX/index.js` |
| 2 | TypeScript | `week02/dayXX/index.ts` |
| 3–5 | React | `projects/react-lab`, `projects/todo-web` |
| 6–7 | React Native, πλοήγηση | `projects/rn-lab`, `projects/todo-app` |
| 8–10 | Δεδομένα, backend, δημοσίευση | `projects/movies-app` |
| 11–12 | JavaScript & TypeScript σε βάθος | `week11/dayXX/index.ts`, `week12/dayXX/index.ts` |
| 13–19 | React σε βάθος, UI, animations, κινητό, backend, testing, production | `projects/movies-app` (και `rn-lab` για πειράματα) |
| 20 | Η δική σου app | `projects/<η-app-σου>` |

---

## 🛠️ Εντολές

| Εντολή | Τι κάνει |
|---|---|
| `node week01/day01/index.js` | τρέχει μια άσκηση JS |
| `node week02/day01/index.ts` | τρέχει μια άσκηση TS |
| `npm run check` | ελέγχει τους τύπους σε όλες τις ασκήσεις TS |
| `npm run site` | ξαναφτιάχνει τις HTML σελίδες και το dashboard |

---

## 🏠↔🏢 Σπίτι και δουλειά

**Μία φορά σε κάθε υπολογιστή:**
```
git clone https://github.com/npsaltakis/rn-learning.git
cd rn-learning
npm install
```

**Κάθε μέρα:**
```
git pull                         # πριν ξεκινήσεις
# … διάβασμα και κώδικας …
git add .
git commit -m "Εβδ. 1 – Μέρα 2"
git push                         # όταν τελειώσεις
```

**Πράγματα που δεν ανεβαίνουν στο GitHub** (τα ξαναφτιάχνεις σε κάθε υπολογιστή):
- `node_modules/`: `npm install` μέσα σε κάθε project, μετά το πρώτο `git pull`
- `.env`: τα κλειδιά (TMDB, Supabase). Τα αντιγράφεις με το χέρι.

---

## ✅ Πρόοδος

Δες το [`PROGRAM.md`](PROGRAM.md).
