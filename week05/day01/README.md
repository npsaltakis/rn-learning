# Εβδ. 5 – Μέρα 1: `useRef`

Το `useRef` κρατάει μια τιμή που **επιβιώνει** ανάμεσα στις ζωγραφικές, αλλά **δεν** προκαλεί ξαναζωγράφισμα όταν αλλάζει. Δύο χρήσεις: πρόσβαση σε στοιχείο της σελίδας και «κρυφή μνήμη».

## Θεωρία (20')

### 0. Τι είναι ένα ref
Ένα ref είναι ένα απλό object με **ένα** πεδίο, το `current`:
```tsx
const ref = useRef(0);
console.log(ref);          // { current: 0 }
ref.current = 5;           // το αλλάζεις κατευθείαν, χωρίς set
console.log(ref.current);  // 5
```
Το React σου δίνει **το ίδιο** object σε κάθε render. Ό,τι βάλεις στο `current` μένει εκεί μέχρι να το αλλάξεις, αλλά το React **δεν ειδοποιείται** όταν αλλάζει. Είναι σαν ένα συρτάρι που το ανοίγεις και το κλείνεις όποτε θες, χωρίς να το μάθει κανείς.

Σύγκριση με όσα ξέρεις:

| | κανονική μεταβλητή (`let x`) | `useState` | `useRef` |
|---|---|---|---|
| Θυμάται την τιμή στο επόμενο render; | ❌ ξαναρχίζει | ✅ | ✅ |
| Ξαναζωγραφίζει όταν αλλάζει; | ❌ | ✅ | ❌ |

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

#### Τι γίνεται στον χρόνο
```
render:          inputRef.current = null      (το input δεν υπάρχει ακόμα στη σελίδα)
μετά τη ζωγραφική: το React γράφει inputRef.current = <input>
κλικ στο κουμπί: inputRef.current.focus()     → ο κέρσορας πάει στο input
```
Γι' αυτό **δεν** χρησιμοποιείς το `ref.current` στο σώμα του component (κατά το render). Το χρησιμοποιείς σε handlers (`onClick`) ή σε `useEffect`, που τρέχουν **μετά**.

#### Ο τύπος ανά στοιχείο
Το `<...>` λέει στην TS τι στοιχείο θα κρατάει το ref:

| Στοιχείο | Τύπος |
|---|---|
| `<input>` | `useRef<HTMLInputElement>(null)` |
| `<textarea>` | `useRef<HTMLTextAreaElement>(null)` |
| `<div>` | `useRef<HTMLDivElement>(null)` |
| `<button>` | `useRef<HTMLButtonElement>(null)` |
| `<video>` | `useRef<HTMLVideoElement>(null)` |

Και τι μπορείς να κάνεις μετά:
```tsx
inputRef.current?.focus();          // focus
inputRef.current?.select();         // επιλογή όλου του κειμένου
videoRef.current?.play();           // ξεκίνα το βίντεο
divRef.current?.getBoundingClientRect().height; // ύψος σε px
```

⚠️ Με το ref **διαβάζεις** ή **χειρίζεσαι** στοιχεία (focus, scroll, play). Το περιεχόμενο **δεν** το αλλάζεις έτσι: για κείμενο, χρώματα και λίστες συνεχίζεις με state και JSX.

### 2. Αυτόματο focus όταν ανοίγει
```tsx
useEffect(() => {
  inputRef.current?.focus();
}, []);
```
Το `useEffect` τρέχει μετά τη ζωγραφική, άρα το input υπάρχει ήδη. Με `[]` γίνεται **μία** φορά, όταν εμφανίζεται το component.

Και μετά από μια ενέργεια:
```tsx
const handleClear = () => {
  setQuery("");                  // άδειασε το κείμενο (state)
  inputRef.current?.focus();     // και ξαναδώσε focus (ref)
};
```
Εδώ συνεργάζονται: το state για **τι γράφει** το input, το ref για **πού είναι ο κέρσορας**.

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

Γιατί δεν δουλεύει με απλή μεταβλητή;
```tsx
let intervalId: number | null = null;   // ❌

const start = () => {
  intervalId = setInterval(...);        // το setSeconds προκαλεί render…
};
const stop = () => {
  clearInterval(intervalId!);           // …και στο νέο render το intervalId ξαναέγινε null!
};
```
Το σώμα του component ξανατρέχει σε κάθε render, οπότε το `let` «ξεχνάει». Το ref θυμάται.

Λίγο πιο σωστό `start`, που δεν ξεκινάει δεύτερο timer αν πατήσεις δύο φορές:
```tsx
const start = () => {
  if (intervalRef.current !== null) return;     // τρέχει ήδη
  intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
};

const stop = () => {
  if (intervalRef.current !== null) {
    clearInterval(intervalRef.current);
    intervalRef.current = null;                 // «δεν τρέχει τίποτα»
  }
};
```

💡 Αν η TS σου πει ότι το `setInterval` επιστρέφει `Timeout` και όχι `number`, γράψε `useRef<ReturnType<typeof setInterval> | null>(null)`. Ταιριάζει σε όποιον τύπο κι αν επιστρέφει.

### 4. `useState` ή `useRef`;

| | `useState` | `useRef` |
|---|---|---|
| Αλλάζει με | `setX(...)` | `ref.current = ...` |
| Ξαναζωγραφίζει; | ✅ ναι | ❌ όχι |
| Για | ό,τι **φαίνεται** στην οθόνη | ό,τι **δεν** φαίνεται (ids, στοιχεία, προηγούμενες τιμές) |

Η ερώτηση που κάνεις: **«Αν αλλάξει αυτή η τιμή, πρέπει να αλλάξει κάτι στην οθόνη;»**
- Ναι → `useState` (δευτερόλεπτα χρονομέτρου, κείμενο, λίστα).
- Όχι → `useRef` (id timer, στοιχείο της σελίδας, «έχει ήδη σταλεί;»).

Τι γίνεται αν διαλέξεις λάθος:
```tsx
// ❌ ref για κάτι που φαίνεται: η οθόνη μένει «κολλημένη»
const count = useRef(0);
<button onClick={() => { count.current++; }}>{count.current}</button>   // πάντα δείχνει 0

// ❌ state για κάτι που δεν φαίνεται: περιττά renders
const [timerId, setTimerId] = useState<number | null>(null);
```

### 5. Μέτρημα χωρίς ξαναζωγράφισμα
```tsx
const renders = useRef(0);
renders.current = renders.current + 1;
console.log(`Ζωγραφίστηκε ${renders.current} φορές`);
```
Αν το έκανες με state (`setRenders(r => r + 1)` στο σώμα), κάθε αλλαγή θα προκαλούσε νέο render, που θα άλλαζε ξανά το state… ατελείωτος βρόχος. Με ref μετράς **χωρίς** να επηρεάζεις τίποτα.

Ένα ακόμα χρήσιμο μοτίβο: θυμάμαι την **προηγούμενη** τιμή.
```tsx
const [count, setCount] = useState(0);
const prevCount = useRef(count);

useEffect(() => {
  prevCount.current = count;     // μετά από κάθε render, κράτα την τιμή για «την επόμενη φορά»
}, [count]);

<p>Τώρα: {count}, πριν: {prevCount.current}</p>
```

### 6. Scroll σε στοιχείο
```tsx
const bottomRef = useRef<HTMLDivElement>(null);
bottomRef.current?.scrollIntoView({ behavior: "smooth" });
```
Ολοκληρωμένο, π.χ. σε ένα chat που πάει πάντα στο τελευταίο μήνυμα:
```tsx
const Chat = ({ messages }: { messages: string[] }) => {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);             // κάθε φορά που έρχεται νέο μήνυμα

  return (
    <div style={{ height: 200, overflowY: "auto" }}>
      {messages.map((m, i) => <p key={i}>{m}</p>)}
      <div ref={bottomRef} />   {/* αόρατο «σημάδι» στο τέλος */}
    </div>
  );
};
```
- `behavior: "smooth"` → κυλάει ομαλά αντί να «πηδήξει».
- `block: "start"` / `"center"` / `"end"` → πού θα σταθεί το στοιχείο στην οθόνη.

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | ✅ Σωστό |
|---|---|
| `ref.current.focus()` χωρίς `?.` | `ref.current?.focus()` (μπορεί να είναι `null`) |
| διαβάζεις `ref.current` στο JSX για να δείξεις κάτι | state, αφού πρέπει να φαίνεται |
| `useRef()` χωρίς τύπο για στοιχείο | `useRef<HTMLInputElement>(null)` |
| ξεχνάς να μηδενίσεις το id μετά το `clearInterval` | `intervalRef.current = null` |
| focus μέσα στο σώμα του component | σε `useEffect` ή σε handler |

## Άσκηση (40')

Στο `src/lessons/w05d01/`:

1. `SearchBox.tsx`: input που παίρνει αυτόματα focus όταν εμφανίζεται.
2. Κουμπί «Καθαρισμός» που αδειάζει το input **και** του ξαναδίνει focus.
3. `Stopwatch.tsx`: χρονόμετρο με «Έναρξη», «Παύση», «Μηδενισμός». Το id του timer σε `useRef`, τα δευτερόλεπτα σε `useState`.
4. Στο `Stopwatch`, δείξε τον χρόνο ως `01:05` (λεπτά:δευτερόλεπτα). Υπόδειξη: `String(n).padStart(2, "0")`.
5. Πρόσθεσε κουμπί «Γύρος» που κρατάει τους χρόνους σε λίστα (state), όπως στα χρονόμετρα των κινητών.
6. **Bonus:** μια μακριά λίστα (π.χ. 50 στοιχεία με `Array.from({ length: 50 })`) και κουμπί «⬇ Στο τέλος» που κάνει smooth scroll στο τελευταίο.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 5 – Μέρα 1"`, `git push`.
