# Εβδ. 7 – Μέρα 1: `FlatList`

Με `map` μέσα σε `ScrollView` ζωγραφίζονται **όλα** τα στοιχεία μαζί. Για 10 είναι εντάξει, για 1.000 η app κολλάει. Το `FlatList` ζωγραφίζει **μόνο όσα φαίνονται** στην οθόνη.

## Θεωρία (20')

### 0. Γιατί όχι `map`;
```
ScrollView + map (1.000 ταινίες)      FlatList (1.000 ταινίες)
┌───────────────┐                     ┌───────────────┐
│ ταινία 1      │ ← φαίνεται          │ ταινία 1      │ ← ζωγραφισμένη
│ ταινία 2      │                     │ ταινία 2      │
│ ταινία 3      │                     │ ταινία 3      │
└───────────────┘                     └───────────────┘
  ταινία 4…1000  ← ζωγραφισμένες ΚΑΙ    ταινία 4…10  ← λίγες «έτοιμες» για το scroll
  αυτές, ενώ δεν φαίνονται              ταινία 11…1000 ← δεν υπάρχουν ακόμα
```
Το `FlatList` φτιάχνει τις γραμμές **καθώς** κάνεις scroll και πετάει όσες έφυγαν μακριά. Στο κινητό, με λιγότερη μνήμη από ένα PC, αυτό κάνει τη διαφορά ανάμεσα σε app που «πετάει» και app που κολλάει.

Κανόνας: λίγα, σταθερά στοιχεία (μια φόρμα, 5 κάρτες) → `ScrollView`. Λίστα δεδομένων (ταινίες, μηνύματα, αποτελέσματα) → `FlatList`.

### 1. Η βασική μορφή
```tsx
import { FlatList, Text } from "react-native";

<FlatList
  data={movies}
  keyExtractor={(item) => String(item.id)}
  renderItem={({ item }) => <MovieCard movie={item} />}
/>
```
- `data`: ο πίνακας
- `keyExtractor`: το `key` της εβδ. 3. Πρέπει να επιστρέφει **string**.
- `renderItem`: παίρνει `{ item, index }` και επιστρέφει JSX

⚠️ **Μην** βάζεις `FlatList` μέσα σε `ScrollView`. Το `FlatList` κάνει scroll μόνο του.

Η ίδια λίστα με `map` και με `FlatList`, για να δεις την αντιστοιχία:
```tsx
// με map (εβδ. 6)
<ScrollView>
  {movies.map((m) => <MovieCard key={m.id} movie={m} />)}
</ScrollView>

// με FlatList
<FlatList
  data={movies}                                   // ← ο πίνακας που έκανες .map
  keyExtractor={(m) => String(m.id)}              // ← το key={m.id}
  renderItem={({ item }) => <MovieCard movie={item} />}  // ← το σώμα του map
/>
```

#### Το `renderItem` παίρνει object, όχι την ταινία
```tsx
renderItem={(item) => <MovieCard movie={item} />}       // ❌ το item εδώ είναι { item, index, … }
renderItem={({ item }) => <MovieCard movie={item} />}   // ✅ destructuring: βγάζω το item
renderItem={({ item, index }) => <Text>{index + 1}. {item.title}</Text>}  // και η θέση
```

#### Ξεχωριστή function για το `renderItem`
Όταν η γραμμή μεγαλώνει, γράψ' την χωριστά:
```tsx
import type { ListRenderItem } from "react-native";

const renderMovie: ListRenderItem<Movie> = ({ item }) => (
  <MovieCard movie={item} />
);

<FlatList data={movies} keyExtractor={(m) => String(m.id)} renderItem={renderMovie} />
```

#### Το `FlatList` χρειάζεται ύψος
Όπως το `ScrollView`, πρέπει να ξέρει πόσο χώρο έχει. Αν είναι μέσα σε `View`, ο γονιός θέλει `flex: 1`:
```tsx
<View style={{ flex: 1 }}>
  <FlatList … />
</View>
```

### 2. Χρήσιμα props

| Prop | Τι κάνει |
|---|---|
| `ItemSeparatorComponent={() => <View style={{ height: 12 }} />}` | κενό ανάμεσα |
| `ListHeaderComponent={<Text>Τίτλος</Text>}` | περιεχόμενο πάνω από τη λίστα (κάνει scroll μαζί της) |
| `ListEmptyComponent={<Text>Καμία ταινία</Text>}` | όταν ο πίνακας είναι άδειος |
| `contentContainerStyle={{ padding: 16 }}` | padding γύρω από όλη τη λίστα |
| `numColumns={3}` | πλέγμα με 3 στήλες |
| `horizontal` | οριζόντια λίστα (π.χ. «καρουζέλ» αφισών) |
| `onEndReached={loadMore}` | όταν φτάσεις στο τέλος (για «άπειρο» scroll) |

Πώς δένουν μαζί, σε μια οθόνη με αναζήτηση:
```tsx
const [query, setQuery] = useState("");
const results = movies.filter((m) => m.title.toLowerCase().includes(query.toLowerCase()));

<FlatList
  data={results}
  keyExtractor={(m) => String(m.id)}
  renderItem={({ item }) => <MovieCard movie={item} />}
  contentContainerStyle={{ padding: 16 }}
  ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
  ListHeaderComponent={
    <TextInput value={query} onChangeText={setQuery} placeholder="Αναζήτηση…" style={styles.input} />
  }
  ListEmptyComponent={<Text style={{ color: "#888" }}>Καμία ταινία</Text>}
/>
```
- Το φιλτράρισμα γίνεται **πριν**, και στο `data` δίνεις το αποτέλεσμα. Είναι η «υπολογισμένη τιμή» της εβδ. 4.
- Το `ListHeaderComponent` κάνει scroll **μαζί** με τη λίστα. Αν θες η αναζήτηση να μένει πάντα ορατή, βάλ' την **έξω** από το `FlatList`, από πάνω του.

#### Πλέγμα με `numColumns`
```tsx
<FlatList
  data={movies}
  numColumns={3}
  keyExtractor={(m) => String(m.id)}
  columnWrapperStyle={{ gap: 8 }}                       // κενό ανάμεσα στις στήλες
  contentContainerStyle={{ gap: 8, padding: 8 }}        // κενό ανάμεσα στις σειρές
  renderItem={({ item }) => (
    <Image source={{ uri: item.poster }} style={{ flex: 1, aspectRatio: 2 / 3, borderRadius: 6 }} />
  )}
/>
```
Το `flex: 1` σε κάθε στοιχείο μοιράζει το πλάτος ίσα στις 3 στήλες.

#### Οριζόντια λίστα
```tsx
<FlatList
  horizontal
  showsHorizontalScrollIndicator={false}   // κρύβει τη μπάρα κύλισης
  data={top5}
  keyExtractor={(m) => String(m.id)}
  contentContainerStyle={{ gap: 12, paddingHorizontal: 16 }}
  renderItem={({ item }) => (
    <Image source={{ uri: item.poster }} style={{ width: 100, height: 150, borderRadius: 8 }} />
  )}
/>
```
Στις οριζόντιες λίστες τα στοιχεία θέλουν **σταθερό πλάτος**: δεν υπάρχει «όλο το πλάτος» να μοιραστεί.

### 3. Pull-to-refresh
```tsx
const [refreshing, setRefreshing] = useState(false);

const onRefresh = async () => {
  setRefreshing(true);
  await reload();
  setRefreshing(false);
};

<FlatList refreshing={refreshing} onRefresh={onRefresh} ... />
```
Τραβάς τη λίστα προς τα κάτω όταν είσαι στην κορυφή: εμφανίζεται ο κύκλος φόρτωσης, τρέχει το `onRefresh`, και όταν το `refreshing` γίνει πάλι `false` ο κύκλος φεύγει.
- Το `refreshing` **το ελέγχεις εσύ** (state). Αν ξεχάσεις το `setRefreshing(false)`, ο κύκλος γυρίζει για πάντα.
- Για να είσαι σίγουρος ότι σβήνει ακόμα κι αν αποτύχει η φόρτωση, θυμήσου το `finally` της εβδ. 4:
```tsx
const onRefresh = async () => {
  setRefreshing(true);
  try {
    await reload();
  } finally {
    setRefreshing(false);
  }
};
```

### 4. Τύποι
Η TS μαντεύει τον τύπο του `item` από το `data`. Γράψε `item.` και δες τις προτάσεις.

```tsx
type Movie = { id: number; title: string; year: number };
const movies: Movie[] = [/* … */];

<FlatList
  data={movies}
  renderItem={({ item }) => <Text>{item.title}</Text>}   // η TS ξέρει: item είναι Movie
  //                                     item.titel  ← ❌ η TS σου το πιάνει
/>
```
Γι' αυτό αξίζει να δίνεις τύπο στον πίνακα σου (`Movie[]`): από εκεί «ρέει» σε όλη τη λίστα.

### 5. `SectionList`
Για λίστα με ενότητες (π.χ. ταινίες ανά δεκαετία):
```tsx
<SectionList
  sections={[
    { title: "1970s", data: [rocky] },
    { title: "2010s", data: [creed] },
  ]}
  keyExtractor={(item) => String(item.id)}
  renderItem={({ item }) => <MovieCard movie={item} />}
  renderSectionHeader={({ section }) => <Text>{section.title}</Text>}
/>
```

Η μορφή των δεδομένων: πίνακας από ενότητες, και **κάθε** ενότητα έχει υποχρεωτικά ένα `data` (τον πίνακα με τα στοιχεία της) και ό,τι άλλο θες (εδώ `title`). Συνήθως φτιάχνεις τις ενότητες από έναν απλό πίνακα:
```tsx
const decades = [...new Set(movies.map((m) => Math.floor(m.year / 10) * 10))].sort();
// [1970, 1980, 2010]

const sections = decades.map((d) => ({
  title: `${d}s`,
  data: movies.filter((m) => Math.floor(m.year / 10) * 10 === d),
}));
```
Το `Set` αφαιρεί τα διπλά (εβδ. 1) και το `filter` μαζεύει τις ταινίες κάθε δεκαετίας.

### 6. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `FlatList` μέσα σε `ScrollView` | προειδοποίηση, χαλάει το scroll | μόνο `FlatList` (με `ListHeaderComponent`) |
| `keyExtractor={(m) => m.id}` με number id | σφάλμα τύπου | `String(m.id)` |
| `renderItem={(item) => …}` | `item.title` είναι `undefined` | `({ item }) => …` |
| γονιός χωρίς `flex: 1` | η λίστα δεν κάνει scroll ή δεν φαίνεται | `flex: 1` στον γονιό |
| ξεχνάς `setRefreshing(false)` | ο κύκλος γυρίζει για πάντα | `finally` |
| `horizontal` με στοιχεία χωρίς `width` | στοιχεία με πλάτος 0 | σταθερό `width` |

💡 Για τεράστιες λίστες υπάρχει και το **FlashList** της Shopify, ακόμα πιο γρήγορο, με σχεδόν ίδια props. Το `FlatList` αρκεί για τα περισσότερα.

## Άσκηση (40')

1. Φτιάξε `data/movies.ts` με 20+ ταινίες (μπορείς να τις φέρεις από το TVmaze και να τις αντιγράψεις, ή να τις γράψεις με το χέρι).
2. Δείξε τες με `FlatList` και το οριζόντιο `MovieCard` σου, με separator και padding.
3. `ListHeaderComponent`: ο τίτλος «🎬 Οι ταινίες μου» και ένα `TextInput` αναζήτησης που φιλτράρει τη λίστα.
4. `ListEmptyComponent`: «Δεν βρέθηκε "xyz"».
5. Πρόσθεσε pull-to-refresh που ανακατεύει τη σειρά των ταινιών. Υπόδειξη: `[...movies].sort(() => Math.random() - 0.5)`.
6. **Bonus:** πάνω από την κάθετη λίστα, μια **οριζόντια** `FlatList` «Top 5» με μόνο αφίσες.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 7 – Μέρα 1"`, `git push`.
