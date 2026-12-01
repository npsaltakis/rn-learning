# Εβδ. 1 – Μέρα 2: Destructuring, spread/rest, `?.`, `??`

## Θεωρία (20')

### 1. Destructuring από object
Παίρνεις τιμές από ένα object σε μεταβλητές με μία γραμμή.

```js
const movie = { title: "Rocky", year: 1976, director: "John G. Avildsen" };

// παλιός τρόπος
const t = movie.title;

// destructuring
const { title, year } = movie;
console.log(title); // Rocky

// με άλλο όνομα
const { director: dir } = movie;
console.log(dir); // John G. Avildsen

// με προεπιλεγμένη τιμή
const { rating = 0 } = movie;
console.log(rating); // 0 (δεν υπήρχε)
```

### 2. Destructuring από array
Με αγκύλες, και παίρνεις τιμές με τη σειρά.

```js
const topMovies = ["Rocky", "Rambo", "Cliffhanger"];
const [first, second] = topMovies;
console.log(first);  // Rocky
console.log(second); // Rambo
```

💡 Στο React θα το βλέπεις συνέχεια: `const [count, setCount] = useState(0);`

### 3. Destructuring στα ορίσματα function
```js
const describe = ({ title, year }) => {
  return `${title} (${year})`;
};
console.log(describe(movie)); // Rocky (1976)
```
💡 Έτσι παίρνουν τα props τα React components.

### 4. Spread `...`: «άπλωσε» τα περιεχόμενα
```js
const a = [1, 2];
const b = [...a, 3]; // [1, 2, 3] (νέος πίνακας)

const updated = { ...movie, year: 1977 }; // αντίγραφο με αλλαγμένη χρονιά
console.log(movie.year);   // 1976 (το αρχικό δεν άλλαξε)
console.log(updated.year); // 1977
```
💡 Στο React αλλάζουμε state **πάντα** έτσι: φτιάχνουμε αντίγραφο, δεν πειράζουμε το αρχικό.

### 5. Rest `...`: «μάζεψε τα υπόλοιπα»
```js
const { title: name, ...rest } = movie;
console.log(rest); // { year: 1976, director: "John G. Avildsen" }

const sum = (...numbers) => {
  let total = 0;
  for (const n of numbers) {
    total = total + n;
  }
  return total;
};
console.log(sum(1, 2, 3)); // 6
```
Ίδιο σύμβολο `...`: όταν **δίνεις** τιμές είναι spread, όταν τις **μαζεύεις** είναι rest.

### 6. Optional chaining `?.`
Διαβάζει ένα πεδίο χωρίς να «σκάσει» αν κάτι στη μέση λείπει.

```js
const user = { name: "Nick" };
// console.log(user.address.city); // ❌ TypeError
console.log(user.address?.city);   // undefined, χωρίς σφάλμα
```

### 7. Nullish coalescing `??`
Δίνει προεπιλεγμένη τιμή **μόνο** αν η αριστερή είναι `null` ή `undefined`.

```js
const city = user.address?.city ?? "Άγνωστη";
console.log(city); // Άγνωστη

const views = 0;
console.log(views ?? 10); // 0  ✅ (το 0 είναι έγκυρη τιμή)
console.log(views || 10); // 10 ❌ (το || θεωρεί το 0 «άδειο»)
```

## Άσκηση (40')

Φτιάξε το `week01/day02/index.js`:

1. Φτιάξε ένα object `movie` με `title`, `year`, `director` και `cast` (array με 3 ηθοποιούς).
2. Με destructuring πάρε το `title` και το `year` και τύπωσέ τα με template string.
3. Με array destructuring πάρε τον πρώτο ηθοποιό από το `cast` και τύπωσέ τον.
4. Γράψε μια `describe({ title, year, director })` που επιστρέφει `"Rocky (1976), σκηνοθεσία: John G. Avildsen"`.
5. Με spread φτιάξε ένα `sequel` από το `movie` με `title: "Rocky II"` και `year: 1979`. Τύπωσε και τα δύο για να δεις ότι το αρχικό δεν άλλαξε.
6. Με spread φτιάξε νέο πίνακα `fullCast` που έχει όλο το `cast` και έναν ακόμα ηθοποιό στο τέλος.
7. Τύπωσε το `movie.awards?.oscars ?? "Καμία πληροφορία"`.
8. **Bonus:** γράψε μια `average(...scores)` που επιστρέφει τον μέσο όρο όσων αριθμών της δώσεις. Υπόδειξη: `scores.length` δίνει πόσοι είναι.

Τρέξε:
```
node week01/day02/index.js
```

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 1 – Μέρα 2"`, `git push`.
