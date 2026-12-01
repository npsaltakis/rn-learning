# Εβδ. 4 – Μέρα 1: State σε objects και arrays

Ο πιο σημαντικός κανόνας του React: **ποτέ δεν αλλάζεις το state απευθείας**. Φτιάχνεις **νέο** object ή πίνακα με τις αλλαγές. Εδώ χρησιμοποιείς το spread της εβδομάδας 1 και τα `map`/`filter`.

## Θεωρία (20')

### 1. Γιατί;
Το React καταλαβαίνει ότι άλλαξε το state συγκρίνοντας **αν είναι το ίδιο object**. Δεν κοιτάει τι έχει μέσα, κοιτάει μόνο αν είναι **το ίδιο κουτί** με πριν.

Φαντάσου ότι το React κρατάει μια φωτογραφία του κουτιού. Όταν καλείς `setX(...)`, ρωτάει: «μου έδωσες **άλλο** κουτί;»
- Αν ναι, ξαναζωγραφίζει.
- Αν είναι το ίδιο κουτί, λέει «τίποτα καινούριο» και δεν κάνει τίποτα, ακόμα κι αν άλλαξες το περιεχόμενό του.

```tsx
const [movies, setMovies] = useState<Movie[]>([]);

movies.push(newMovie);  // ❌ αλλάζει τον ίδιο πίνακα, η οθόνη δεν ενημερώνεται
setMovies(movies);      // ❌ ίδιος πίνακας, το React λέει «δεν άλλαξε τίποτα»
```

```tsx
setMovies([...movies, newMovie]); // ✅ καινούριος πίνακας → το React τον βλέπει και ξαναζωγραφίζει
```

Μπορείς να το δεις και μόνος σου στη JavaScript:
```ts
const a = [1, 2, 3];
const b = a;          // ΙΔΙΟΣ πίνακας, με δεύτερο όνομα
b.push(4);
console.log(a);       // [1, 2, 3, 4]  ← άλλαξε και ο a!
console.log(a === b); // true          ← το React θα έλεγε «ίδιο, δεν άλλαξε»

const c = [...a, 5];  // ΝΕΟΣ πίνακας
console.log(a === c); // false         ← το React λέει «άλλαξε!»
```

**Μεταλλαγή (mutation)** λέγεται όταν πειράζεις κάτι από μέσα (`push`, `pop`, `splice`, `sort`, `obj.x = ...`). Με state **δεν** τη χρησιμοποιείς ποτέ.

### 2. Objects: spread + αλλαγή
```tsx
const [movie, setMovie] = useState({ title: "Rocky", year: 1976, rating: 0 });

// ❌ movie.rating = 5;
setMovie({ ...movie, rating: 5 }); // ✅ νέο object, όλα ίδια εκτός από το rating
```

Διάβασέ το έτσι: «φτιάξε **νέο** object, αντίγραψε μέσα **όλα** τα πεδία του `movie` (`...movie`), και μετά βάλε `rating: 5`». Η σειρά μετράει: ό,τι γράφεται **μετά** κερδίζει.

```tsx
{ ...movie, rating: 5 }   // ✅ rating = 5
{ rating: 5, ...movie }   // ❌ το ...movie ξαναγράφει το rating με το παλιό (0)
```

Μπορείς να αλλάξεις και πολλά πεδία μαζί:
```tsx
setMovie({ ...movie, rating: 5, year: 1977 });
```

Και αν ένα πεδίο εξαρτάται από την παλιά του τιμή:
```tsx
setMovie({ ...movie, rating: movie.rating + 1 });
```

#### Φωλιασμένα objects
Το spread αντιγράφει **μόνο το πρώτο επίπεδο**. Αν έχεις object μέσα σε object, κάνεις spread και στα δύο:
```tsx
const [movie, setMovie] = useState({
  title: "Rocky",
  director: { name: "John G. Avildsen", country: "USA" },
});

// αλλάζω μόνο τη χώρα του σκηνοθέτη
setMovie({
  ...movie,                                         // αντίγραψε την ταινία
  director: { ...movie.director, country: "ΗΠΑ" },  // αντίγραψε τον σκηνοθέτη και άλλαξε τη χώρα
});
```
Γι' αυτό καλό είναι να κρατάς το state όσο πιο «επίπεδο» γίνεται.

### 3. Arrays: οι 4 βασικές κινήσεις

| Θέλω να… | Γράφω | Εργαλείο |
|---|---|---|
| **προσθέσω** | `setMovies([...movies, newMovie])` | spread |
| **αφαιρέσω** | `setMovies(movies.filter((m) => m.id !== id))` | `filter` |
| **αλλάξω ένα** | `setMovies(movies.map((m) => m.id === id ? { ...m, rating: 5 } : m))` | `map` + spread |
| **ταξινομήσω** | `setMovies([...movies].sort((a, b) => a.year - b.year))` | αντίγραφο + `sort` |

Όλα επιστρέφουν **νέο** πίνακα. Ας τα δούμε ένα-ένα.

#### Προσθήκη
```tsx
setMovies([...movies, newMovie]);   // στο τέλος
setMovies([newMovie, ...movies]);   // στην αρχή
```
Το `...movies` «αδειάζει» όλες τις παλιές ταινίες μέσα στον νέο πίνακα και η νέα μπαίνει δίπλα.

#### Αφαίρεση
```tsx
const handleDelete = (id: number) => {
  setMovies(movies.filter((m) => m.id !== id));
};
```
Το `filter` κρατάει όσες περνάνε τον έλεγχο. «Κράτα όλες **εκτός** από αυτή με αυτό το `id`».

Με την ίδια ιδέα σβήνεις και πολλές μαζί:
```tsx
setMovies(movies.filter((m) => !m.watched));   // κράτα μόνο όσες ΔΕΝ έχεις δει
```

#### Αλλαγή ενός στοιχείου
```tsx
const handleToggle = (id: number) => {
  setMovies(
    movies.map((m) =>
      m.id === id
        ? { ...m, watched: !m.watched }   // αυτή που ψάχνω → αντίγραφο με την αλλαγή
        : m                               // όλες οι άλλες → ίδιες
    )
  );
};
```
Θυμάσαι το `map` με ternary: «αν είναι αυτό που ψάχνω, φτιάξε αντίγραφο με την αλλαγή, αλλιώς άφησέ το όπως είναι».

Ας δούμε τι γίνεται βήμα-βήμα με `handleToggle(2)`:
```
πριν:  [ {id:1, watched:true}, {id:2, watched:false}, {id:3, watched:false} ]
         id 1 ≠ 2 → ίδιο        id 2 = 2 → ΝΕΟ με !false   id 3 ≠ 2 → ίδιο
μετά:  [ {id:1, watched:true}, {id:2, watched:true},  {id:3, watched:false} ]
```

#### Ταξινόμηση
Το `sort` είναι **μεταλλαγή**: αλλάζει τον πίνακα που του δίνεις. Γι' αυτό πρώτα φτιάχνεις αντίγραφο:
```tsx
setMovies([...movies].sort((a, b) => a.year - b.year));               // αριθμοί: παλιότερη πρώτα
setMovies([...movies].sort((a, b) => b.rating - a.rating));           // καλύτερη πρώτα
setMovies([...movies].sort((a, b) => a.title.localeCompare(b.title))); // κείμενο: Α–Ω
```
Το `localeCompare` ξέρει σωστή αλφαβητική σειρά, και στα ελληνικά.

💡 Το ίδιο ισχύει για το `reverse()`: γράφεις `[...movies].reverse()`.

### 4. Με `prev` (ο ασφαλής τρόπος)
Όταν ο νέος πίνακας βγαίνει από τον παλιό, γράψε τη μορφή με `prev`:
```tsx
setMovies((prev) => [...prev, newMovie]);
setMovies((prev) => prev.filter((m) => m.id !== id));
setMovies((prev) => prev.map((m) => (m.id === id ? { ...m, watched: !m.watched } : m)));
```
Το `prev` είναι «ό,τι έχει το state **αυτή τη στιγμή**». Έτσι, αν γίνουν δύο αλλαγές πολύ γρήγορα, η δεύτερη χτίζει πάνω στην πρώτη και όχι πάνω σε παλιά φωτογραφία.

```tsx
// Προσθέτω 2 ταινίες με ένα κλικ:
setMovies([...movies, a]);
setMovies([...movies, b]);       // ❌ στο τέλος υπάρχει μόνο η b (και οι δύο ξεκίνησαν από τον ίδιο παλιό πίνακα)

setMovies((prev) => [...prev, a]);
setMovies((prev) => [...prev, b]); // ✅ μπαίνουν και οι δύο
```

### 5. Τύπος στο `useState`
Όταν η αρχική τιμή είναι άδειος πίνακας ή `null`, η TS δεν μπορεί να μαντέψει. Της το λες:
```tsx
type Movie = { id: number; title: string; watched: boolean };

const [movies, setMovies] = useState<Movie[]>([]);
const [selected, setSelected] = useState<Movie | null>(null);
```
Αν ξεχάσεις το `<Movie[]>`, η TS θεωρεί ότι ο πίνακας είναι **για πάντα άδειος** (`never[]`) και θα σου βγάλει λάθος στην πρώτη ταινία που προσθέσεις.

Αν η αρχική τιμή έχει ήδη δεδομένα, η TS τα καταλαβαίνει μόνη της. Το να γράψεις τον τύπο όμως βοηθάει να βλέπεις καθαρά τι κρατάς:
```tsx
const [movies, setMovies] = useState<Movie[]>(initialMovies);
```

### 6. Μοναδικά id
Κάθε νέο στοιχείο χρειάζεται μοναδικό `id`, για το `key` αλλά και για να το βρίσκεις στο `map`/`filter`.
```tsx
const newMovie = { id: crypto.randomUUID(), title: "Alien" }; // string, π.χ. "3b241101-e2bb-..."
// ή, για απλότητα:
const newMovie = { id: Date.now(), title: "Alien" };          // number, τα ms από το 1970
```
- Αν χρησιμοποιήσεις το `crypto.randomUUID()`, ο τύπος του `id` πρέπει να είναι `string`.
- ⚠️ Μη χρησιμοποιείς το **index** του πίνακα ως `id`. Όταν σβήνεις ή ταξινομείς, τα index αλλάζουν θέση και το React μπερδεύει τις γραμμές.

### 7. Όλα μαζί: ένα μικρό παράδειγμα
```tsx
import { useState } from "react";

type Movie = { id: number; title: string; watched: boolean };

const MiniList = () => {
  const [movies, setMovies] = useState<Movie[]>([
    { id: 1, title: "Rocky", watched: true },
    { id: 2, title: "Alien", watched: false },
  ]);

  const add = () =>
    setMovies((prev) => [...prev, { id: Date.now(), title: "Jaws", watched: false }]);

  const toggle = (id: number) =>
    setMovies((prev) => prev.map((m) => (m.id === id ? { ...m, watched: !m.watched } : m)));

  const remove = (id: number) =>
    setMovies((prev) => prev.filter((m) => m.id !== id));

  const watchedCount = movies.filter((m) => m.watched).length; // υπολογισμός, όχι state

  return (
    <div>
      <p>Είδες {watchedCount} από {movies.length}</p>
      {movies.map((m) => (
        <div key={m.id}>
          {m.title} {m.watched ? "✅" : "⬜"}
          <button onClick={() => toggle(m.id)}>✓</button>
          <button onClick={() => remove(m.id)}>🗑</button>
        </div>
      ))}
      <button onClick={add}>+ Jaws</button>
    </div>
  );
};
```

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | ✅ Σωστό |
|---|---|
| `movies.push(m); setMovies(movies)` | `setMovies([...movies, m])` |
| `movies[0].watched = true` | `map` με `{ ...m, watched: true }` |
| `setMovies(movies.sort(...))` | `setMovies([...movies].sort(...))` |
| `movies.splice(i, 1)` | `filter` |
| `{ rating: 5, ...movie }` | `{ ...movie, rating: 5 }` |
| `useState([])` χωρίς τύπο | `useState<Movie[]>([])` |

## Άσκηση (40')

Στο `src/lessons/w04d01/WatchList.tsx` φτιάξε μια λίστα ταινιών για να δεις, με state `useState<Movie[]>(...)` και 3 αρχικές ταινίες (`id`, `title`, `watched: boolean`):

1. Δείξε τη λίστα. Όσες έχουν `watched: true` να είναι ~~διαγραμμένες~~ (`textDecoration: "line-through"`).
2. Κουμπί «✓» σε κάθε ταινία που εναλλάσσει το `watched` (με `map`).
3. Κουμπί «🗑» σε κάθε ταινία που τη διαγράφει (με `filter`).
4. Κουμπί «+ Τυχαία ταινία» που προσθέτει μια ταινία από έναν έτοιμο πίνακα προτάσεων (με spread).
5. Κουμπί «Ταξινόμηση Α–Ω» (θυμήσου το `localeCompare`).
6. Από πάνω: «Είδες 2 από 5».
7. **Bonus:** κουμπί «Καθάρισε όσες είδα» που σβήνει όλες τις `watched` με μία κίνηση.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 1"`, `git push`.
