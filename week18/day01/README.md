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
Γιατί tests; Φαντάσου ότι αλλάζεις τη `formatRuntime` για να δείχνει «2 ώρες» αντί για «2ω». Πού αλλού χρησιμοποιείται; Μήπως έσπασες κάτι σε μια οθόνη που δεν άνοιξες; Χωρίς tests, θα το μάθεις όταν το δει ένας χρήστης. Με tests, ένα `npm test` σε 2 δευτερόλεπτα σου λέει «όλα όσα δούλευαν, δουλεύουν ακόμα».

| | Unit | Component | E2E |
|---|---|---|---|
| Τι ελέγχει | μια function | ένα component | όλη την app |
| Ταχύτητα | ms | λίγα δευτ. | λεπτά |
| Αν σπάσει, πόσο εύκολα βρίσκεις γιατί | πολύ | αρκετά | δύσκολα |
| Πόσο «μοιάζει» με τον χρήστη | λίγο | αρκετά | πολύ |

Γι' αυτό η πυραμίδα: **πολλά** γρήγορα και φτηνά tests στη βάση, **λίγα** αργά στην κορυφή.

Είδες ήδη ένα πρώτο test την εβδ. 10. Σήμερα το πάμε πιο σοβαρά.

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

Το `describe` ομαδοποιεί, και το `it` (ή `test`, το ίδιο είναι) είναι ένα test. Όταν τρέξεις `npm test`, βλέπεις:
```
 PASS  src/features/movies/format.test.ts
  formatRuntime
    ✓ μετατρέπει λεπτά σε ώρες και λεπτά (2 ms)
    ✓ δείχνει μόνο λεπτά κάτω από 1 ώρα
    ✓ επιστρέφει παύλα για 0 ή null
```
Τα ονόματα των tests είναι η **τεκμηρίωση** του κώδικα: κάποιος που δεν ξέρει τη `formatRuntime` διαβάζει τη λίστα και καταλαβαίνει τι κάνει.

Το AAA σε ένα test με περισσότερα βήματα:
```ts
it("ταξινομεί τις ταινίες από τη νεότερη", () => {
  // Arrange: τα δεδομένα
  const movies = [{ title: "Rocky", year: 1976 }, { title: "Creed", year: 2015 }];
  // Act: η ενέργεια
  const result = sortByYearDesc(movies);
  // Assert: ο έλεγχος
  expect(result.map((m) => m.title)).toEqual(["Creed", "Rocky"]);
  expect(movies[0].title).toBe("Rocky");   // και ότι ΔΕΝ πείραξε τον αρχικό πίνακα (εβδ. 4!)
});
```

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

Οι περισσότερες bugs κρύβονται στις **άκρες**, όχι στη «συνηθισμένη» περίπτωση. Για μια `formatRuntime(minutes)`, σκέψου:

| Είσοδος | Γιατί αξίζει |
|---|---|
| `125` | η κανονική περίπτωση |
| `60` | ακριβώς 1 ώρα: «1ω» ή «1ω 0λ»; |
| `59` | το όριο κάτω από την ώρα |
| `0`, `null` | δεν υπάρχει διάρκεια (θυμάσαι το `0` της εβδ. 12;) |
| `-5` | λάθος δεδομένα από το API |

Μην ελέγχεις **πώς** είναι γραμμένη η function μέσα, αλλά **τι** επιστρέφει. Αν αύριο την ξαναγράψεις πιο απλά, τα tests πρέπει να περνάνε ακόμα. Αν σπάνε, ελέγχουν λάθος πράγμα.

Και τι **δεν** αξίζει: απλά «περάσματα» (`const getTitle = (m) => m.title`), styles, ή κώδικας βιβλιοθηκών (το TanStack Query έχει τα δικά του tests).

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

```
🔴 κόκκινο   → γράφεις: expect(slugify("Ο Νονός")).toBe("o-nonos")   → αποτυγχάνει (δεν υπάρχει η function)
🟢 πράσινο   → γράφεις την πιο απλή slugify που το περνάει
🔵 καθάρισμα → την κάνεις πιο όμορφη· το test σε προστατεύει ότι δεν χάλασες τίποτα
→ επόμενο test (π.χ. τόνοι, κενά στην αρχή) → 🔴 → 🟢 → 🔵 …
```
Ιδιαίτερα χρήσιμο για **bugs**: πρώτα γράψε ένα test που αναπαράγει το bug (κόκκινο), μετά διόρθωσέ το (πράσινο). Το bug δεν θα ξαναγυρίσει ποτέ χωρίς να το μάθεις.

`npx jest --watch`: ξανατρέχει τα tests σε κάθε αποθήκευση. Ιδανικό για TDD.

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `toBe` σε objects/πίνακες | αποτυγχάνει με ίδιο περιεχόμενο | `toEqual` |
| `toBe(0.3)` σε `0.1 + 0.2` | αποτυγχάνει (0.30000000000000004) | `toBeCloseTo(0.3)` |
| store χωρίς `beforeEach` reset | το ένα test «λερώνει» το επόμενο | `setState(αρχική)` πριν από κάθε test |
| ένα `it` με 10 διαφορετικές συμπεριφορές | δεν ξέρεις τι έσπασε | ένα `it` ανά συμπεριφορά |
| `expect(fn()).toThrow()` | το σφάλμα γίνεται πριν το `expect` | `expect(() => fn()).toThrow()` |
| ξεχνάς `await` σε `resolves`/`rejects` | το test περνάει πάντα | `await expect(…).resolves…` |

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
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 18 – Μέρα 1"`, `git push`.
