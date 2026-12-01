# Εβδ. 2 – Μέρα 4: Generics (μόνο τα βασικά)

Τα generics θα τα **χρησιμοποιείς** συνέχεια στο React (`useState<string>()`, `useQuery<Movie[]>()`), αλλά σπάνια θα τα **γράφεις** μόνος σου. Σήμερα αρκεί να καταλάβεις τι σημαίνουν οι γωνιακές αγκύλες `<>`.

## Θεωρία (20')

### 1. Το πρόβλημα
Θέλεις μια function που επιστρέφει το πρώτο στοιχείο οποιουδήποτε πίνακα:
```ts
const first = (items: any[]): any => {
  return items[0];
};
const x = first(["Rocky", "Rambo"]); // x: any 😕, η TS δεν ξέρει πια ότι είναι string
```

### 2. Η λύση: μια «μεταβλητή τύπου» `T`
```ts
const first = <T,>(items: T[]): T | undefined => {
  return items[0];
};

const title = first(["Rocky", "Rambo"]); // title: string | undefined ✅
const year = first([1976, 1982]);        // year: number | undefined ✅
```
Το `T` είναι «όποιος τύπος έρθει». Αν της δώσεις `string[]`, το `T` γίνεται `string`.
(Το κόμμα στο `<T,>` χρειάζεται μόνο σε αρχεία `.tsx`, για να μην το μπερδέψει με JSX. Εδώ δεν πειράζει.)

### 3. Generics που ήδη ξέρεις
```ts
const titles: Array<string> = ["Rocky"];       // ίδιο με string[]
const p: Promise<number> = Promise.resolve(42); // Promise που δίνει number
```

### 4. Generic types
```ts
type ApiResponse<T> = {
  data: T;
  error: string | null;
};

type Movie = { title: string; year: number };

const res: ApiResponse<Movie[]> = {
  data: [{ title: "Rocky", year: 1976 }],
  error: null,
};
```

### 5. Τύποι για `fetch`
Το `response.json()` επιστρέφει `any`. Του λες εσύ τι περιμένεις:
```ts
type Show = { name: string; language: string };
type SearchResult = { score: number; show: Show };

const search = async (q: string): Promise<SearchResult[]> => {
  const response = await fetch(`https://api.tvmaze.com/search/shows?q=${q}`);
  const data: SearchResult[] = await response.json();
  return data;
};
```
⚠️ Η TS **σε εμπιστεύεται**: αν το API στείλει κάτι άλλο, δεν θα το καταλάβει. Γι' αυτό αργότερα θα χρησιμοποιήσουμε το **Zod** για έλεγχο.

### 6. Χρήσιμοι έτοιμοι τύποι
```ts
type Movie = { id: number; title: string; year: number };

type MovieDraft = Omit<Movie, "id">;          // χωρίς το id
type MoviePatch = Partial<Movie>;             // όλα προαιρετικά
type MovieCard = Pick<Movie, "title" | "year">; // μόνο αυτά
```

## Άσκηση (40')

Στο `week02/day04/index.ts`:

1. Γράψε τη generic `first<T>` και δοκίμασέ τη με `string[]`, `number[]` και `Movie[]`. Πέρνα το ποντίκι πάνω από τα αποτελέσματα.
2. Γράψε τη generic `last<T>(items: T[]): T | undefined`.
3. Φτιάξε `type ApiResponse<T>` και ένα `ApiResponse<string[]>` κι ένα `ApiResponse<Movie>`.
4. Γράψε τη `search` για το TVmaze με τύπους (`Show`, `SearchResult`) και τύπωσε τα ονόματα. Μέσα στο `map` το VS Code πρέπει να σου προτείνει τα πεδία του `show`.
5. Με `Omit` φτιάξε `type NewMovie = Omit<Movie, "id">` και μια function `addMovie(movies: Movie[], draft: NewMovie): Movie[]` που προσθέτει την ταινία με `id: movies.length + 1`. Επιστρέφει **νέο** πίνακα (spread!).
6. **Bonus:** με `Partial` γράψε `updateMovie(movie: Movie, changes: Partial<Movie>): Movie`.

```
node week02/day04/index.ts
```
```
npx tsc --noEmit
```

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 2 – Μέρα 4"`, `git push`.
