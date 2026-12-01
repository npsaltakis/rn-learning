# Εβδ. 8 – Σαββατοκύριακο: Movies App 🎬 (το μεγάλο project)

Από σήμερα μέχρι το τέλος του προγράμματος χτίζεις **μία** πραγματική εφαρμογή, που στο τέλος θα την έχεις εγκατεστημένη στο κινητό σου. Ταινίες από το **TMDB**, τη μεγαλύτερη δωρεάν βάση ταινιών.

**Χρόνος:** 1 ώρα (και ό,τι μείνει, την άλλη μέρα).

🧭 Κόλλησες; Δες τον [οδηγό βημάτων](guide.html), με hints χωρίς έτοιμο κώδικα.

## 1. Κλειδί TMDB (μία φορά, 5')
1. Κάνε λογαριασμό στο [themoviedb.org](https://www.themoviedb.org/signup) (δωρεάν).
2. **Settings → API** → ζήτα κλειδί (επιλογή «Developer»).
3. Αντέγραψε το **API Read Access Token** (το μεγάλο, που ξεκινάει με `eyJ...`).

## 2. Νέο project
Από τον φάκελο του repo:
```
npx create-expo-app@latest projects/movies-app
```
```
cd projects/movies-app
```
```
npm run reset-project
```
```
npm install @tanstack/react-query zustand
```
```
npx expo install @react-native-async-storage/async-storage expo-image
```

Φτιάξε το αρχείο `projects/movies-app/.env`:
```
EXPO_PUBLIC_TMDB_TOKEN=eyJ...το_token_σου...
```
- Το `.env` **δεν** ανεβαίνει στο GitHub (είναι στο `.gitignore`). Στη δουλειά φτιάξ' το ξανά με το χέρι.
- Το πρόθεμα `EXPO_PUBLIC_` το κάνει διαθέσιμο στον κώδικα: `process.env.EXPO_PUBLIC_TMDB_TOKEN`.
- ⚠️ Ό,τι έχει `EXPO_PUBLIC_` μπαίνει μέσα στην app και μπορεί να το βρει κάποιος. Για ένα δωρεάν read-only κλειδί σε app μάθησης είναι εντάξει. Σε πραγματική εμπορική app, οι κλήσεις περνάνε από δικό σου server.

## 3. Το API
```ts
// api/tmdb.ts
const BASE = "https://api.themoviedb.org/3";

const tmdb = async <T,>(path: string): Promise<T> => {
  const res = await fetch(`${BASE}${path}${path.includes("?") ? "&" : "?"}language=el-GR`, {
    headers: { Authorization: `Bearer ${process.env.EXPO_PUBLIC_TMDB_TOKEN}` },
  });
  if (!res.ok) throw new Error(`TMDB ${res.status}`);
  return res.json();
};

export const posterUrl = (path: string | null, size = "w342") =>
  path ? `https://image.tmdb.org/t/p/${size}${path}` : null;
```
Χρήσιμα endpoints:
- `/trending/movie/week`: δημοφιλείς της εβδομάδας
- `/movie/popular?page=1`: δημοφιλείς
- `/search/movie?query=rocky`: αναζήτηση
- `/movie/{id}`: λεπτομέρειες
- `/movie/{id}/credits`: ηθοποιοί
- `/movie/{id}/similar`: παρόμοιες

Το `language=el-GR` φέρνει τίτλους και περιγραφές στα ελληνικά, όπου υπάρχουν.

## 4. Οθόνες
```
app/
├── _layout.tsx         ← QueryClientProvider + Stack
├── (tabs)/
│   ├── _layout.tsx     ← Tabs
│   ├── index.tsx       ← «Αρχική»: Trending (οριζόντια) + Popular (κάθετη, infinite)
│   ├── search.tsx      ← «Αναζήτηση» με debounce
│   └── favorites.tsx   ← «Αγαπημένα» (Zustand + persist)
└── movie/[id].tsx      ← λεπτομέρειες: backdrop, αφίσα, βαθμός, διάρκεια, περιγραφή, ηθοποιοί, παρόμοιες
```

Για την αναζήτηση χρειάζεσαι το `useDebounce` από το bonus της Εβδ. 8 · Μ2. Αν δεν το έφτιαξες τότε, φτιάξ' το τώρα, πριν από το `search.tsx`.

## 5. Λίστα ελέγχου
- [ ] Τύποι για τις απαντήσεις του TMDB (`types/tmdb.ts`)
- [ ] Ένα hook ανά query (`useTrending`, `usePopular`, `useSearch`, `useMovie`)
- [ ] Loading / error / empty παντού
- [ ] SafeArea, σκούρο θέμα, σκιές
- [ ] Καρδιά αγαπημένων σε κάρτες και λεπτομέρειες
- [ ] **Bonus:** pull-to-refresh στην αρχική

Δεν χρειάζεται να τα τελειώσεις όλα σήμερα. Την επόμενη εβδομάδα θα συνεχίσεις να χτίζεις πάνω σε αυτό.

## Κλείσιμο
Τσέκαρε «Το ολοκλήρωσα» στη σελίδα του Σ/Κ και κάνε `git add .`, `git commit -m "Εβδ. 8 – Movies App"`, `git push`.
