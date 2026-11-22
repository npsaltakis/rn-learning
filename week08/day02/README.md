# Εβδ. 8 – Μέρα 2: TanStack Query (1)

Θυμάσαι το `useFetch` με τα 3 state, το `ignore` και το `finally`; Και δεν είχε cache, retry ή refresh. Το **TanStack Query** (παλιότερα «React Query») τα κάνει όλα αυτά, και είναι το standard για κλήσεις API σε React και React Native.

## Θεωρία (20')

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

### 4. Τι παίρνεις δωρεάν
- **Cache:** πας στις λεπτομέρειες και επιστρέφεις, και η λίστα εμφανίζεται αμέσως.
- **Retry:** αν αποτύχει, ξαναδοκιμάζει 3 φορές.
- **Χωρίς διπλές κλήσεις:** 3 components ζητάνε το ίδιο key, και γίνεται 1 fetch.
- **Παλιές απαντήσεις:** δεν χρειάζεσαι πια το `ignore`.

### 5. Χρήσιμα πεδία

| Πεδίο | Σημαίνει |
|---|---|
| `data` | τα δεδομένα (ή `undefined`) |
| `isPending` | δεν υπάρχουν ακόμα δεδομένα |
| `isFetching` | γίνεται fetch τώρα (και στο παρασκήνιο) |
| `error` | το σφάλμα (ή `null`) |
| `refetch()` | ξανά fetch, π.χ. για pull-to-refresh |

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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 8 – Μέρα 2"`, `git push`.
