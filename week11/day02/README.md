# Εβδ. 11 – Μέρα 2: `this`, classes, κληρονομικότητα

Στο React γράφεις functions, όχι classes. Όμως **πολλές βιβλιοθήκες** χρησιμοποιούν classes (`new QueryClient()`, `new Error()`, `new Date()`, `new AbortController()`), και θα δεις classes σε παλιό κώδικα. Πρέπει να τις διαβάζεις άνετα.

## Θεωρία (20')

### 1. Class: «καλούπι» για objects
```ts
class Movie {
  title: string;
  year: number;

  constructor(title: string, year: number) {
    this.title = title;
    this.year = year;
  }

  age(): number {
    return new Date().getFullYear() - this.year;
  }

  describe(): string {
    return `${this.title} (${this.year}) – ${this.age()} χρόνια`;
  }
}

const rocky = new Movie("Rocky", 1976);
rocky.describe();
```
- `constructor`: τρέχει όταν κάνεις `new`.
- `this`: «αυτό το συγκεκριμένο object».

Σκέψου την class σαν **καλούπι για κουλουράκια** και κάθε `new` σαν ένα κουλουράκι: ίδιο σχήμα, άλλη γέμιση.
```ts
const rocky = new Movie("Rocky", 1976);
const alien = new Movie("Alien", 1979);

rocky.describe();   // μέσα στη describe, this = rocky → "Rocky (1976) – 50 χρόνια"
alien.describe();   // μέσα στη describe, this = alien → "Alien (1979) – 47 χρόνια"
```
Η μέθοδος `describe` γράφτηκε **μία** φορά, αλλά κάθε object την καλεί με τον εαυτό του ως `this`. Αυτό λέει το «`rocky.`» μπροστά: «κάλεσε τη describe με this = rocky».

Τι κάνει το `new`, βήμα-βήμα:
1. Φτιάχνει ένα άδειο object `{}`.
2. Τρέχει τον `constructor` με `this` = αυτό το object (άρα `this.title = …` γεμίζει τα πεδία).
3. Συνδέει το object με τις μεθόδους της class (`age`, `describe`).
4. Το επιστρέφει.

Σύγκριση με όσα ήδη ξέρεις: το ίδιο θα γινόταν με ένα απλό object και functions:
```ts
const rocky = { title: "Rocky", year: 1976 };
const describe = (m: { title: string; year: number }) => `${m.title} (${m.year})`;
describe(rocky);
```
Στο React γράφουμε σχεδόν πάντα έτσι (δεδομένα + functions). Τις classes θα τις συναντήσεις σε **βιβλιοθήκες** (π.χ. `new QueryClient()`, `new AbortController()`, `new Map()`, `new Date()`), σε παλιό κώδικα, και στα σφάλματα (§5).

Θα δεις συχνά σε κώδικα και αυτή τη συντομία της TS:
```ts
class Movie {
  constructor(public title: string, public year: number) {}
}
```
⚠️ Εμείς τρέχουμε τα `.ts` κατευθείαν με `node`, που **δεν** υποστηρίζει αυτή τη μορφή (και το `tsconfig` μας τη χτυπάει). Γράψε τα πεδία κανονικά, όπως πάνω.

### 2. `private`, `readonly`, `#`
```ts
class Wallet {
  #balance = 0;                   // πραγματικά ιδιωτικό (JS)
  readonly owner: string;

  constructor(owner: string) {
    this.owner = owner;
  }

  deposit(amount: number) {
    if (amount <= 0) throw new Error("Μόνο θετικά ποσά");
    this.#balance += amount;
  }

  get balance() {                 // getter: διαβάζεται σαν πεδίο
    return this.#balance;
  }
}

const w = new Wallet("Nick");
w.deposit(10);
w.balance;      // 10
// w.#balance;  // ❌
```
Η TS έχει και τη λέξη `private`, αλλά αυτή ελέγχεται μόνο από την TS. Το `#` είναι ιδιωτικό και όταν τρέχει ο κώδικας.

Γιατί να κρύψεις το `balance`; Για να περνάει **κάθε** αλλαγή από το `deposit`, που ελέγχει τους κανόνες («μόνο θετικά ποσά»). Αν ήταν δημόσιο, οποιοσδήποτε θα μπορούσε να γράψει `w.balance = -1000`. Είναι η ίδια ιδέα με το `makeWallet` της Μέρας 1 (closure), με άλλο συντακτικό.

| | Τι σημαίνει | Ελέγχεται |
|---|---|---|
| `#balance` | δεν φαίνεται έξω από την class | και από την TS και στην εκτέλεση |
| `private balance` | δεν φαίνεται έξω από την class | μόνο από την TS |
| `readonly owner` | ορίζεται στον constructor, μετά δεν αλλάζει | μόνο από την TS |

Το `get balance()` είναι **getter**: μια μέθοδος που τη διαβάζεις σαν πεδίο, χωρίς παρενθέσεις (`w.balance`, όχι `w.balance()`). Αφού δεν υπάρχει `set`, από έξω μπορείς μόνο να το **διαβάσεις**:
```ts
w.balance;          // ✅ 10
w.balance = 1000;   // ❌ η TS: «Cannot assign… because it is a read-only property»
```

Ένας getter είναι χρήσιμος και για τιμές που **υπολογίζονται**:
```ts
class Cart {
  #items: { price: number; qty: number }[] = [];
  add(price: number, qty = 1) { this.#items.push({ price, qty }); }
  get total() { return this.#items.reduce((s, i) => s + i.price * i.qty, 0); }
}
```
(Θυμάσαι τον κανόνα της εβδ. 4: ό,τι υπολογίζεται, δεν το αποθηκεύεις.)

### 3. Κληρονομικότητα: `extends`, `super`
```ts
class Series extends Movie {
  seasons: number;

  constructor(title: string, year: number, seasons: number) {
    super(title, year);         // καλεί τον constructor του Movie
    this.seasons = seasons;
  }

  describe(): string {          // «αντικαθιστά» τη μέθοδο του γονιού
    return `${super.describe()} · ${this.seasons} σεζόν`;
  }
}
```
Το `Series` «κληρονομεί» **όλα** όσα έχει το `Movie` (`title`, `year`, `age()`) και προσθέτει τα δικά του (`seasons`). Αν μια μέθοδος υπάρχει και στα δύο, κερδίζει του παιδιού (εδώ το `describe`).

```ts
const bb = new Series("Breaking Bad", 2008, 5);
bb.age();        // από το Movie
bb.seasons;      // δικό του
bb.describe();   // "Breaking Bad (2008) – 18 χρόνια · 5 σεζόν"
bb instanceof Series;  // true
bb instanceof Movie;   // true: μια σειρά ΕΙΝΑΙ και ταινία
```
- **`super(...)`** στον constructor: «φτιάξε πρώτα το κομμάτι του γονιού». Είναι **υποχρεωτικό** πριν χρησιμοποιήσεις το `this`.
- **`super.describe()`**: «κάλεσε την εκδοχή του γονιού», για να την επεκτείνεις αντί να την ξαναγράψεις.

⚠️ Η κληρονομικότητα σε πολλά επίπεδα (`A extends B extends C extends D`) γίνεται γρήγορα δύσκολη στο διάβασμα. Στο React δεν τη χρησιμοποιείς: εκεί «συνθέτεις» components (εβδ. 13). Η πιο χρήσιμη χρήση της στην καθημερινότητα είναι τα **σφάλματα** (§5).

### 4. Η παγίδα του `this`
```ts
const rocky = new Movie("Rocky", 1976);
const fn = rocky.describe;
fn(); // ❌ TypeError: το this είναι undefined
```
Όταν «αποσπάς» μια μέθοδο από το object της, χάνει το `this`. Γι' αυτό σε παλιό React κώδικα με classes έβλεπες `this.handleClick = this.handleClick.bind(this)`.

Οι **arrow functions δεν έχουν δικό τους `this`**: παίρνουν το `this` του σημείου όπου γράφτηκαν. Αυτός είναι ένας λόγος που το σύγχρονο React (functions + arrows) είναι πιο απλό.

Ο κανόνας για τις κανονικές μεθόδους: **το `this` είναι ό,τι βρίσκεται αριστερά από την τελεία τη στιγμή της κλήσης**.
```ts
rocky.describe();     // αριστερά της τελείας: rocky → this = rocky ✅
const fn = rocky.describe;
fn();                 // τίποτα αριστερά → this = undefined ❌
setTimeout(rocky.describe, 1000);   // ❌ ίδιο πρόβλημα: η setTimeout την καλεί «σκέτη»
```
Τρεις λύσεις:
```ts
setTimeout(() => rocky.describe(), 1000);      // 1. arrow: την καλείς εσύ, με rocky. μπροστά ✅
setTimeout(rocky.describe.bind(rocky), 1000);  // 2. bind: «κλείδωσε» το this = rocky
class Movie {
  describe = () => `${this.title}`;             // 3. μέθοδος-arrow: παίρνει το this του object
}
```
Η 1η είναι αυτή που θα γράφεις συνήθως: ίδια με το `onPress={() => toggle(movie.id)}`.

### 5. Custom errors: η πιο χρήσιμη class
```ts
class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

try {
  throw new ApiError(404, "Δεν βρέθηκε");
} catch (e) {
  if (e instanceof ApiError && e.status === 404) {
    console.log("Εμφάνισε οθόνη «δεν βρέθηκε»");
  }
}
```
Γιατί να φτιάξεις δική σου class σφάλματος; Ένα σκέτο `new Error("HTTP 404")` έχει μόνο κείμενο. Για να ξέρεις αν είναι 404 θα έπρεπε να «ψάχνεις» μέσα στο κείμενο. Το `ApiError` κουβαλάει τον αριθμό ως **πεδίο** (`e.status`), και το `instanceof` σου λέει με σιγουριά τι είδους σφάλμα είναι.

- `extends Error`: το `ApiError` **είναι** `Error`, άρα έχει `message`, εμφανίζεται σωστά στην κονσόλα, και το πιάνει κάθε `catch`.
- `super(message)`: δίνει το μήνυμα στο `Error`.
- `this.name = "ApiError"`: για να γράφει η κονσόλα `ApiError: Δεν βρέθηκε` αντί για `Error: …`.

Στο fetch, μία φορά, στο `api/`:
```ts
const res = await fetch(url);
if (!res.ok) throw new ApiError(res.status, `HTTP ${res.status}`);
```
Και στην οθόνη:
```tsx
if (error instanceof ApiError && error.status === 404) return <NotFound />;
if (error) return <Text>Κάτι πήγε στραβά</Text>;
```
Περισσότερα για τα σφάλματα στη Μέρα 5.

### 6. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| ξεχνάς το `new` | σφάλμα «Class constructor cannot be invoked without 'new'» | `new Movie(…)` |
| `this` πριν το `super()` | σφάλμα | `super(…)` πρώτη γραμμή |
| `setTimeout(obj.method, …)` | `this` είναι `undefined` | `() => obj.method()` |
| `public` στον constructor (με node) | σφάλμα στο τρέξιμο | δήλωσε τα πεδία κανονικά |
| `throw "κάτι"` (string) | χάνεις stack trace, δεν κάνει `instanceof` | `throw new Error(…)` ή δική σου class |

## Άσκηση (40')

Στο `week11/day02/index.ts`:

1. Class `Movie` με `title`, `year`, `rating`, και μεθόδους `age()` και `describe()`.
2. Class `Series extends Movie` με `seasons`, και `describe()` που προσθέτει τις σεζόν.
3. Class `Watchlist` με ιδιωτικό πίνακα `#items`, και μεθόδους `add(movie)`, `remove(title)`, `get count()` και `best()` (η καλύτερη με βάση το rating). Το `add` πετάει σφάλμα αν η ταινία υπάρχει ήδη.
4. Δοκίμασε την παγίδα του `this` (αποσπασμένη μέθοδος) και δες το σφάλμα. Μετά διόρθωσέ το με `.bind(...)`.
5. Φτιάξε `class ApiError extends Error` με `status`. Γράψε μια `fetchJson(url)` που πετάει `ApiError` όταν `!res.ok`, και πιάσ' το με `instanceof`.
6. **Bonus:** ξαναγράψε το `Watchlist` **χωρίς** class, με closure (όπως χθες). Ποιο σου φαίνεται πιο καθαρό;

```
node week11/day02/index.ts
```

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 11 – Μέρα 2"`, `git push`.
