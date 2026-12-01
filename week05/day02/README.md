# Εβδ. 5 – Μέρα 2: Custom hooks

Θυμάσαι πόσος κώδικας χρειάστηκε για ένα fetch με loading και error; Αν τον θες σε 5 σημεία, δεν τον αντιγράφεις 5 φορές. Τον βάζεις σε **δικό σου hook**.

## Θεωρία (20')

### 0. Η ιδέα με μια εικόνα
Έχεις ήδη φτιάξει «βοηθητικές» functions για να μην επαναλαμβάνεις κώδικα, π.χ. μια `formatTime(seconds)`. Ένα custom hook είναι ακριβώς το ίδιο, με μία διαφορά: **μέσα του χρησιμοποιεί hooks** (`useState`, `useEffect`, `useRef`…). Μια απλή function δεν μπορεί να το κάνει αυτό. Ένα hook μπορεί.

```
χωρίς custom hook:                        με custom hook:
ShowSearch:  useState×3 + useEffect…      ShowSearch:  useFetch(url)
MovieSearch: useState×3 + useEffect…      MovieSearch: useFetch(url)
Weather:     useState×3 + useEffect…      Weather:     useFetch(url)
             (ίδιος κώδικας 3 φορές)                   (ο κώδικας μία φορά, στο useFetch)
```

### 1. Τι είναι
Μια function που:
- το όνομά της ξεκινάει με **`use`**
- χρησιμοποιεί μέσα της άλλα hooks (`useState`, `useEffect`…)
- επιστρέφει ό,τι θες

```tsx
import { useState } from "react";

export const useToggle = (initial = false) => {
  const [value, setValue] = useState(initial);
  const toggle = () => setValue((v) => !v);
  return [value, toggle] as const;
};
```
Χρήση:
```tsx
const [isOpen, toggleOpen] = useToggle();
<button onClick={toggleOpen}>{isOpen ? "Κλείσε" : "Άνοιξε"}</button>
```
Το `as const` λέει στην TS ότι είναι ζεύγος `[boolean, function]` και όχι πίνακας με ανακατεμένα.

#### Πριν και μετά
```tsx
// ΠΡΙΝ: η λογική μέσα στο component
const Details = () => {
  const [open, setOpen] = useState(false);
  return <button onClick={() => setOpen((o) => !o)}>{open ? "Λιγότερα" : "Περισσότερα"}</button>;
};

// ΜΕΤΑ: η λογική στο hook, το component απλώς τη χρησιμοποιεί
const Details = () => {
  const [open, toggleOpen] = useToggle();
  return <button onClick={toggleOpen}>{open ? "Λιγότερα" : "Περισσότερα"}</button>;
};
```
Για 1 γραμμή δεν κερδίζεις πολλά. Το κέρδος φαίνεται όταν η λογική είναι 20+ γραμμές, όπως στο fetch.

#### Πίνακας ή object;
Ένα hook μπορεί να επιστρέφει ό,τι θες:
```tsx
return [value, toggle] as const;       // πίνακας → τα ονομάζεις όπως θες: const [isOpen, toggleOpen] = …
return { data, loading, error };       // object  → τα παίρνεις με το όνομά τους: const { data, error } = …
```
- **Πίνακας** για 2 πράγματα που θα τα ονομάζεις διαφορετικά κάθε φορά (όπως το `useState`).
- **Object** για 3+ πράγματα, όπου τα ονόματα βοηθάνε και μπορείς να πάρεις μόνο όσα θες.

#### Ένα hook με παραμέτρους: μετρητής με όρια
```tsx
export const useCounter = (initial = 0, min = 0, max = 10) => {
  const [count, setCount] = useState(initial);

  const increase = () => setCount((c) => Math.min(c + 1, max));
  const decrease = () => setCount((c) => Math.max(c - 1, min));
  const reset = () => setCount(initial);

  return { count, increase, decrease, reset };
};

// χρήση
const { count, increase, decrease } = useCounter(1, 1, 5);   // ποσότητα από 1 έως 5
```

### 2. Το `useFetch`
```tsx
import { useEffect, useState } from "react";

export const useFetch = <T,>(url: string) => {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    setError(null);

    const load = async () => {
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json: T = await res.json();
        if (!ignore) setData(json);
      } catch (e) {
        if (!ignore) setError(e instanceof Error ? e.message : "Σφάλμα");
      } finally {
        if (!ignore) setLoading(false);
      }
    };
    load();

    return () => {
      ignore = true;
    };
  }, [url]);

  return { data, loading, error };
};
```
Χρήση, και το component γίνεται μικροσκοπικό:
```tsx
const { data, loading, error } = useFetch<SearchResult[]>(
  `https://api.tvmaze.com/search/shows?q=${query}`
);
```
Θυμάσαι τα generics της εβδομάδας 2; Εδώ τα **γράφεις** για πρώτη φορά.

#### Το `<T,>` εξηγημένο
Το `T` είναι μια «θέση» για τύπο που τη συμπληρώνει **όποιος καλεί** το hook:
```tsx
useFetch<SearchResult[]>(url1);   // εδώ T = SearchResult[]  → data: SearchResult[] | null
useFetch<Weather>(url2);          // εδώ T = Weather         → data: Weather | null
```
Το hook δεν ξέρει τι θα φέρει. Το ξέρεις εσύ και του το λες. Το κόμμα στο `<T,>` υπάρχει μόνο σε αρχεία `.tsx`: χωρίς αυτό, η TS νομίζει ότι το `<T>` είναι JSX tag.

#### Γιατί `[url]` στα dependencies;
Επειδή το effect χρησιμοποιεί το `url`. Όταν αλλάζει η αναζήτηση, αλλάζει το `url`, οπότε το hook φέρνει μόνο του τα νέα δεδομένα. Το component δεν χρειάζεται να κάνει τίποτα.

#### Ολόκληρο το component με το hook
```tsx
const ShowSearch = () => {
  const [query, setQuery] = useState("rocky");
  const { data, loading, error } = useFetch<SearchResult[]>(
    `https://api.tvmaze.com/search/shows?q=${encodeURIComponent(query)}`
  );

  if (loading) return <p>Φόρτωση…</p>;
  if (error) return <p>Σφάλμα: {error}</p>;

  return (
    <ul>
      {data?.map((r) => <li key={r.show.id}>{r.show.name}</li>)}
    </ul>
  );
};
```
Το `data?.map` χρειάζεται `?.` γιατί στην αρχή το `data` είναι `null`.

### 3. Κανόνες των hooks (ισχύουν για όλα)
- Τα καλείς **μόνο στην κορυφή** ενός component ή άλλου hook.
- **Ποτέ** μέσα σε `if`, `for` ή μετά από `return`.
- Κάθε component που καλεί το hook παίρνει **δικό του** state. Το hook μοιράζεται λογική, όχι δεδομένα.

#### Γιατί όχι μέσα σε `if`;
Το React δεν ξέρει τα hooks σου από το όνομα. Τα θυμάται **με τη σειρά** που καλούνται: «1ο hook, 2ο hook, 3ο…». Αν ένα hook μπαίνει μόνο μερικές φορές, η σειρά χαλάει και το React δίνει σε κάθε hook λάθος τιμή.
```tsx
// ❌
if (showDetails) {
  const [open, setOpen] = useState(false);
}
if (!user) return <Login />;
const [x, setX] = useState(0);          // ❌ μετά από return που μπορεί να τρέξει

// ✅ όλα τα hooks πάνω-πάνω, οι συνθήκες μετά
const [open, setOpen] = useState(false);
const [x, setX] = useState(0);
if (!user) return <Login />;
```
Το ESLint (`react-hooks/rules-of-hooks`) σου το πιάνει αμέσως.

#### Δεν μοιράζεται το state: παράδειγμα
```tsx
const A = () => { const [on, toggle] = useToggle(); … };
const B = () => { const [on, toggle] = useToggle(); … };
```
Πατάς το κουμπί στο `A`: αλλάζει **μόνο** το `A`. Κάθε κλήση του hook είναι σαν να γράφεις τον κώδικά του από την αρχή μέσα στο component. Για **κοινά** δεδομένα ανάμεσα σε components θα δεις αύριο το Context.

#### Και το όνομα με `use`;
Δεν είναι απλώς σύμβαση. Από το `use` καταλαβαίνουν και το React και το ESLint ότι πρόκειται για hook και ελέγχουν τους κανόνες. Μια function `getToggle` που μέσα της έχει `useState` θα σου έβγαζε λάθος.

### 4. Πού τα βάζεις
`src/hooks/useToggle.ts`, `src/hooks/useFetch.ts`: ένα hook ανά αρχείο, με named export.

```
src/
  hooks/
    useToggle.ts
    useFetch.ts
    useLocalStorage.ts
  components/
  App.tsx
```
```tsx
import { useToggle } from "../hooks/useToggle";
```
Αρχείο `.ts` αν το hook δεν περιέχει JSX, `.tsx` αν περιέχει.

### 5. Πότε αξίζει να φτιάξεις hook
- ✅ Ίδιος συνδυασμός `useState` / `useEffect` σε 2+ components (fetch, localStorage, timer).
- ✅ Μεγάλη λογική που «φορτώνει» ένα component και θες να το καθαρίσεις.
- ❌ Για 1 `useState` χωρίς λογική, δεν κερδίζεις τίποτα.
- ❌ Αν δεν χρησιμοποιεί κανένα hook μέσα, είναι απλή function, και δεν πρέπει να ξεκινάει με `use`.

## Άσκηση (40')

1. Φτιάξε το `src/hooks/useToggle.ts` και χρησιμοποίησέ το στο `ToggleDetails` της εβδ. 3.
2. Φτιάξε το `src/hooks/useFetch.ts` και ξαναγράψε το `ShowSearch` της Παρασκευής με αυτό. Πόσες γραμμές γλίτωσες;
3. Φτιάξε `src/hooks/useLocalStorage.ts`, ένα hook που δουλεύει σαν `useState` αλλά σώζει μόνο του στο `localStorage`:
   ```tsx
   const [name, setName] = useLocalStorage("name", "");
   ```
   Υπόδειξη: μέσα του `useState` (με αρχική τιμή από `localStorage`) και `useEffect` που σώζει.
4. Χρησιμοποίησέ το για ένα input «Το όνομά σου» που θυμάται την τιμή μετά από ανανέωση.
5. **Bonus:** κάνε το `useLocalStorage` generic (`<T,>`) ώστε να δουλεύει και με πίνακες, με `JSON.stringify` / `JSON.parse`. Χρησιμοποίησέ το στο Todo app.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 5 – Μέρα 2"`, `git push`.
