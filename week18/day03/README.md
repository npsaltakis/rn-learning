# Εβδ. 18 – Μέρα 3: Mocking: API, stores, modules 🎭

Τα tests πρέπει να είναι **γρήγορα** και **σταθερά**: δεν μπορούν να εξαρτώνται από το internet, το TMDB, ή το αν η βάση έχει δεδομένα σήμερα. Γι' αυτό «παριστάνεις» (mock) ό,τι βρίσκεται έξω από τον κώδικα που ελέγχεις.

## Θεωρία (20')

### 1. `jest.fn()`: ψεύτικη function
```ts
const onPress = jest.fn();
const getMovie = jest.fn().mockResolvedValue({ id: 1, title: "Rocky" }); // async που πετυχαίνει
const failing = jest.fn().mockRejectedValue(new Error("Δίκτυο"));        // async που αποτυγχάνει
```
Τι είναι το mock: ένας **κασκαντέρ**. Στη σκηνή με την έκρηξη δεν βάζεις τον πρωταγωνιστή: βάζεις κάποιον που του μοιάζει και κάνει **ακριβώς** ό,τι του πεις. Στα tests, αντί για το πραγματικό API (που είναι αργό, χρειάζεται internet, και αλλάζει), βάζεις μια function που επιστρέφει ό,τι θες, **αμέσως** και **πάντα το ίδιο**.

Γιατί:
- **Ταχύτητα**: χωρίς δίκτυο, τα tests τρέχουν σε ms.
- **Σταθερότητα**: το test δεν αποτυγχάνει επειδή έπεσε το TMDB.
- **Σενάρια που δύσκολα φτιάχνεις**: «τι γίνεται αν ο server απαντήσει 500;», «αν η λίστα είναι άδεια;».

| | Επιστρέφει |
|---|---|
| `jest.fn()` | `undefined` |
| `.mockReturnValue(x)` | `x` (σύγχρονα) |
| `.mockResolvedValue(x)` | `Promise` που γίνεται `x` |
| `.mockRejectedValue(err)` | `Promise` που αποτυγχάνει με `err` |
| `.mockResolvedValueOnce(x)` | μόνο την **επόμενη** φορά (μετά ό,τι ίσχυε πριν) |

### 2. Mock ενός ολόκληρου module
```ts
// στην κορυφή του test
jest.mock("@/src/features/movies/api", () => ({
  getMovie: jest.fn(),
  searchMovies: jest.fn(),
}));

import { getMovie } from "@/src/features/movies/api";
const mockGetMovie = jest.mocked(getMovie); // με τύπους

beforeEach(() => {
  mockGetMovie.mockReset();
});

it("δείχνει τον τίτλο της ταινίας", async () => {
  mockGetMovie.mockResolvedValue({ id: 1366, title: "Rocky", year: 1976 } as Movie);
  renderWithProviders(<MovieDetailsScreen id="1366" />);
  expect(await screen.findByText("Rocky")).toBeOnTheScreen();
});

it("δείχνει μήνυμα σφάλματος", async () => {
  mockGetMovie.mockRejectedValue(new Error("Δίκτυο"));
  renderWithProviders(<MovieDetailsScreen id="1366" />);
  expect(await screen.findByText(/κάτι πήγε στραβά/i)).toBeOnTheScreen();
});
```
Αυτός είναι ο λόγος που άξιζε να βάλεις όλες τις κλήσεις σε `api.ts`: έχεις **ένα** σημείο να «παραστήσεις».

Τι κάνει το `jest.mock(…)`:
```
χωρίς mock:   MovieDetailsScreen → useMovie → getMovie (api.ts) → fetch → TMDB 🌐
με mock:      MovieDetailsScreen → useMovie → getMovie (ΨΕΥΤΙΚΗ) → { title: "Rocky" } αμέσως
```
Όταν το component κάνει `import { getMovie } from ".../api"`, το Jest του δίνει την ψεύτικη εκδοχή. Η οθόνη, το hook, το TanStack Query, όλα τρέχουν **κανονικά**: αλλάζει μόνο το τελευταίο κομμάτι, αυτό που μιλάει με τον έξω κόσμο.

- Το `jest.mock` «ανεβαίνει» μόνο του στην κορυφή του αρχείου (πριν από τα imports), οπότε δεν πειράζει πού το γράφεις.
- Το `jest.mocked(getMovie)` δεν αλλάζει τίποτα στην εκτέλεση. Απλώς λέει στην TS «αυτό είναι mock», ώστε να σου επιτρέπει `.mockResolvedValue`.
- Το `mockReset()` στο `beforeEach` «ξεχνάει» ό,τι είχε ρυθμιστεί στο προηγούμενο test.

### 3. Mock του `fetch`
Αν θες να ελέγξεις και τη function του API:
```ts
global.fetch = jest.fn().mockResolvedValue({
  ok: true,
  json: async () => ({ results: [{ id: 1, title: "Rocky" }] }),
}) as jest.Mock;
```
Μια πιο ρεαλιστική εναλλακτική είναι το **MSW** (Mock Service Worker): παριστάνει ολόκληρο τον server και πιάνει τα αιτήματα στο επίπεδο του δικτύου.

### 4. Mock του Supabase
```ts
jest.mock("@/src/lib/supabase", () => ({
  supabase: {
    from: jest.fn(() => ({
      select: jest.fn().mockReturnThis(),
      eq: jest.fn().mockReturnThis(),
      order: jest.fn().mockResolvedValue({ data: [], error: null }),
    })),
  },
}));
```
Γίνεται γρήγορα περίπλοκο. Γι' αυτό: κάνε mock τις **δικές σου** functions (`getReviews`), όχι το Supabase από μέσα.

### 5. Mock των Expo modules
Πολλά native modules δεν υπάρχουν στο περιβάλλον του Jest. Το `jest-expo` παριστάνει αρκετά από μόνο του. Για τα υπόλοιπα:
```ts
jest.mock("expo-haptics", () => ({ impactAsync: jest.fn(), selectionAsync: jest.fn(), notificationAsync: jest.fn() }));
jest.mock("expo-router", () => ({ router: { push: jest.fn(), back: jest.fn() }, useLocalSearchParams: () => ({ id: "1366" }) }));
```
Και ελέγχεις: `expect(router.push).toHaveBeenCalledWith("/movie/1366")`.

### 6. Χρόνος
```ts
jest.useFakeTimers();
// ... κώδικας με setTimeout/debounce
jest.advanceTimersByTime(500);
jest.useRealTimers();
```
Σκέψου ένα `debounce` 300 ms (εβδ. 11). Αν το test περίμενε πραγματικά, θα ήταν αργό, και με 100 τέτοια tests η αναμονή θα γινόταν λεπτά. Με τα ψεύτικα timers, το Jest «παγώνει» το ρολόι, και εσύ το «σπρώχνεις» μπροστά όσο θες, ακαριαία:
```ts
jest.useFakeTimers();
fireEvent.changeText(input, "roc");
expect(mockSearch).not.toHaveBeenCalled();         // δεν πέρασαν ακόμα 300ms
jest.advanceTimersByTime(300);                     // «πέρασαν» 300ms, σε 0 πραγματικό χρόνο
expect(mockSearch).toHaveBeenCalledWith("roc");
jest.useRealTimers();
```

### 7. Μην κάνεις mock τα πάντα
Αν κάνεις mock όλα όσα ακουμπάει ένα component, ελέγχεις τα mocks σου, όχι τον κώδικα. Mock **μόνο** στα όρια: δίκτυο, βάση, native modules, χρόνος.

```
           ┌──────────────────── ο ΔΙΚΟΣ ΣΟΥ κώδικας: τρέχει κανονικά ───────────────────┐
οθόνη → components → hooks → TanStack Query → stores → api.ts ─┤ ΟΡΙΟ ├→ fetch / Supabase / expo-*
                                                                  ↑
                                                      εδώ (και μόνο εδώ) το mock
```
Ένα test που κάνει mock το `useMovie` **και** το `MovieCard` **και** το `useFavorites` στην ουσία δεν ελέγχει τίποτα: απλώς επιβεβαιώνει ότι τα mocks επιστρέφουν ό,τι τους είπες.

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| χωρίς `mockReset` ανάμεσα σε tests | το mock του προηγούμενου test «μένει» | `beforeEach(() => mock.mockReset())` |
| mock του Supabase «από μέσα» | εύθραυστα, τεράστια mocks | mock των δικών σου `api` functions |
| mock σε όλα | το test δεν ελέγχει τίποτα πραγματικό | μόνο στα όρια |
| ψεύτικο δεδομένο με λάθος μορφή | περνάει στο test, σκάει στην app | `as Movie` με ρεαλιστικά πεδία |
| fake timers χωρίς `useRealTimers` | «κολλάνε» τα επόμενα tests | `useRealTimers()` στο τέλος / `afterEach` |
| `jest.mock("…/api")` με λάθος διαδρομή | χρησιμοποιείται το πραγματικό API | ίδια διαδρομή με το import του component |

## Άσκηση (40')

Στο `movies-app`:

1. Test για την οθόνη αναζήτησης με mock του `searchMovies`: γράφεις «rocky» → εμφανίζονται τα αποτελέσματα.
2. Το ίδιο, με αποτυχία: εμφανίζεται μήνυμα σφάλματος.
3. Το ίδιο, με άδεια αποτελέσματα: «Δεν βρέθηκε…».
4. Με fake timers, έλεγξε ότι το debounce κάνει **μία** κλήση όταν γράφεις γρήγορα «r», «ro», «roc».
5. Mock του `expo-router`: πάτημα σε αποτέλεσμα → `router.push` με το σωστό path.
6. Mock του `expo-haptics`: η καρδιά καλεί το `notificationAsync` όταν γίνεται αγαπημένη.
7. **Bonus:** γράψε ένα test για τη `fetchJson`/`retry` της εβδ. 11 με mock του `fetch` που αποτυγχάνει 2 φορές και πετυχαίνει την 3η.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 18 – Μέρα 3"`, `git push`.
