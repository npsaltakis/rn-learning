# Εβδ. 4 – Μέρα 2: Lifting state up

Στο Movie Picker είδες το πρόβλημα: κάθε `LikeButton` έχει κλειδωμένο το state του, οπότε ο γονιός δεν μπορεί να μετρήσει τα αγαπημένα. Η λύση: **ανεβάζεις το state στον γονιό** και το δίνεις στα παιδιά με props.

## Θεωρία (20')

### 0. Το πρόβλημα, ξανά
```tsx
const LikeButton = () => {
  const [liked, setLiked] = useState(false);   // 🔒 ζει ΜΟΝΟ εδώ μέσα
  return <button onClick={() => setLiked(!liked)}>{liked ? "❤️" : "🤍"}</button>;
};

const MoviePicker = () => {
  // ❓ Πόσα LikeButton είναι ❤️; Δεν υπάρχει τρόπος να το ξέρω από εδώ.
  return (
    <>
      <LikeButton />
      <LikeButton />
      <LikeButton />
    </>
  );
};
```
Κάθε component είναι ένα κουτί με τη δική του μνήμη. Ο γονιός **δεν βλέπει** μέσα στα κουτιά των παιδιών, και τα παιδιά δεν βλέπουν το ένα το άλλο.

### 1. Ο κανόνας
Αν δύο components χρειάζονται το **ίδιο** state, αυτό ζει στον **πιο κοντινό κοινό γονιό**.

```
        MoviePicker   ← εδώ ζει το state (ποιες είναι αγαπημένες)
        /    |    \
  MovieRow MovieRow MovieRow   ← παίρνουν props, δεν έχουν δικό τους state
```

Πώς βρίσκεις πού πρέπει να ζει ένα state:
1. Ποια components **διαβάζουν** αυτή την τιμή; (π.χ. ο μετρητής στην κορυφή **και** κάθε ❤️)
2. Ποιος είναι ο πιο κοντινός γονιός που τα «αγκαλιάζει» όλα; (ο `MoviePicker`)
3. Εκεί μπαίνει το `useState`.

### 2. Η συνταγή σε 3 βήματα
1. **Βγάλε** το `useState` από το παιδί.
2. **Βάλ' το** στον γονιό.
3. **Δώσε** στο παιδί με props:
   - την **τιμή** που χρειάζεται για να ζωγραφίσει (π.χ. `isFavorite`),
   - μια **function** για να ειδοποιεί τον γονιό όταν πατηθεί κάτι (π.χ. `onToggle`).

Πριν και μετά για το `LikeButton`:
```tsx
// ΠΡΙΝ: έχει δικό του state
const LikeButton = () => {
  const [liked, setLiked] = useState(false);
  return <button onClick={() => setLiked(!liked)}>{liked ? "❤️" : "🤍"}</button>;
};

// ΜΕΤΑ: δεν έχει state, απλώς δείχνει και ειδοποιεί
type LikeButtonProps = { liked: boolean; onToggle: () => void };

const LikeButton = ({ liked, onToggle }: LikeButtonProps) => {
  return <button onClick={onToggle}>{liked ? "❤️" : "🤍"}</button>;
};
```
Το `LikeButton` έγινε «χαζό» (λέγεται **controlled component**): ό,τι δείχνει το αποφασίζει ο γονιός.

### 3. Τα δεδομένα κατεβαίνουν, τα events ανεβαίνουν
- Ο γονιός δίνει στο παιδί **την τιμή** (π.χ. `isFavorite`).
- Ο γονιός δίνει στο παιδί **μια function** (π.χ. `onToggle`) που το παιδί καλεί όταν πατηθεί κάτι.

```
           MoviePicker
   state: favorites = [2]
        │            ▲
 props: │            │ onToggle()
 isFavorite=true     │ «με πάτησαν!»
        ▼            │
            MovieRow
```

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

Το `toggle` διαβάζεται έτσι: «αν το `id` είναι ήδη στα αγαπημένα, βγάλ' το (`filter`), αλλιώς πρόσθεσέ το (spread)».

### 4. Τι γίνεται βήμα-βήμα σε ένα κλικ
Ας πούμε ότι πατάς το 🤍 του Alien (`id: 2`) και τα αγαπημένα είναι `[1]`:

1. Το `MovieRow` του Alien καλεί `onToggle()`.
2. Το `onToggle` του Alien είναι το `() => toggle(2)`, οπότε τρέχει το `toggle(2)` **στον γονιό**.
3. Το `2` δεν είναι στο `[1]`, άρα `setFavorites([1, 2])`.
4. Ο `MoviePicker` ξαναζωγραφίζεται με `favorites = [1, 2]`:
   - ο τίτλος γράφει «Αγαπημένα: 2»,
   - το Alien παίρνει `isFavorite={true}` και δείχνει ❤️.

Υπάρχει **μία** πηγή αλήθειας (το `favorites`) και όλα τα υπόλοιπα βγαίνουν από αυτήν. Γι' αυτό δεν μπορεί ποτέ ο μετρητής να «ξεσυγχρονιστεί» από τις καρδιές.

### 5. Ποιος ξέρει το `id`;
Υπάρχουν δύο ισότιμοι τρόποι.

**α. Ο γονιός «κλειδώνει» το id** (όπως παραπάνω): το παιδί καλεί `onToggle()` χωρίς τίποτα.
```tsx
<MovieRow onToggle={() => toggle(m.id)} />
// μέσα στο MovieRow:
<button onClick={onToggle}>
```

**β. Το παιδί στέλνει το id**: το παιδί ξέρει την ταινία του και την αναφέρει.
```tsx
<MovieRow movie={m} onToggle={toggle} />
// μέσα στο MovieRow:
<button onClick={() => onToggle(movie.id)}>
```
Διάλεξε όποιον σου φαίνεται πιο καθαρός, αρκεί ο τύπος του prop να ταιριάζει (`() => void` ή `(id: number) => void`).

### 6. Ονόματα
Σύμβαση: props-functions ξεκινάνε με `on` (`onToggle`, `onDelete`, `onChange`), και οι functions του γονιού με `handle` (`handleDelete`).
```tsx
const handleDelete = (id: number) => { ... };   // στον γονιό
<MovieRow onDelete={handleDelete} />            // το prop λέγεται on...
```
Έτσι, διαβάζοντας `onDelete` καταλαβαίνεις αμέσως «αυτό είναι γεγονός, όχι δεδομένα».

### 7. Τύποι για functions
```ts
onToggle: () => void;                     // χωρίς ορίσματα
onDelete: (id: number) => void;           // με όρισμα
onRate: (stars: number) => void;
onRename: (id: number, title: string) => void; // πολλά ορίσματα
onSelect?: (movie: Movie) => void;        // προαιρετικό (το καλείς με onSelect?.(movie))
```
Το `void` σημαίνει «δεν με ενδιαφέρει τι επιστρέφει».

### 8. Πιο σύνθετο state στον γονιό: `Record`
Όταν θες μια τιμή **ανά ταινία** (π.χ. αστέρια), βολεύει ένα object «id → τιμή»:
```tsx
const [ratings, setRatings] = useState<Record<number, number>>({});
// π.χ. { 1: 4, 3: 5 }  → η ταινία 1 έχει 4 αστέρια, η 3 έχει 5

const handleRate = (id: number, stars: number) => {
  setRatings((prev) => ({ ...prev, [id]: stars }));
};

ratings[1];          // 4
ratings[2] ?? 0;     // δεν έχει βαθμολογηθεί → 0
```
- `Record<number, number>` σημαίνει «object με κλειδιά number και τιμές number».
- Το `[id]: stars` (με αγκύλες) σημαίνει «χρησιμοποίησε την **τιμή** της μεταβλητής `id` ως κλειδί». Χωρίς αγκύλες, το κλειδί θα ήταν κυριολεκτικά η λέξη `"id"`.
- Το `({ ... })` χρειάζεται παρενθέσεις, για να καταλάβει η JS ότι επιστρέφεις object και όχι ότι ανοίγεις σώμα function.

Από αυτό βγαίνουν και όλα τα υπολογισμένα:
```tsx
const values = Object.values(ratings);                          // [4, 5]
const average = values.length ? values.reduce((s, v) => s + v, 0) / values.length : 0;
```

### 9. «Υπολογισμένες» τιμές: όχι στο state
Το «πόσα αγαπημένα» **δεν** το βάζεις σε δικό του state. Το υπολογίζεις: `favorites.length`. Κανόνας: αν κάτι μπορεί να υπολογιστεί από υπάρχον state ή props, **δεν** είναι state.

```tsx
// ❌ δύο states που πρέπει να τα κρατάς συγχρονισμένα με το χέρι
const [favorites, setFavorites] = useState<number[]>([]);
const [count, setCount] = useState(0);

// ✅ ένα state, όλα τα άλλα υπολογίζονται σε κάθε render
const [favorites, setFavorites] = useState<number[]>([]);
const count = favorites.length;
const favoriteMovies = movies.filter((m) => favorites.includes(m.id));
```
Με δύο states, αρκεί να ξεχάσεις ένα `setCount` κάπου και ο μετρητής θα λέει ψέματα.

### 10. Πόσο ψηλά;
Ανέβαζε το state **όσο χρειάζεται, όχι παραπάνω**. Αν μόνο ένα component χρειάζεται μια τιμή (π.χ. αν είναι ανοιχτό ένα tooltip), άφησέ τη εκεί. Αν πρέπει να περάσεις props μέσα από 4–5 επίπεδα για να φτάσουν κάπου, αυτό λέγεται **prop drilling**. Τη λύση της, το `useContext`, θα τη δεις την επόμενη εβδομάδα.

## Άσκηση (40')

Στο `src/lessons/w04d02/`:

1. Ξαναφτιάξε το Movie Picker του Σαββατοκύριακου με το state των αγαπημένων στον γονιό. Το `MovieRow` να μην έχει **κανένα** `useState`.
2. Δείξε στην κορυφή «❤️ Αγαπημένα: Χ».
3. Κάνε το ίδιο για τη βαθμολογία: το `StarRating` να παίρνει `value` και `onChange(stars)` από τον γονιό. Ο γονιός κρατάει `useState<Record<number, number>>({})` (id → αστέρια).
   Υπόδειξη για την αλλαγή: `setRatings((prev) => ({ ...prev, [id]: stars }))`
4. Δείξε στην κορυφή τον μέσο όρο των βαθμολογιών που έχεις δώσει.
5. **Bonus:** checkbox «Μόνο αγαπημένα» που φιλτράρει τη λίστα. Θα χρειαστείς ένα ακόμα state στον γονιό.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 2"`, `git push`.
