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

Γιατί «αισιόδοξη» (optimistic): η app **υποθέτει** ότι ο server θα πει «ναι» (συνήθως λέει), και δείχνει το αποτέλεσμα από πριν. Ο χρήστης νιώθει ότι η app απαντάει ακαριαία, ακόμα και με αργό δίκτυο.

```
χωρίς optimistic:   πατάς ❤️ → ⏳ (500ms δίκτυο) → ❤️ γεμίζει         «αργή app»
με optimistic:      πατάς ❤️ → ❤️ γεμίζει ΑΜΕΣΩΣ → (στο παρασκήνιο: server)
                      ├─ πέτυχε → isFav = true → μένει ❤️ ✅
                      └─ απέτυχε → isFav μένει false → γυρίζει 🤍 (και δείξε μήνυμα)
```
Ο «κανόνας»: η αισιόδοξη τιμή ζει **μόνο** όσο τρέχει το transition. Μετά, η αλήθεια είναι πάντα το `isFav` που έρχεται από πάνω (από το query/store). Δεν χρειάζεται να «γυρίσεις πίσω» με το χέρι σε αποτυχία: γίνεται μόνο του.

Ταιριάζει για ενέργειες που **σχεδόν πάντα** πετυχαίνουν και είναι εύκολο να «αναιρεθούν» οπτικά: ❤️, «μου αρέσει», σημάδι «το είδα», σειρά σε λίστα. **Όχι** για πληρωμές ή διαγραφές λογαριασμού.

### 2. `useTransition`: «αυτή η αλλαγή δεν είναι επείγουσα»
```tsx
const [isPending, startTransition] = useTransition();

const onChangeText = (text: string) => {
  setQuery(text);                              // επείγον: το input απαντάει αμέσως
  startTransition(() => setFilterText(text));  // μπορεί να περιμένει: το βαρύ φίλτρο
};
```
Το `isPending` είναι `true` όσο τρέχει η μη επείγουσα αλλαγή.

Το πρόβλημα που λύνει: γράφεις σε ένα input και από κάτω φιλτράρεται μια **τεράστια** λίστα. Αν το φιλτράρισμα κρατάει 100 ms, κάθε πλήκτρο «κολλάει» 100 ms, και τα γράμματα εμφανίζονται με καθυστέρηση. Με το `startTransition` λες στο React: «πρώτα ενημέρωσε το input (αυτό το βλέπει ο χρήστης αμέσως), και τη λίστα όποτε προλάβεις. Αν έρθει νέο πλήκτρο στο μεταξύ, πέτα τον παλιό υπολογισμό».

```
χωρίς transition:  «r» → [input + φίλτρο 100ms] → «o» → [input + φίλτρο 100ms]   ← το input αργεί
με transition:     «r» → [input] → «o» → [input] → «c» → [input] … [φίλτρο για «roc»]   ← το input πετάει
```
Το ίδιο, πιο απλά, με το `useDeferredValue`:
```tsx
const [query, setQuery] = useState("");
const deferredQuery = useDeferredValue(query);              // «καθυστερημένη» εκδοχή
const results = useMemo(() => heavyFilter(movies, deferredQuery), [deferredQuery]);

<TextInput value={query} onChangeText={setQuery} />        // πάντα άμεσο
{query !== deferredQuery && <ActivityIndicator />}          // «η λίστα ακολουθεί»
```
⚠️ Δεν κάνουν τον υπολογισμό πιο γρήγορο. Απλώς δεν τον αφήνουν να μπλοκάρει όσα είναι επείγοντα.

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

Τι σου γλιτώνει: χωρίς αυτό θα έγραφες τρία `useState` (`isPending`, `error`, `ok`), ένα `try/catch/finally` και θα θυμόσουν να κάνεις `setIsPending(false)` παντού. Το `useActionState` τα κρατάει όλα σε **ένα** σημείο:
```
[state, submit, isPending] = useActionState(action, αρχικό_state)

submit({ email }) → isPending = true
  → action(προηγούμενο_state, { email }) τρέχει
  → ό,τι ΕΠΙΣΤΡΕΨΕΙ γίνεται το νέο state
→ isPending = false
```
Η `action` μοιάζει με reducer (εβδ. 5): παίρνει το προηγούμενο state και ό,τι του έστειλες, και επιστρέφει το νέο. Η διαφορά είναι ότι μπορεί να είναι `async`.

Σύγκριση με το `useMutation` του TanStack Query (εβδ. 8): κάνουν παρόμοια δουλειά. Αν η app σου χρησιμοποιεί ήδη TanStack Query, μείνε σε αυτό (έχει και invalidation της cache). Το `useActionState` είναι χρήσιμο χωρίς εξωτερική βιβλιοθήκη, και θα το βλέπεις όλο και πιο συχνά.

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

Το `use` είναι η **μόνη** «hook-οειδής» function που επιτρέπεται μέσα σε `if` (θυμάσαι τους κανόνες της εβδ. 5;):
```tsx
function Price({ showCurrency }: { showCurrency: boolean }) {
  if (showCurrency) {
    const { currency } = use(SettingsContext);   // ✅ με use
    // const { currency } = useContext(SettingsContext);  ❌ με useContext
  }
  …
}
```
Με Promise, «περιμένει» όπως το `useSuspenseQuery` της Μέρας 4: δείχνει το `fallback` του πιο κοντινού `Suspense`, και αν το Promise αποτύχει, «πετάει» το σφάλμα στο πιο κοντινό `ErrorBoundary`.

### 5. Τι να κρατήσεις
| Ανάγκη | Εργαλείο |
|---|---|
| Δεδομένα από API | TanStack Query |
| Άμεση απόκριση σε ❤️, «μου αρέσει», σχόλιο | `useOptimistic` (ή optimistic update του TanStack Query) |
| Βαρύ φίλτρο ενώ γράφεις | `useTransition` / `useDeferredValue` |
| Κουμπί/φόρμα με pending + error | `useActionState` |

### 6. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `setOptimistic` έξω από `startTransition` | προειδοποίηση, δεν δουλεύει σωστά | μέσα σε `startTransition(async () => …)` |
| optimistic για πληρωμή / διαγραφή | ο χρήστης βλέπει «έγινε» ενώ δεν έγινε | κανονικό pending + επιβεβαίωση |
| `startTransition` για το ίδιο το input | το input αργεί | το input επείγον, το βαρύ στο transition |
| `use(fetch(url))` μέσα στο component | νέο Promise σε κάθε render, ατελείωτο loop | Promise από πάνω ή TanStack Query |
| `useActionState` χωρίς `startTransition` στο RN | προειδοποίηση | `startTransition(() => submit(…))` |

## Άσκηση (40')

Στο `movies-app`:

1. Ξαναγράψε την καρδιά των αγαπημένων με `useOptimistic`. Δοκίμασε να βάλεις ψεύτικη καθυστέρηση 2 δευτερολέπτων στο `onToggle`: η καρδιά πρέπει να αλλάζει αμέσως.
2. Κάνε το `onToggle` να αποτυγχάνει τυχαία (`if (Math.random() < 0.5) throw ...`) και δες την καρδιά να επιστρέφει. Πρόσθεσε ένα `Alert` στην αποτυχία.
3. Στην αναζήτηση με 500+ στοιχεία, χρησιμοποίησε `useTransition` (ή `useDeferredValue(query)`) για το φίλτρο, και δείξε ένα μικρό spinner όσο `isPending`.
4. Φτιάξε οθόνη «Ξέχασα τον κωδικό» με `useActionState` και `supabase.auth.resetPasswordForEmail`.
5. Αντικατέστησε ένα `useContext(ThemeContext)` με `use(ThemeContext)`.
6. **Bonus:** σύγκρινε το `useOptimistic` με το optimistic update του TanStack Query (`onMutate`). Γράψε σε σχόλιο πότε θα διάλεγες το καθένα.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 13 – Μέρα 5"`, `git push`.
