# Εβδ. 12 – Μέρα 1: Narrowing και type guards

Στην εβδ. 2 είδες το βασικό narrowing με `typeof`. Σήμερα όλα τα εργαλεία που έχει η TS για να «στενεύει» έναν τύπο, και πώς φτιάχνεις τα δικά σου.

Ασκήσεις σε `week12/dayXX/index.ts`, έλεγχος με `npx tsc --noEmit`.

## Θεωρία (20')

### 1. Όλοι οι τρόποι narrowing
```ts
const f = (x: string | number | null | string[] | Date) => {
  if (x === null) return;                  // equality
  if (typeof x === "string") x.toUpperCase(); // typeof
  if (Array.isArray(x)) x.join(", ");      // Array.isArray
  if (x instanceof Date) x.getFullYear();  // instanceof
};
```
```ts
type Movie = { title: string; runtime: number };
type Series = { title: string; seasons: number };

const len = (m: Movie | Series) => {
  if ("seasons" in m) return `${m.seasons} σεζόν`; // in
  return `${m.runtime} λεπτά`;
};
```

### 2. Truthiness: προσοχή στο 0 και στο ""
```ts
const show = (rating: number | undefined) => {
  if (rating) { ... }                // ❌ το 0 θεωρείται «κενό»
  if (rating !== undefined) { ... }  // ✅
};
```

### 3. Δικά σου type guards: `x is T`
Όταν ο έλεγχος είναι πολύπλοκος, τον βάζεις σε function που λέει στην TS τι αποδεικνύει:
```ts
const isSeries = (m: Movie | Series): m is Series => {
  return "seasons" in m;
};

const items: (Movie | Series)[] = [...];
const series = items.filter(isSeries); // Series[] ✅ (όχι (Movie | Series)[])
```

### 4. Φιλτράρισμα `null` / `undefined`
```ts
const posters = movies.map((m) => m.poster_path); // (string | null)[]

const clean = posters.filter((p): p is string => p !== null); // string[]
```
💡 Στις νεότερες εκδόσεις της TS, ακόμα και το σκέτο `.filter((p) => p !== null)` καταλαβαίνει μόνο του τον τύπο.

### 5. Assertion functions: «αν δεν ισχύει, σταμάτα»
```ts
function assert(cond: unknown, msg: string): asserts cond {
  if (!cond) throw new Error(msg);
}

const session = getSession(); // Session | null
assert(session, "Δεν υπάρχει session");
session.user.id;              // ✅ από εδώ και πέρα η TS ξέρει ότι δεν είναι null
```

### 6. `unknown`: ο σωστός τύπος για «δεν ξέρω»
```ts
const parse = (raw: string): unknown => JSON.parse(raw);

const data = parse('{"title":"Rocky"}');
// data.title;                           // ❌ η TS δεν σε αφήνει
if (typeof data === "object" && data !== null && "title" in data) {
  console.log(data.title);               // ✅
}
```
Αυτό το «χειροποίητο» έλεγχο τον κάνει πολύ πιο εύκολα το **Zod**: `movieSchema.parse(data)`.

### 7. Exhaustiveness: «τα κάλυψα όλα;»
```ts
type Status = "idle" | "loading" | "error" | "success";

const label = (s: Status): string => {
  switch (s) {
    case "idle": return "—";
    case "loading": return "Φόρτωση…";
    case "error": return "Σφάλμα";
    case "success": return "OK";
    default: {
      const never: never = s; // αν προσθέσεις νέα τιμή στο Status, εδώ βγαίνει σφάλμα
      return never;
    }
  }
};
```

## Άσκηση (40')

Στο `week12/day01/index.ts`:

1. Φτιάξε `Movie`, `Series` και `Documentary` (με πεδίο `topic`), και έναν πίνακα με ανακατεμένα.
2. Γράψε τρία type guards: `isMovie`, `isSeries`, `isDocumentary`. Με `filter` βγάλε τρεις πίνακες με σωστούς τύπους. Πέρνα το ποντίκι πάνω τους για να το επιβεβαιώσεις.
3. Γράψε `describe(item)` που χρησιμοποιεί `in` για κάθε είδος.
4. Γράψε `assert` και χρησιμοποίησέ το σε μια function που παίρνει `string | undefined`.
5. Γράψε `isShow(x: unknown): x is Show` που ελέγχει «με το χέρι» ότι ένα object από `JSON.parse` έχει `id: number` και `name: string`.
6. Κάνε το `label(status)` με exhaustiveness check. Πρόσθεσε `"offline"` στο `Status` και δες το σφάλμα.
7. **Bonus:** γράψε generic `isDefined<T>(x: T | null | undefined): x is T` και χρησιμοποίησέ το σε 3 διαφορετικούς πίνακες.

```
npx tsc --noEmit
```

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 12 – Μέρα 1"`, `git push`.
