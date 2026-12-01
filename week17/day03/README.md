# Εβδ. 17 – Μέρα 3: Realtime ⚡

Γράφει κάποιος κριτική από άλλο κινητό και εμφανίζεται **αμέσως** στο δικό σου, χωρίς ανανέωση. Το Supabase Realtime στέλνει αλλαγές της βάσης σε όσους «ακούνε».

## Θεωρία (20')

### 1. Ενεργοποίηση για έναν πίνακα
Στο Supabase: **Database → Publications → supabase_realtime** και ενεργοποίησε τον πίνακα `reviews`. (Ή στο SQL Editor: `alter publication supabase_realtime add table reviews;`)

Η RLS ισχύει και στο realtime: ο χρήστης λαμβάνει μόνο αλλαγές σε γραμμές που επιτρέπεται να δει.

Τι αλλάζει σε σχέση με όσα ξέρεις:
```
μέχρι τώρα (pull):   app: «υπάρχει κάτι νέο;» → server: «όχι» … «υπάρχει;» → «όχι» … (ή pull-to-refresh)
realtime (push):     app: «πες μου όταν αλλάξει κάτι»  ……  server: «νέα κριτική!» ⚡
```
Σαν τη διαφορά ανάμεσα στο να ελέγχεις κάθε λίγο το γραμματοκιβώτιο και στο να σου χτυπάει την πόρτα ο ταχυδρόμος. Η app κρατάει μια **ανοιχτή σύνδεση** (WebSocket) με τον server, και ο server στέλνει μήνυμα **τη στιγμή** που κάτι αλλάζει στη βάση.

Πού το θες: chat, σχόλια που εμφανίζονται ζωντανά, «ο φίλος σου μόλις αξιολόγησε», σκορ, ουρές. Πού **δεν** το χρειάζεσαι: δεδομένα που αλλάζουν σπάνια (λίστα ταινιών). Εκεί αρκεί το TanStack Query με `staleTime`.

### 2. «Άκου» για αλλαγές
```ts
useEffect(() => {
  const channel = supabase
    .channel(`reviews-${movieId}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "reviews", filter: `movie_id=eq.${movieId}` },
      (payload) => {
        console.log(payload.eventType, payload.new, payload.old);
        // "INSERT" | "UPDATE" | "DELETE"
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel); // ΠΑΝΤΑ cleanup!
  };
}, [movieId]);
```
- `event`: `"INSERT"`, `"UPDATE"`, `"DELETE"` ή `"*"` για όλα.
- `filter`: μόνο για αυτή την ταινία.
- Χωρίς cleanup, κάθε φορά που ανοίγεις την οθόνη ανοίγει νέα σύνδεση και τα μηνύματα διπλασιάζονται.

Είναι το μοτίβο «ό,τι ανοίγεις στο effect, το κλείνεις στο cleanup» (εβδ. 4), ακριβώς όπως με το `setInterval` και το `addEventListener`:
```
ανοίγεις το Rocky   → effect: subscribe(reviews-1366)
πας στο Alien       → cleanup: removeChannel(reviews-1366) → effect: subscribe(reviews-348)
φεύγεις             → cleanup: removeChannel(reviews-348)
```
Το `[movieId]` στα dependencies κάνει ακριβώς αυτό: αλλάζει η ταινία → κλείνει το παλιό κανάλι → ανοίγει το νέο.

Τι έχει το `payload`:

| `eventType` | `payload.new` | `payload.old` |
|---|---|---|
| `"INSERT"` | η νέα γραμμή | `{}` |
| `"UPDATE"` | η γραμμή μετά την αλλαγή | (μόνο το id, εκτός αν ρυθμίσεις αλλιώς) |
| `"DELETE"` | `{}` | (μόνο το id) |

Το `filter: "movie_id=eq.1366"` έχει τη μορφή `στήλη=τελεστής.τιμή`, ίδιοι τελεστές με τα queries (`eq`, `gt`, `in`…, εβδ. 9).

### 3. Μαζί με το TanStack Query: ο απλός τρόπος
Δεν χρειάζεται να «χειρουργείς» τα δεδομένα με το χέρι. Λες απλώς «άλλαξαν, ξαναφέρ' τα»:
```ts
(payload) => {
  queryClient.invalidateQueries({ queryKey: ["reviews", movieId] });
}
```
Ο πιο γρήγορος τρόπος (χωρίς νέα κλήση), για INSERT:
```ts
queryClient.setQueryData<Review[]>(["reviews", movieId], (old = []) => [payload.new as Review, ...old]);
```
⚠️ Το `payload.new` έχει **μόνο** τις στήλες του πίνακα, όχι το join με το `profiles`. Γι' αυτό το `invalidateQueries` είναι συχνά η καλύτερη επιλογή.

### 4. Presence: «ποιος είναι εδώ;»
```ts
const channel = supabase.channel(`movie-${movieId}`, { config: { presence: { key: userId } } });

channel
  .on("presence", { event: "sync" }, () => {
    const state = channel.presenceState();
    setViewers(Object.keys(state).length);
  })
  .subscribe(async (status) => {
    if (status === "SUBSCRIBED") await channel.track({ online_at: new Date().toISOString() });
  });
```
«👀 3 άτομα βλέπουν αυτή την ταινία τώρα».

### 5. Broadcast: μηνύματα χωρίς βάση
Για πράγματα που δεν χρειάζεται να σωθούν (π.χ. «ο Νίκος γράφει…»):
```ts
channel.send({ type: "broadcast", event: "typing", payload: { user: "Nick" } });
channel.on("broadcast", { event: "typing" }, ({ payload }) => { ... });
```

### 6. Σύνδεση και μπαταρία
Κάθε κανάλι κρατάει ανοιχτή σύνδεση. Άνοιγε κανάλια μόνο στις οθόνες που τα χρειάζονται, και κλείνε τα όταν φεύγεις.

Τα τρία «εργαλεία» του realtime:

| | Τι μεταφέρει | Σώζεται; | Παράδειγμα |
|---|---|---|---|
| **postgres_changes** | αλλαγές στη βάση | ναι (είναι στη βάση) | νέα κριτική |
| **presence** | «ποιος είναι εδώ τώρα» | όχι | «👀 3 βλέπουν» |
| **broadcast** | ελεύθερα μηνύματα ανάμεσα σε clients | όχι | «ο Νίκος γράφει…» |

Όταν η app πάει στο παρασκήνιο, τα κινητά συχνά κόβουν τη σύνδεση. Όταν επιστρέφει, το Supabase ξανασυνδέεται, αλλά όσα έγιναν στο μεταξύ **χάθηκαν**. Γι' αυτό, μαζί με το realtime, κράτα και το `focusManager` της εβδ. 16: όταν η app ξαναγίνεται ενεργή, το TanStack Query ξαναφέρνει τα δεδομένα, και δεν χάνεις τίποτα.

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| ο πίνακας δεν είναι στο publication | δεν έρχεται κανένα μήνυμα | `alter publication supabase_realtime add table …` |
| χωρίς `removeChannel` στο cleanup | διπλά/τριπλά μηνύματα | `return () => supabase.removeChannel(channel)` |
| ίδιο όνομα καναλιού για διαφορετικές ταινίες | μπερδεμένα μηνύματα | `` `reviews-${movieId}` `` |
| `setQueryData` με `payload.new` σε λίστα με joins | λείπει το `author` | `invalidateQueries` |
| realtime για τα πάντα | μπαταρία, συνδέσεις | μόνο όπου χρειάζεται «ζωντανό» |
| βασίζεσαι μόνο στο realtime | χάνεις αλλαγές όσο ήταν στο παρασκήνιο | και refetch στο focus |

## Άσκηση (40')

Στο `movies-app`:

1. Ενεργοποίησε το realtime στον πίνακα `reviews`.
2. Στις λεπτομέρειες ταινίας, άκου για αλλαγές στις κριτικές της ταινίας και κάνε `invalidateQueries`.
3. Δοκιμή με **δύο κινητά** (ή κινητό + web: `w` στο terminal του Expo ανοίγει την app στον browser), με δύο λογαριασμούς: γράψε κριτική από το ένα και δες την να εμφανίζεται στο άλλο.
4. Οι νέες κριτικές μπαίνουν με animation (`FadeInDown`).
5. Presence: «👀 Χ άτομα βλέπουν τώρα» στην κορυφή των κριτικών.
6. Έλεγξε το cleanup: μπες/βγες 5 φορές από μια ταινία και βεβαιώσου ότι δεν βλέπεις διπλά μηνύματα στο console.
7. **Bonus:** broadcast «✍️ κάποιος γράφει κριτική…» όσο κάποιος γράφει στη φόρμα (με debounce).

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 17 – Μέρα 3"`, `git push`.
