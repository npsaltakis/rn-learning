# Εβδ. 2 – Μέρα 3: Union types, optional πεδία

## Θεωρία (20')

### 1. Optional πεδία με `?`
Πεδία που μπορεί να υπάρχουν ή όχι:
```ts
type Movie = {
  title: string;
  year: number;
  tagline?: string; // προαιρετικό
};

const rocky: Movie = { title: "Rocky", year: 1976 }; // ✅ χωρίς tagline
```
Η TS σε αναγκάζει να ελέγξεις πριν το χρησιμοποιήσεις:
```ts
rocky.tagline.toUpperCase();          // ❌ 'rocky.tagline' is possibly 'undefined'
rocky.tagline?.toUpperCase();         // ✅
const text = rocky.tagline ?? "—";    // ✅
```
Βλέπεις τώρα γιατί μάθαμε `?.` και `??` από την πρώτη εβδομάδα.

### 2. Union types: «ή αυτό ή εκείνο»
```ts
let id: number | string;
id = 42;     // ✅
id = "abc";  // ✅
id = true;   // ❌
```

### 3. Literal types: μόνο συγκεκριμένες τιμές
```ts
type Genre = "drama" | "action" | "comedy";

let g: Genre = "action";  // ✅
g = "horror";             // ❌ δεν είναι στη λίστα
```
Το VS Code σού δίνει αυτόματα τις επιτρεπτές τιμές όταν γράφεις `"`.

### 4. Narrowing: η TS «στενεύει» τον τύπο μετά από έλεγχο
```ts
const formatId = (id: number | string): string => {
  if (typeof id === "number") {
    return id.toFixed(0); // εδώ η TS ξέρει ότι είναι number
  }
  return id.toUpperCase(); // εδώ ξέρει ότι είναι string
};
```

### 5. Το πιο χρήσιμο μοτίβο: κατάσταση φόρτωσης
Θα το χρησιμοποιείς σε κάθε app για fetch:
```ts
type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: string[] };

const render = (state: LoadState): string => {
  if (state.status === "loading") {
    return "Φόρτωση…";
  }
  if (state.status === "error") {
    return `Σφάλμα: ${state.message}`; // το message υπάρχει μόνο εδώ
  }
  return state.data.join(", ");        // και το data μόνο εδώ
};
```
Αν προσπαθήσεις να διαβάσεις `state.data` όταν `status === "loading"`, η TS σε σταματάει.

### 6. `null`
```ts
let selected: Movie | null = null; // τίποτα επιλεγμένο ακόμα
```

## Άσκηση (40')

Στο `week02/day03/index.ts`:

1. Φτιάξε `type Genre` με 4 είδη ταινιών (literal types).
2. Φτιάξε `type Movie` με `title`, `year`, `genre: Genre`, και optional `tagline` και `rating`.
3. Γράψε `describe(movie: Movie): string`. Αν δεν έχει rating, γράφει `"χωρίς βαθμολογία"`. Αν έχει tagline, το προσθέτει σε εισαγωγικά.
4. Γράψε `filterByGenre(movies: Movie[], genre: Genre): Movie[]`. Δοκίμασε να την καλέσεις με είδος που δεν υπάρχει στη λίστα.
5. Φτιάξε το `type LoadState` από τη θεωρία και μια `render`. Κάλεσέ την με τις 3 καταστάσεις.
6. **Bonus:** γράψε `formatId(id: number | string)` που επιστρέφει `"#0042"` για αριθμούς και το string με κεφαλαία για strings. Υπόδειξη: `String(id).padStart(4, "0")`.

```
node week02/day03/index.ts
```
```
npx tsc --noEmit
```

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 2 – Μέρα 3"`, `git push`.
