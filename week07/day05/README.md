# Εβδ. 7 – Μέρα 5: Routes με παράμετρο `[id].tsx`

Πατάς μια ταινία και ανοίγει η **δική της** σελίδα λεπτομερειών. Δεν φτιάχνεις ένα αρχείο ανά ταινία: φτιάχνεις **ένα** αρχείο με παράμετρο.

## Θεωρία (20')

### 1. Δυναμικό route
```
app/
├── (tabs)/...
└── movie/
    └── [id].tsx     ← "/movie/1", "/movie/42", "/movie/οτιδήποτε"
```
Οι αγκύλες σημαίνουν «εδώ μπαίνει μια τιμή, που λέγεται `id`».

Είναι σαν τη «θέση για τύπο» των generics της εβδ. 2, αλλά για διευθύνσεις:

| Διεύθυνση | Αρχείο που ανοίγει | `id` |
|---|---|---|
| `/movie/1` | `app/movie/[id].tsx` | `"1"` |
| `/movie/42` | `app/movie/[id].tsx` | `"42"` |
| `/movie/rocky` | `app/movie/[id].tsx` | `"rocky"` |
| `/movie` | — (404, εκτός αν υπάρχει `app/movie/index.tsx`) | — |

Το όνομα μέσα στις αγκύλες το διαλέγεις εσύ: `[slug].tsx`, `[movieId].tsx`. Με αυτό το όνομα θα το διαβάσεις μετά.

### 2. Διαβάζεις την παράμετρο
```tsx
import { useLocalSearchParams, Stack } from "expo-router";
import { Text, View } from "react-native";
import { movies } from "@/data/movies";

export default function MovieDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const movie = movies.find((m) => String(m.id) === id);

  if (!movie) {
    return <Text>Η ταινία δεν βρέθηκε</Text>;
  }

  return (
    <View>
      <Stack.Screen options={{ title: movie.title }} />
      <Text>{movie.title}</Text>
    </View>
  );
}
```
⚠️ Οι παράμετροι έρχονται **πάντα ως string**. Γι' αυτό `String(m.id) === id` (ή `Number(id)`).

Τι γίνεται εδώ, βήμα-βήμα:
1. Το `useLocalSearchParams` διαβάζει τις παραμέτρους της διεύθυνσης: για `/movie/42` δίνει `{ id: "42" }`.
2. Το `<{ id: string }>` λέει στην TS τι παραμέτρους περιμένεις (generics, εβδ. 2).
3. Το `find` ψάχνει στον πίνακα την ταινία με αυτό το id.
4. Αν δεν βρεθεί (λάθος link, σβησμένη ταινία), το `find` δίνει `undefined`, και δείχνεις μήνυμα αντί να σκάσει η οθόνη.
5. Μετά το `if (!movie) return …`, η TS ξέρει ότι το `movie` **υπάρχει**, και δεν χρειάζεσαι `?.` παρακάτω.

```tsx
movies.find((m) => m.id === id);          // ❌ number === string → πάντα false, «δεν βρέθηκε»
movies.find((m) => String(m.id) === id);  // ✅ "42" === "42"
movies.find((m) => m.id === Number(id));  // ✅ 42 === 42
```
Αυτό είναι το πιο συχνό λάθος της μέρας: η οθόνη λέει πάντα «δεν βρέθηκε» ενώ η ταινία υπάρχει.

Η οθόνη, πιο ολοκληρωμένη:
```tsx
export default function MovieDetails() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const movie = movies.find((m) => String(m.id) === id);

  if (!movie) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", gap: 12 }}>
        <Text>Η ταινία δεν βρέθηκε</Text>
        <Pressable onPress={() => router.back()}>
          <Text style={{ color: "#e50914" }}>← Πίσω</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
      <Stack.Screen options={{ title: movie.title }} />
      <Image source={{ uri: movie.poster }} style={{ width: "100%", aspectRatio: 2 / 3, borderRadius: 12 }} />
      <Text style={{ fontSize: 28, fontWeight: "bold" }}>{movie.title}</Text>
      <Text style={{ color: "#888" }}>{movie.year} · {movie.director}</Text>
    </ScrollView>
  );
}
```

### 3. Πλοήγηση με παράμετρο
```tsx
<Link href={`/movie/${movie.id}`}>...</Link>

// ή, πιο ασφαλές για τους τύπους:
<Link href={{ pathname: "/movie/[id]", params: { id: movie.id } }}>...</Link>

// από κώδικα:
router.push(`/movie/${movie.id}`);
```
Το template string `` `/movie/${movie.id}` `` φτιάχνει τη διεύθυνση, π.χ. `/movie/42`. Η μορφή με `pathname` + `params` κάνει το ίδιο, αλλά η TS ελέγχει ότι το `/movie/[id]` υπάρχει και ότι δίνεις `id`.

### 4. Ολόκληρη η κάρτα πατιέται
```tsx
<Link href={`/movie/${item.id}`} asChild>
  <Pressable>
    <MovieCard movie={item} />
  </Pressable>
</Link>
```
Μέσα σε `FlatList`:
```tsx
<FlatList
  data={movies}
  keyExtractor={(m) => String(m.id)}
  renderItem={({ item }) => (
    <Link href={`/movie/${item.id}`} asChild>
      <Pressable style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}>
        <MovieCard movie={item} />
      </Pressable>
    </Link>
  )}
/>
```
Το `asChild` (Μέρα 3) δίνει τη συμπεριφορά του link στο `Pressable`, και το `pressed` δείχνει στον χρήστη ότι η κάρτα πατήθηκε.

#### Από λεπτομέρειες σε λεπτομέρειες
Από τη σελίδα του Rocky πατάς «Creed» (στις παρόμοιες): ανοίγει **νέα** οθόνη `/movie/7` πάνω από την `/movie/1`. Το «πίσω» σε γυρνάει στο Rocky. Είναι το ίδιο αρχείο `[id].tsx` δύο φορές στη στοίβα, με διαφορετικό `id` η καθεμία.

### 5. Τι περνάς στην παράμετρο
Περνάς **μόνο το id**, όχι ολόκληρο το object. Η οθόνη λεπτομερειών βρίσκει τα δεδομένα μόνη της (από τον πίνακα, ή αργότερα από το API). Έτσι η οθόνη δουλεύει και αν ανοίξει από link ή ειδοποίηση.

```tsx
// ❌ ολόκληρη η ταινία στη διεύθυνση
router.push({ pathname: "/movie/[id]", params: { id: 1, title: "Rocky", year: 1976, poster: "https://…" } });

// ✅ μόνο το id
router.push(`/movie/1`);
```
Γιατί:
- Η διεύθυνση είναι **κείμενο**. Objects, πίνακες, αριθμοί γίνονται string και χάνονται οι τύποι.
- Μια ειδοποίηση («Νέα κριτική για το Rocky!») ή ένα link από WhatsApp ξέρει μόνο το id, όχι όλη την ταινία. Αν η οθόνη περιμένει τα πάντα στις παραμέτρους, εκεί δεν θα δουλεύει.
- Αν η ταινία αλλάξει (νέα βαθμολογία), η οθόνη θέλει τα **φρέσκα** δεδομένα, όχι αυτά που είχες τη στιγμή του κλικ.

### 6. Query params
```tsx
router.push({ pathname: "/search", params: { q: "rocky", year: 1976 } });
// στην οθόνη: const { q, year } = useLocalSearchParams();
```
Αυτό δίνει τη διεύθυνση `/search?q=rocky&year=1976`. Ό,τι **δεν** αντιστοιχεί σε `[...]` στο όνομα του αρχείου γίνεται query param (μετά το `?`). Χρήσιμο για προαιρετικές ρυθμίσεις: φίλτρα, ταξινόμηση, σελίδα αποτελεσμάτων.

Και εδώ όλα έρχονται ως **string** (το `year` θα είναι `"1976"`), και μπορεί να **λείπουν**:
```tsx
const { q = "", year } = useLocalSearchParams<{ q?: string; year?: string }>();
const yearNumber = year ? Number(year) : undefined;
```

### 7. Typed routes
Αν στο `app.json` υπάρχει `"experiments": { "typedRoutes": true }` (υπάρχει στο πρότυπο), η TS σου βγάζει λάθος αν γράψεις `href` που δεν αντιστοιχεί σε οθόνη.

```tsx
<Link href="/abuot">…</Link>      // ❌ η TS: δεν υπάρχει τέτοια οθόνη
<Link href="/movie/42">…</Link>   // ✅
```
Οι τύποι φτιάχνονται όταν τρέχει το `npx expo start`. Αν μόλις έφτιαξες νέο αρχείο και η TS το «κοκκινίζει», ξεκίνα ξανά το Expo.

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `m.id === id` (number με string) | πάντα «δεν βρέθηκε» | `String(m.id) === id` |
| ξεχνάς το `if (!movie)` | σκάει με λάθος id | μήνυμα + «Πίσω» |
| όλη η ταινία στα params | χάνονται τύποι, δεν δουλεύει από links | μόνο το `id` |
| `app/movie[id].tsx` (χωρίς φάκελο) | δεν γίνεται `/movie/42` | `app/movie/[id].tsx` |
| ο τίτλος της κεφαλίδας είναι «[id]» | δεν έβαλες `title` | `<Stack.Screen options={{ title: movie.title }} />` |

## Άσκηση (40')

1. Φτιάξε `app/movie/[id].tsx`. Στο root `_layout.tsx` δεν χρειάζεται να το δηλώσεις, αλλά μπορείς να του δώσεις επιλογές με `<Stack.Screen name="movie/[id]" ... />`.
2. Στη λίστα, κάθε κάρτα πατιέται και ανοίγει τις λεπτομέρειες.
3. Η σελίδα λεπτομερειών δείχνει: μεγάλη αφίσα (πλάτος οθόνης, `aspectRatio: 2 / 3`), τίτλο, χρονιά, σκηνοθέτη, είδη σε «χάπια», περιγραφή. Τύλιξέ τα σε `ScrollView`.
4. Ο τίτλος της κεφαλίδας να είναι ο τίτλος της ταινίας.
5. Αν το id δεν υπάρχει: «Η ταινία δεν βρέθηκε» και κουμπί «Πίσω».
6. Στο κάτω μέρος: «Παρόμοιες ταινίες», μια οριζόντια λίστα με ταινίες του ίδιου είδους. Πατώντας μία, ανοίγουν οι δικές της λεπτομέρειες.
7. **Bonus:** κουμπί «Κοινοποίηση» με το ενσωματωμένο `Share` του `react-native`: `Share.share({ message: "Δες το Rocky!" })`.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 7 – Μέρα 5"`, `git push`.
