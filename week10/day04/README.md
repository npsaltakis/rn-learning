# Εβδ. 10 – Μέρα 4: Debugging με DevTools (και ένα πρώτο test) 🐛

Ο καλός developer δεν γράφει κώδικα χωρίς λάθη, αλλά **βρίσκει γρήγορα** τα λάθη. Σήμερα μαθαίνεις τα εργαλεία.

## Θεωρία (20')

### 1. Τα μηνύματα της app
- **Κόκκινη οθόνη:** σφάλμα που σταμάτησε την app. Διάβασε την **πρώτη γραμμή** (τι) και το αρχείο/γραμμή (πού).
- **Κίτρινο κουτάκι (LogBox):** προειδοποίηση. Η app συνεχίζει, αλλά κάτι δεν είναι σωστό.
- Τα `console.log` εμφανίζονται στο terminal όπου τρέχει το `npx expo start`.

Κάνε το `console.log` πιο χρήσιμο:
```tsx
console.log(movie);                          // ❌ σκέτο object: ποιο είναι αυτό;
console.log("movie στο [id]:", movie);       // ✅ με ετικέτα
console.log({ id, movie, isPending });       // ✅ πολλά μαζί, με τα ονόματά τους
console.warn("Δεν βρέθηκε ταινία", id);      // κίτρινο: για πράγματα που «δεν θα έπρεπε»
console.error("Αποτυχία", error);            // κόκκινο
```
Το κόλπο με τα `{ }` (shorthand της εβδ. 1) τυπώνει `{ id: "42", movie: undefined, isPending: false }`, και βλέπεις αμέσως ποιο λείπει.

Σβήσε τα `console.log` όταν λυθεί το πρόβλημα: γεμίζουν το terminal και φρενάρουν λίγο την app.

### 2. React Native DevTools
Με την app ανοιχτή, πάτα **`j`** στο terminal του Expo. Ανοίγει παράθυρο στον browser με:
- **Console:** τα `console.log`, και μπορείς να γράψεις JavaScript ζωντανά
- **Sources:** βάζεις **breakpoints** (κλικ στον αριθμό γραμμής). Η app σταματάει εκεί και βλέπεις τις τιμές όλων των μεταβλητών
- **Components:** το «δέντρο» των components, με τα props και το state του καθενός
- **Profiler:** ποια components ζωγραφίζονται και πόσο αργούν
- **Network:** οι κλήσεις `fetch` (σε νεότερες εκδόσεις)

Μπορείς επίσης να γράψεις `debugger;` σε μια γραμμή κώδικα: εκεί θα σταματήσει.

#### Breakpoint ή `console.log`;
Το `console.log` σου δείχνει **ό,τι αποφάσισες να τυπώσεις**. Το breakpoint **σταματάει** την app σε μια γραμμή και σου δείχνει **τα πάντα** εκείνη τη στιγμή: όλες τις μεταβλητές, ποια function κάλεσε ποια, και σε αφήνει να προχωράς **γραμμή-γραμμή**.

```tsx
const handleAdd = () => {
  debugger;                              // ← σταματάει εδώ
  const trimmed = title.trim();          // πατάς «Step over» → βλέπεις το trimmed
  if (trimmed.length < 2) return;        // «Step over» → μπήκε στο return; γιατί;
  addMovie({ id: Date.now(), title: trimmed });
};
```
Τα κουμπιά στο Sources:

| Κουμπί | Τι κάνει |
|---|---|
| ▶ Resume | συνέχισε μέχρι το επόμενο breakpoint |
| ↷ Step over | πήγαινε στην επόμενη γραμμή |
| ↓ Step into | μπες μέσα στη function που καλείται |
| ↑ Step out | βγες από την τρέχουσα function |

Κανόνας: για «τι τιμή έχει το Χ;» αρκεί ένα `console.log`. Για «γιατί η ροή πάει από εκεί;», ένα breakpoint σε γλιτώνει από 10 logs.

#### Components tab
Πατάς ένα component στο δέντρο και βλέπεις τα **props** και το **state** του, ζωντανά. Απαντάει γρήγορα σε ερωτήσεις όπως «έφτασε το `onToggle` στο παιδί;» ή «τι έχει τώρα το `favorites`;». Μπορείς και να αλλάξεις μια τιμή state από εκεί, για να δεις τι θα γίνει.

### 3. Μενού developer στο κινητό
Κούνα το κινητό (ή πάτα `m` στο terminal): Reload, ρυθμίσεις, Performance Monitor (FPS, μνήμη).

### 4. Μέθοδος για κάθε bug
1. **Αναπαραγωγή:** βρες τα ακριβή βήματα που το προκαλούν.
2. **Διάβασε** το μήνυμα σφάλματος ολόκληρο. Συχνά λέει ακριβώς τι φταίει.
3. **Απομόνωσε:** `console.log` ή breakpoint πριν και μετά το ύποπτο σημείο. Πού γίνεται «λάθος» η τιμή;
4. **Ψάξε** το μήνυμα στο Google ή ρώτα ένα AI, αλλά **κατάλαβε** τη λύση πριν τη βάλεις.
5. **Διόρθωσε** και ξαναδοκίμασε τα βήματα του 1.

Ένα παράδειγμα από την αρχή ως το τέλος. Πρόβλημα: «η σελίδα λεπτομερειών λέει πάντα "Η ταινία δεν βρέθηκε"».
1. **Αναπαραγωγή:** ανοίγω τη λίστα, πατάω το Rocky → «δεν βρέθηκε». Το ίδιο σε κάθε ταινία.
2. **Μήνυμα:** δεν υπάρχει σφάλμα, απλώς λάθος αποτέλεσμα.
3. **Απομόνωση:**
   ```tsx
   const { id } = useLocalSearchParams<{ id: string }>();
   console.log({ id, ids: movies.map((m) => m.id) });
   // { id: "1", ids: [1, 2, 3] }   ← "1" είναι string, τα ids είναι numbers!
   ```
4. **Κατάλαβε:** το `m.id === id` συγκρίνει `1 === "1"`, που είναι πάντα `false` (εβδ. 7).
5. **Διόρθωσε:** `String(m.id) === id`, και ξαναδοκίμασε όλες τις ταινίες.

Τα περισσότερα bugs είναι μια **τιμή που δεν είναι αυτή που νομίζεις**. Το βήμα 3 είναι να βρεις **ποια** και **πού** χαλάει.

### 5. Συχνά σφάλματα (τα έχεις ήδη συναντήσει!)

| Μήνυμα | Συνήθως σημαίνει |
|---|---|
| `Text strings must be rendered within a <Text>` | κείμενο ή `0` έξω από `<Text>` (θυμάσαι την παγίδα του `&&`;) |
| `undefined is not an object (evaluating 'x.y')` | το `x` είναι `undefined`. Λείπει ένα `?.` ή δεν ήρθαν ακόμα τα δεδομένα |
| `Too many re-renders` | `setState` κατευθείαν μέσα στο component, ή `onPress={f()}` αντί για `onPress={f}` |
| `Each child in a list should have a unique "key"` | λείπει `key` / `keyExtractor` |
| `Invalid hook call` | hook μέσα σε `if`, σε loop, ή έξω από component |
| `Unable to resolve module` | λάθος import ή δεν εγκαταστάθηκε το πακέτο |

### 6. Ένα πρώτο test
Τα tests ελέγχουν **αυτόματα** ότι ο κώδικας δουλεύει. Ο reducer σου είναι ιδανικός για αρχή, γιατί είναι απλή function.
```
npx expo install jest-expo jest @types/jest -- --save-dev
```
Στο `package.json`:
```json
"scripts": { "test": "jest" },
"jest": { "preset": "jest-expo" }
```
`src/todosReducer.test.ts`:
```ts
import { todosReducer } from "./todosReducer";

test("προσθέτει εργασία", () => {
  const state = todosReducer([], { type: "add", text: "Γάλα" });
  expect(state).toHaveLength(1);
  expect(state[0].text).toBe("Γάλα");
  expect(state[0].done).toBe(false);
});

test("εναλλάσσει το done", () => {
  const start = [{ id: "1", text: "Γάλα", done: false }];
  const state = todosReducer(start, { type: "toggle", id: "1" });
  expect(state[0].done).toBe(true);
});
```
```
npm test
```
Για να δοκιμάσεις και components υπάρχει το **React Native Testing Library**. Είναι το επόμενο βήμα μετά το πρόγραμμα.

Διάβασε ένα test σαν πρόταση:
```ts
test("προσθέτει εργασία", () => {              // «ελέγχω ότι: προσθέτει εργασία»
  const state = todosReducer([], { … });       // ΚΑΝΕ κάτι
  expect(state).toHaveLength(1);               // ΠΕΡΙΜΕΝΩ ότι έχει μήκος 1
  expect(state[0].text).toBe("Γάλα");          // ΠΕΡΙΜΕΝΩ ότι το κείμενο είναι «Γάλα»
});
```
Κάθε test έχει τρία κομμάτια: **ετοιμάζω** (αρχικό state), **κάνω** (καλώ τη function), **ελέγχω** (`expect`).

Οι πιο συνηθισμένοι έλεγχοι:

| `expect(x)…` | Περνάει όταν |
|---|---|
| `.toBe(5)` | `x === 5` (για αριθμούς, strings, booleans) |
| `.toEqual({ a: 1 })` | ίδιο **περιεχόμενο** (για objects, πίνακες) |
| `.toHaveLength(3)` | `x.length === 3` |
| `.toContain("Rocky")` | ο πίνακας περιέχει το στοιχείο |
| `.toBeNull()` / `.toBeUndefined()` | `null` / `undefined` |
| `.not.toBe(…)` | το αντίθετο |

⚠️ Για objects και πίνακες χρησιμοποίησε `toEqual`, όχι `toBe`. Το `toBe` ρωτάει «είναι **το ίδιο κουτί**;» (θυμάσαι την εβδ. 4!), οπότε δύο ίδια αλλά ξεχωριστά objects «αποτυγχάνουν».

Τι βλέπεις όταν ένα test αποτύχει:
```
✕ εναλλάσσει το done
  Expected: true
  Received: false
```
Ακριβώς τι περίμενες και τι πήρες. Γι' αυτό τα tests αξίζουν: όταν αύριο αλλάξεις τον reducer, ένα `npm test` σου λέει σε 2 δευτερόλεπτα αν χάλασες κάτι που δούλευε.

## Άσκηση (40')

1. Άνοιξε τα DevTools (`j`) στο `movies-app`. Στο **Components**, βρες μια `MovieCard` και δες τα props της.
2. Βάλε breakpoint μέσα στη function που κάνει toggle στα αγαπημένα. Πάτα την καρδιά και δες τις τιμές.
3. Προκάλεσε επίτηδες 3 σφάλματα από τον πίνακα (π.χ. `onPress={toggle()}`, `{count && ...}` με 0, ένα λάθος import). Διάβασε το μήνυμα, και διόρθωσε.
4. Άνοιξε το Performance Monitor και κάνε γρήγορο scroll σε μια μεγάλη λίστα. Πόσα FPS έχεις;
5. Στο `todo-app`, γράψε 4 tests για τον reducer (`add`, `toggle`, `delete`, `clearDone`) και κάνε τα να περάσουν. ✅
6. **Bonus:** χάλασε επίτηδες τον reducer (π.χ. το `delete` να μη σβήνει) και δες το test να αποτυγχάνει. Αυτή είναι η αξία των tests.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 10 – Μέρα 4"`, `git push`.
