# Εβδ. 18 – Μέρα 3: Mocking: API, stores, modules 🎭

Τα tests πρέπει να είναι **γρήγορα** και **σταθερά**: δεν μπορούν να εξαρτώνται από το internet, το TMDB, ή το αν η βάση έχει δεδομένα σήμερα. Γι' αυτό «παριστάνεις» (mock) ό,τι βρίσκεται έξω από τον κώδικα που ελέγχεις.

## Θεωρία (20')

### 1. `jest.fn()`: ψεύτικη function
```ts
const onPress = jest.fn();
const getMovie = jest.fn().mockResolvedValue({ id: 1, title: "Rocky" }); // async που πετυχαίνει
const failing = jest.fn().mockRejectedValue(new Error("Δίκτυο"));        // async που αποτυγχάνει
```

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

### 7. Μην κάνεις mock τα πάντα
Αν κάνεις mock όλα όσα ακουμπάει ένα component, ελέγχεις τα mocks σου, όχι τον κώδικα. Mock **μόνο** στα όρια: δίκτυο, βάση, native modules, χρόνος.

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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 18 – Μέρα 3"`, `git push`.
