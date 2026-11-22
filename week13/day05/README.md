# Εβδ. 13 – Μέρα 5: React 19: `useOptimistic`, `useActionState`, `use`

Το React 19 έφερε νέα hooks για πράγματα που μέχρι τώρα έκανες με πολύ κώδικα: «αισιόδοξες» ενημερώσεις, κατάσταση φόρμας, ανάγνωση Promise και context. Το React Native στις νεότερες εκδόσεις του Expo τρέχει React 19, οπότε τα έχεις διαθέσιμα.

## Θεωρία (20')

### 1. `useOptimistic`: δείξε το αποτέλεσμα πριν απαντήσει ο server
Πατάς ❤️ και η καρδιά γεμίζει **αμέσως**. Αν ο server αποτύχει, επιστρέφει πίσω.
```tsx
import { useOptimistic, startTransition } from "react";

function FavoriteButton({ isFav, onToggle }: { isFav: boolean; onToggle: () => Promise<void> }) {
  const [optimisticFav, setOptimisticFav] = useOptimistic(isFav);

  const press = () => {
    startTransition(async () => {
      setOptimisticFav(!optimisticFav); // αμέσως στην οθόνη
      await onToggle();                 // στον server
    });
  };

  return (
    <Pressable onPress={press}>
      <Ionicons name={optimisticFav ? "heart" : "heart-outline"} size={28} color="red" />
    </Pressable>
  );
}
```
- Όσο τρέχει το «transition», φαίνεται η αισιόδοξη τιμή.
- Όταν τελειώσει, επιστρέφει στην πραγματική (`isFav`), που θα έχει ενημερωθεί αν πέτυχε.

### 2. `useTransition`: «αυτή η αλλαγή δεν είναι επείγουσα»
```tsx
const [isPending, startTransition] = useTransition();

const onChangeText = (text: string) => {
  setQuery(text);                              // επείγον: το input απαντάει αμέσως
  startTransition(() => setFilterText(text));  // μπορεί να περιμένει: το βαρύ φίλτρο
};
```
Το `isPending` είναι `true` όσο τρέχει η μη επείγουσα αλλαγή.

### 3. `useActionState`: κατάσταση μιας «ενέργειας»
Για φόρμες και κουμπιά που καλούν server: κρατάει το αποτέλεσμα, το σφάλμα και το «περίμενε» μαζί.
```tsx
import { useActionState } from "react";

type State = { error: string | null; ok: boolean };

const [state, submit, isPending] = useActionState<State, { email: string }>(
  async (_prev, { email }) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    return error ? { error: error.message, ok: false } : { error: null, ok: true };
  },
  { error: null, ok: false }
);

<AppButton
  title={isPending ? "Αποστολή…" : "Στείλε link"}
  disabled={isPending}
  onPress={() => startTransition(() => submit({ email }))}
/>
{state.error && <Text style={{ color: "red" }}>{state.error}</Text>}
{state.ok && <Text>Έλεγξε το email σου ✉️</Text>}
```
Στον browser (React DOM) δένεται κατευθείαν σε `<form action={submit}>`. Στο React Native, που δεν έχει `<form>`, το καλείς μέσα σε `startTransition`.

### 4. `use`: διάβασε ένα Promise ή context
```tsx
import { use } from "react";

const theme = use(ThemeContext); // σαν useContext, αλλά επιτρέπεται και μέσα σε if!

function MovieTitle({ moviePromise }: { moviePromise: Promise<Movie> }) {
  const movie = use(moviePromise); // «περιμένει» με Suspense
  return <Text>{movie.title}</Text>;
}
```
⚠️ Το Promise **δεν** πρέπει να φτιάχνεται μέσα στο ίδιο component (θα ξαναφτιαχνόταν σε κάθε render). Έρχεται από πάνω, ή από cache. Για δεδομένα από API, το TanStack Query παραμένει η καλύτερη επιλογή.

### 5. Τι να κρατήσεις
| Ανάγκη | Εργαλείο |
|---|---|
| Δεδομένα από API | TanStack Query |
| Άμεση απόκριση σε ❤️, «μου αρέσει», σχόλιο | `useOptimistic` (ή optimistic update του TanStack Query) |
| Βαρύ φίλτρο ενώ γράφεις | `useTransition` / `useDeferredValue` |
| Κουμπί/φόρμα με pending + error | `useActionState` |

## Άσκηση (40')

Στο `movies-app`:

1. Ξαναγράψε την καρδιά των αγαπημένων με `useOptimistic`. Δοκίμασε να βάλεις ψεύτικη καθυστέρηση 2 δευτερολέπτων στο `onToggle`: η καρδιά πρέπει να αλλάζει αμέσως.
2. Κάνε το `onToggle` να αποτυγχάνει τυχαία (`if (Math.random() < 0.5) throw ...`) και δες την καρδιά να επιστρέφει. Πρόσθεσε ένα `Alert` στην αποτυχία.
3. Στην αναζήτηση με 500+ στοιχεία, χρησιμοποίησε `useTransition` (ή `useDeferredValue(query)`) για το φίλτρο, και δείξε ένα μικρό spinner όσο `isPending`.
4. Φτιάξε οθόνη «Ξέχασα τον κωδικό» με `useActionState` και `supabase.auth.resetPasswordForEmail`.
5. Αντικατέστησε ένα `useContext(ThemeContext)` με `use(ThemeContext)`.
6. **Bonus:** σύγκρινε το `useOptimistic` με το optimistic update του TanStack Query (`onMutate`). Γράψε σε σχόλιο πότε θα διάλεγες το καθένα.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 13 – Μέρα 5"`, `git push`.
