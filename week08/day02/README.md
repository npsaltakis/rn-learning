# Εβδ. 8 – Μέρα 2: TanStack Query (1)

Θυμάσαι το `useFetch` με τα 3 state, το `ignore` και το `finally`; Και δεν είχε cache, retry ή refresh. Το **TanStack Query** (παλιότερα «React Query») τα κάνει όλα αυτά, και είναι το standard για κλήσεις API σε React και React Native.

## Θεωρία (20')

### 0. Τι λύνει
Θυμήσου το fetch της εβδ. 4, μέρα 5: 3 states (`data`, `loading`, `error`), ένα `useEffect`, `try/catch/finally`, ένα `ignore` για τις παλιές απαντήσεις. Και πάλι, έλειπαν πράγματα:
- Πας στις λεπτομέρειες και γυρνάς πίσω: η λίστα **ξαναφορτώνει** από την αρχή.
- Δύο οθόνες θέλουν τα ίδια δεδομένα: γίνονται **δύο** ίδια fetch.
- Χάθηκε για λίγο το σήμα: σφάλμα, ενώ με μια δεύτερη προσπάθεια θα πετύχαινε.

Το TanStack Query είναι μια **«αποθήκη» (cache) για δεδομένα από servers**. Εσύ του λες «αυτά τα δεδομένα λέγονται `["shows", "rocky"]` και φέρνονται με αυτή τη function». Αυτό αναλαμβάνει το πότε θα τα φέρει, αν θα τα ξαναφέρει, πού θα τα κρατάει και τι θα δείξει όσο περιμένεις.

```
             ┌──────────── QueryClient (cache) ─────────────┐
Οθόνη Α ───▶ │ ["shows","rocky"] → [ …σειρές… ]  (φρέσκα)  │ ◀─── Οθόνη Β
useQuery     │ ["show", "42"]    → { …σειρά… }   (παλιά)    │      useQuery
             └──────────────────────────────────────────────┘
                        ↑ fetch μόνο όταν χρειάζεται
                     TVmaze API
```

### 1. Εγκατάσταση και Provider
```
npm install @tanstack/react-query
```
Στο `app/_layout.tsx`:
```tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <Stack>...</Stack>
    </QueryClientProvider>
  );
}
```
Το `queryClient` φτιάχνεται **έξω** από το component (μία φορά).

Γιατί έξω; Το σώμα του component ξανατρέχει σε κάθε render (εβδ. 3). Αν το `new QueryClient()` ήταν μέσα, κάθε render θα έφτιαχνε **καινούρια**, άδεια cache, και θα χανόταν ό,τι είχες φέρει.

Το `QueryClientProvider` είναι ένας Provider σαν αυτούς του Context (εβδ. 5): κάνει την cache διαθέσιμη σε όλες τις οθόνες από κάτω. Γι' αυτό μπαίνει στο **root** `_layout.tsx`, γύρω από όλα.

### 2. `useQuery`
```tsx
import { useQuery } from "@tanstack/react-query";

const fetchShows = async (q: string): Promise<Show[]> => {
  const res = await fetch(`https://api.tvmaze.com/search/shows?q=${encodeURIComponent(q)}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data: { show: Show }[] = await res.json();
  return data.map((r) => r.show);
};

export default function Shows() {
  const { data, isPending, error } = useQuery({
    queryKey: ["shows", "rocky"],
    queryFn: () => fetchShows("rocky"),
  });

  if (isPending) return <ActivityIndicator />;
  if (error) return <Text>Σφάλμα: {error.message}</Text>;

  return <FlatList data={data} ... />;
}
```
Αυτό ήταν. Χωρίς `useState`, χωρίς `useEffect`.

Δύο κομμάτια:
- Η **`fetchShows`** είναι απλή async function: φέρνει δεδομένα ή πετάει σφάλμα. Δεν ξέρει τίποτα από React. Μπορείς να τη δοκιμάσεις και μόνη της.
- Το **`useQuery`** τη «δένει» με το component: την καλεί όταν πρέπει και σου δίνει την κατάσταση.

Ο κανόνας για την `queryFn`: **ή επιστρέφει δεδομένα ή πετάει σφάλμα**. Γι' αυτό το `if (!res.ok) throw …` είναι απαραίτητο: χωρίς αυτό, ένα 404 θα έφτανε στο `data` σαν «επιτυχία» (θυμάσαι τον πίνακα της εβδ. 4;).

Σύγκριση με την εβδ. 4:

| Εβδ. 4 (με το χέρι) | TanStack Query |
|---|---|
| `const [shows, setShows] = useState([])` | `data` |
| `const [loading, setLoading] = useState(true)` | `isPending` |
| `const [error, setError] = useState(null)` | `error` |
| `useEffect(() => { … }, [query])` | `queryKey: ["shows", query]` |
| `let ignore = false` + cleanup | (γίνεται μόνο του) |
| `try / catch / finally` | `throw` μέσα στην `queryFn` |

Το `ActivityIndicator` (από το `react-native`) είναι ο κύκλος φόρτωσης του κινητού:
```tsx
<ActivityIndicator size="large" color="#e50914" style={{ flex: 1 }} />
```

### 3. Το `queryKey`: η «ταυτότητα» των δεδομένων
- Είναι πίνακας: `["shows", query]`, `["show", id]`.
- Ίδιο key σε δύο οθόνες σημαίνει **ένα** fetch, και τα δεδομένα μοιράζονται από την cache.
- Όταν αλλάζει το key (π.χ. το `query`), γίνεται αυτόματα νέο fetch.
```tsx
const { data } = useQuery({
  queryKey: ["shows", query],
  queryFn: () => fetchShows(query),
});
```
Σκέψου το `queryKey` σαν **ετικέτα σε συρτάρι** της cache:
```
["shows", "rocky"]   → συρτάρι με τα αποτελέσματα για «rocky»
["shows", "alien"]   → άλλο συρτάρι
["show", "42"]       → η σειρά με id 42
```
Γράφεις «rocky», μετά «alien», μετά ξανά «rocky»: το τρίτο εμφανίζεται **αμέσως**, γιατί το συρτάρι του υπάρχει ήδη.

Κανόνας: **ό,τι χρησιμοποιεί η `queryFn`, μπαίνει και στο `queryKey`.** Είναι σαν τα dependencies του `useEffect`.
```tsx
// ❌ το query δεν είναι στο key: αλλάζει η αναζήτηση, αλλά το key είναι το ίδιο → κανένα νέο fetch
useQuery({ queryKey: ["shows"], queryFn: () => fetchShows(query) });

// ✅
useQuery({ queryKey: ["shows", query], queryFn: () => fetchShows(query) });
```

### 4. Τι παίρνεις δωρεάν
- **Cache:** πας στις λεπτομέρειες και επιστρέφεις, και η λίστα εμφανίζεται αμέσως.
- **Retry:** αν αποτύχει, ξαναδοκιμάζει 3 φορές.
- **Χωρίς διπλές κλήσεις:** 3 components ζητάνε το ίδιο key, και γίνεται 1 fetch.
- **Παλιές απαντήσεις:** δεν χρειάζεσαι πια το `ignore`.

Η cache στην πράξη:
```
1. Ανοίγεις τη λίστα     → ["shows","rocky"] δεν υπάρχει → isPending → fetch → λίστα
2. Πατάς μια σειρά       → πας στις λεπτομέρειες
3. «Πίσω»                → ["shows","rocky"] υπάρχει → η λίστα εμφανίζεται ΑΜΕΣΩΣ
                            (και στο παρασκήνιο ελέγχει αν άλλαξε κάτι)
```
Ο χρήστης δεν βλέπει ποτέ ξανά τον κύκλο φόρτωσης για κάτι που έχει ήδη δει.

### 5. Χρήσιμα πεδία

| Πεδίο | Σημαίνει |
|---|---|
| `data` | τα δεδομένα (ή `undefined`) |
| `isPending` | δεν υπάρχουν ακόμα δεδομένα |
| `isFetching` | γίνεται fetch τώρα (και στο παρασκήνιο) |
| `error` | το σφάλμα (ή `null`) |
| `refetch()` | ξανά fetch, π.χ. για pull-to-refresh |

`isPending` ή `isFetching`;
```
πρώτη φορά, χωρίς δεδομένα:     isPending = true,  isFetching = true   → δείξε κύκλο σε όλη την οθόνη
έχεις δεδομένα, ανανεώνεις:     isPending = false, isFetching = true   → δείξε τα δεδομένα + μικρή ένδειξη
όλα έτοιμα:                     isPending = false, isFetching = false
```
Συνήθως: `isPending` για τον μεγάλο κύκλο, `isFetching` για το pull-to-refresh.

Μετά τους ελέγχους `if (isPending)` και `if (error)`, η TS ξέρει ότι το `data` **υπάρχει**, όπως με το `if (!movie)` της εβδ. 7.

Τι γίνεται με τα σφάλματα: πριν εμφανιστεί το `error`, το Query έχει ήδη ξαναδοκιμάσει 3 φορές (με αναμονή ανάμεσα). Γι' αυτό, αν κάνεις επίτηδες λάθος URL για δοκιμή, το μήνυμα αργεί μερικά δευτερόλεπτα. Για γρηγορότερες δοκιμές: `retry: false` στο `useQuery`.

Ένα κουμπί «Ξαναδοκίμασε» στο σφάλμα:
```tsx
if (error)
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 12 }}>
      <Text>Σφάλμα: {error.message}</Text>
      <AppButton title="Ξαναδοκίμασε" onPress={() => refetch()} />
    </View>
  );
```

### 6. Pull-to-refresh σε μία γραμμή
```tsx
<FlatList refreshing={isFetching} onRefresh={refetch} ... />
```

### 7. Οργάνωση
Βάλε τις functions του API σε `api/shows.ts` και τα hooks σε `hooks/useShows.ts`:
```tsx
export const useShows = (q: string) =>
  useQuery({ queryKey: ["shows", q], queryFn: () => fetchShows(q) });
```
```
api/
  shows.ts         ← fetchShows, getShow: «πώς μιλάω με τον server»
hooks/
  useShows.ts      ← useShows, useShow: «πώς τα χρησιμοποιεί η app»
app/
  (tabs)/index.tsx ← const { data } = useShows(query);
```
Έτσι η οθόνη δεν ξέρει ούτε URL ούτε `queryKey`. Αν αλλάξεις API, αλλάζεις μόνο το `api/shows.ts`. Είναι το custom hook της εβδ. 5, πάνω στο `useQuery`.

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `new QueryClient()` μέσα στο component | η cache χάνεται σε κάθε render | έξω από το component |
| ξεχνάς τον `QueryClientProvider` | «No QueryClient set» | στο root `_layout.tsx` |
| δεν κάνεις `throw` στο `!res.ok` | το 404 φαίνεται ως δεδομένα | `if (!res.ok) throw new Error(…)` |
| το `query` λείπει από το `queryKey` | δεν ξαναφέρνει όταν αλλάζει | `["shows", query]` |
| `queryFn: fetchShows(query)` | τρέχει αμέσως, όχι όταν πρέπει | `queryFn: () => fetchShows(query)` |

## Άσκηση (40')

Στο `rn-lab`:

1. Εγκατάσταση και `QueryClientProvider` στο root layout.
2. `api/tvmaze.ts`: `searchShows(q)` και `getShow(id)` (`https://api.tvmaze.com/shows/${id}`), με τύπους.
3. Νέο tab «Σειρές»: `TextInput` αναζήτησης και `FlatList` με αποτελέσματα από `useQuery` με key `["shows", query]`.
4. Loading (`ActivityIndicator`), error και κενή λίστα.
5. Pull-to-refresh με `refetch`.
6. Άνοιξε τις λεπτομέρειες μιας σειράς και γύρνα πίσω: η λίστα είναι **ακαριαία** εκεί, χωρίς φόρτωση.
7. **Bonus:** ψάχνει σε κάθε πλήκτρο και κάνει πολλές κλήσεις. Φτιάξε ένα hook `useDebounce(value, 400)` που επιστρέφει την τιμή αφού σταματήσεις να γράφεις για 400ms, και χρησιμοποίησέ το στο `queryKey`. Υπόδειξη: `useEffect` με `setTimeout` και cleanup.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 8 – Μέρα 2"`, `git push`.
