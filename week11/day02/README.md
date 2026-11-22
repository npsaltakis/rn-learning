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

### 4. Η παγίδα του `this`
```ts
const rocky = new Movie("Rocky", 1976);
const fn = rocky.describe;
fn(); // ❌ TypeError: το this είναι undefined
```
Όταν «αποσπάς» μια μέθοδο από το object της, χάνει το `this`. Γι' αυτό σε παλιό React κώδικα με classes έβλεπες `this.handleClick = this.handleClick.bind(this)`.

Οι **arrow functions δεν έχουν δικό τους `this`**: παίρνουν το `this` του σημείου όπου γράφτηκαν. Αυτός είναι ένας λόγος που το σύγχρονο React (functions + arrows) είναι πιο απλό.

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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 11 – Μέρα 2"`, `git push`.
