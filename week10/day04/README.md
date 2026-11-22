# Εβδ. 10 – Μέρα 4: Debugging με DevTools (και ένα πρώτο test) 🐛

Ο καλός developer δεν γράφει κώδικα χωρίς λάθη, αλλά **βρίσκει γρήγορα** τα λάθη. Σήμερα μαθαίνεις τα εργαλεία.

## Θεωρία (20')

### 1. Τα μηνύματα της app
- **Κόκκινη οθόνη:** σφάλμα που σταμάτησε την app. Διάβασε την **πρώτη γραμμή** (τι) και το αρχείο/γραμμή (πού).
- **Κίτρινο κουτάκι (LogBox):** προειδοποίηση. Η app συνεχίζει, αλλά κάτι δεν είναι σωστό.
- Τα `console.log` εμφανίζονται στο terminal όπου τρέχει το `npx expo start`.

### 2. React Native DevTools
Με την app ανοιχτή, πάτα **`j`** στο terminal του Expo. Ανοίγει παράθυρο στον browser με:
- **Console:** τα `console.log`, και μπορείς να γράψεις JavaScript ζωντανά
- **Sources:** βάζεις **breakpoints** (κλικ στον αριθμό γραμμής). Η app σταματάει εκεί και βλέπεις τις τιμές όλων των μεταβλητών
- **Components:** το «δέντρο» των components, με τα props και το state του καθενός
- **Profiler:** ποια components ζωγραφίζονται και πόσο αργούν
- **Network:** οι κλήσεις `fetch` (σε νεότερες εκδόσεις)

Μπορείς επίσης να γράψεις `debugger;` σε μια γραμμή κώδικα: εκεί θα σταματήσει.

### 3. Μενού developer στο κινητό
Κούνα το κινητό (ή πάτα `m` στο terminal): Reload, ρυθμίσεις, Performance Monitor (FPS, μνήμη).

### 4. Μέθοδος για κάθε bug
1. **Αναπαραγωγή:** βρες τα ακριβή βήματα που το προκαλούν.
2. **Διάβασε** το μήνυμα σφάλματος ολόκληρο. Συχνά λέει ακριβώς τι φταίει.
3. **Απομόνωσε:** `console.log` ή breakpoint πριν και μετά το ύποπτο σημείο. Πού γίνεται «λάθος» η τιμή;
4. **Ψάξε** το μήνυμα στο Google ή ρώτα ένα AI, αλλά **κατάλαβε** τη λύση πριν τη βάλεις.
5. **Διόρθωσε** και ξαναδοκίμασε τα βήματα του 1.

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

## Άσκηση (40')

1. Άνοιξε τα DevTools (`j`) στο `movies-app`. Στο **Components**, βρες μια `MovieCard` και δες τα props της.
2. Βάλε breakpoint μέσα στη function που κάνει toggle στα αγαπημένα. Πάτα την καρδιά και δες τις τιμές.
3. Προκάλεσε επίτηδες 3 σφάλματα από τον πίνακα (π.χ. `onPress={toggle()}`, `{count && ...}` με 0, ένα λάθος import). Διάβασε το μήνυμα, και διόρθωσε.
4. Άνοιξε το Performance Monitor και κάνε γρήγορο scroll σε μια μεγάλη λίστα. Πόσα FPS έχεις;
5. Στο `todo-app`, γράψε 4 tests για τον reducer (`add`, `toggle`, `delete`, `clearDone`) και κάνε τα να περάσουν. ✅
6. **Bonus:** χάλασε επίτηδες τον reducer (π.χ. το `delete` να μη σβήνει) και δες το test να αποτυγχάνει. Αυτή είναι η αξία των tests.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 10 – Μέρα 4"`, `git push`.
