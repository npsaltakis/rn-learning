# Εβδ. 2 – Μέρα 2: Interfaces / type aliases

## Θεωρία (20')

Χθες γράψαμε τον τύπο ενός object μέσα στη γραμμή. Αν τον χρειάζεσαι σε πολλά σημεία, του δίνεις **όνομα**.

### 1. `type`
```ts
type Movie = {
  title: string;
  year: number;
  rating: number;
};

const rocky: Movie = { title: "Rocky", year: 1976, rating: 8.1 };
const rambo: Movie = { title: "Rambo", year: 1982 }; // ❌ λείπει το rating
```

### 2. `interface`
Σχεδόν το ίδιο πράγμα:
```ts
interface Movie {
  title: string;
  year: number;
  rating: number;
}
```

**Ποιο να διαλέξεις;** Για objects και τα δύο κάνουν. Στα React Native projects θα δεις και τα δύο. Εδώ θα χρησιμοποιούμε **`type`**, γιατί κάνει και πράγματα που δεν κάνει το interface (θα τα δούμε αύριο).

### 3. Τύποι σε functions και πίνακες
```ts
const describe = (movie: Movie): string => {
  return `${movie.title} (${movie.year})`;
};

const movies: Movie[] = [rocky, { title: "Creed", year: 2015, rating: 7.6 }];

const titles = movies.map((m) => m.title); // η TS ξέρει ότι είναι string[]
```
💡 Μέσα στο `map` δεν χρειάζεται να γράψεις τύπο στο `m`: η TS ξέρει ότι είναι `Movie`. Γράψε `m.` και δες τι σου προτείνει το VS Code.

### 4. Τύπος μέσα σε τύπο
```ts
type Actor = {
  name: string;
  born: number;
};

type Movie = {
  title: string;
  year: number;
  cast: Actor[];
};
```

### 5. Επέκταση
```ts
type Sequel = Movie & {
  partNumber: number;
};

const rocky2: Sequel = { title: "Rocky II", year: 1979, cast: [], partNumber: 2 };
```
Το `&` σημαίνει «όλα τα πεδία του Movie **και** αυτά».

### 6. `readonly`
```ts
type Movie = {
  readonly id: number;
  title: string;
};
const m: Movie = { id: 1, title: "Rocky" };
m.id = 2; // ❌ δεν αλλάζει
```

## Άσκηση (40')

Στο `week02/day02/index.ts`:

1. Φτιάξε `type Actor` (`name`, `born`) και `type Movie` (`id`, `title`, `year`, `rating`, `cast: Actor[]`), με το `id` να είναι `readonly`.
2. Φτιάξε έναν πίνακα `Movie[]` με 3 ταινίες.
3. Γράψε `describe(movie: Movie): string` που επιστρέφει `"Rocky (1976) – Sylvester Stallone, Talia Shire"`. Υπόδειξη: `map` + `join` στο `cast`.
4. Γράψε `findById(movies: Movie[], id: number)`. Πέρνα το ποντίκι πάνω από το αποτέλεσμα: τι τύπο βλέπεις; (Θα δεις `Movie | undefined`, γιατί το `find` μπορεί να μη βρει.)
5. Ξέχνα επίτηδες ένα πεδίο σε μια ταινία και διάβασε το μήνυμα σφάλματος.
6. **Bonus:** φτιάξε `type Series = Movie & { seasons: number }` και μία σειρά.

```
node week02/day02/index.ts
```
```
npx tsc --noEmit
```

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 2 – Μέρα 2"`, `git push`.
