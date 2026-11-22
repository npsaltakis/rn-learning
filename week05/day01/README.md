# Εβδ. 5 – Μέρα 1: `useRef`

Το `useRef` κρατάει μια τιμή που **επιβιώνει** ανάμεσα στις ζωγραφικές, αλλά **δεν** προκαλεί ξαναζωγράφισμα όταν αλλάζει. Δύο χρήσεις: πρόσβαση σε στοιχείο της σελίδας και «κρυφή μνήμη».

## Θεωρία (20')

### 1. Πρόσβαση σε στοιχείο (π.χ. focus σε input)
```tsx
import { useRef } from "react";

const SearchBox = () => {
  const inputRef = useRef<HTMLInputElement>(null);

  const focus = () => {
    inputRef.current?.focus();
  };

  return (
    <>
      <input ref={inputRef} />
      <button onClick={focus}>Πήγαινε στην αναζήτηση</button>
    </>
  );
};
```
- `ref={inputRef}` συνδέει το ref με το στοιχείο.
- `inputRef.current` είναι το ίδιο το στοιχείο (ή `null` πριν εμφανιστεί, γι' αυτό το `?.`).

💡 Στο React Native: `useRef<TextInput>(null)` και `ref.current?.focus()`, ακριβώς το ίδιο.

### 2. Αυτόματο focus όταν ανοίγει
```tsx
useEffect(() => {
  inputRef.current?.focus();
}, []);
```

### 3. Τιμή που δεν χρειάζεται να φαίνεται
```tsx
const intervalRef = useRef<number | null>(null);

const start = () => {
  intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
};

const stop = () => {
  if (intervalRef.current !== null) {
    clearInterval(intervalRef.current);
  }
};
```
Το id του timer δεν εμφανίζεται πουθενά, οπότε δεν χρειάζεται state.

### 4. `useState` ή `useRef`;

| | `useState` | `useRef` |
|---|---|---|
| Αλλάζει με | `setX(...)` | `ref.current = ...` |
| Ξαναζωγραφίζει; | ✅ ναι | ❌ όχι |
| Για | ό,τι **φαίνεται** στην οθόνη | ό,τι **δεν** φαίνεται (ids, στοιχεία, προηγούμενες τιμές) |

### 5. Μέτρημα χωρίς ξαναζωγράφισμα
```tsx
const renders = useRef(0);
renders.current = renders.current + 1;
console.log(`Ζωγραφίστηκε ${renders.current} φορές`);
```

### 6. Scroll σε στοιχείο
```tsx
const bottomRef = useRef<HTMLDivElement>(null);
bottomRef.current?.scrollIntoView({ behavior: "smooth" });
```

## Άσκηση (40')

Στο `src/lessons/w05d01/`:

1. `SearchBox.tsx`: input που παίρνει αυτόματα focus όταν εμφανίζεται.
2. Κουμπί «Καθαρισμός» που αδειάζει το input **και** του ξαναδίνει focus.
3. `Stopwatch.tsx`: χρονόμετρο με «Έναρξη», «Παύση», «Μηδενισμός». Το id του timer σε `useRef`, τα δευτερόλεπτα σε `useState`.
4. Στο `Stopwatch`, δείξε τον χρόνο ως `01:05` (λεπτά:δευτερόλεπτα). Υπόδειξη: `String(n).padStart(2, "0")`.
5. Πρόσθεσε κουμπί «Γύρος» που κρατάει τους χρόνους σε λίστα (state), όπως στα χρονόμετρα των κινητών.
6. **Bonus:** μια μακριά λίστα (π.χ. 50 στοιχεία με `Array.from({ length: 50 })`) και κουμπί «⬇ Στο τέλος» που κάνει smooth scroll στο τελευταίο.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 5 – Μέρα 1"`, `git push`.
