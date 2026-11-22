# Εβδ. 4 – Μέρα 1: State σε objects και arrays

Ο πιο σημαντικός κανόνας του React: **ποτέ δεν αλλάζεις το state απευθείας**. Φτιάχνεις **νέο** object ή πίνακα με τις αλλαγές. Εδώ χρησιμοποιείς το spread της εβδομάδας 1 και τα `map`/`filter`.

## Θεωρία (20')

### 1. Γιατί;
Το React καταλαβαίνει ότι άλλαξε το state συγκρίνοντας **αν είναι το ίδιο object**. Αν το πειράξεις από μέσα, είναι ακόμα το ίδιο object, οπότε το React δεν ξαναζωγραφίζει.

```tsx
const [movies, setMovies] = useState<Movie[]>([]);

movies.push(newMovie);  // ❌ αλλάζει τον ίδιο πίνακα, η οθόνη δεν ενημερώνεται
setMovies(movies);      // ❌ ίδιος πίνακας, το React λέει «δεν άλλαξε τίποτα»
```

### 2. Objects: spread + αλλαγή
```tsx
const [movie, setMovie] = useState({ title: "Rocky", year: 1976, rating: 0 });

// ❌ movie.rating = 5;
setMovie({ ...movie, rating: 5 }); // ✅ νέο object, όλα ίδια εκτός από το rating
```

### 3. Arrays: οι 4 βασικές κινήσεις

| Θέλω να… | Γράφω |
|---|---|
| **προσθέσω** | `setMovies([...movies, newMovie])` |
| **αφαιρέσω** | `setMovies(movies.filter((m) => m.id !== id))` |
| **αλλάξω ένα** | `setMovies(movies.map((m) => m.id === id ? { ...m, rating: 5 } : m))` |
| **ταξινομήσω** | `setMovies([...movies].sort((a, b) => a.year - b.year))` |

Θυμάσαι το `map` με ternary: «αν είναι αυτό που ψάχνω, φτιάξε αντίγραφο με την αλλαγή, αλλιώς άφησέ το όπως είναι».

### 4. Με `prev` (ο ασφαλής τρόπος)
```tsx
setMovies((prev) => [...prev, newMovie]);
setMovies((prev) => prev.filter((m) => m.id !== id));
```

### 5. Τύπος στο `useState`
Όταν η αρχική τιμή είναι άδειος πίνακας ή `null`, η TS δεν μπορεί να μαντέψει. Της το λες:
```tsx
const [movies, setMovies] = useState<Movie[]>([]);
const [selected, setSelected] = useState<Movie | null>(null);
```

### 6. Μοναδικά id
```tsx
const newMovie = { id: crypto.randomUUID(), title: "Alien" };
// ή, για απλότητα:
const newMovie = { id: Date.now(), title: "Alien" };
```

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
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 1"`, `git push`.
