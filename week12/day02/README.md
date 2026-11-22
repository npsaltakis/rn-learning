# Εβδ. 12 – Μέρα 2: Utility, mapped και template literal types

Τύποι που φτιάχνουν **άλλους τύπους**. Έτσι δεν γράφεις τον ίδιο τύπο 5 φορές με μικρές διαφορές.

## Θεωρία (20')

### 1. Οι έτοιμοι utility types
```ts
type Movie = { id: number; title: string; year: number; rating?: number };

Partial<Movie>          // όλα προαιρετικά          → για «αλλαγές» (patch)
Required<Movie>         // όλα υποχρεωτικά
Readonly<Movie>         // κανένα δεν αλλάζει
Pick<Movie, "id" | "title">   // μόνο αυτά
Omit<Movie, "id">              // όλα εκτός από αυτά      → φόρμα «νέα ταινία»
Record<string, Movie>          // λεξικό: κλειδί string → Movie
NonNullable<string | null>     // string
ReturnType<typeof getMovie>    // ο τύπος που επιστρέφει μια function
Awaited<Promise<Movie>>        // Movie (τι «βγάζει» ένα Promise)
Parameters<typeof fn>          // οι τύποι των ορισμάτων, ως tuple
```

### 2. `keyof` και indexed access
```ts
type MovieKey = keyof Movie;         // "id" | "title" | "year" | "rating"
type Title = Movie["title"];         // string

const sortBy = (list: Movie[], key: keyof Movie) => { ... };
sortBy(movies, "year");    // ✅
sortBy(movies, "yeer");    // ❌
```

### 3. `typeof` για τύπους από τιμές
```ts
const defaultSettings = { theme: "dark", lang: "el", daily: true };
type Settings = typeof defaultSettings; // { theme: string; lang: string; daily: boolean }
```

### 4. Mapped types: «για κάθε κλειδί…»
```ts
type Flags<T> = { [K in keyof T]: boolean };
type MovieFlags = Flags<Movie>; // { id: boolean; title: boolean; year: boolean; rating?: boolean }

// έτσι είναι γραμμένο από μέσα το Partial:
type MyPartial<T> = { [K in keyof T]?: T[K] };
```
Παράδειγμα: σφάλματα φόρμας, ένα ανά πεδίο:
```ts
type FormErrors<T> = { [K in keyof T]?: string };
const errors: FormErrors<Omit<Movie, "id">> = { title: "Υποχρεωτικό" };
```

### 5. Template literal types
```ts
type Size = "w185" | "w342" | "w500";
type PosterUrl = `https://image.tmdb.org/t/p/${Size}/${string}`;

type EventName = `on${Capitalize<"press" | "longPress">}`; // "onPress" | "onLongPress"

type Route = `/movie/${number}`;
const r: Route = "/movie/42";      // ✅
// const bad: Route = "/movie/abc"; // ❌
```

### 6. Conditional types (μόνο για να τους αναγνωρίζεις)
```ts
type IsString<T> = T extends string ? "ναι" : "όχι";
type A = IsString<"x">; // "ναι"
```
Τους βλέπεις σε βιβλιοθήκες. Σπάνια θα γράψεις δικούς σου.

## Άσκηση (40')

Στο `week12/day02/index.ts`, με αφετηρία ένα `type Movie` με 6 πεδία (ένα optional):

1. `NewMovie = Omit<Movie, "id">` και `MoviePatch = Partial<NewMovie>`. Γράψε `updateMovie(movie: Movie, patch: MoviePatch): Movie`.
2. `MovieCard = Pick<...>` με 3 πεδία, και μια function `toCard(movie)`.
3. Γράψε generic `sortBy<T>(list: T[], key: keyof T): T[]` (σε αντίγραφο). Δοκίμασε λάθος key.
4. `FormErrors<T>` και ένα `validate(input: NewMovie): FormErrors<NewMovie>`.
5. Φτιάξε `const settings = {...}` και τον τύπο του με `typeof`. Γράψε `setSetting<K extends keyof Settings>(key: K, value: Settings[K])`. Δοκίμασε `setSetting("daily", "ναι")`: τι λέει η TS;
6. `type PosterUrl` με template literal και μια `posterUrl(size: Size, path: string): PosterUrl`.
7. **Bonus:** `type Getters<T> = { [K in keyof T as \`get${Capitalize<string & K>}\`]: () => T[K] }` και δες τι βγάζει για το `Movie`.

```
npx tsc --noEmit
```

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 12 – Μέρα 2"`, `git push`.
