# Εβδ. 5 – Μέρα 2: Custom hooks

Θυμάσαι πόσος κώδικας χρειάστηκε για ένα fetch με loading και error; Αν τον θες σε 5 σημεία, δεν τον αντιγράφεις 5 φορές. Τον βάζεις σε **δικό σου hook**.

## Θεωρία (20')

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

### 3. Κανόνες των hooks (ισχύουν για όλα)
- Τα καλείς **μόνο στην κορυφή** ενός component ή άλλου hook.
- **Ποτέ** μέσα σε `if`, `for` ή μετά από `return`.
- Κάθε component που καλεί το hook παίρνει **δικό του** state. Το hook μοιράζεται λογική, όχι δεδομένα.

### 4. Πού τα βάζεις
`src/hooks/useToggle.ts`, `src/hooks/useFetch.ts`: ένα hook ανά αρχείο, με named export.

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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 5 – Μέρα 2"`, `git push`.
