# Εβδ. 2 – Μέρα 1: TypeScript: types, type inference

Η TypeScript είναι JavaScript **με τύπους**. Σου λέει τα λάθη **πριν** τρέξεις τον κώδικα: γράφεις `movie.titel` αντί για `movie.title` και το VS Code το κοκκινίζει αμέσως. Όλα τα σοβαρά React Native projects γράφονται σε TS.

## Μία φορά: στήσιμο

Στον φάκελο του repo τρέξε:
```
npm install
```
Εγκαθιστά την TypeScript (είναι ήδη δηλωμένη στο `package.json`). Ο φάκελος `node_modules` δεν ανεβαίνει στο GitHub, οπότε στη δουλειά κάνεις κι εκεί μία φορά `npm install`.

**Δύο εντολές θα χρησιμοποιείς:**
```
node week02/day01/index.ts     # τρέχει τον κώδικα
npx tsc --noEmit               # ελέγχει τους τύπους σε όλα τα .ts αρχεία
```
⚠️ Το `node` **δεν** ελέγχει τύπους, απλώς τους αγνοεί και τρέχει. Τα λάθη τύπων τα βλέπεις στο VS Code (κόκκινη γραμμή) ή με το `npx tsc --noEmit`.

## Θεωρία (20')

### 1. Βασικοί τύποι
```ts
const title: string = "Rocky";
const year: number = 1976;
const isClassic: boolean = true;

let rating: number = 8;
rating = "πολύ καλό"; // ❌ Type 'string' is not assignable to type 'number'
```

### 2. Type inference: η TS μαντεύει μόνη της
Τις περισσότερες φορές **δεν** χρειάζεται να γράψεις τύπο:
```ts
const title = "Rocky"; // η TS ξέρει ότι είναι string
let views = 0;         // number
views = "πολλά";       // ❌ σφάλμα, χωρίς να γράψεις τίποτα
```
Κανόνας: αφήνεις την TS να μαντεύει στις μεταβλητές και γράφεις τύπους **στα ορίσματα των functions**.

### 3. Πίνακες
```ts
const titles: string[] = ["Rocky", "Rambo"];
const years = [1976, 1982]; // number[] αυτόματα
titles.push(42); // ❌
```

### 4. Functions
```ts
const movieAge = (year: number): number => {
  return 2026 - year;
};

movieAge(1976);    // ✅
movieAge("1976");  // ❌ Argument of type 'string' is not assignable…
```
Το `: number` μετά τις παρενθέσεις είναι ο τύπος που **επιστρέφει**. Συνήθως το μαντεύει κι αυτό.

### 5. Objects
```ts
const movie: { title: string; year: number } = {
  title: "Rocky",
  year: 1976,
};
movie.titel; // ❌ Property 'titel' does not exist… Did you mean 'title'?
```
Αύριο θα δούμε πώς δίνουμε όνομα σε τέτοιους τύπους.

### 6. `any` και `unknown`
- `any`: «κλείσε τα μάτια», η TS δεν ελέγχει τίποτα. **Απόφυγέ το.**
- `unknown`: «δεν ξέρω τι είναι», η TS σε αναγκάζει να ελέγξεις πριν το χρησιμοποιήσεις.

## Άσκηση (40')

Στο `week02/day01/index.ts`:

1. Ξαναγράψε σε TS την άσκηση της Μέρας 1 (`movieAge`, `describe`, `addView`, `rating`), με τύπους στα ορίσματα.
2. Κάλεσε επίτηδες τη `movieAge("1976")` με string. Δες το κόκκινο στο VS Code και τρέξε `npx tsc --noEmit` για να δεις το σφάλμα. Μετά διόρθωσέ το.
3. Φτιάξε έναν πίνακα `string[]` με 3 ταινίες και δοκίμασε να κάνεις `push` έναν αριθμό. Τι λέει η TS;
4. Πέρνα το ποντίκι πάνω από μεταβλητές που **δεν** έχουν τύπο: το VS Code σού δείχνει τι μάντεψε η TS.
5. **Bonus:** γράψε `const formatPrice = (price: number, currency: string): string => ...` που επιστρέφει `"12.50 €"`.

```
node week02/day01/index.ts
```
```
npx tsc --noEmit
```

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 2 – Μέρα 1"`, `git push`.
