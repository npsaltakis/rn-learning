# Εβδ. 11 – Μέρα 1: Scope και closures

Καλώς ήρθες στο **Μέρος 2**. 🎉 Ξέρεις να φτιάχνεις apps. Τώρα μαθαίνεις **γιατί** δουλεύουν όπως δουλεύουν. Οι ασκήσεις αυτής της εβδομάδας γράφονται σε `week11/dayXX/index.ts` και τρέχουν με `node`.

## Θεωρία (20')

### 1. Scope: πού «φαίνεται» μια μεταβλητή
```ts
const app = "CineList";          // global: φαίνεται παντού

const show = () => {
  const title = "Rocky";         // function scope: μόνο μέσα στη show
  if (true) {
    const year = 1976;           // block scope: μόνο μέσα στα { }
    console.log(app, title, year); // ✅ βλέπει όλα τα «από πάνω»
  }
  // console.log(year);          // ❌ δεν υπάρχει εδώ
};
```
Κανόνας: ο κώδικας βλέπει **προς τα έξω** (στους «γονείς»), ποτέ προς τα μέσα.

### 2. Closure: η function «θυμάται»
Μια function θυμάται τις μεταβλητές του σημείου όπου **δημιουργήθηκε**, ακόμα κι αφού αυτό τελειώσει.

```ts
const makeCounter = () => {
  let count = 0;            // «ιδιωτική» μεταβλητή
  return () => {
    count = count + 1;
    return count;
  };
};

const next = makeCounter();
next(); // 1
next(); // 2
next(); // 3

const other = makeCounter(); // νέος, ανεξάρτητος μετρητής
other(); // 1
```
Το `count` δεν φαίνεται από έξω. Μόνο η function που επιστράφηκε μπορεί να το αλλάξει.

### 3. Πού τα έχεις ήδη χρησιμοποιήσει
- **Κάθε event handler στο React** είναι closure: το `onPress={() => toggle(movie.id)}` θυμάται το `movie` της συγκεκριμένης κάρτας.
- Το `ignore` στο `useEffect` (εβδ. 4) δούλευε χάρη σε closure.
- Τα `create((set) => ...)` του Zustand.

### 4. Η παγίδα: «παλιές» τιμές (stale closures)
```tsx
const [count, setCount] = useState(0);

useEffect(() => {
  const id = setInterval(() => {
    console.log(count);        // πάντα 0!
    setCount(count + 1);       // πάντα 0 + 1
  }, 1000);
  return () => clearInterval(id);
}, []);
```
Η function του interval δημιουργήθηκε στην πρώτη ζωγραφική, όταν `count = 0`, και το «θυμάται» για πάντα. Λύση: `setCount((c) => c + 1)`. Τώρα καταλαβαίνεις **γιατί** σου έλεγα να χρησιμοποιείς `prev`.

### 5. Function factories
```ts
const multiplier = (factor: number) => (n: number) => n * factor;

const double = multiplier(2);
const triple = multiplier(3);
double(5); // 10
triple(5); // 15
```

## Άσκηση (40')

Στο `week11/day01/index.ts`:

1. Γράψε `makeCounter(start = 0)` που επιστρέφει **object** με τρεις functions: `increment()`, `decrement()`, `value()`. Φτιάξε δύο μετρητές και δείξε ότι είναι ανεξάρτητοι.
2. Γράψε `once(fn)`: επιστρέφει function που τρέχει το `fn` **μόνο την πρώτη φορά**. Στις επόμενες κλήσεις επιστρέφει το ίδιο αποτέλεσμα χωρίς να το ξανατρέξει.
3. Γράψε `memoize(fn)` για functions με ένα όρισμα αριθμό: κρατάει τα αποτελέσματα σε object (closure!) και δεν ξαναϋπολογίζει. Δοκίμασέ το με μια «αργή» function που τυπώνει «υπολογίζω…».
4. Γράψε `createLogger(prefix)` που επιστρέφει `log(msg)`, το οποίο τυπώνει `[prefix] msg`. Φτιάξε `apiLog` και `uiLog`.
5. Ξαναδιάβασε το παράδειγμα της παγίδας και γράψε σε σχόλιο, με δικά σου λόγια, γιατί τυπώνει πάντα 0.
6. **Bonus:** γράψε `debounce(fn, ms)` με closure και `setTimeout`. Αυτό χρησιμοποίησες στην αναζήτηση της εβδ. 8!

```
node week11/day01/index.ts
```

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 11 – Μέρα 1"`, `git push`.
