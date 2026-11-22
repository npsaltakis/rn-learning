# Εβδ. 18 – Μέρα 1: Jest: unit tests 🧪

Στην εβδ. 10 έγραψες τα πρώτα σου tests για έναν reducer. Αυτή την εβδομάδα χτίζεις ένα πραγματικό «δίχτυ ασφαλείας»: tests που τρέχουν σε δευτερόλεπτα και σου λένε αν χάλασες κάτι, **πριν** το δει ο χρήστης.

## Στήσιμο στο `movies-app`
```
npx expo install jest-expo jest @types/jest -- --save-dev
```
Στο `package.json`:
```json
"scripts": {
  "test": "jest",
  "test:watch": "jest --watch"
},
"jest": { "preset": "jest-expo" }
```

## Θεωρία (20')

### 1. Η πυραμίδα των tests
```
        ▲  E2E (λίγα, αργά): όλη η app σαν πραγματικός χρήστης  ← Παρασκευή
       ▲▲▲  Component (αρκετά): ένα component με τα props του   ← Τρίτη
     ▲▲▲▲▲▲  Unit (πολλά, γρήγορα): μια function, ένας reducer  ← σήμερα
```

### 2. Η δομή ενός test
```ts
// src/features/movies/format.test.ts
import { formatRuntime } from "./format";

describe("formatRuntime", () => {
  it("μετατρέπει λεπτά σε ώρες και λεπτά", () => {
    expect(formatRuntime(125)).toBe("2ω 5λ");
  });

  it("δείχνει μόνο λεπτά κάτω από 1 ώρα", () => {
    expect(formatRuntime(45)).toBe("45λ");
  });

  it("επιστρέφει παύλα για 0 ή null", () => {
    expect(formatRuntime(0)).toBe("—");
    expect(formatRuntime(null)).toBe("—");
  });
});
```
- Το αρχείο τελειώνει σε `.test.ts` (ή `.test.tsx`), δίπλα στο αρχείο που ελέγχει.
- **Arrange → Act → Assert:** ετοίμασε, κάνε, έλεγξε.
- Ένα `it` = μία συμπεριφορά, με όνομα που διαβάζεται σαν πρόταση.

### 3. Οι πιο χρήσιμοι έλεγχοι (matchers)
```ts
expect(x).toBe(5);                       // ίδιο (===), για primitives
expect(obj).toEqual({ a: 1 });           // ίδιο περιεχόμενο, για objects/πίνακες
expect(list).toHaveLength(3);
expect(list).toContain("Rocky");
expect(str).toMatch(/rocky/i);
expect(value).toBeNull();
expect(value).toBeDefined();
expect(n).toBeGreaterThan(0);
expect(n).toBeCloseTo(0.3);              // για δεκαδικά
expect(() => fn()).toThrow("μήνυμα");
await expect(promise).resolves.toEqual(...);
await expect(promise).rejects.toThrow();
```

### 4. Τι αξίζει να ελέγχεις
- **Καθαρές functions:** μορφοποίηση, υπολογισμοί, φίλτρα, ταξινόμηση, validation (Zod schemas!).
- **Reducers και stores:** δεδομένη κατάσταση + action → σωστή νέα κατάσταση.
- **Οριακές περιπτώσεις:** άδειος πίνακας, `null`, 0, πολύ μεγάλα νούμερα, ελληνικά/κεφαλαία.

### 5. Test σε Zustand store
```ts
import { useFavorites } from "./store";

beforeEach(() => {
  useFavorites.setState({ ids: [] }); // καθαρή κατάσταση πριν από κάθε test
});

it("προσθέτει και αφαιρεί αγαπημένο", () => {
  useFavorites.getState().toggle(1);
  expect(useFavorites.getState().ids).toEqual([1]);
  useFavorites.getState().toggle(1);
  expect(useFavorites.getState().ids).toEqual([]);
});
```

### 6. TDD (για δοκιμή)
Γράφεις **πρώτα** το test (που αποτυγχάνει: κόκκινο), μετά τον κώδικα (πράσινο), μετά τον καθαρίζεις. Σε αναγκάζει να σκεφτείς τι θες πριν γράψεις.

## Άσκηση (40')

Στο `movies-app`:

1. Στήσε το Jest και τρέξε `npm test` (θα πει «no tests found»).
2. Γράψε tests για τουλάχιστον **3** βοηθητικές functions σου (π.χ. `posterUrl`, `formatRuntime`, `distanceKm`, `groupBy`). Τουλάχιστον 3 `it` η καθεμία, με οριακές περιπτώσεις.
3. Tests για το Zod schema της φόρμας κριτικής: έγκυρα δεδομένα περνάνε, rating 0 ή 6 αποτυγχάνει, κείμενο 1001 χαρακτήρων αποτυγχάνει. (`schema.safeParse(...).success`)
4. Tests για ένα Zustand store σου (settings ή favorites).
5. **TDD:** γράψε πρώτα τα tests για μια νέα `formatReviewDate(date)` που επιστρέφει «μόλις τώρα», «πριν από 5 λεπτά», «χθες», ή ημερομηνία. Μετά γράψε τη function.
6. Τρέξε `npm run test:watch` και άλλαξε κάτι σε μια function: δες τα tests να ξανατρέχουν αμέσως.
7. **Bonus:** `npx jest --coverage` και δες ποια αρχεία δεν έχουν καθόλου tests.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 18 – Μέρα 1"`, `git push`.
