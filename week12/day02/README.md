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
Σκέψου τους utility types σαν **functions για τύπους**: παίρνουν έναν τύπο και βγάζουν έναν καινούριο. Δεν γράφεις ξανά τα ίδια πεδία: τα «παράγεις» από τον αρχικό.

Στην πράξη, από **έναν** `Movie` βγαίνουν όλοι οι τύποι που χρειάζεται μια app:
```ts
type Movie = { id: number; title: string; year: number; rating?: number };

type NewMovie = Omit<Movie, "id">;                 // φόρμα «νέα ταινία»: το id το δίνει η βάση
type MoviePatch = Partial<Omit<Movie, "id">>;      // «άλλαξε μόνο όσα στείλεις»
type MovieRow = Pick<Movie, "id" | "title">;       // ό,τι χρειάζεται μια γραμμή λίστας

const updateMovie = (id: number, patch: MoviePatch) => { … };
updateMovie(1, { rating: 5 });                     // ✅ μόνο ένα πεδίο
updateMovie(1, { id: 2 });                         // ❌ το id δεν αλλάζει
```
Αν αύριο προσθέσεις `director` στο `Movie`, **όλοι** οι παραπάνω τύποι το παίρνουν αυτόματα (εκτός από το `Pick`, που κρατάει μόνο όσα ονόμασες).

Τα `ReturnType` και `Awaited` βολεύουν όταν ο τύπος «βγαίνει» από κάποια function που δεν έγραψες εσύ:
```ts
type ShowsData = Awaited<ReturnType<typeof fetchShows>>;   // ό,τι επιστρέφει η fetchShows, χωρίς το Promise
```

### 2. `keyof` και indexed access
```ts
type MovieKey = keyof Movie;         // "id" | "title" | "year" | "rating"
type Title = Movie["title"];         // string

const sortBy = (list: Movie[], key: keyof Movie) => { ... };
sortBy(movies, "year");    // ✅
sortBy(movies, "yeer");    // ❌
```
- Το **`keyof Movie`** δίνει την ένωση των **ονομάτων** των πεδίων. Αν προσθέσεις πεδίο στο `Movie`, το `keyof` ενημερώνεται μόνο του.
- Το **`Movie["title"]`** δίνει τον **τύπο** ενός πεδίου, όπως το `movie.title` δίνει την τιμή του. Χρήσιμο όταν θες «ό,τι τύπο έχει το id, αυτόν»:
```ts
const findMovie = (id: Movie["id"]) => …;   // αν το id γίνει string αύριο, αλλάζει κι εδώ
```

### 3. `typeof` για τύπους από τιμές
```ts
const defaultSettings = { theme: "dark", lang: "el", daily: true };
type Settings = typeof defaultSettings; // { theme: string; lang: string; daily: boolean }
```
Υπάρχουν **δύο** `typeof`, ανάλογα με το πού τα γράφεις:
```ts
if (typeof x === "string")     // σε κώδικα (JS): επιστρέφει ένα string στην εκτέλεση
type S = typeof defaultSettings;  // σε τύπο (TS): «δώσε μου τον τύπο αυτής της τιμής»
```
Το δεύτερο αντιστρέφει τη συνηθισμένη σειρά: αντί να γράψεις τύπο και μετά τιμή, γράφεις την τιμή και **βγάζεις** τον τύπο από αυτήν. Χρήσιμο για ρυθμίσεις, σταθερές, αρχικές τιμές.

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
Διάβασε το `{ [K in keyof T]: boolean }` σαν βρόχο `for` για τύπους:
```
for (κάθε K από τα κλειδιά του T) {
  φτιάξε πεδίο K με τύπο boolean
}

T = Movie → κλειδιά: id, title, year, rating
          → { id: boolean; title: boolean; year: boolean; rating?: boolean }
```
Και το `T[K]` σημαίνει «ο τύπος που είχε αυτό το πεδίο στο T». Έτσι το `MyPartial` κρατάει τους ίδιους τύπους, απλώς προσθέτει `?` σε όλα.

Ένα ακόμα χρήσιμο: «για κάθε πεδίο, μια function που το αλλάζει»:
```ts
type Setters<T> = { [K in keyof T as `set${Capitalize<string & K>}`]: (value: T[K]) => void };

type MovieSetters = Setters<{ title: string; year: number }>;
// { setTitle: (value: string) => void; setYear: (value: number) => void }
```
(Εδώ μπλέκονται mapped + template literal types. Δεν χρειάζεται να το γράφεις, αρκεί να καταλαβαίνεις τι κάνει όταν το δεις.)

### 5. Template literal types
```ts
type Size = "w185" | "w342" | "w500";
type PosterUrl = `https://image.tmdb.org/t/p/${Size}/${string}`;

type EventName = `on${Capitalize<"press" | "longPress">}`; // "onPress" | "onLongPress"

type Route = `/movie/${number}`;
const r: Route = "/movie/42";      // ✅
// const bad: Route = "/movie/abc"; // ❌
```
Είναι τα template strings της εβδ. 1 (`` `Γεια ${name}` ``), αλλά για **τύπους**: φτιάχνουν «μοτίβα» από strings. Με ένωση μέσα, βγάζουν όλους τους συνδυασμούς:
```ts
type Size = "s" | "m" | "l";
type Color = "red" | "blue";
type Variant = `${Color}-${Size}`;   // "red-s" | "red-m" | "red-l" | "blue-s" | "blue-m" | "blue-l"
```
Έτσι λειτουργούν τα **typed routes** του Expo Router (εβδ. 7): από τα αρχεία του `app/` φτιάχνει τύπους σαν `` `/movie/${string}` ``, και γι' αυτό σε προειδοποιεί όταν γράφεις λάθος `href`.

Βοηθητικοί για strings: `Uppercase<…>`, `Lowercase<…>`, `Capitalize<…>`, `Uncapitalize<…>`.

### 6. Conditional types (μόνο για να τους αναγνωρίζεις)
```ts
type IsString<T> = T extends string ? "ναι" : "όχι";
type A = IsString<"x">; // "ναι"
```
Τους βλέπεις σε βιβλιοθήκες. Σπάνια θα γράψεις δικούς σου.

Διαβάζονται σαν το ternary της JS (`a ? b : c`), αλλά για τύπους: «αν ο T ταιριάζει με το string, τότε "ναι", αλλιώς "όχι"». Μερικοί από τους utility types της §1 είναι γραμμένοι έτσι, π.χ.:
```ts
type MyNonNullable<T> = T extends null | undefined ? never : T;
type X = MyNonNullable<string | null>;   // string (το null «εξαφανίστηκε» ως never)
```

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| ξαναγράφεις τα πεδία για τη φόρμα | ξεσυγχρονίζονται με το `Movie` | `Omit<Movie, "id">` |
| `Partial` στο κανονικό μοντέλο | όλα γίνονται προαιρετικά παντού | `Partial` μόνο για «αλλαγές» |
| `key: string` αντί για `keyof Movie` | δέχεται και λάθος ονόματα | `keyof Movie` |
| `typeof Movie` (Movie είναι type) | σφάλμα: το `typeof` θέλει τιμή | `Movie` κατευθείαν |
| τεράστιοι «έξυπνοι» τύποι | κανείς δεν τους καταλαβαίνει | απλοί τύποι, όσο γίνεται |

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
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 12 – Μέρα 2"`, `git push`.
