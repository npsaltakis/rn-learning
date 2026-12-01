# Εβδ. 12 – Μέρα 4: Generics με constraints

Στην εβδ. 2 είδες το `<T>`. Σήμερα μαθαίνεις να βάζεις **όρια** σε ένα generic, και να γράφεις ξαναχρησιμοποιήσιμες functions και hooks που δουλεύουν με οποιονδήποτε τύπο, χωρίς `any`.

## Θεωρία (20')

### 1. `extends`: «οποιοσδήποτε τύπος, αρκεί να έχει…»
```ts
const byId = <T extends { id: number }>(list: T[], id: number): T | undefined => {
  return list.find((item) => item.id === id);
};

byId(movies, 1);            // ✅ T = Movie
byId(users, 7);             // ✅ T = User
byId(["a", "b"], 1);        // ❌ το string δεν έχει id
```
Χωρίς το `extends`, η TS δεν θα σε άφηνε να γράψεις `item.id`, γιατί δεν θα ήξερε ότι υπάρχει.

Θυμήσου το generic της εβδ. 2: το `T` είναι μια «θέση για τύπο» που τη συμπληρώνει όποιος καλεί τη function. Χωρίς περιορισμό, το `T` μπορεί να είναι **οτιδήποτε** (ένας αριθμός, ένα string), οπότε η TS σε αφήνει να κάνεις μόνο ό,τι γίνεται σε **όλα**: σχεδόν τίποτα.

Το `T extends { id: number }` είναι **συμβόλαιο**: «δέχομαι οποιονδήποτε τύπο, **αρκεί** να έχει `id: number`». Μπορεί να έχει και άλλα πεδία:

| Καλείς με | `T` γίνεται | Περνάει; |
|---|---|---|
| `Movie[]` (`id`, `title`, `year`) | `Movie` | ✅ έχει `id` |
| `User[]` (`id`, `email`) | `User` | ✅ έχει `id` |
| `{ name: string }[]` | — | ❌ δεν έχει `id` |
| `{ id: string }[]` | — | ❌ το `id` δεν είναι number |

Γιατί `T` και όχι απλώς `{ id: number }`;
```ts
const byId1 = (list: { id: number }[], id: number) => list.find((i) => i.id === id);
byId1(movies, 1)?.title;   // ❌ η TS ξέχασε ότι ήταν Movie: ξέρει μόνο ότι έχει id

const byId2 = <T extends { id: number }>(list: T[], id: number) => list.find((i) => i.id === id);
byId2(movies, 1)?.title;   // ✅ επιστρέφει Movie, με όλα του τα πεδία
```
Το `T` **θυμάται** τον ακριβή τύπο που μπήκε και τον δίνει πίσω.

### 2. `K extends keyof T`
```ts
const pluck = <T, K extends keyof T>(list: T[], key: K): T[K][] => {
  return list.map((item) => item[key]);
};

pluck(movies, "title"); // string[]
pluck(movies, "year");  // number[]
```
Δύο θέσεις, η δεύτερη εξαρτάται από την πρώτη:
```
pluck(movies, "title")
  T  = Movie                          (από το movies)
  K  = "title"                        (από το "title", και ελέγχεται ότι είναι keyof Movie)
  T[K] = Movie["title"] = string      (Μέρα 2: indexed access)
  επιστρέφει string[]
```
Αν γράψεις `pluck(movies, "titel")`, η TS λέει «"titel" δεν είναι keyof Movie», και σου δείχνει τα σωστά στην αυτόματη συμπλήρωση.

Το ίδιο μοτίβο σε μια γενική ταξινόμηση:
```ts
const sortBy = <T, K extends keyof T>(list: T[], key: K): T[] =>
  [...list].sort((a, b) => (a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0));

sortBy(movies, "year");
sortBy(users, "email");
```

### 3. Προεπιλεγμένοι τύποι
```ts
type ApiResponse<T = unknown> = { data: T; error: string | null };
const r: ApiResponse = { data: 1, error: null }; // T = unknown
```
Όπως οι προεπιλεγμένες τιμές σε ορίσματα functions (`(initial = false) =>`), αλλά για τύπους. Αν δώσεις `T`, παίρνει αυτό, αλλιώς το προεπιλεγμένο:
```ts
const a: ApiResponse<Movie[]> = { data: movies, error: null };   // T = Movie[]
const b: ApiResponse = { data: "οτιδήποτε", error: null };       // T = unknown
```

### 4. Πολλά generics
```ts
const groupBy = <T, K extends PropertyKey>(list: T[], getKey: (item: T) => K): Record<K, T[]> => {
  const out = {} as Record<K, T[]>;
  for (const item of list) {
    const k = getKey(item);
    (out[k] ??= []).push(item);
  }
  return out;
};

const byDecade = groupBy(movies, (m) => `${Math.floor(m.year / 10) * 10}s`);
// Record<string, Movie[]>
```
Το `PropertyKey` είναι `string | number | symbol`: ό,τι μπορεί να είναι κλειδί object. Το `??=` σημαίνει «αν είναι `null`/`undefined`, βάλε αυτό».

Τι κάνει, βήμα-βήμα:
```
movies = [Rocky 1976, Alien 1979, Creed 2015]
getKey = (m) => "1970s" / "1970s" / "2010s"

Rocky → k = "1970s" → out["1970s"] δεν υπάρχει → ??= [] → push → { "1970s": [Rocky] }
Alien → k = "1970s" → υπάρχει                   → push → { "1970s": [Rocky, Alien] }
Creed → k = "2010s" → ??= []                    → push → { …, "2010s": [Creed] }
```
- Το `(out[k] ??= [])` είναι συντομία του `if (!out[k]) out[k] = []; out[k]` σε μία έκφραση.
- Το `{} as Record<K, T[]>` χρειάζεται `as` γιατί ένα άδειο `{}` «δεν έχει ακόμα» όλα τα κλειδιά. Είναι από τις λίγες περιπτώσεις όπου το `as` δικαιολογείται: ξέρεις ότι θα το γεμίσεις.
- Δύο generics: το `T` (τι είναι τα στοιχεία) και το `K` (τι είναι τα κλειδιά). Τα μαντεύει και τα δύο η TS από τα ορίσματα.

### 5. Η TS μαντεύει το `T` μόνη της
Σπάνια γράφεις `byId<Movie>(...)`. Η TS το βρίσκει από τα ορίσματα. Το γράφεις μόνο όταν δεν μπορεί να το μαντέψει, π.χ. `useState<Movie | null>(null)`.

Γιατί στο `useState(null)` δεν μπορεί: από το `null` η TS βγάζει `T = null`, άρα θα μπορούσες να βάζεις **μόνο** `null` για πάντα. Το ίδιο με τον άδειο πίνακα (`useState([])` → `never[]`, εβδ. 4). Όταν η αρχική τιμή δεν «δείχνει» τι θα έρθει αργότερα, το λες εσύ.

| Κλήση | Η TS βγάζει | Χρειάζεται `<…>`; |
|---|---|---|
| `useState(0)` | `number` | όχι |
| `useState<Movie[]>([])` | `Movie[]` | **ναι** |
| `useQuery({ queryFn: fetchShows })` | ό,τι επιστρέφει η `fetchShows` | όχι |
| `useRef<TextInput>(null)` | `TextInput` | **ναι** |
| `byId(movies, 1)` | `Movie` | όχι |

### 6. Generic hooks και components
```tsx
import { Fragment } from "react";
import type { ReactNode } from "react";

type ListProps<T> = {
  items: T[];
  renderItem: (item: T) => ReactNode;
  keyOf: (item: T) => string;
};

function List<T>({ items, renderItem, keyOf }: ListProps<T>) {
  return <>{items.map((i) => <Fragment key={keyOf(i)}>{renderItem(i)}</Fragment>)}</>;
}

<List items={movies} keyOf={(m) => String(m.id)} renderItem={(m) => <Text>{m.title}</Text>} />
// μέσα στο renderItem, το m είναι Movie, χωρίς να το πεις
```
Έτσι ακριβώς είναι φτιαγμένο και το `FlatList`!

Η «ροή» του τύπου:
```
<List items={movies} …>
       └─ items: T[] = Movie[]  →  T = Movie
                                    ├─ keyOf:     (item: Movie) => string
                                    └─ renderItem:(item: Movie) => ReactNode
```
Δίνεις τα δεδομένα **μία** φορά, και η TS «σπρώχνει» τον τύπο τους σε όλα τα άλλα props.

⚠️ Γιατί `function List<T>` και όχι `const List = <T,>(…) =>`; Και τα δύο δουλεύουν. Το `function` απλώς αποφεύγει το κόμμα `<T,>` που χρειάζεται στα `.tsx` (εβδ. 5).

### 7. Πότε **όχι** generics
Αν μια function δουλεύει μόνο με `Movie`, γράψε `Movie`. Generics μόνο όταν η ίδια λογική εφαρμόζεται σε **πολλούς** τύπους.

Ένα σημάδι ότι **δεν** χρειάζεσαι generic: το `T` εμφανίζεται **μία** μόνο φορά.
```ts
const log = <T,>(x: T) => console.log(x);   // ❌ το T δεν «συνδέει» τίποτα με τίποτα
const log = (x: unknown) => console.log(x); // ✅ ίδιο αποτέλεσμα, πιο απλό
```
Το generic αξίζει όταν **συνδέει** δύο σημεία: «ό,τι μπαίνει εδώ, βγαίνει εκεί» (`byId`), «το κλειδί ανήκει σε αυτό το object» (`pluck`), «ό,τι είναι τα items, αυτό παίρνει το renderItem» (`List`).

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `item.id` με σκέτο `<T>` | «Property 'id' does not exist on type 'T'» | `<T extends { id: number }>` |
| `key: string` για πεδίο | δέχεται λάθος ονόματα | `K extends keyof T` |
| `<T>` σε arrow, σε `.tsx` | η TS το θεωρεί JSX | `<T,>` ή `function` |
| `useState([])` | `never[]` | `useState<Movie[]>([])` |
| generic που εμφανίζεται μία φορά | περιττή πολυπλοκότητα | κανονικός τύπος ή `unknown` |

## Άσκηση (40')

Στο `week12/day04/index.ts`:

1. `byId<T extends { id: number }>` και δοκίμασέ το με `Movie[]` και `User[]`. Δοκίμασε κι έναν πίνακα χωρίς `id`.
2. `pluck<T, K extends keyof T>` και δες τους τύπους που βγάζει.
3. `groupBy` και ομαδοποίησε ταινίες ανά δεκαετία και ανά είδος.
4. `uniqueBy<T>(list: T[], key: keyof T): T[]`: κρατάει μόνο το πρώτο από όσα έχουν ίδια τιμή στο `key`.
5. `paginate<T>(list: T[], page: number, size: number): { items: T[]; total: number; hasNext: boolean }`.
6. Generic `Result<T, E = Error> = { ok: true; value: T } | { ok: false; error: E }` και μια `safe<T>(fn: () => Promise<T>): Promise<Result<T>>` που **δεν** πετάει ποτέ σφάλμα, αλλά το επιστρέφει. Χρησιμοποίησέ την με το TVmaze.
7. **Bonus:** `type DeepPartial<T> = { [K in keyof T]?: T[K] extends object ? DeepPartial<T[K]> : T[K] }` και δοκίμασέ το στο `user.settings` της εβδ. 11.

```
npx tsc --noEmit
```

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 12 – Μέρα 4"`, `git push`.
