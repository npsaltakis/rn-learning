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

### 3. Πλοήγηση με παράμετρο
```tsx
<Link href={`/movie/${movie.id}`}>...</Link>

// ή, πιο ασφαλές για τους τύπους:
<Link href={{ pathname: "/movie/[id]", params: { id: movie.id } }}>...</Link>

// από κώδικα:
router.push(`/movie/${movie.id}`);
```

### 4. Ολόκληρη η κάρτα πατιέται
```tsx
<Link href={`/movie/${item.id}`} asChild>
  <Pressable>
    <MovieCard movie={item} />
  </Pressable>
</Link>
```

### 5. Τι περνάς στην παράμετρο
Περνάς **μόνο το id**, όχι ολόκληρο το object. Η οθόνη λεπτομερειών βρίσκει τα δεδομένα μόνη της (από τον πίνακα, ή αργότερα από το API). Έτσι η οθόνη δουλεύει και αν ανοίξει από link ή ειδοποίηση.

### 6. Query params
```tsx
router.push({ pathname: "/search", params: { q: "rocky", year: 1976 } });
// στην οθόνη: const { q, year } = useLocalSearchParams();
```

### 7. Typed routes
Αν στο `app.json` υπάρχει `"experiments": { "typedRoutes": true }` (υπάρχει στο πρότυπο), η TS σου βγάζει λάθος αν γράψεις `href` που δεν αντιστοιχεί σε οθόνη.

## Άσκηση (40')

1. Φτιάξε `app/movie/[id].tsx`. Στο root `_layout.tsx` δεν χρειάζεται να το δηλώσεις, αλλά μπορείς να του δώσεις επιλογές με `<Stack.Screen name="movie/[id]" ... />`.
2. Στη λίστα, κάθε κάρτα πατιέται και ανοίγει τις λεπτομέρειες.
3. Η σελίδα λεπτομερειών δείχνει: μεγάλη αφίσα (πλάτος οθόνης, `aspectRatio: 2 / 3`), τίτλο, χρονιά, σκηνοθέτη, είδη σε «χάπια», περιγραφή. Τύλιξέ τα σε `ScrollView`.
4. Ο τίτλος της κεφαλίδας να είναι ο τίτλος της ταινίας.
5. Αν το id δεν υπάρχει: «Η ταινία δεν βρέθηκε» και κουμπί «Πίσω».
6. Στο κάτω μέρος: «Παρόμοιες ταινίες», μια οριζόντια λίστα με ταινίες του ίδιου είδους. Πατώντας μία, ανοίγουν οι δικές της λεπτομέρειες.
7. **Bonus:** κουμπί «Κοινοποίηση» με το ενσωματωμένο `Share` του `react-native`: `Share.share({ message: "Δες το Rocky!" })`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 7 – Μέρα 5"`, `git push`.
