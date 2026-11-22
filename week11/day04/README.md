# Εβδ. 11 – Μέρα 4: `Map`, `Set`, immutability, deep copy

## Θεωρία (20')

### 1. `Set`: λίστα χωρίς διπλότυπα
```ts
const genres = new Set<string>();
genres.add("drama");
genres.add("action");
genres.add("drama");     // αγνοείται
genres.size;             // 2
genres.has("action");    // true (πολύ γρήγορο)
genres.delete("action");

const unique = [...new Set(["a", "b", "a"])]; // ["a", "b"]
```
💡 Για «είναι αγαπημένο;» σε μεγάλη λίστα, το `set.has(id)` είναι πολύ πιο γρήγορο από το `array.includes(id)`.

### 2. `Map`: λεξικό με οποιοδήποτε κλειδί
```ts
const ratings = new Map<number, number>(); // movieId → αστέρια
ratings.set(1366, 5);
ratings.set(1367, 4);
ratings.get(1366);     // 5
ratings.has(999);      // false
ratings.size;          // 2

for (const [id, stars] of ratings) {
  console.log(id, stars);
}
```
**Map ή object;**
- Object (`Record<string, number>`): για δεδομένα που γίνονται JSON (API, AsyncStorage, state).
- Map: για δομές στη μνήμη με πολλές προσθήκες/αφαιρέσεις, ή κλειδιά που δεν είναι string.

⚠️ Τα `Map`/`Set` **δεν** γίνονται JSON με `JSON.stringify` (βγαίνει `{}`). Μετατροπή: `Object.fromEntries(map)` και `new Map(Object.entries(obj))`.

### 3. Immutability: γιατί το React το απαιτεί
Το React ελέγχει αν άλλαξε κάτι με **σύγκριση αναφοράς** (`===`):
```ts
const a = { title: "Rocky" };
const b = a;           // ΙΔΙΟ object, δύο ονόματα
b.title = "Rambo";
a.title;               // "Rambo" 😱
a === b;               // true, άρα για το React «δεν άλλαξε τίποτα»

const c = { ...a, title: "Creed" }; // ΝΕΟ object
a === c;               // false, άρα το React ξέρει ότι άλλαξε
```

### 4. Η παγίδα: το spread είναι «ρηχό» (shallow)
```ts
const movie = { title: "Rocky", cast: ["Stallone", "Shire"] };
const copy = { ...movie };
copy.cast.push("Weathers");
movie.cast; // ["Stallone", "Shire", "Weathers"] 😱 ο πίνακας είναι ΚΟΙΝΟΣ
```
Σωστά, αντιγράφεις και το εσωτερικό επίπεδο:
```ts
const copy = { ...movie, cast: [...movie.cast, "Weathers"] };
```

### 5. Deep copy
```ts
const deep = structuredClone(movie); // πλήρες, ανεξάρτητο αντίγραφο
```
Χρήσιμο, αλλά στο state συνήθως αρκεί το spread στα επίπεδα που αλλάζεις.

### 6. Ενημέρωση σε βάθος
```ts
const user = { name: "Nick", settings: { theme: "dark", notifications: { daily: true } } };

const updated = {
  ...user,
  settings: {
    ...user.settings,
    notifications: { ...user.settings.notifications, daily: false },
  },
};
```
Γίνεται κουραστικό. Γι' αυτό: κράτα το state **επίπεδο** (flat) όσο μπορείς. Υπάρχει και η βιβλιοθήκη **Immer**, που σε αφήνει να γράφεις «σαν να αλλάζεις» και φτιάχνει αντίγραφο από κάτω. Το Zustand την υποστηρίζει.

### 7. `Object.freeze`
```ts
const config = Object.freeze({ api: "https://..." });
config.api = "x"; // αγνοείται (ή σφάλμα σε strict mode)
```

## Άσκηση (40')

Στο `week11/day04/index.ts`:

1. Από έναν πίνακα 10 ταινιών με `genres: string[]`, βγάλε όλα τα **μοναδικά** είδη με `Set`.
2. Με `Map<string, number>` μέτρα πόσες ταινίες έχει κάθε είδος. Τύπωσέ τα ταξινομημένα από το πιο συχνό.
3. Μετέτρεψε το Map σε object με `Object.fromEntries`, κάνε `JSON.stringify`, και μετά πάλι πίσω σε Map.
4. Αναπαράγαγε την παγίδα του shallow copy με το `cast`. Μετά διόρθωσέ τη με σωστό spread, και ξανά με `structuredClone`.
5. Γράψε `toggleInSet(set, value)` που επιστρέφει **νέο** `Set` (όχι αλλαγμένο το παλιό). Δείξε με `===` ότι είναι διαφορετικό object.
6. **Bonus:** γράψε την ενημέρωση του `user.settings.notifications.daily` της θεωρίας μόνος σου, και επιβεβαίωσε ότι `user.settings !== updated.settings`, αλλά το `user.name` είναι ίδιο.

```
node week11/day04/index.ts
```

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 11 – Μέρα 4"`, `git push`.
