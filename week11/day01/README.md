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

Σκέψου τα scopes σαν **κουτιά μέσα σε κουτιά**, με τζάμι μόνο από μέσα προς τα έξω:
```
┌─ global ───────────────────────────── app ─┐
│  ┌─ show() ──────────────────── title ─┐   │
│  │  ┌─ if { } ──────────── year ─┐     │   │
│  │  │  βλέπει: year, title, app  │     │   │
│  │  └────────────────────────────┘     │   │
│  │  βλέπει: title, app (όχι year)      │   │
│  └─────────────────────────────────────┘   │
│  βλέπει: app (όχι title, όχι year)         │
└────────────────────────────────────────────┘
```
Όταν γράφεις ένα όνομα, η JS ψάχνει πρώτα στο δικό σου κουτί, μετά στο αμέσως έξω, και ούτω καθεξής μέχρι το global. Αν δεν το βρει πουθενά: `ReferenceError: x is not defined`.

#### «Σκίαση» (shadowing)
Αν ένα εσωτερικό κουτί έχει μεταβλητή με το **ίδιο** όνομα, «κρύβει» την εξωτερική:
```ts
const title = "Rocky";
const show = () => {
  const title = "Alien";     // νέα μεταβλητή, μόνο εδώ μέσα
  console.log(title);        // "Alien"
};
show();
console.log(title);          // "Rocky": η εξωτερική δεν άλλαξε
```
Δεν είναι λάθος, αλλά μπερδεύει. Δώσε διαφορετικά ονόματα όταν γίνεται.

#### `var` (για να το αναγνωρίζεις)
Σε παλιό κώδικα θα δεις `var`. Αγνοεί τα block `{ }` και «φαίνεται» σε όλη τη function:
```ts
if (true) { var x = 1; }
console.log(x);   // 1 😕  (με let/const: ReferenceError)
```
Γι' αυτό από την εβδ. 1 γράφουμε μόνο `const` και `let`.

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

Τι γίνεται βήμα-βήμα:
```
makeCounter() τρέχει → φτιάχνει count = 0 → επιστρέφει μια function → τελειώνει
   κανονικά το count θα «πέθαινε» εδώ… αλλά η function που επιστράφηκε το χρειάζεται,
   οπότε η JS το κρατάει ζωντανό, «κολλημένο» πάνω της. Αυτό είναι το closure.

next()  → count: 0 → 1
next()  → count: 1 → 2   (το ΙΔΙΟ count, που θυμάται)

other = makeCounter() → ΝΕΑ εκτέλεση → ΝΕΟ count = 0, κολλημένο στην other
```
Σκέψου το closure σαν **σακίδιο**: κάθε function κουβαλάει μαζί της τις μεταβλητές του σημείου όπου γεννήθηκε. Δύο κλήσεις του `makeCounter` = δύο functions με **δύο διαφορετικά σακίδια**.

Αυτό δίνει «ιδιωτικά» δεδομένα χωρίς classes:
```ts
const makeWallet = () => {
  let balance = 0;
  return {
    deposit: (amount: number) => { if (amount > 0) balance += amount; },
    get: () => balance,
  };
};

const w = makeWallet();
w.deposit(50);
w.get();        // 50
// w.balance    // ❌ δεν υπάρχει: κανείς δεν το αλλάζει χωρίς τον έλεγχο του deposit
```

### 3. Πού τα έχεις ήδη χρησιμοποιήσει
- **Κάθε event handler στο React** είναι closure: το `onPress={() => toggle(movie.id)}` θυμάται το `movie` της συγκεκριμένης κάρτας.
- Το `ignore` στο `useEffect` (εβδ. 4) δούλευε χάρη σε closure.
- Τα `create((set) => ...)` του Zustand.

Δες το σε μια λίστα:
```tsx
{movies.map((movie) => (
  <Pressable key={movie.id} onPress={() => toggle(movie.id)}>
    <Text>{movie.title}</Text>
  </Pressable>
))}
```
Το `map` τρέχει τη function του μία φορά για **κάθε** ταινία. Κάθε φορά φτιάχνεται ένα **νέο** `() => toggle(movie.id)` με το **δικό του** `movie` στο σακίδιο. Γι' αυτό το κουμπί του Rocky ξέρει ότι είναι του Rocky, χωρίς να του πεις τίποτα άλλο.

Και κάθε component είναι function που ξανατρέχει σε κάθε render. Άρα σε **κάθε** render φτιάχνονται **νέοι** handlers, που θυμούνται τις τιμές του state **εκείνου του render**. Αυτό εξηγεί και την παγίδα της επόμενης ενότητας.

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

```
render 1: count = 0 → effect ([] = μόνο τώρα) → φτιάχνει τη function του interval
          με σακίδιο { count: 0 }
1s:  setCount(0 + 1) → render 2: count = 1  (αλλά το effect ΔΕΝ ξανατρέχει)
2s:  setCount(0 + 1) → ακόμα 1              (το σακίδιο λέει ακόμα count: 0)
3s:  setCount(0 + 1) → ακόμα 1 …
```
Με `setCount((c) => c + 1)` δεν χρησιμοποιείς το `count` του σακιδίου: ζητάς από το React την **τρέχουσα** τιμή.

Τρεις τρόποι να το λύσεις, ανάλογα με την περίπτωση:

| Λύση | Πότε |
|---|---|
| `setCount((c) => c + 1)` | η νέα τιμή βγαίνει από την παλιά (το πιο συχνό) |
| βάλε το `count` στα dependencies `[count]` | το effect πρέπει να «βλέπει» την τρέχουσα τιμή (ξαναστήνεται σε κάθε αλλαγή) |
| `useRef` (εβδ. 5) | θες την τρέχουσα τιμή χωρίς να ξαναστήνεται το effect |

Το ESLint (`react-hooks/exhaustive-deps`) σε προειδοποιεί ακριβώς γι' αυτό: «χρησιμοποιείς το `count` αλλά δεν είναι στα dependencies».

### 5. Function factories
```ts
const multiplier = (factor: number) => (n: number) => n * factor;

const double = multiplier(2);
const triple = multiplier(3);
double(5); // 10
triple(5); // 15
```
Η ίδια γραμμή, γραμμένη αναλυτικά:
```ts
const multiplier = (factor: number) => {
  return (n: number) => {
    return n * factor;      // το factor έρχεται από το σακίδιο
  };
};
```
Μια function που **φτιάχνει** functions. Χρήσιμο όταν θες πολλές παρόμοιες, με μια ρύθμιση η καθεμία:
```ts
const byField = (field: "title" | "year") => (a: Movie, b: Movie) =>
  field === "title" ? a.title.localeCompare(b.title) : a.year - b.year;

[...movies].sort(byField("title"));
[...movies].sort(byField("year"));

const greaterThan = (min: number) => (m: Movie) => m.rating > min;
movies.filter(greaterThan(8));
```
Το έχεις δει και στο React: `onPress={() => toggle(movie.id)}` είναι ακριβώς μια μικρή function που φτιάχνεται με «ρύθμιση» το `movie.id`.

### 6. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `setX(x + 1)` μέσα σε interval με `[]` | κολλάει στην πρώτη τιμή | `setX((x) => x + 1)` |
| μεταβλητή μέσα σε `{ }`, χρήση έξω | `ReferenceError` | δήλωσέ την στο εξωτερικό scope |
| `var` | «διαρρέει» έξω από blocks | `const` / `let` |
| ίδιο όνομα μέσα και έξω | μπερδεύεσαι ποια αλλάζεις | διαφορετικά ονόματα |
| περιμένεις κοινή μεταβλητή σε δύο `makeCounter()` | ανεξάρτητοι μετρητές | κάθε κλήση = νέο σακίδιο |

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
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 11 – Μέρα 1"`, `git push`.
