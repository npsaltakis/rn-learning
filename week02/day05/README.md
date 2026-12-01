# Εβδ. 2 – Μέρα 5: Modules: import / export

Μια app έχει δεκάδες αρχεία: ένα για κάθε οθόνη, component, τύπους, κλήσεις API. Τα αρχεία μοιράζονται κώδικα με `export` και `import`.

## Θεωρία (20')

### 1. Named export
`week02/day05/movies.ts`:
```ts
export type Movie = { title: string; year: number };

export const movies: Movie[] = [
  { title: "Rocky", year: 1976 },
  { title: "Creed", year: 2015 },
];

export const describe = (m: Movie): string => {
  return `${m.title} (${m.year})`;
};
```

`week02/day05/index.ts`:
```ts
import { movies, describe } from "./movies.ts";
import type { Movie } from "./movies.ts";

movies.forEach((m) => console.log(describe(m)));
```
- Τα ονόματα μέσα στα `{ }` πρέπει να είναι **ακριβώς** ίδια με τα export.
- Για τύπους γράφεις `import type`.
- Το `./` σημαίνει «στον ίδιο φάκελο».

### 2. Default export
Ένα «κύριο» πράγμα ανά αρχείο:
```ts
// format.ts
const formatYear = (y: number) => `έτος ${y}`;
export default formatYear;
```
```ts
// index.ts
import formatYear from "./format.ts"; // χωρίς { }, και με όποιο όνομα θες
```
💡 Στο Expo Router κάθε οθόνη είναι ένα **default export**. Τα υπόλοιπα (components, hooks, τύποι) συνήθως είναι named.

### 3. Μετονομασία
```ts
import { describe as describeMovie } from "./movies.ts";
```

### 4. Πακέτα από το npm
```ts
import { readFile } from "node:fs/promises"; // ενσωματωμένο στο Node
import { useState } from "react";           // πακέτο από node_modules
```
Χωρίς `./` σημαίνει «πακέτο», όχι δικό σου αρχείο.

### 5. Γιατί `.ts` στο τέλος;
Εδώ τρέχουμε τα αρχεία κατευθείαν με `node`, που θέλει ολόκληρο το όνομα. Στα React και Expo projects γράφεις σκέτο `"./movies"`, γιατί το εργαλείο τα βρίσκει μόνο του.

### 6. Top-level `await`
Σε modules μπορείς να γράψεις `await` κατευθείαν, χωρίς `async` function:
```ts
const res = await fetch("https://api.tvmaze.com/shows/1");
console.log((await res.json()).name);
```

## Άσκηση (40')

Στον φάκελο `week02/day05/` φτιάξε 4 αρχεία:

1. `types.ts`: `export type Show = { ... }` και `export type SearchResult = { ... }` (από χθες).
2. `api.ts`: `export const searchShows = async (q: string): Promise<SearchResult[]> => { ... }`, με `import type` από το `types.ts`.
3. `format.ts`: ένα **default export** `formatShow(show: Show): string` που επιστρέφει μια όμορφη γραμμή.
4. `index.ts`: κάνει import από τα άλλα τρία, ψάχνει με top-level `await` και τυπώνει τα αποτελέσματα.
5. Γράψε επίτηδες λάθος όνομα σε ένα import (π.χ. `{ serchShows }`) και δες τι λέει το VS Code.
6. **Bonus:** πρόσθεσε στο `format.ts` και ένα named export `formatRating(rating: number | null): string` και κάνε import και τα δύο μαζί: `import formatShow, { formatRating } from "./format.ts";`

```
node week02/day05/index.ts
```
```
npx tsc --noEmit
```

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 2 – Μέρα 5"`, `git push`.
