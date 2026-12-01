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

#### Ο κύκλος, βήμα-βήμα
Το state είναι `"ro"` και πατάς `c`:
1. Ο browser λέει «πατήθηκε `c`» και καλεί το `onChange`.
2. Το `e.target.value` είναι `"roc"`, δηλαδή αυτό που **θα** έγραφε το input.
3. `setQuery("roc")` → το React ξαναζωγραφίζει.
4. Το `value={query}` είναι πλέον `"roc"` και αυτό δείχνει το input.

```
πλήκτρο → onChange → setQuery → render → value={query} → οθόνη
   ▲                                                       │
   └───────────────────── επόμενο πλήκτρο ─────────────────┘
```
Το input δεν «θυμάται» τίποτα μόνο του: **ό,τι λέει το state, αυτό δείχνει**.

#### Γιατί να το κάνω έτσι;
Επειδή η τιμή είναι στο state, μπορείς να την **χρησιμοποιήσεις** οπουδήποτε στο component:
```tsx
<p>Έγραψες {query.length} χαρακτήρες</p>
<button disabled={query === ""}>Ψάξε</button>
<button onClick={() => setQuery("")}>✕ Καθάρισε</button>   // αδειάζει και το input!
<input value={query.toUpperCase()} onChange={(e) => setQuery(e.target.value)} /> // πάντα κεφαλαία
```

#### Το `e` (event)
Το `e` είναι ένα object που περιγράφει τι έγινε. Το `e.target` είναι **το ίδιο το input**, οπότε:
- `e.target.value` → το κείμενο (πάντα `string`)
- `e.target.checked` → για checkbox (`boolean`)

Αν γράψεις τον handler χωριστά, η TS θέλει τον τύπο του event:
```tsx
import type { ChangeEvent } from "react";

const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
  setQuery(e.target.value);
};

<input value={query} onChange={handleChange} />
```
Όταν τον γράφεις inline (`onChange={(e) => ...}`), η TS τον μαντεύει μόνη της.

#### ⚠️ `value` χωρίς `onChange`
```tsx
<input value={query} />   // ❌ δεν γράφει τίποτα!
```
Αφού η οθόνη δείχνει πάντα το state και κανείς δεν αλλάζει το state, το input είναι «κολλημένο». Το React βγάζει και προειδοποίηση στο Console.

### 2. Ζωντανή αναζήτηση
```tsx
const results = movies.filter((m) =>
  m.title.toLowerCase().includes(query.toLowerCase())
);
```
Δεν χρειάζεται state για τα `results`: υπολογίζονται από το `query` (θυμήσου τον κανόνα από χθες).

- Το `toLowerCase()` και στα δύο κάνει την αναζήτηση να αγνοεί κεφαλαία/πεζά: το «ROC» βρίσκει το «Rocky».
- Με άδειο `query`, το `includes("")` είναι πάντα `true`, άρα δείχνει όλες. Βολικό!

```tsx
return (
  <>
    <input value={query} onChange={(e) => setQuery(e.target.value)} />
    {results.length === 0 ? (
      <p>Δεν βρέθηκε "{query}"</p>
    ) : (
      results.map((m) => <p key={m.id}>{m.title}</p>)
    )}
  </>
);
```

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

Και μερικά ακόμα:
```tsx
// πολλές γραμμές κειμένου
<textarea value={notes} onChange={(e) => setNotes(e.target.value)} />

// radio: ένα state, πολλά κουμπιά
<label>
  <input type="radio" checked={size === "S"} onChange={() => setSize("S")} /> Μικρό
</label>
<label>
  <input type="radio" checked={size === "L"} onChange={() => setSize("L")} /> Μεγάλο
</label>
```

Τι «διαβάζεις» σε κάθε είδος:

| Input | Δείχνει με | Διαβάζεις από |
|---|---|---|
| text, textarea, select | `value` | `e.target.value` (string) |
| number | `value` | `Number(e.target.value)` |
| checkbox | `checked` | `e.target.checked` (boolean) |
| radio | `checked={x === "..."}` | ξέρεις ήδη ποιο πατήθηκε |

💡 Ένα `<label>` γύρω από το input κάνει και το κείμενο πατήσιμο. Είναι πιο εύκολο στο κλικ και καλύτερο για accessibility.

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

Τι γίνεται όταν πατάς «Προσθήκη»:
1. Ο browser «υποβάλλει» τη φόρμα και καλεί το `onSubmit`.
2. Το `e.preventDefault()` σταματάει την παλιά συμπεριφορά του browser (να στείλει τη φόρμα και να ξαναφορτώσει τη σελίδα, χάνοντας όλο το state).
3. Το `trim()` κόβει κενά στην αρχή και στο τέλος, για να μην περνάει το «   ».
4. Το `onAdd` στέλνει τον τίτλο **στον γονιό**, που έχει τη λίστα (lifting state up, από χθες).
5. Το `setTitle("")` αδειάζει το input για την επόμενη ταινία.

Στον γονιό:
```tsx
const handleAdd = (title: string) => {
  setMovies((prev) => [...prev, { id: Date.now(), title, watched: false }]);
};

<AddMovie onAdd={handleAdd} />
```

### 5. Πολλά πεδία σε ένα object
```tsx
const [form, setForm] = useState({ title: "", year: 2026 });

<input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
<input type="number" value={form.year} onChange={(e) => setForm({ ...form, year: Number(e.target.value) })} />
```
Είναι ακριβώς το spread της Μέρας 1: αντίγραψε όλη τη φόρμα και άλλαξε **ένα** πεδίο.

Με πολλά πεδία, ένας handler για όλα, με τη βοήθεια του `name`:
```tsx
const [form, setForm] = useState({ title: "", director: "", genre: "drama" });

const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
  const { name, value } = e.target;
  setForm((prev) => ({ ...prev, [name]: value }));   // [name]: το κλειδί είναι η ΤΙΜΗ του name
};

<input name="title" value={form.title} onChange={handleChange} />
<input name="director" value={form.director} onChange={handleChange} />
<select name="genre" value={form.genre} onChange={handleChange}>…</select>
```
Το `name` κάθε input πρέπει να είναι **ίδιο** με το όνομα του πεδίου στο state.

Για να καθαρίσεις τη φόρμα, κράτα τις αρχικές τιμές σε σταθερά:
```tsx
const emptyForm = { title: "", director: "", genre: "drama" };
const [form, setForm] = useState(emptyForm);
// μετά το submit:
setForm(emptyForm);
```

### 6. Validation
```tsx
const error = title.length > 0 && title.length < 2 ? "Τουλάχιστον 2 χαρακτήρες" : null;
<button disabled={!!error || title === ""}>Προσθήκη</button>
{error && <p style={{ color: "red" }}>{error}</p>}
```
- Το `error` είναι **υπολογισμένη τιμή**, όχι state: βγαίνει από το `title` σε κάθε render.
- Το `title.length > 0 &&` σημαίνει «μη φωνάζεις πριν αρχίσει να γράφει».
- Το `!!error` μετατρέπει το string/`null` σε `true`/`false`.

Με πολλούς κανόνες, μια μικρή function που επιστρέφει το πρώτο λάθος:
```tsx
const currentYear = new Date().getFullYear();

const validate = (form: { title: string; year: number }) => {
  if (form.title.trim().length < 2) return "Ο τίτλος θέλει τουλάχιστον 2 χαρακτήρες";
  if (form.year < 1900 || form.year > currentYear) return `Χρονιά από 1900 έως ${currentYear}`;
  return null;   // όλα καλά
};

const error = validate(form);
```

### 7. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `value={x}` χωρίς `onChange` | το input δεν γράφει | πρόσθεσε `onChange` |
| checkbox με `value` | δεν τσεκάρεται | `checked` + `e.target.checked` |
| `setYear(e.target.value)` σε number | το year γίνεται string | `Number(e.target.value)` |
| ξεχνάς `e.preventDefault()` | η σελίδα ξαναφορτώνει | πρώτη γραμμή του `handleSubmit` |
| `onClick` στο κουμπί αντί για `onSubmit` στη φόρμα | δεν δουλεύει το Enter | `onSubmit` στο `<form>` |
| `results` σε state + `useEffect` | περιττός κώδικας | υπολογισμός από το `query` |

## Άσκηση (40')

Στο `src/lessons/w04d03/`:

1. Πάρε το `WatchList` της Δευτέρας και πρόσθεσε πάνω του φόρμα «Νέα ταινία» με πεδία: τίτλος (text), χρονιά (number), είδος (select).
2. Με το submit, η ταινία μπαίνει στη λίστα και η φόρμα καθαρίζει.
3. Validation: τίτλος τουλάχιστον 2 χαρακτήρες, χρονιά από 1900 μέχρι την τρέχουσα. Το κουμπί είναι `disabled` όσο υπάρχει λάθος, και το μήνυμα δείχνεται με κόκκινο.
4. Πρόσθεσε πεδίο αναζήτησης πάνω από τη λίστα, που φιλτράρει ζωντανά.
5. Αν η αναζήτηση δεν βρίσκει τίποτα: «Δεν βρέθηκε "xyz"».
6. **Bonus:** checkbox «Κρύψε όσες είδα».

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 4 – Μέρα 3"`, `git push`.
