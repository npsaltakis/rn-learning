# Εβδ. 13 – Μέρα 2: `useMemo`, `useCallback`, `memo`

Τρία εργαλεία για να **γλιτώσεις** περιττή δουλειά. ⚠️ Δεν τα βάζεις παντού: βάζεις τα σωστά εκεί που **μέτρησες** πρόβλημα.

## Θεωρία (20')

### 1. `memo`: «μην ξανατρέξεις αν τα props δεν άλλαξαν»
```tsx
import { memo } from "react";

const MovieRow = memo(function MovieRow({ movie, onPress }: Props) {
  console.log("render", movie.title);
  return <Pressable onPress={() => onPress(movie.id)}>...</Pressable>;
});
```
Συγκρίνει κάθε prop με `===`. Αν όλα είναι ίδια, παραλείπει το render.

### 2. Το πρόβλημα: νέες functions/objects
```tsx
function List() {
  const [query, setQuery] = useState("");
  const handlePress = (id: number) => router.push(`/movie/${id}`); // ΝΕΑ σε κάθε render
  return movies.map((m) => <MovieRow key={m.id} movie={m} onPress={handlePress} />);
}
```
Το `handlePress` είναι καινούργιο σε κάθε render, άρα το `memo` βλέπει «άλλαξε το prop» και ξανατρέχει **όλες** τις γραμμές. Το `memo` πήγε χαμένο.

### 3. `useCallback`: ίδια function ανάμεσα στα renders
```tsx
const handlePress = useCallback((id: number) => {
  router.push(`/movie/${id}`);
}, []); // dependencies, όπως στο useEffect
```
Τώρα το `memo` δουλεύει.

### 4. `useMemo`: ίδια τιμή, χωρίς ξαναϋπολογισμό
```tsx
const filtered = useMemo(() => {
  return movies
    .filter((m) => m.title.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.rating - a.rating);
}, [movies, query]); // ξαναϋπολογίζεται μόνο όταν αλλάξουν αυτά
```
Δύο λόγοι να το χρησιμοποιήσεις:
1. Ο υπολογισμός είναι **ακριβός** (χιλιάδες στοιχεία, πολύπλοκη λογική).
2. Το αποτέλεσμα (object/πίνακας) πηγαίνει ως prop σε `memo` component ή σε dependency array.

### 5. Πότε **δεν** χρειάζονται
- Απλοί υπολογισμοί (`a + b`, `filter` σε 20 στοιχεία): το `useMemo` κοστίζει περισσότερο από όσο γλιτώνει.
- Components που ζωγραφίζονται γρήγορα.
- Πριν μετρήσεις. Πρώτα «move state down» (χθες), μετά Profiler, μετά memo.

### 6. FlatList: εδώ μετράει πραγματικά
Σε μεγάλες λίστες, κάθε γραμμή που ξανατρέχει χωρίς λόγο κοστίζει:
```tsx
const renderItem = useCallback(({ item }: { item: Movie }) => (
  <MovieRow movie={item} onPress={handlePress} />
), [handlePress]);

<FlatList data={filtered} renderItem={renderItem} keyExtractor={keyExtractor} />
```
με `MovieRow` τυλιγμένο σε `memo`.

### 7. 🆕 React Compiler
Οι νεότερες εκδόσεις του Expo υποστηρίζουν το **React Compiler**, που βάζει **αυτόματα** memo/useMemo/useCallback όπου χρειάζεται. Αν είναι ενεργό στο project σου, σπάνια θα τα γράφεις με το χέρι. Πρέπει όμως να καταλαβαίνεις τι κάνουν, γιατί θα τα βλέπεις σε κάθε υπάρχοντα κώδικα. Δες το «React Compiler» στο docs.expo.dev.

## Άσκηση (40')

Στο `movies-app` (ή στο `rn-lab` με 500+ ψεύτικες ταινίες: `Array.from({ length: 500 }, (_, i) => ({ id: i, title: \`Ταινία ${i}\`, rating: Math.random() * 10 }))`):

1. Βάλε `console.log` στο `MovieRow` και δες πόσες φορές τρέχει όταν πληκτρολογείς στην αναζήτηση.
2. Τύλιξε το `MovieRow` σε `memo`. Άλλαξε κάτι; (Μάλλον όχι, γιατί το `onPress` είναι νέο κάθε φορά.)
3. Πρόσθεσε `useCallback` στον handler. Τώρα;
4. Βάλε τη λογική φίλτρου και ταξινόμησης σε `useMemo`.
5. Άνοιξε τον **Profiler** στα DevTools, γράψε (record) μια αναζήτηση πριν και μετά, και σύγκρινε τους χρόνους.
6. **Bonus:** βρες ένα σημείο στον κώδικά σου όπου έβαλες (ή θα έβαζες) `useMemo` χωρίς λόγο, και γράψε σε σχόλιο γιατί δεν χρειάζεται.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 13 – Μέρα 2"`, `git push`.
