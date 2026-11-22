# Εβδ. 8 – Μέρα 3: TanStack Query (2)

Χθες **διάβαζες** δεδομένα. Σήμερα: λεπτομέρειες με `id`, φόρτωση «σελίδα-σελίδα» καθώς κάνεις scroll, και **αλλαγή** δεδομένων με `useMutation`.

## Θεωρία (20')

### 1. Query που εξαρτάται από παράμετρο
```tsx
export default function ShowDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();

  const { data: show, isPending } = useQuery({
    queryKey: ["show", id],
    queryFn: () => getShow(id),
  });
  ...
}
```

### 2. `enabled`: «μην κάνεις fetch ακόμα»
```tsx
useQuery({
  queryKey: ["shows", query],
  queryFn: () => searchShows(query),
  enabled: query.length >= 2, // περιμένει τουλάχιστον 2 γράμματα
});
```

### 3. `staleTime`: πόσο «φρέσκα» θεωρούνται τα δεδομένα
Από προεπιλογή, όταν ξαναμπαίνεις σε μια οθόνη γίνεται νέο fetch στο παρασκήνιο. Για δεδομένα που αλλάζουν σπάνια:
```tsx
useQuery({ queryKey: ["show", id], queryFn: ..., staleTime: 5 * 60 * 1000 }); // 5 λεπτά
```
Ή για όλη την app: `new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } })`.

### 4. Άπειρο scroll με `useInfiniteQuery`
Το TVmaze δίνει όλες τις σειρές σε σελίδες: `https://api.tvmaze.com/shows?page=0`, `?page=1`…
```tsx
import { useInfiniteQuery } from "@tanstack/react-query";

const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
  queryKey: ["allShows"],
  queryFn: ({ pageParam }) => getShowsPage(pageParam),
  initialPageParam: 0,
  getNextPageParam: (lastPage, allPages) => (lastPage.length > 0 ? allPages.length : undefined),
});

const shows = data?.pages.flat() ?? []; // όλες οι σελίδες σε έναν πίνακα

<FlatList
  data={shows}
  onEndReached={() => hasNextPage && fetchNextPage()}
  onEndReachedThreshold={0.5}
  ListFooterComponent={isFetchingNextPage ? <ActivityIndicator /> : null}
  ...
/>
```

### 5. `useMutation`: όταν **αλλάζεις** δεδομένα (POST, PUT, DELETE)
```tsx
import { useMutation, useQueryClient } from "@tanstack/react-query";

const queryClient = useQueryClient();

const addComment = useMutation({
  mutationFn: (text: string) =>
    fetch("https://jsonplaceholder.typicode.com/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text }),
    }).then((r) => r.json()),
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["comments"] }); // «ξαναφέρε τα σχόλια»
  },
});

<AppButton
  title={addComment.isPending ? "Αποστολή…" : "Στείλε"}
  onPress={() => addComment.mutate(text)}
  disabled={addComment.isPending}
/>
```
- `mutate(...)`: την τρέχεις
- `isPending`, `isError`, `isSuccess`: κατάσταση
- `invalidateQueries`: λέει «αυτά τα δεδομένα άλλαξαν, ξαναφέρ' τα»

(Το `jsonplaceholder` είναι ψεύτικο API για δοκιμές: δέχεται το POST αλλά δεν σώζει τίποτα στ' αλήθεια.)

## Άσκηση (40')

Στο `rn-lab`:

1. Οθόνη `app/show/[id].tsx` με `useQuery(["show", id])`: εικόνα, όνομα, είδη, rating, και περίληψη (`summary`, έρχεται με HTML tags: καθάρισέ τα με `summary.replace(/<[^>]+>/g, "")`).
2. Βάλε `staleTime: 5 λεπτά` στις λεπτομέρειες.
3. Στο tab «Σειρές», η αναζήτηση γίνεται μόνο με 2+ γράμματα (`enabled`). Αλλιώς δείξε «Γράψε τουλάχιστον 2 γράμματα».
4. Νέο tab «Ανακάλυψε» με `useInfiniteQuery` στο `https://api.tvmaze.com/shows?page=N`: πλέγμα αφισών (`numColumns={3}`) που φορτώνει κι άλλες στο scroll.
5. Στις λεπτομέρειες μιας σειράς, φόρμα «Σχόλιο» με `useMutation` προς το jsonplaceholder. Όταν πετύχει: `Alert.alert("Ευχαριστούμε!")` και καθάρισμα του πεδίου.
6. **Bonus:** δείξε τους ηθοποιούς της σειράς από το `https://api.tvmaze.com/shows/${id}/cast` σε οριζόντια λίστα, με δεύτερο `useQuery`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 8 – Μέρα 3"`, `git push`.
