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

Θυμήσου χθες: όταν ξανατρέχει ο γονιός, ξανατρέχουν **όλα** τα παιδιά. Το `memo` βάζει έναν «φύλακα» μπροστά σε ένα παιδί:
```
Parent ξανατρέχει
 └─ memo(MovieRow) ← «άλλαξε κάποιο prop;»
        ├─ όχι → κρατάω το προηγούμενο αποτέλεσμα, ΔΕΝ ξανατρέχω ✅
        └─ ναι → ξανατρέχω
```
Το `memo` **δεν** σταματάει renders από το **δικό του** state ή από context που διαβάζει. Σταματάει μόνο όσα έρχονται «από τον γονιό» χωρίς λόγο.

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

Το `useCallback` είναι σαν το `useState` για functions: «κράτα **αυτή** τη function ανάμεσα στα renders, και φτιάξε νέα **μόνο** αν αλλάξουν τα dependencies».
```
render 1: useCallback φτιάχνει την fn#1 και τη θυμάται
render 2: deps ίδια ([]) → δίνει ξανά την fn#1   → memo: «ίδιο prop» → skip ✅
render 3: deps ίδια     → fn#1                    → skip ✅
```
Τα dependencies έχουν τον ίδιο κανόνα με το `useEffect`: ό,τι χρησιμοποιεί η function και μπορεί να αλλάξει.
```tsx
const handleFav = useCallback((id: number) => {
  toggleFavorite(id, userId);        // χρησιμοποιεί το userId
}, [userId]);                        // → πρέπει να είναι εδώ (αλλιώς stale closure, εβδ. 11)
```
⚠️ Μόνο του το `useCallback` **δεν** κάνει τίποτα πιο γρήγορο. Αξίζει **μόνο** αν η function πηγαίνει σε `memo` component ή σε dependency array.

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

Σύγκριση των τριών:

| | Τι «θυμάται» | Για |
|---|---|---|
| `memo(Component)` | το **αποτέλεσμα** ενός component | να μην ξανατρέχει χωρίς λόγο |
| `useCallback(fn, deps)` | μια **function** | να μένει ίδια, για `memo` παιδιά / deps |
| `useMemo(() => value, deps)` | μια **τιμή** (υπολογισμένη) | ακριβός υπολογισμός / ίδιο object |

(Στην ουσία, το `useCallback(fn, deps)` είναι το ίδιο με `useMemo(() => fn, deps)`.)

Δοκίμασε πόσο κοστίζει πριν το βάλεις:
```tsx
console.time("filter");
const filtered = movies.filter(…).sort(…);
console.timeEnd("filter");   // π.χ. «filter: 0.3ms» → δεν αξίζει useMemo
```

### 5. Πότε **δεν** χρειάζονται
- Απλοί υπολογισμοί (`a + b`, `filter` σε 20 στοιχεία): το `useMemo` κοστίζει περισσότερο από όσο γλιτώνει.
- Components που ζωγραφίζονται γρήγορα.
- Πριν μετρήσεις. Πρώτα «move state down» (χθες), μετά Profiler, μετά memo.

Η σειρά που ακολουθείς όταν κάτι «κολλάει»:
1. **Μέτρα** (Profiler): ποιο component είναι αργό; Πόσες φορές ξανατρέχει;
2. **Move state down**: μπορεί το state να πάει πιο κοντά σε όποιον το χρειάζεται;
3. **Βγάλε σταθερά έξω**: στυλ, πίνακες, functions που δεν εξαρτώνται από τίποτα.
4. **`memo`** στο παιδί που ξανατρέχει άσκοπα, **και** `useCallback`/`useMemo` στα props που του δίνεις.
5. **Ξαναμέτρα**: βελτιώθηκε;

Το `memo` χωρίς τα σωστά `useCallback` στα props είναι σαν κλειδαριά χωρίς κλειδί: δεν κάνει τίποτα.

### 6. FlatList: εδώ μετράει πραγματικά
Σε μεγάλες λίστες, κάθε γραμμή που ξανατρέχει χωρίς λόγο κοστίζει:
```tsx
const renderItem = useCallback(({ item }: { item: Movie }) => (
  <MovieRow movie={item} onPress={handlePress} />
), [handlePress]);

<FlatList data={filtered} renderItem={renderItem} keyExtractor={keyExtractor} />
```
με `MovieRow` τυλιγμένο σε `memo`.

Τι γλιτώνεις: γράφεις στην αναζήτηση → η οθόνη ξανατρέχει → το `FlatList` παίρνει νέα `data`. Χωρίς `memo`, **κάθε** ορατή γραμμή ξανατρέχει σε κάθε πλήκτρο. Με `memo` + σταθερό `handlePress`, ξανατρέχουν **μόνο** οι γραμμές που άλλαξαν (π.χ. η ❤️ μιας ταινίας).

Και για το `keyExtractor`, που δεν εξαρτάται από τίποτα, δεν χρειάζεσαι καν `useCallback`: γράψ' το **έξω** από το component.
```tsx
const keyExtractor = (m: Movie) => String(m.id);   // στην κορυφή του αρχείου
```

### 7. 🆕 React Compiler
Οι νεότερες εκδόσεις του Expo υποστηρίζουν το **React Compiler**, που βάζει **αυτόματα** memo/useMemo/useCallback όπου χρειάζεται. Αν είναι ενεργό στο project σου, σπάνια θα τα γράφεις με το χέρι. Πρέπει όμως να καταλαβαίνεις τι κάνουν, γιατί θα τα βλέπεις σε κάθε υπάρχοντα κώδικα. Δες το «React Compiler» στο docs.expo.dev.

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `memo` αλλά inline `() => …` στα props | ξανατρέχει πάντα | `useCallback` |
| `memo` αλλά `style={{…}}` inline | ξανατρέχει πάντα | `StyleSheet` έξω από το component |
| `useCallback` χωρίς dependency που χρησιμοποιεί | παλιές τιμές (stale) | πρόσθεσέ το στα deps |
| `useMemo` για `a + b` | κοστίζει περισσότερο από όσο γλιτώνει | απλή `const` |
| `useMemo` για να «διορθώσεις» λάθος λογική | κρύβει το bug | διόρθωσε τη ροή του state |

## Άσκηση (40')

Στο `movies-app` (ή στο `rn-lab` με 500+ ψεύτικες ταινίες: `Array.from({ length: 500 }, (_, i) => ({ id: i, title: \`Ταινία ${i}\`, rating: Math.random() * 10 }))`):

1. Βάλε `console.log` στο `MovieRow` και δες πόσες φορές τρέχει όταν πληκτρολογείς στην αναζήτηση.
2. Τύλιξε το `MovieRow` σε `memo`. Άλλαξε κάτι; (Μάλλον όχι, γιατί το `onPress` είναι νέο κάθε φορά.)
3. Πρόσθεσε `useCallback` στον handler. Τώρα;
4. Βάλε τη λογική φίλτρου και ταξινόμησης σε `useMemo`.
5. Άνοιξε τον **Profiler** στα DevTools, γράψε (record) μια αναζήτηση πριν και μετά, και σύγκρινε τους χρόνους.
6. **Bonus:** βρες ένα σημείο στον κώδικά σου όπου έβαλες (ή θα έβαζες) `useMemo` χωρίς λόγο, και γράψε σε σχόλιο γιατί δεν χρειάζεται.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 13 – Μέρα 2"`, `git push`.
