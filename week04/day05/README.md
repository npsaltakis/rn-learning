# Εβδ. 4 – Μέρα 5: Fetch με loading / error

Φέρνεις δεδομένα από API μέσα σε component και δείχνεις τις 3 καταστάσεις: **φόρτωση**, **σφάλμα**, **δεδομένα**.

## Θεωρία (20')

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

### 2. Fetch όταν αλλάζει η αναζήτηση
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
    } catch (e) {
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

### 3. Το `encodeURIComponent`
Μετατρέπει κενά και ελληνικά σε ασφαλή μορφή για URL: `"star wars"` γίνεται `"star%20wars"`.

### 4. Καλά νέα 🙂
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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 5"`, `git push`.
