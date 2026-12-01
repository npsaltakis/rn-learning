# Εβδ. 4 – Μέρα 4: `useEffect`

Το `useEffect` τρέχει κώδικα **μετά** τη ζωγραφική της οθόνης, για πράγματα «έξω» από το React: φόρτωση δεδομένων, timers, τίτλος σελίδας, αποθήκευση.

⚠️ Είναι το hook που χρησιμοποιείται **λάθος** πιο συχνά από κάθε άλλο. Μάθε και πότε **δεν** το χρειάζεσαι.

## Θεωρία (20')

### 0. Τι είναι «effect»;
Ένα component κανονικά κάνει **ένα** πράγμα: παίρνει state/props και επιστρέφει JSX. Σαν συνταγή: ίδια υλικά, ίδιο φαγητό.

**Παρενέργεια (side effect)** είναι ό,τι αγγίζει τον «έξω κόσμο», έξω από το React:
- να ζητήσεις δεδομένα από έναν server (`fetch`),
- να ξεκινήσεις ένα χρονόμετρο (`setInterval`),
- να αλλάξεις τον τίτλο της καρτέλας (`document.title`),
- να γράψεις στο `localStorage`,
- να ακούς πλήκτρα ή αλλαγή μεγέθους παραθύρου (`addEventListener`).

Αυτά **δεν** τα γράφεις κατευθείαν στο σώμα του component, γιατί το σώμα ξανατρέχει σε **κάθε** render. Ένα `setInterval` εκεί θα ξεκινούσε καινούριο χρονόμετρο σε κάθε ζωγραφική. Τα βάζεις στο `useEffect`.

### 1. Η μορφή
```tsx
import { useEffect } from "react";

useEffect(() => {
  // κώδικας που τρέχει μετά τη ζωγραφική
}, [/* dependencies */]);
```

#### Με ποια σειρά τρέχουν τα πράγματα;
```tsx
const Demo = () => {
  console.log("1. render");

  useEffect(() => {
    console.log("3. effect");
  }, []);

  console.log("2. τέλος render");
  return <p>Γεια</p>;
};
```
Στο Console βλέπεις `1`, `2` και μετά `3`. Το React πρώτα ζωγραφίζει (ο χρήστης βλέπει κάτι αμέσως) και **μετά** τρέχει το effect.

### 2. Το dependency array αποφασίζει **πότε** τρέχει

| Γράφεις | Τρέχει |
|---|---|
| `useEffect(fn, [])` | **μία φορά**, όταν εμφανιστεί το component |
| `useEffect(fn, [query])` | στην αρχή **και** κάθε φορά που αλλάζει το `query` |
| `useEffect(fn)` | μετά από **κάθε** ζωγραφική (σπάνια το θες) |

```tsx
useEffect(() => {
  document.title = `${favorites.length} αγαπημένα`;
}, [favorites]);
```

Μετά από κάθε render, το React συγκρίνει τα dependencies με τα προηγούμενα. Αν **κάτι** άλλαξε, ξανατρέχει το effect:
```
render 1: favorites = []      → πρώτη φορά, τρέχει   → τίτλος «0 αγαπημένα»
render 2: favorites = []      → ίδιο, ΔΕΝ τρέχει
render 3: favorites = [3]     → άλλαξε, τρέχει       → τίτλος «1 αγαπημένα»
```

#### Τι βάζω στα dependencies;
**Ό,τι χρησιμοποιείς μέσα στο effect και μπορεί να αλλάξει**: state, props, μεταβλητές του component.
```tsx
useEffect(() => {
  document.title = `${user}: ${count} κλικ`;
}, [user, count]);   // χρησιμοποιεί και τα δύο → και τα δύο εδώ
```
Αν ξεχάσεις κάποιο, το effect θα δουλεύει με **παλιά** τιμή. Το ESLint του Vite (`react-hooks/exhaustive-deps`) σου βγάζει προειδοποίηση. Άκουσέ το.

Δεν χρειάζεται να βάλεις τα `setX` (δεν αλλάζουν ποτέ) ούτε πράγματα εκτός component (π.χ. σταθερές στην κορυφή του αρχείου).

### 3. Cleanup: καθάρισμα
Αν το effect ξεκινάει κάτι που συνεχίζει (timer, σύνδεση), επιστρέφεις μια function που το σταματάει:
```tsx
useEffect(() => {
  const id = setInterval(() => {
    setSeconds((s) => s + 1);
  }, 1000);

  return () => {
    clearInterval(id); // τρέχει όταν φύγει το component
  };
}, []);
```

Το cleanup τρέχει σε **δύο** περιπτώσεις:
1. Όταν το component **φεύγει** από την οθόνη (unmount).
2. **Πριν** ξανατρέξει το effect, επειδή άλλαξε κάποιο dependency. Πρώτα καθαρίζει το παλιό και μετά στήνει το καινούριο.

```
εμφανίζεται   → effect (ξεκινάει timer A)
αλλάζει dep   → cleanup (σταματάει A) → effect (ξεκινάει timer B)
φεύγει        → cleanup (σταματάει B)
```
Χωρίς cleanup, ο timer θα συνέχιζε να τρέχει **για πάντα**, ακόμα κι αφού κλείσει το component.

Άλλο ένα κλασικό παράδειγμα: ακούω πλήκτρα.
```tsx
useEffect(() => {
  const handleKey = (e: KeyboardEvent) => {
    if (e.key === "Escape") setOpen(false);
  };
  window.addEventListener("keydown", handleKey);

  return () => {
    window.removeEventListener("keydown", handleKey); // ίδια function με το add
  };
}, []);
```
Κανόνας: ό,τι **ανοίγεις** στο effect, το **κλείνεις** στο cleanup (`setInterval`/`clearInterval`, `addEventListener`/`removeEventListener`).

#### Γιατί `setSeconds((s) => s + 1)` και όχι `setSeconds(seconds + 1)`;
Με `[]` το effect τρέχει **μία** φορά, άρα «βλέπει» μόνο το `seconds` της πρώτης ζωγραφικής, δηλαδή το 0. Το `seconds + 1` θα έδινε συνέχεια 1. Με τη μορφή `prev` το React δίνει πάντα την τρέχουσα τιμή.

### 4. Πότε **δεν** χρειάζεσαι `useEffect`
```tsx
// ❌ state + effect για κάτι που υπολογίζεται
const [results, setResults] = useState([]);
useEffect(() => {
  setResults(movies.filter((m) => m.title.includes(query)));
}, [query]);

// ✅ απλός υπολογισμός
const results = movies.filter((m) => m.title.includes(query));
```
```tsx
// ❌ effect για να αντιδράσεις σε κλικ
// ✅ βάλε τον κώδικα κατευθείαν στο onClick
```
Κανόνας: `useEffect` **μόνο** για συγχρονισμό με κάτι εξωτερικό (δίκτυο, timer, browser API, αποθήκευση).

Ακόμα ένα συχνό:
```tsx
// ❌ «όταν προστεθεί ταινία, καθάρισε τη φόρμα»
useEffect(() => { setTitle(""); }, [movies]);

// ✅ καθάρισέ τη εκεί που προσθέτεις
const handleSubmit = () => {
  onAdd(title);
  setTitle("");
};
```
Ρώτα τον εαυτό σου: **«Αυτό συμβαίνει επειδή εμφανίστηκε/άλλαξε κάτι στην οθόνη, ή επειδή ο χρήστης έκανε κάτι;»** Αν το προκάλεσε ο χρήστης, ο κώδικας πάει στον handler (`onClick`, `onSubmit`).

### 5. ⚠️ Ο ατελείωτος βρόχος
```tsx
const [count, setCount] = useState(0);

useEffect(() => {
  setCount(count + 1);   // αλλάζει state → νέο render → effect ξανά → αλλάζει state → …
});                      // χωρίς dependencies = μετά από ΚΑΘΕ render
```
Αν η σελίδα «κολλήσει» και ο ανεμιστήρας του laptop πάρει μπρος, ψάξε για effect που αλλάζει state χωρίς σωστά dependencies.

### 6. Strict Mode: γιατί τρέχει 2 φορές;
Σε development, το React τρέχει κάθε effect **δύο φορές** επίτηδες, για να σε βοηθήσει να βρεις effects που δεν καθαρίζουν σωστά. Είναι φυσιολογικό και δεν συμβαίνει στην τελική έκδοση.

Η σειρά που θα δεις είναι: effect → cleanup → effect. Αν το cleanup σου είναι σωστό, ο χρήστης δεν καταλαβαίνει τίποτα. Αν λείπει, θα δεις π.χ. το χρονόμετρο να μετράει **ανά 2**, και έτσι καταλαβαίνεις ότι κάτι δεν κλείνει.

### 7. Αποθήκευση στον browser
```tsx
const [notes, setNotes] = useState(() => localStorage.getItem("notes") ?? "");

useEffect(() => {
  localStorage.setItem("notes", notes);
}, [notes]);
```
Η function μέσα στο `useState(() => ...)` τρέχει μόνο την πρώτη φορά. Στο React Native το αντίστοιχο είναι το AsyncStorage (εβδ. 8).

- **Ανάγνωση** γίνεται μία φορά, στην αρχή (στο `useState`).
- **Εγγραφή** γίνεται κάθε φορά που αλλάζει η τιμή (στο `useEffect`).

Το `localStorage` κρατάει **μόνο strings**. Για πίνακες και objects χρειάζεσαι JSON:
```tsx
const [movies, setMovies] = useState<Movie[]>(() => {
  const saved = localStorage.getItem("movies");
  return saved ? JSON.parse(saved) : initialMovies;   // αν δεν υπάρχει τίποτα, οι αρχικές
});

useEffect(() => {
  localStorage.setItem("movies", JSON.stringify(movies));
}, [movies]);
```
- `JSON.stringify([{ id: 1 }])` → `'[{"id":1}]'` (πίνακας → κείμενο)
- `JSON.parse('[{"id":1}]')` → `[{ id: 1 }]` (κείμενο → πίνακας)

💡 Μπορείς να δεις τι έχει σωθεί στο F12 → Application → Local Storage.

### 8. Σύνοψη

| Θέλω να… | Γράφω |
|---|---|
| τρέξει κάτι μία φορά στην αρχή | `useEffect(() => {...}, [])` |
| τρέξει κάθε φορά που αλλάζει το `x` | `useEffect(() => {...}, [x])` |
| σταματήσω κάτι όταν φεύγει το component | `return () => {...}` μέσα στο effect |
| υπολογίσω κάτι από state | **όχι** effect, απλή `const` |
| αντιδράσω σε κλικ | **όχι** effect, κώδικας στο `onClick` |

## Άσκηση (40')

Στο `src/lessons/w04d04/`:

1. `Timer.tsx`: χρονόμετρο που μετράει δευτερόλεπτα από τη στιγμή που εμφανίζεται, με cleanup.
2. Πρόσθεσε κουμπιά «Παύση / Συνέχεια». Υπόδειξη: state `running` και `[running]` στα dependencies. Μέσα στο effect: `if (!running) return;`
3. `TitleCounter.tsx`: ο τίτλος της καρτέλας του browser δείχνει πόσες φορές πατήθηκε ένα κουμπί.
4. Βάλε ένα κουμπί που εμφανίζει/κρύβει το `Timer`. Με `console.log` μέσα στο cleanup, δες στο Console (F12) πότε τρέχει.
5. Πάρε το `WatchList` και κάνε τη λίστα να **σώζεται** στο `localStorage`: ανανεώνεις τη σελίδα και οι ταινίες είναι ακόμα εκεί. Υπόδειξη: `JSON.stringify` για αποθήκευση, `JSON.parse` για ανάγνωση.
6. **Bonus:** βρες στον κώδικά σου ένα `useEffect` που δεν χρειάζεται (αν υπάρχει) και αντικατέστησέ το με υπολογισμό.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 4"`, `git push`.
