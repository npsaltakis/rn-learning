# Εβδ. 18 – Μέρα 2: React Native Testing Library

Σήμερα ελέγχεις **components**: «αν ο χρήστης πατήσει την καρδιά, γίνεται κόκκινη;», «αν δεν υπάρχουν ταινίες, φαίνεται το μήνυμα;».

## Στήσιμο
```
npx expo install @testing-library/react-native -- --save-dev
```

## Θεωρία (20')

### 1. Η φιλοσοφία
Ελέγχεις **ό,τι βλέπει και κάνει ο χρήστης**, όχι πώς είναι γραμμένο από μέσα. Ο χρήστης δεν ξέρει ότι υπάρχει `useState`: βλέπει κείμενο, πατάει κουμπιά.

```
❌ «το state count έγινε 1»                      → αν αύριο γίνει useReducer, το test σπάει (χωρίς bug!)
✅ «πατάω +1 και στην οθόνη γράφει 1»            → ό,τι κι αν αλλάξεις μέσα, αν δουλεύει, περνάει
```
Ένα καλό test σπάει **μόνο** όταν σπάσει κάτι που θα έβλεπε ο χρήστης.

Πώς δουλεύει: το `render` «ζωγραφίζει» το component σε μια ψεύτικη, αόρατη οθόνη μέσα στο Jest (όχι στο κινητό). Από εκεί, το `screen` σε αφήνει να ψάξεις όπως θα έψαχνε ένας άνθρωπος («πού είναι το κουμπί "+1";»), και το `fireEvent` να «πατήσεις».

### 2. Το πρώτο component test
```tsx
// src/components/ui/Counter.test.tsx
import { render, screen, fireEvent } from "@testing-library/react-native";
import { Counter } from "./Counter";

it("αυξάνει τον μετρητή όταν πατηθεί το +1", () => {
  render(<Counter />);

  expect(screen.getByText("0")).toBeOnTheScreen();

  fireEvent.press(screen.getByRole("button", { name: "+1" }));

  expect(screen.getByText("1")).toBeOnTheScreen();
});
```

### 3. Πώς βρίσκεις στοιχεία (με σειρά προτίμησης)
```tsx
screen.getByRole("button", { name: "Αποθήκευση" });  // 1. ρόλος + όνομα (όπως ο αναγνώστης οθόνης!)
screen.getByText("Rocky");                           // 2. κείμενο
screen.getByLabelText("Αφαίρεση από τα αγαπημένα");  // 3. accessibilityLabel
screen.getByPlaceholderText("Αναζήτηση…");           // 4. placeholder
screen.getByTestId("movie-card-1366");               // 5. τελευταία λύση: testID
```
Βλέπεις γιατί άξιζε το accessibility της εβδ. 14; Τα ίδια labels κάνουν και τα tests εύκολα.

| Αρχή | Αν δεν βρεθεί | Για |
|---|---|---|
| `getBy…` | σφάλμα | κάτι που **πρέπει** να υπάρχει |
| `queryBy…` | `null` | για να ελέγξεις ότι **δεν** υπάρχει |
| `findBy…` | περιμένει (async) | κάτι που θα εμφανιστεί αργότερα |

```tsx
expect(screen.queryByText("Σφάλμα")).not.toBeOnTheScreen();
expect(await screen.findByText("Rocky")).toBeOnTheScreen();
```
Γιατί τρεις οικογένειες:
- **`getBy`** «σκάει» αμέσως αν δεν βρει, με καθαρό μήνυμα («Unable to find an element with text: Rocky»). Γι' αυτό είναι η προεπιλογή.
- Για να ελέγξεις ότι κάτι **λείπει**, το `getBy` δεν κάνει: θα έσκαγε πριν φτάσεις στο `expect`. Γι' αυτό `queryBy`, που επιστρέφει `null`.
- Τα δεδομένα από API έρχονται **αργότερα** (εβδ. 8). Το `findBy` ξαναψάχνει για λίγο (έως ~1 δευτ.) μέχρι να εμφανιστεί. Θέλει `await`.

Το `{ name: "+1" }` στο `getByRole` είναι το **ίδιο** με αυτό που διαβάζει ο αναγνώστης οθόνης (εβδ. 14). Αν το test δεν βρίσκει το κουμπί με όνομα, πιθανότατα ούτε ο αναγνώστης οθόνης το «καταλαβαίνει» σωστά: τα tests σου γίνονται και έλεγχος προσβασιμότητας.

### 4. Ενέργειες
```tsx
fireEvent.press(button);
fireEvent.changeText(input, "rocky");
```
Για πιο ρεαλιστική προσομοίωση υπάρχει και το `userEvent`:
```tsx
import { userEvent } from "@testing-library/react-native";
const user = userEvent.setup();
await user.type(input, "rocky");
await user.press(button);
```

### 5. Props και callbacks
```tsx
it("καλεί το onToggle με το id της ταινίας", () => {
  const onToggle = jest.fn();     // «κατάσκοπος» function
  render(<FavoriteButton movieId={1366} isFav={false} onToggle={onToggle} />);

  fireEvent.press(screen.getByRole("button", { name: /προσθήκη/i }));

  expect(onToggle).toHaveBeenCalledTimes(1);
  expect(onToggle).toHaveBeenCalledWith(1366);
});
```
Το `jest.fn()` είναι μια function που **δεν κάνει τίποτα**, αλλά **θυμάται** κάθε φορά που την κάλεσαν και με τι. Το περνάς στη θέση του πραγματικού callback (εδώ, αντί για τη function του γονιού που θα άλλαζε το store) και μετά ρωτάς: «σε κάλεσαν; πόσες φορές; με τι;».

Είναι ακριβώς ο έλεγχος του «τα events ανεβαίνουν» της εβδ. 4: το `FavoriteButton` δεν αλλάζει μόνο του τίποτα, απλώς **ειδοποιεί** τον γονιό. Το test ελέγχει ότι ειδοποιεί σωστά.

Και το ανάποδο, «τα δεδομένα κατεβαίνουν»: δώσε διαφορετικά props, έλεγξε τι φαίνεται.
```tsx
it("δείχνει γεμάτη καρδιά όταν είναι αγαπημένο", () => {
  render(<FavoriteButton movieId={1} isFav onToggle={jest.fn()} />);
  expect(screen.getByRole("button", { name: /αφαίρεση/i })).toBeOnTheScreen();
});
```

### 6. Providers
Αν το component χρειάζεται θέμα, QueryClient κ.λπ., φτιάξε ένα βοηθητικό:
```tsx
// test/utils.tsx
export function renderWithProviders(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}
```
Γιατί: στην app, τα components είναι μέσα σε Providers (QueryClient, θέμα…, εβδ. 5, 8, 14). Στο test, το `render(<MovieCard />)` το ζωγραφίζει **μόνο του**, χωρίς τίποτα από πάνω. Ένα `useQuery` ή ένα `useTheme` θα έσκαγε («No QueryClient set»).

- **Νέο** `QueryClient` σε **κάθε** test: αλλιώς η cache του ενός test «περνάει» στο επόμενο.
- `retry: false`: αλλιώς ένα test σφάλματος θα περίμενε 3 retries με backoff (εβδ. 11) πριν δείξει το μήνυμα.

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `getBy…` για κάτι που δεν πρέπει να υπάρχει | σκάει πριν το `expect` | `queryBy…` + `.not.toBeOnTheScreen()` |
| `getBy…` για δεδομένα από API | δεν βρίσκει (δεν ήρθαν ακόμα) | `await findBy…` |
| `getByTestId` παντού | tests άσχετα με τον χρήστη | `getByRole` / `getByText` |
| ελέγχεις state ή εσωτερικές functions | σπάει σε κάθε αλλαγή κώδικα | έλεγξε ό,τι φαίνεται |
| ίδιο `QueryClient` σε όλα τα tests | «διαρροή» cache ανάμεσα σε tests | νέο σε κάθε `render` |
| `render` χωρίς Providers | «No QueryClient set» | `renderWithProviders` |

## Άσκηση (40')

Στο `movies-app`:

1. Test για το `AppButton`: εμφανίζει τον τίτλο, καλεί το `onPress`, **δεν** το καλεί όταν είναι `disabled`, δείχνει spinner όταν `loading`.
2. Test για το `FavoriteButton`: σωστό `accessibilityLabel` ανάλογα με το `isFav`, και καλεί το `onToggle` με το σωστό id.
3. Test για το `MovieCard`: δείχνει τίτλο και χρονιά, και καλεί το `onPress` όταν πατηθεί.
4. Test για τη φόρμα κριτικής: αν πατήσεις «Αποθήκευση» χωρίς βαθμολογία, εμφανίζεται μήνυμα λάθους. Με σωστά δεδομένα, καλείται το `onSubmit` με αυτά. (Χρειάζεται `await` / `findBy`, γιατί το validation είναι async.)
5. Test για ένα empty state: με άδειο πίνακα, φαίνεται «Κανένα αγαπημένο ακόμα».
6. **Bonus:** φτιάξε το `renderWithProviders` και χρησιμοποίησέ το σε ένα component που χρειάζεται θέμα.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 18 – Μέρα 2"`, `git push`.
