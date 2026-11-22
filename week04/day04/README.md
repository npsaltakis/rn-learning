# Εβδ. 4 – Μέρα 4: `useEffect`

Το `useEffect` τρέχει κώδικα **μετά** τη ζωγραφική της οθόνης, για πράγματα «έξω» από το React: φόρτωση δεδομένων, timers, τίτλος σελίδας, αποθήκευση.

⚠️ Είναι το hook που χρησιμοποιείται **λάθος** πιο συχνά από κάθε άλλο. Μάθε και πότε **δεν** το χρειάζεσαι.

## Θεωρία (20')

### 1. Η μορφή
```tsx
import { useEffect } from "react";

useEffect(() => {
  // κώδικας που τρέχει μετά τη ζωγραφική
}, [/* dependencies */]);
```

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

### 5. Strict Mode: γιατί τρέχει 2 φορές;
Σε development, το React τρέχει κάθε effect **δύο φορές** επίτηδες, για να σε βοηθήσει να βρεις effects που δεν καθαρίζουν σωστά. Είναι φυσιολογικό και δεν συμβαίνει στην τελική έκδοση.

### 6. Αποθήκευση στον browser
```tsx
const [notes, setNotes] = useState(() => localStorage.getItem("notes") ?? "");

useEffect(() => {
  localStorage.setItem("notes", notes);
}, [notes]);
```
Η function μέσα στο `useState(() => ...)` τρέχει μόνο την πρώτη φορά. Στο React Native το αντίστοιχο είναι το AsyncStorage (εβδ. 8).

## Άσκηση (40')

Στο `src/lessons/w04d04/`:

1. `Timer.tsx`: χρονόμετρο που μετράει δευτερόλεπτα από τη στιγμή που εμφανίζεται, με cleanup.
2. Πρόσθεσε κουμπιά «Παύση / Συνέχεια». Υπόδειξη: state `running` και `[running]` στα dependencies. Μέσα στο effect: `if (!running) return;`
3. `TitleCounter.tsx`: ο τίτλος της καρτέλας του browser δείχνει πόσες φορές πατήθηκε ένα κουμπί.
4. Βάλε ένα κουμπί που εμφανίζει/κρύβει το `Timer`. Με `console.log` μέσα στο cleanup, δες στο Console (F12) πότε τρέχει.
5. Πάρε το `WatchList` και κάνε τη λίστα να **σώζεται** στο `localStorage`: ανανεώνεις τη σελίδα και οι ταινίες είναι ακόμα εκεί. Υπόδειξη: `JSON.stringify` για αποθήκευση, `JSON.parse` για ανάγνωση.
6. **Bonus:** βρες στον κώδικά σου ένα `useEffect` που δεν χρειάζεται (αν υπάρχει) και αντικατέστησέ το με υπολογισμό.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 4"`, `git push`.
