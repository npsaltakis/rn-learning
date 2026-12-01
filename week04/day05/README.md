# Εβδ. 4 – Μέρα 5: Fetch με loading / error

Φέρνεις δεδομένα από API μέσα σε component και δείχνεις τις 3 καταστάσεις: **φόρτωση**, **σφάλμα**, **δεδομένα**.

## Θεωρία (20')

### 0. Οι 3 καταστάσεις
Ένα fetch δεν είναι ακαριαίο: παίρνει από λίγα ms μέχρι αρκετά δευτερόλεπτα, και μπορεί να αποτύχει (χωρίς internet, server πεσμένος, λάθος URL). Ο χρήστης πρέπει πάντα να ξέρει τι γίνεται:

```
                 ┌──→ ✅ δεδομένα   «εδώ είναι οι σειρές»
⏳ φόρτωση ──────┤
                 └──→ ❌ σφάλμα     «κάτι πήγε στραβά»
```
Γι' αυτό κρατάς **τρία** state: τα δεδομένα, αν φορτώνει, και το σφάλμα (αν υπάρχει).

Θυμήσου από την εβδ. 1: το `fetch` επιστρέφει Promise, και με `await` περιμένεις την απάντηση. Εδώ το ίδιο, απλώς μέσα σε `useEffect`, γιατί το δίκτυο είναι «εξωτερικός κόσμος» (Μέρα 4).

### 1. Το βασικό μοτίβο
```tsx
import { useEffect, useState } from "react";

type Show = { id: number; name: string; rating: { average: number | null } };
type SearchResult = { show: Show };

const ShowSearch = () => {
  const [shows, setShows] = useState<Show[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch("https://api.tvmaze.com/search/shows?q=rocky");
        if (!res.ok) {
          throw new Error(`HTTP ${res.status}`);
        }
        const data: SearchResult[] = await res.json();
        setShows(data.map((r) => r.show));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Άγνωστο σφάλμα");
      } finally {
        setLoading(false); // τρέχει πάντα, είτε πέτυχε είτε όχι
      }
    };
    load();
  }, []);

  if (loading) return <p>Φόρτωση…</p>;
  if (error) return <p>Σφάλμα: {error}</p>;

  return (
    <ul>
      {shows.map((s) => <li key={s.id}>{s.name}</li>)}
    </ul>
  );
};
```
- Η function μέσα στο `useEffect` **δεν** μπορεί να είναι `async`. Γι' αυτό φτιάχνεις μια `load` μέσα της και την καλείς.
- Το `finally` τρέχει πάντα, οπότε το «φόρτωση» σβήνει σε κάθε περίπτωση.

#### Τι γίνεται στον χρόνο
```
render 1: loading=true                       → «Φόρτωση…»
effect:   ξεκινάει το fetch (ο χρήστης ήδη βλέπει «Φόρτωση…»)
   … περιμένουμε το δίκτυο …
απάντηση: setShows([...]) + setLoading(false)
render 2: loading=false, error=null          → η λίστα
```
Αν αποτύχει: `setError("...")` + `setLoading(false)` → render με «Σφάλμα: …».

#### Γιατί όχι `useEffect(async () => ...)`;
Μια `async` function επιστρέφει **πάντα** Promise. Το React όμως περιμένει από το effect να επιστρέψει είτε τίποτα είτε μια **cleanup function**. Αν του δώσεις Promise, μπερδεύεται (και σου βγάζει προειδοποίηση). Γι' αυτό η `async` μπαίνει **μέσα**.

#### Γιατί το `if (!res.ok)`;
Το `fetch` πετάει σφάλμα **μόνο** όταν δεν υπάρχει καθόλου απάντηση (π.χ. χωρίς internet). Αν ο server απαντήσει «404 Not Found» ή «500», για το `fetch` αυτό είναι «επιτυχία»: ήρθε απάντηση!

| Τι έγινε | `res.ok` | Πάει στο `catch`; |
|---|---|---|
| 200 OK | `true` | όχι |
| 404, 500 κ.λπ. | `false` | **μόνο** αν κάνεις εσύ `throw` |
| χωρίς δίκτυο / λάθος domain | — | ναι, μόνο του |

Γι' αυτό ελέγχεις το `res.ok` και κάνεις `throw` μόνος σου.

#### Ο τύπος των δεδομένων
Το `res.json()` επιστρέφει `any`, δηλαδή η TS δεν ξέρει τι ήρθε. Με το `const data: SearchResult[]` της λες τι **περιμένεις**. Δεν το ελέγχει όμως στην πραγματικότητα: αν το API στείλει κάτι άλλο, θα το δεις μόνο όταν σκάσει. (Στην εβδ. 8 το Zod θα το ελέγχει κανονικά.)

Δες πρώτα τι επιστρέφει το API, ανοίγοντας το URL στον browser, και φτιάξε τον τύπο **μόνο** με τα πεδία που χρειάζεσαι:
```json
[
  { "score": 0.9, "show": { "id": 1, "name": "Rocky", "rating": { "average": 7.1 }, "image": { "medium": "https://..." } } }
]
```
```ts
type Show = {
  id: number;
  name: string;
  rating: { average: number | null };      // μπορεί να μην έχει βαθμολογία
  image: { medium: string } | null;        // μπορεί να μην έχει εικόνα
};
```

### 2. Πώς δείχνεις τις καταστάσεις
Με **early returns** (όπως πάνω): κάθε `if` κόβει νωρίς.
```tsx
if (loading) return <p>Φόρτωση…</p>;
if (error) return <p style={{ color: "red" }}>Σφάλμα: {error}</p>;
if (shows.length === 0) return <p>Δεν βρέθηκαν σειρές.</p>;
return <ul>…</ul>;
```

Ή, όταν θες κάτι να μένει πάντα στην οθόνη (π.χ. το πεδίο αναζήτησης), με conditional rendering μέσα στο JSX:
```tsx
return (
  <>
    <form>…</form>                              {/* φαίνεται πάντα */}
    {loading && <p>Φόρτωση…</p>}
    {error && <p style={{ color: "red" }}>{error}</p>}
    {!loading && !error && shows.length === 0 && <p>Δεν βρέθηκε τίποτα.</p>}
    {!loading && !error && (
      <ul>{shows.map((s) => <li key={s.id}>{s.name}</li>)}</ul>
    )}
  </>
);
```
Μην ξεχνάς την **4η** κατάσταση: «φόρτωσε σωστά, αλλά είναι άδειο». Είναι διαφορετικό από το σφάλμα.

Για πεδία που μπορεί να λείπουν:
```tsx
{s.image?.medium && <img src={s.image.medium} alt={s.name} />}
<span>{s.rating.average ?? "—"}</span>
```
Το `?.` και το `??` της εβδ. 1 εδώ σε σώζουν από το «Cannot read properties of null».

### 3. Fetch όταν αλλάζει η αναζήτηση
```tsx
const [query, setQuery] = useState("rocky");

useEffect(() => {
  let ignore = false;           // προστασία από «παλιές» απαντήσεις
  setLoading(true);
  setError(null);

  const load = async () => {
    try {
      const res = await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`);
      const data: SearchResult[] = await res.json();
      if (!ignore) setShows(data.map((r) => r.show));
    } catch {
      if (!ignore) setError("Αποτυχία φόρτωσης");
    } finally {
      if (!ignore) setLoading(false);
    }
  };
  load();

  return () => {
    ignore = true;              // αν αλλάξει το query πριν έρθει η απάντηση
  };
}, [query]);
```
Αν γράψεις γρήγορα «r», «ro», «roc», οι απαντήσεις μπορεί να έρθουν με λάθος σειρά. Το `ignore` πετάει τις παλιές.

- Το `[query]` σημαίνει «ξαναφέρε δεδομένα κάθε φορά που αλλάζει η αναζήτηση».
- Το `setLoading(true)` και `setError(null)` στην αρχή «μηδενίζουν» την κατάσταση για τη νέα αναζήτηση.

#### Το πρόβλημα που λύνει το `ignore`
```
γράφεις «ro»   → fetch A ξεκινάει
γράφεις «roc»  → cleanup: A.ignore = true · fetch B ξεκινάει
B απαντάει     → B.ignore = false → setShows(B) ✅
A απαντάει (αργά) → A.ignore = true → αγνοείται ✅
```
Χωρίς το `ignore`, η αργή απάντηση του «ro» θα έγραφε **από πάνω** τα σωστά αποτελέσματα του «roc», και θα έβλεπες λάθος λίστα. Κάθε εκτέλεση του effect έχει το **δικό της** `ignore`, και το cleanup «σημαδεύει» την παλιά.

#### Αναζήτηση με κουμπί αντί για κάθε πλήκτρο
Δύο state: τι **γράφεις** και τι **ψάχνεις**.
```tsx
const [input, setInput] = useState("");      // αλλάζει σε κάθε πλήκτρο (controlled input)
const [query, setQuery] = useState("rocky"); // αλλάζει μόνο στο submit → αυτό ενεργοποιεί το fetch

<form onSubmit={(e) => { e.preventDefault(); setQuery(input); }}>
  <input value={input} onChange={(e) => setInput(e.target.value)} />
  <button type="submit">Ψάξε</button>
</form>
```
Το effect έχει `[query]`, οπότε το fetch γίνεται **μόνο** όταν πατάς «Ψάξε». Συνδυάζει τις Μέρες 3 και 4.

### 4. Το `encodeURIComponent`
Μετατρέπει κενά και ελληνικά σε ασφαλή μορφή για URL: `"star wars"` γίνεται `"star%20wars"`.
```ts
encodeURIComponent("star wars"); // "star%20wars"
encodeURIComponent("Tom & Jerry"); // "Tom%20%26%20Jerry"  ← το & θα «έσπαγε» το URL
encodeURIComponent("Ρόκι");        // "%CE%A1%CF%8C%CE%BA%CE%B9"
```
Βάζεις πάντα στο URL ό,τι γράφει ο χρήστης περασμένο από `encodeURIComponent`.

### 5. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `useEffect(async () => …)` | προειδοποίηση, χαλάει το cleanup | `async` function **μέσα** στο effect |
| fetch στο σώμα του component | fetch σε **κάθε** render (ατελείωτα) | μέσα σε `useEffect` |
| ξεχνάς `setLoading(false)` στο σφάλμα | «Φόρτωση…» για πάντα | `finally` |
| δεν ελέγχεις `res.ok` | το 404 φαίνεται σαν επιτυχία | `if (!res.ok) throw …` |
| `s.image.medium` χωρίς `?.` | σκάει όταν δεν υπάρχει εικόνα | `s.image?.medium` |
| ξεχνάς το `[]` | fetch μετά από κάθε render | `[]` ή `[query]` |

### 6. Καλά νέα 🙂
Όλο αυτό είναι πολύς κώδικας για κάθε fetch. Στην εβδομάδα 8 θα το αντικαταστήσουμε με το **TanStack Query**, που τα κάνει όλα σε 3 γραμμές. Αλλά πρέπει πρώτα να καταλάβεις τι κάνει από κάτω.

## Άσκηση (40')

Στο `src/lessons/w04d05/ShowSearch.tsx`:

1. Φόρτωσε σειρές από το TVmaze με το βασικό μοτίβο, με loading, error και λίστα.
2. Πρόσθεσε input αναζήτησης. Η αναζήτηση γίνεται με κουμπί «Ψάξε» (submit φόρμας), όχι σε κάθε πλήκτρο. Υπόδειξη: δύο state, `input` (τι γράφεις) και `query` (τι ψάχνεις). Το submit κάνει `setQuery(input)`.
3. Δείξε για κάθε σειρά: εικόνα (`show.image?.medium`), όνομα, rating (ή «—»).
4. Αν δεν βρεθεί τίποτα: «Δεν βρέθηκαν σειρές για "xyz"».
5. Δοκίμασε σφάλμα: άλλαξε προσωρινά το URL σε λάθος και δες το μήνυμα.
6. **Bonus:** πρόσθεσε το `ignore` cleanup και κάνε την αναζήτηση ζωντανή (σε κάθε πλήκτρο). Άνοιξε το Network tab (F12) για να δεις τις κλήσεις.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 5"`, `git push`.
