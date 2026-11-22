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

### 2. `K extends keyof T`
```ts
const pluck = <T, K extends keyof T>(list: T[], key: K): T[K][] => {
  return list.map((item) => item[key]);
};

pluck(movies, "title"); // string[]
pluck(movies, "year");  // number[]
```

### 3. Προεπιλεγμένοι τύποι
```ts
type ApiResponse<T = unknown> = { data: T; error: string | null };
const r: ApiResponse = { data: 1, error: null }; // T = unknown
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

### 5. Η TS μαντεύει το `T` μόνη της
Σπάνια γράφεις `byId<Movie>(...)`. Η TS το βρίσκει από τα ορίσματα. Το γράφεις μόνο όταν δεν μπορεί να το μαντέψει, π.χ. `useState<Movie | null>(null)`.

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

### 7. Πότε **όχι** generics
Αν μια function δουλεύει μόνο με `Movie`, γράψε `Movie`. Generics μόνο όταν η ίδια λογική εφαρμόζεται σε **πολλούς** τύπους.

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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 12 – Μέρα 4"`, `git push`.
