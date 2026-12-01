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
Είναι το `[id].tsx` της εβδ. 7, μόνο που τα δεδομένα δεν έρχονται από έναν πίνακα αλλά από το API. Κάθε σειρά έχει **δικό της** «συρτάρι» στην cache (`["show", "1"]`, `["show", "42"]`): ανοίγεις ξανά μια σειρά που είδες πριν και εμφανίζεται αμέσως.

```ts
// api/shows.ts
export const getShow = async (id: string): Promise<ShowDetails> => {
  const res = await fetch(`https://api.tvmaze.com/shows/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};
```

#### Δύο queries σε μία οθόνη
Η σειρά και οι ηθοποιοί της είναι δύο διαφορετικά endpoints, άρα δύο `useQuery` με διαφορετικά keys. Τρέχουν **παράλληλα**:
```tsx
const show = useQuery({ queryKey: ["show", id], queryFn: () => getShow(id) });
const cast = useQuery({ queryKey: ["cast", id], queryFn: () => getCast(id) });

if (show.isPending) return <ActivityIndicator />;
// το cast μπορεί να έρθει λίγο αργότερα: δείξε την οθόνη και βάλε το cast όταν έρθει
```
Εδώ δεν κάνουμε destructuring (`{ data, … }`), γιατί θα είχαμε δύο `data`. Κρατάμε ολόκληρο το αποτέλεσμα και γράφουμε `show.data`, `cast.data`.

### 2. `enabled`: «μην κάνεις fetch ακόμα»
```tsx
useQuery({
  queryKey: ["shows", query],
  queryFn: () => searchShows(query),
  enabled: query.length >= 2, // περιμένει τουλάχιστον 2 γράμματα
});
```
Με `enabled: false` το query **περιμένει**: δεν κάνει fetch, και το `isPending` μένει `true`. Μόλις το `enabled` γίνει `true`, ξεκινάει μόνο του.

Γι' αυτό, όταν είναι απενεργοποιημένο, μη δείχνεις κύκλο φόρτωσης:
```tsx
const enabled = query.length >= 2;
const { data, isPending, error } = useQuery({ …, enabled });

if (!enabled) return <Text>Γράψε τουλάχιστον 2 γράμματα</Text>;
if (isPending) return <ActivityIndicator />;
```

Άλλη συχνή χρήση: ένα query που χρειάζεται κάτι από **άλλο** query.
```tsx
const user = useQuery({ queryKey: ["me"], queryFn: getMe });
const favs = useQuery({
  queryKey: ["favorites", user.data?.id],
  queryFn: () => getFavorites(user.data!.id),
  enabled: !!user.data,          // περίμενε μέχρι να ξέρουμε ποιος είναι ο χρήστης
});
```

### 3. `staleTime`: πόσο «φρέσκα» θεωρούνται τα δεδομένα
Από προεπιλογή, όταν ξαναμπαίνεις σε μια οθόνη γίνεται νέο fetch στο παρασκήνιο. Για δεδομένα που αλλάζουν σπάνια:
```tsx
useQuery({ queryKey: ["show", id], queryFn: ..., staleTime: 5 * 60 * 1000 }); // 5 λεπτά
```
Ή για όλη την app: `new QueryClient({ defaultOptions: { queries: { staleTime: 60_000 } } })`.

Τα δεδομένα στην cache είναι ή **φρέσκα** (fresh) ή **μπαγιάτικα** (stale):
```
staleTime: 0 (προεπιλογή)
0s ─ fetch ─▶ stale αμέσως → κάθε φορά που ανοίγει η οθόνη: δείχνει την cache + fetch στο παρασκήνιο

staleTime: 5 λεπτά
0s ─ fetch ─▶ fresh ……………………… 5' ─▶ stale
              ↑ ανοίγεις ξανά: μόνο cache,      ↑ ανοίγεις ξανά: cache + fetch στο παρασκήνιο
                κανένα fetch
```
Και στις δύο περιπτώσεις ο χρήστης βλέπει **αμέσως** τα δεδομένα από την cache. Το `staleTime` αποφασίζει μόνο αν θα γίνει **και** fetch στο παρασκήνιο.

| Δεδομένα | Λογικό `staleTime` |
|---|---|
| τιμές μετοχών, chat | `0` (πάντα έλεγχε) |
| λίστα σειρών, αποτελέσματα αναζήτησης | 1–5 λεπτά |
| λεπτομέρειες ταινίας, λίστα χωρών | ώρες ή `Infinity` |

💡 Το `60_000` είναι απλώς `60000`: η κάτω παύλα βοηθάει να διαβάζεις μεγάλους αριθμούς.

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
Πώς δουλεύει, βήμα-βήμα:
```
αρχή:       pageParam = 0 (initialPageParam) → getShowsPage(0) → pages = [[σελ.0]]
scroll κάτω: onEndReached → fetchNextPage()
            getNextPageParam: η τελευταία σελίδα είχε στοιχεία → επόμενη = allPages.length = 1
            getShowsPage(1) → pages = [[σελ.0], [σελ.1]]
…
τέλος:      η τελευταία σελίδα ήρθε άδεια → getNextPageParam επιστρέφει undefined
            → hasNextPage = false → σταματάει
```
- Το `data.pages` είναι **πίνακας από σελίδες** (πίνακας από πίνακες). Το `.flat()` τις ενώνει σε έναν για το `FlatList`.
- Το `onEndReachedThreshold={0.5}` σημαίνει «φέρε την επόμενη όταν απέχεις μισή οθόνη από το τέλος», για να μην περιμένει ο χρήστης.
- Το `hasNextPage &&` εμποδίζει fetch όταν δεν υπάρχουν άλλες σελίδες.

```ts
// api/shows.ts
export const getShowsPage = async (page: number): Promise<Show[]> => {
  const res = await fetch(`https://api.tvmaze.com/shows?page=${page}`);
  if (res.status === 404) return [];          // το TVmaze δίνει 404 μετά την τελευταία σελίδα
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};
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

`useQuery` ή `useMutation`;

| | `useQuery` | `useMutation` |
|---|---|---|
| Για | **διάβασμα** (GET) | **αλλαγή** (POST, PUT, DELETE) |
| Πότε τρέχει | μόνο του, όταν εμφανιστεί η οθόνη ή αλλάξει το key | **μόνο** όταν καλέσεις `mutate(...)` |
| Cache | ναι | όχι |
| Retry | ναι, 3 φορές | όχι (δεν θες να στείλεις 3 φορές το ίδιο σχόλιο!) |

Η ροή ενός mutation:
```
πατάς «Στείλε» → mutate("Ωραία σειρά!") → isPending = true (κουμπί «Αποστολή…», disabled)
              → mutationFn: POST στον server
              → πέτυχε → onSuccess → invalidateQueries(["comments"])
                                       → το useQuery των σχολίων κάνει fetch ξανά
                                       → η λίστα δείχνει και το νέο σχόλιο
```
Το `invalidateQueries` είναι η «γέφυρα» ανάμεσα στα δύο: το mutation **αλλάζει** δεδομένα στον server και λέει στην cache «αυτά που έχεις είναι πια παλιά».

Μπορείς να δώσεις και callbacks στο ίδιο το `mutate`, για πράγματα που αφορούν μόνο αυτό το κλικ:
```tsx
addComment.mutate(text, {
  onSuccess: () => setText(""),                        // άδειασε το πεδίο
  onError: (e) => Alert.alert("Αποτυχία", e.message),
});
```

### 6. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| κύκλος φόρτωσης όταν `enabled: false` | γυρίζει για πάντα | έλεγξε πρώτα το `enabled` |
| `data.pages` κατευθείαν στο `FlatList` | πίνακας από πίνακες | `data?.pages.flat() ?? []` |
| `onEndReached={fetchNextPage}` χωρίς έλεγχο | περιττά fetch στο τέλος | `() => hasNextPage && fetchNextPage()` |
| `useQuery` για POST | στέλνει μόνο του, και ξανά, και ξανά… | `useMutation` |
| ξεχνάς το `invalidateQueries` | η λίστα δεν δείχνει την αλλαγή | στο `onSuccess` |

## Άσκηση (40')

Στο `rn-lab`:

1. Οθόνη `app/show/[id].tsx` με `useQuery(["show", id])`: εικόνα, όνομα, είδη, rating, και περίληψη (`summary`, έρχεται με HTML tags: καθάρισέ τα με `summary.replace(/<[^>]+>/g, "")`).
2. Βάλε `staleTime: 5 λεπτά` στις λεπτομέρειες.
3. Στο tab «Σειρές», η αναζήτηση γίνεται μόνο με 2+ γράμματα (`enabled`). Αλλιώς δείξε «Γράψε τουλάχιστον 2 γράμματα».
4. Νέο tab «Ανακάλυψε» με `useInfiniteQuery` στο `https://api.tvmaze.com/shows?page=N`: πλέγμα αφισών (`numColumns={3}`) που φορτώνει κι άλλες στο scroll.
5. Στις λεπτομέρειες μιας σειράς, φόρμα «Σχόλιο» με `useMutation` προς το jsonplaceholder. Όταν πετύχει: `Alert.alert("Ευχαριστούμε!")` και καθάρισμα του πεδίου.
6. **Bonus:** δείξε τους ηθοποιούς της σειράς από το `https://api.tvmaze.com/shows/${id}/cast` σε οριζόντια λίστα, με δεύτερο `useQuery`.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 8 – Μέρα 3"`, `git push`.
