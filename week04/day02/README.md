# Εβδ. 4 – Μέρα 2: Lifting state up

Στο Movie Picker είδες το πρόβλημα: κάθε `LikeButton` έχει κλειδωμένο το state του, οπότε ο γονιός δεν μπορεί να μετρήσει τα αγαπημένα. Η λύση: **ανεβάζεις το state στον γονιό** και το δίνεις στα παιδιά με props.

## Θεωρία (20')

### 1. Ο κανόνας
Αν δύο components χρειάζονται το **ίδιο** state, αυτό ζει στον **πιο κοντινό κοινό γονιό**.

```
        MoviePicker   ← εδώ ζει το state (ποιες είναι αγαπημένες)
        /    |    \
  MovieRow MovieRow MovieRow   ← παίρνουν props, δεν έχουν δικό τους state
```

### 2. Τα δεδομένα κατεβαίνουν, τα events ανεβαίνουν
- Ο γονιός δίνει στο παιδί **την τιμή** (π.χ. `isFavorite`).
- Ο γονιός δίνει στο παιδί **μια function** (π.χ. `onToggle`) που το παιδί καλεί όταν πατηθεί κάτι.

```tsx
type MovieRowProps = {
  title: string;
  isFavorite: boolean;
  onToggle: () => void; // function που δεν παίρνει τίποτα και δεν επιστρέφει τίποτα
};

const MovieRow = ({ title, isFavorite, onToggle }: MovieRowProps) => {
  return (
    <div>
      {title}
      <button onClick={onToggle}>{isFavorite ? "❤️" : "🤍"}</button>
    </div>
  );
};
```

```tsx
const MoviePicker = () => {
  const [favorites, setFavorites] = useState<number[]>([]); // ids αγαπημένων

  const toggle = (id: number) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  };

  return (
    <>
      <h2>❤️ Αγαπημένα: {favorites.length}</h2>
      {movies.map((m) => (
        <MovieRow
          key={m.id}
          title={m.title}
          isFavorite={favorites.includes(m.id)}
          onToggle={() => toggle(m.id)}
        />
      ))}
    </>
  );
};
```

### 3. Ονόματα
Σύμβαση: props-functions ξεκινάνε με `on` (`onToggle`, `onDelete`, `onChange`), και οι functions του γονιού με `handle` (`handleDelete`).

### 4. Τύποι για functions
```ts
onToggle: () => void;               // χωρίς ορίσματα
onDelete: (id: number) => void;     // με όρισμα
onRate: (stars: number) => void;
```

### 5. «Υπολογισμένες» τιμές: όχι στο state
Το «πόσα αγαπημένα» **δεν** το βάζεις σε δικό του state. Το υπολογίζεις: `favorites.length`. Κανόνας: αν κάτι μπορεί να υπολογιστεί από υπάρχον state ή props, **δεν** είναι state.

## Άσκηση (40')

Στο `src/lessons/w04d02/`:

1. Ξαναφτιάξε το Movie Picker του Σαββατοκύριακου με το state των αγαπημένων στον γονιό. Το `MovieRow` να μην έχει **κανένα** `useState`.
2. Δείξε στην κορυφή «❤️ Αγαπημένα: Χ».
3. Κάνε το ίδιο για τη βαθμολογία: το `StarRating` να παίρνει `value` και `onChange(stars)` από τον γονιό. Ο γονιός κρατάει `useState<Record<number, number>>({})` (id → αστέρια).
   Υπόδειξη για την αλλαγή: `setRatings((prev) => ({ ...prev, [id]: stars }))`
4. Δείξε στην κορυφή τον μέσο όρο των βαθμολογιών που έχεις δώσει.
5. **Bonus:** checkbox «Μόνο αγαπημένα» που φιλτράρει τη λίστα. Θα χρειαστείς ένα ακόμα state στον γονιό.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 2"`, `git push`.
