# Εβδ. 7 – Μέρα 1: `FlatList`

Με `map` μέσα σε `ScrollView` ζωγραφίζονται **όλα** τα στοιχεία μαζί. Για 10 είναι εντάξει, για 1.000 η app κολλάει. Το `FlatList` ζωγραφίζει **μόνο όσα φαίνονται** στην οθόνη.

## Θεωρία (20')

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

### 4. Τύποι
Η TS μαντεύει τον τύπο του `item` από το `data`. Γράψε `item.` και δες τις προτάσεις.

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

💡 Για τεράστιες λίστες υπάρχει και το **FlashList** της Shopify, ακόμα πιο γρήγορο, με σχεδόν ίδια props. Το `FlatList` αρκεί για τα περισσότερα.

## Άσκηση (40')

1. Φτιάξε `data/movies.ts` με 20+ ταινίες (μπορείς να τις φέρεις από το TVmaze και να τις αντιγράψεις, ή να τις γράψεις με το χέρι).
2. Δείξε τες με `FlatList` και το οριζόντιο `MovieCard` σου, με separator και padding.
3. `ListHeaderComponent`: ο τίτλος «🎬 Οι ταινίες μου» και ένα `TextInput` αναζήτησης που φιλτράρει τη λίστα.
4. `ListEmptyComponent`: «Δεν βρέθηκε "xyz"».
5. Πρόσθεσε pull-to-refresh που ανακατεύει τη σειρά των ταινιών. Υπόδειξη: `[...movies].sort(() => Math.random() - 0.5)`.
6. **Bonus:** πάνω από την κάθετη λίστα, μια **οριζόντια** `FlatList` «Top 5» με μόνο αφίσες.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 7 – Μέρα 1"`, `git push`.
