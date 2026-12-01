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

Γιατί πιο γρήγορο: το `includes` ψάχνει **ένα-ένα** τα στοιχεία από την αρχή, μέχρι να βρει το σωστό. Με 10.000 αγαπημένα, μπορεί να κάνει 10.000 συγκρίσεις. Το `Set` είναι σαν **ευρετήριο** βιβλίου: πάει κατευθείαν στη σωστή σελίδα, όσο μεγάλο κι αν είναι.

| | πίνακας `[]` | `Set` |
|---|---|---|
| διπλά | επιτρέπονται | όχι |
| σειρά | ναι, με δείκτες `[0]` | σειρά εισαγωγής, χωρίς δείκτες |
| «υπάρχει;» | `includes`: αργό σε μεγάλες λίστες | `has`: γρήγορο πάντα |
| `map`, `filter` | ναι | όχι (πρώτα `[...set]`) |

Μοτίβο που θα χρησιμοποιείς: σε ένα render με πολλές κάρτες, φτιάξε **μία** φορά ένα `Set` και ρώτα το για κάθε κάρτα:
```tsx
const favIds = useFavorites((s) => s.ids);          // πίνακας (γίνεται JSON, εβδ. 8)
const favSet = new Set(favIds);                     // μία φορά ανά render
movies.map((m) => <MovieCard key={m.id} movie={m} isFav={favSet.has(m.id)} />);
```
Το state μένει πίνακας (για να σώζεται), και το `Set` είναι βοηθητικό, μόνο για γρήγορο έλεγχο.

Πράξεις συνόλων, με λίγες γραμμές:
```ts
const mine = new Set([1, 2, 3]);
const yours = new Set([2, 3, 4]);

const both = [...mine].filter((x) => yours.has(x));       // [2, 3]   κοινά
const onlyMine = [...mine].filter((x) => !yours.has(x));  // [1]      μόνο δικά μου
const all = new Set([...mine, ...yours]);                 // {1,2,3,4} όλα
```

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

```ts
const m = new Map([[1366, 5], [1367, 4]]);
JSON.stringify(m);                          // "{}" 😱 χάθηκαν όλα
JSON.stringify(Object.fromEntries(m));      // '{"1366":5,"1367":4}' ✅
JSON.stringify([...m]);                     // '[[1366,5],[1367,4]]' ✅ (κρατάει και τα number κλειδιά)

const back = new Map(JSON.parse('[[1366,5],[1367,4]]'));   // πίσω σε Map
```
Πρόσεξε: στο object τα κλειδιά γίνονται **strings** (`"1366"`). Στο Map μένουν ό,τι ήταν (`1366`).

Ένα συχνό μοτίβο με `Map`: **ομαδοποίηση** (π.χ. ταινίες ανά είδος):
```ts
const byGenre = new Map<string, Movie[]>();
for (const m of movies) {
  const list = byGenre.get(m.genre) ?? [];
  list.push(m);
  byGenre.set(m.genre, list);
}
byGenre.get("Sci-Fi");   // [Interstellar, Inception, The Matrix]
```
Είναι κάτι που θα έκανες με `reduce` σε object. Με `Map` διαβάζεται πιο εύκολα, και τα `get`/`set`/`has` έχουν σαφή ονόματα.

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
Τι κάνει το `===` σε objects: **δεν** συγκρίνει το περιεχόμενο. Ρωτάει «είναι **το ίδιο** object στη μνήμη;»:
```ts
{ title: "Rocky" } === { title: "Rocky" };   // false: δύο διαφορετικά objects, ίδιο περιεχόμενο
const x = { title: "Rocky" };
x === x;                                     // true: το ίδιο
```
Φαντάσου ότι οι μεταβλητές δεν «περιέχουν» objects: κρατάνε μια **διεύθυνση** (σαν ταχυδρομική) προς το object. Το `const b = a` αντιγράφει **τη διεύθυνση**, όχι το σπίτι. Άρα και οι δύο δείχνουν στο ίδιο σπίτι, και αν βάψεις τον τοίχο μέσω του `b`, τον βλέπεις βαμμένο και μέσω του `a`.

Οι **αριθμοί**, τα **strings** και τα **booleans** δεν έχουν αυτό το θέμα: αντιγράφονται κανονικά.
```ts
let n = 5;
let m = n;
m = 10;
n;   // 5 ✅
```

Γιατί το React συγκρίνει με `===` και όχι το περιεχόμενο: είναι **ακαριαίο**. Μια σύγκριση περιεχομένου σε ένα μεγάλο state θα έπρεπε να ελέγξει κάθε πεδίο, σε κάθε render. Γι' αυτό η συμφωνία είναι: «αν άλλαξες κάτι, δώσε μου **νέο** object».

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
Γιατί έγινε αυτό:
```
movie ──▶ { title: "Rocky", cast: ──┐ }
                                    ├──▶ ["Stallone", "Shire"]   ← ΕΝΑΣ πίνακας
copy  ──▶ { title: "Rocky", cast: ──┘ }
```
Το spread αντέγραψε τα **πεδία** του `movie`. Το πεδίο `cast` όμως κρατάει μια **διεύθυνση** προς πίνακα, και αντιγράφηκε η διεύθυνση. Δύο objects, **ένας** κοινός πίνακας.

Κανόνας: **για κάθε επίπεδο που αλλάζεις, κάνε spread σε αυτό το επίπεδο**. Τα επίπεδα που δεν αλλάζεις μπορούν να μένουν κοινά, και αυτό είναι μάλιστα καλό (λιγότερη μνήμη).

### 5. Deep copy
```ts
const deep = structuredClone(movie); // πλήρες, ανεξάρτητο αντίγραφο
```
Χρήσιμο, αλλά στο state συνήθως αρκεί το spread στα επίπεδα που αλλάζεις.

| Τρόπος | Τι αντιγράφει | Πότε |
|---|---|---|
| `b = a` | τίποτα: ίδιο object | ποτέ για αλλαγές |
| `{ ...a }` / `[...a]` | μόνο το 1ο επίπεδο | state (με spread σε όσα επίπεδα αλλάζεις) |
| `structuredClone(a)` | όλα τα επίπεδα | «θέλω ένα εντελώς ανεξάρτητο αντίγραφο» |
| `JSON.parse(JSON.stringify(a))` | όλα, αλλά χάνει `Date`, `Map`, functions | παλιός τρόπος, προτίμα `structuredClone` |

⚠️ Το `structuredClone` σε κάθε αλλαγή state είναι κακή ιδέα: φτιάχνει **νέα** objects παντού, οπότε το React (και ο selector του Zustand) νομίζει ότι άλλαξαν και όσα **δεν** άλλαξαν, και ξαναζωγραφίζει τα πάντα.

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
Και το `freeze` είναι **ρηχό**: «παγώνει» μόνο το πρώτο επίπεδο. Στην TS το ίδιο αποτέλεσμα (μόνο στον έλεγχο) το παίρνεις με `as const` (εβδ. 12):
```ts
const GENRES = ["drama", "action", "comedy"] as const;
GENRES.push("horror");   // ❌ η TS: readonly
```

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| `const copy = state; copy.x = 1` | αλλάζει και το state, το React δεν το βλέπει | `{ ...state, x: 1 }` |
| spread μόνο στο εξωτερικό επίπεδο | ο εσωτερικός πίνακας είναι κοινός | spread σε κάθε επίπεδο που αλλάζεις |
| `Set`/`Map` σε AsyncStorage / persist | σώζεται `{}` | πίνακας, και μετατροπή στη χρήση |
| `set.map(…)` | δεν υπάρχει | `[...set].map(…)` |
| `{a:1} === {a:1}` για σύγκριση περιεχομένου | πάντα `false` | σύγκρινε τα πεδία |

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
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 11 – Μέρα 4"`, `git push`.
