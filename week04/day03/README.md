# Εβδ. 4 – Μέρα 3: Controlled inputs, φόρμες

Πώς διαβάζεις τι γράφει ο χρήστης: αναζήτηση, προσθήκη ταινίας, login.

## Θεωρία (20')

### 1. Controlled input
Η τιμή του input **ζει στο state**. Το input δείχνει το state, και σε κάθε πλήκτρο ενημερώνει το state.

```tsx
const Search = () => {
  const [query, setQuery] = useState("");

  return (
    <>
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Αναζήτηση…"
      />
      <p>Ψάχνεις: {query}</p>
    </>
  );
};
```
- `value={query}`: το input δείχνει ό,τι λέει το state
- `onChange`: σε κάθε πλήκτρο, `e.target.value` είναι το νέο κείμενο

💡 Στο React Native: `<TextInput value={query} onChangeText={setQuery} />`, ακόμα πιο απλό.

### 2. Ζωντανή αναζήτηση
```tsx
const results = movies.filter((m) =>
  m.title.toLowerCase().includes(query.toLowerCase())
);
```
Δεν χρειάζεται state για τα `results`: υπολογίζονται από το `query` (θυμήσου τον κανόνα από χθες).

### 3. Άλλα inputs
```tsx
// αριθμός (το value είναι ΠΑΝΤΑ string, το μετατρέπεις)
<input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} />

// checkbox
<input type="checkbox" checked={watched} onChange={(e) => setWatched(e.target.checked)} />

// select
<select value={genre} onChange={(e) => setGenre(e.target.value)}>
  <option value="drama">Δράμα</option>
  <option value="action">Δράση</option>
</select>
```

### 4. Φόρμα με submit
```tsx
import { useState } from "react";
import type { FormEvent } from "react";

const AddMovie = ({ onAdd }: { onAdd: (title: string) => void }) => {
  const [title, setTitle] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();          // αλλιώς ο browser ξαναφορτώνει τη σελίδα
    if (title.trim() === "") {
      return;                    // μην προσθέτεις κενό
    }
    onAdd(title.trim());
    setTitle("");                // καθάρισμα
  };

  return (
    <form onSubmit={handleSubmit}>
      <input value={title} onChange={(e) => setTitle(e.target.value)} />
      <button type="submit">Προσθήκη</button>
    </form>
  );
};
```
Το `Enter` στο input κάνει κι αυτό submit.

### 5. Πολλά πεδία σε ένα object
```tsx
const [form, setForm] = useState({ title: "", year: 2026 });

<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
```

### 6. Validation
```tsx
const error = title.length > 0 && title.length < 2 ? "Τουλάχιστον 2 χαρακτήρες" : null;
<button disabled={!!error || title === ""}>Προσθήκη</button>
{error && <p style={{ color: "red" }}>{error}</p>}
```

## Άσκηση (40')

Στο `src/lessons/w04d03/`:

1. Πάρε το `WatchList` της Δευτέρας και πρόσθεσε πάνω του φόρμα «Νέα ταινία» με πεδία: τίτλος (text), χρονιά (number), είδος (select).
2. Με το submit, η ταινία μπαίνει στη λίστα και η φόρμα καθαρίζει.
3. Validation: τίτλος τουλάχιστον 2 χαρακτήρες, χρονιά από 1900 μέχρι την τρέχουσα. Το κουμπί είναι `disabled` όσο υπάρχει λάθος, και το μήνυμα δείχνεται με κόκκινο.
4. Πρόσθεσε πεδίο αναζήτησης πάνω από τη λίστα, που φιλτράρει ζωντανά.
5. Αν η αναζήτηση δεν βρίσκει τίποτα: «Δεν βρέθηκε "xyz"».
6. **Bonus:** checkbox «Κρύψε όσες είδα».

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 3"`, `git push`.
