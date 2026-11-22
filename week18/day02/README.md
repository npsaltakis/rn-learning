# Εβδ. 18 – Μέρα 2: React Native Testing Library

Σήμερα ελέγχεις **components**: «αν ο χρήστης πατήσει την καρδιά, γίνεται κόκκινη;», «αν δεν υπάρχουν ταινίες, φαίνεται το μήνυμα;».

## Στήσιμο
```
npx expo install @testing-library/react-native -- --save-dev
```

## Θεωρία (20')

### 1. Η φιλοσοφία
Ελέγχεις **ό,τι βλέπει και κάνει ο χρήστης**, όχι πώς είναι γραμμένο από μέσα. Ο χρήστης δεν ξέρει ότι υπάρχει `useState`: βλέπει κείμενο, πατάει κουμπιά.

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

### 6. Providers
Αν το component χρειάζεται θέμα, QueryClient κ.λπ., φτιάξε ένα βοηθητικό:
```tsx
// test/utils.tsx
export function renderWithProviders(ui: React.ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}
```

## Άσκηση (40')

Στο `movies-app`:

1. Test για το `AppButton`: εμφανίζει τον τίτλο, καλεί το `onPress`, **δεν** το καλεί όταν είναι `disabled`, δείχνει spinner όταν `loading`.
2. Test για το `FavoriteButton`: σωστό `accessibilityLabel` ανάλογα με το `isFav`, και καλεί το `onToggle` με το σωστό id.
3. Test για το `MovieCard`: δείχνει τίτλο και χρονιά, και καλεί το `onPress` όταν πατηθεί.
4. Test για τη φόρμα κριτικής: αν πατήσεις «Αποθήκευση» χωρίς βαθμολογία, εμφανίζεται μήνυμα λάθους. Με σωστά δεδομένα, καλείται το `onSubmit` με αυτά. (Χρειάζεται `await` / `findBy`, γιατί το validation είναι async.)
5. Test για ένα empty state: με άδειο πίνακα, φαίνεται «Κανένα αγαπημένο ακόμα».
6. **Bonus:** φτιάξε το `renderWithProviders` και χρησιμοποίησέ το σε ένα component που χρειάζεται θέμα.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 18 – Μέρα 2"`, `git push`.
