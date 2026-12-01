# Εβδ. 12 – Μέρα 1: Narrowing και type guards

Στην εβδ. 2 είδες το βασικό narrowing με `typeof`. Σήμερα όλα τα εργαλεία που έχει η TS για να «στενεύει» έναν τύπο, και πώς φτιάχνεις τα δικά σου.

Ασκήσεις σε `week12/dayXX/index.ts`, έλεγχος με `npx tsc --noEmit`.

## Θεωρία (20')

### 0. Τι είναι το narrowing
Όταν μια μεταβλητή μπορεί να είναι «πολλά πράγματα» (`string | number | null`), η TS σε αφήνει να κάνεις μόνο ό,τι επιτρέπεται σε **όλα**. Κάθε έλεγχος που γράφεις (`if`, `switch`, `return`) «στενεύει» (narrow) τις επιλογές, και από εκεί και κάτω η TS ξέρει περισσότερα.

```ts
const show = (rating: number | null) => {
  rating.toFixed(1);          // ❌ μπορεί να είναι null

  if (rating === null) {
    return "—";               // εδώ: rating είναι null
  }
  return rating.toFixed(1);   // εδώ: rating είναι ΜΟΝΟ number ✅
};
```
Πέρνα το ποντίκι πάνω από το `rating` σε κάθε γραμμή στον editor: θα δεις τον τύπο να αλλάζει. Η TS «διαβάζει» τη ροή του κώδικα όπως εσύ.

Το έχεις ήδη κάνει πολλές φορές: `if (!movie) return …` (εβδ. 7), `if (isPending) return …` (εβδ. 8), `if (e instanceof Error)` (εβδ. 11). Σήμερα τα βλέπουμε όλα μαζί.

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

| Έλεγχος | Για | Παράδειγμα |
|---|---|---|
| `=== null`, `=== undefined` | null / undefined | `if (x === null) return;` |
| `typeof x === "…"` | primitives: `"string"`, `"number"`, `"boolean"`, `"object"`, `"function"` | `typeof x === "string"` |
| `Array.isArray(x)` | πίνακες | (το `typeof []` λέει `"object"`!) |
| `x instanceof C` | objects από class (`Date`, `Error`, δικά σου) | `e instanceof ApiError` |
| `"key" in x` | objects που διαφέρουν σε ένα πεδίο | `"seasons" in m` |
| `x.kind === "…"` | discriminated unions (Μέρα 3) | `action.type === "add"` |

Μετά το `return` στο `if`, η TS ξέρει ότι από κάτω **δεν** ισχύει η συνθήκη. Γι' αυτό το μοτίβο «early return» (έξοδος νωρίς) κάνει τον κώδικα πιο καθαρό:
```ts
// αντί για φωλιασμένα if…
if (user) { if (user.email) { if (user.email.includes("@")) { … } } }

// …έξοδος νωρίς, και από κάτω όλα είναι σίγουρα
if (!user) return;
if (!user.email) return;
if (!user.email.includes("@")) return;
…   // εδώ: user και user.email σίγουρα υπάρχουν
```

### 2. Truthiness: προσοχή στο 0 και στο ""
```ts
const show = (rating: number | undefined) => {
  if (rating) { ... }                // ❌ το 0 θεωρείται «κενό»
  if (rating !== undefined) { ... }  // ✅
};
```
Οι «ψεύτικες» (falsy) τιμές της JavaScript είναι: `false`, `0`, `""`, `null`, `undefined`, `NaN`. Ένα `if (x)` τις πετάει **όλες** μαζί, και η TS το καταλαβαίνει. Συχνά όμως το `0` ή το `""` είναι **κανονικές** τιμές:

| Τιμή | `if (x)` | Πρόβλημα |
|---|---|---|
| βαθμολογία `0` | false | «δεν έχει βαθμολογία» ενώ έχει 0 ⭐ |
| `""` σε input | false | συνήθως εντάξει (κενό = τίποτα) |
| ποσότητα `0` | false | «δεν υπάρχει» ενώ είναι 0 τεμάχια |

Ίδια ιδέα με το `??` της εβδ. 1: `rating ?? "—"` αντικαθιστά **μόνο** το `null`/`undefined`, ενώ το `rating || "—"` αντικαθιστά και το `0`.

### 3. Δικά σου type guards: `x is T`
Όταν ο έλεγχος είναι πολύπλοκος, τον βάζεις σε function που λέει στην TS τι αποδεικνύει:
```ts
const isSeries = (m: Movie | Series): m is Series => {
  return "seasons" in m;
};

const items: (Movie | Series)[] = [...];
const series = items.filter(isSeries); // Series[] ✅ (όχι (Movie | Series)[])
```
Το `m is Series` στη θέση του τύπου επιστροφής σημαίνει: «αν επιστρέψω `true`, τότε το `m` είναι `Series`». Η function επιστρέφει κανονικό `boolean`, αλλά η TS **μαθαίνει** κάτι από αυτό:
```ts
if (isSeries(item)) {
  item.seasons;   // ✅ εδώ ξέρει ότι είναι Series
} else {
  item.runtime;   // ✅ και εδώ ότι είναι Movie
}
```
Χωρίς το `m is Series` (σκέτο `: boolean`), η TS δεν θα «στένευε» τίποτα.

⚠️ Η TS **σε εμπιστεύεται**: δεν ελέγχει ότι ο έλεγχός σου είναι σωστός. Αν γράψεις `m is Series` αλλά ελέγξεις λάθος πράγμα, θα σε πιστέψει και θα σκάσει στην εκτέλεση. Κράτα τα type guards απλά.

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
Σύγκριση με το `!` (non-null assertion) που είδες στο Supabase (εβδ. 9):
```ts
session!.user.id;                       // «πίστεψέ με, δεν είναι null»: αν είναι, σκάει με ασαφές μήνυμα
assert(session, "Δεν υπάρχει session"); // ελέγχει ΣΤ' ΑΛΗΘΕΙΑ, και σκάει με ΤΟ ΔΙΚΟ ΣΟΥ μήνυμα
```
Το `assert` είναι καλύτερο όταν «δεν πρέπει ποτέ να συμβεί, αλλά αν συμβεί θέλω να ξέρω πού».

⚠️ Οι assertion functions θέλουν τη μορφή `function`, όχι arrow (`const assert = …`), αλλιώς η TS διαμαρτύρεται.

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

`unknown` ή `any`;

| | `any` | `unknown` |
|---|---|---|
| Σημαίνει | «σταμάτα να ελέγχεις» | «δεν ξέρω ακόμα τι είναι» |
| `x.title` | ✅ επιτρέπεται (και σκάει στην εκτέλεση αν δεν υπάρχει) | ❌ πρώτα έλεγξε |
| Ασφάλεια | καμία, «μολύνει» ό,τι αγγίζει | πλήρης |

Κανόνας: όπου θα έγραφες `any`, γράψε `unknown` και κάνε narrowing. Το `any` είναι σαν να κλείνεις τον συναγερμό επειδή χτυπάει.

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
Πώς δουλεύει: κάθε `case` «αφαιρεί» μία επιλογή. Μετά από τα 4, στο `default` δεν έχει μείνει **τίποτα**, και ο τύπος του `s` είναι `never` («αδύνατο»). Η ανάθεση `never = s` περνάει.

Αν αύριο προσθέσεις `"cancelled"` στο `Status` και ξεχάσεις το `case`, στο `default` το `s` θα είναι `"cancelled"`, και η TS θα πει: «Type '"cancelled"' is not assignable to type 'never'». Σε **κάθε** switch που ξέχασες. Χωρίς αυτό, η function θα επέστρεφε σιωπηλά `undefined`.

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `if (rating)` για αριθμό | το `0` θεωρείται «κενό» | `rating !== undefined` / `??` |
| `typeof x === "array"` | δεν υπάρχει τέτοιο | `Array.isArray(x)` |
| `typeof null === "object"` | true! (ιστορικό λάθος της JS) | έλεγξε `null` πρώτα |
| type guard χωρίς `x is T` | η TS δεν στενεύει τον τύπο | `(x): x is T =>` |
| `any` για άγνωστα δεδομένα | χάνεις κάθε έλεγχο | `unknown` + narrowing ή Zod |
| `!` παντού | σκάει χωρίς εξήγηση | narrowing ή `assert` |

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
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 12 – Μέρα 1"`, `git push`.
