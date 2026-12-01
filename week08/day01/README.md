# Εβδ. 8 – Μέρα 1: AsyncStorage

Το Todo σου χάνει τα πάντα όταν κλείνει η app. Στον browser είχες `localStorage`. Στο κινητό έχεις το **AsyncStorage**: την ίδια ιδέα, αλλά **ασύγχρονη** (με `await`).

## Θεωρία (20')

### 1. Εγκατάσταση
```
npx expo install @react-native-async-storage/async-storage
```

### 2. Τα βασικά
```tsx
import AsyncStorage from "@react-native-async-storage/async-storage";

await AsyncStorage.setItem("name", "Nick");      // αποθήκευση (μόνο strings)
const name = await AsyncStorage.getItem("name"); // ανάγνωση → string | null
await AsyncStorage.removeItem("name");           // διαγραφή
```

| `localStorage` (web) | `AsyncStorage` (RN) |
|---|---|
| `localStorage.setItem(k, v)` | `await AsyncStorage.setItem(k, v)` |
| `localStorage.getItem(k)` | `await AsyncStorage.getItem(k)` |
| σύγχρονο | **ασύγχρονο**, θέλει `await` |

Τι σημαίνει «ασύγχρονο» εδώ: η αποθήκευση γίνεται στη μνήμη του κινητού (σε αρχείο), και αυτό παίρνει λίγο χρόνο. Αντί να «παγώσει» η app μέχρι να τελειώσει, το `getItem` επιστρέφει **Promise** (εβδ. 1), δηλαδή «υπόσχεση ότι θα σου φέρω την τιμή». Με `await` περιμένεις την απάντηση.

```tsx
const name = AsyncStorage.getItem("name");        // ❌ name είναι Promise, όχι το κείμενο
const name = await AsyncStorage.getItem("name");  // ✅ "Nick" ή null
```
Το `await` δουλεύει μόνο μέσα σε `async` function, άρα:
```tsx
const handleSave = async () => {
  await AsyncStorage.setItem("name", name);
  Alert.alert("Αποθηκεύτηκε!");
};

<AppButton title="Αποθήκευση" onPress={handleSave} />
```

Τα δεδομένα μένουν όταν κλείνεις την app και όταν κάνεις επανεκκίνηση στο κινητό. Σβήνουν μόνο αν απεγκαταστήσεις την app ή καθαρίσεις τα δεδομένα της.

#### Το `null`
Το `getItem` επιστρέφει `null` όταν **δεν υπάρχει** τέτοιο κλειδί (π.χ. την πρώτη φορά που ανοίγει η app). Πάντα το χειρίζεσαι:
```tsx
const name = (await AsyncStorage.getItem("name")) ?? "Επισκέπτης";
```

### 3. Objects και πίνακες
Μόνο strings, οπότε `JSON` όπως στο web:
```tsx
await AsyncStorage.setItem("todos", JSON.stringify(todos));

const raw = await AsyncStorage.getItem("todos");
const todos: Todo[] = raw ? JSON.parse(raw) : [];
```
Τι γράφεται στ' αλήθεια:
```
todos = [{ id: "a", text: "Γάλα", done: false }]
           ↓ JSON.stringify
"[{\"id\":\"a\",\"text\":\"Γάλα\",\"done\":false}]"   ← αυτό το κείμενο σώζεται
           ↓ JSON.parse (στην ανάγνωση)
[{ id: "a", text: "Γάλα", done: false }]
```
⚠️ Το JSON δεν κρατάει τα πάντα: ένα `Date` γίνεται string, ένα `Set`/`Map` γίνεται `{}`, οι functions χάνονται. Σώζε απλά δεδομένα (strings, numbers, booleans, πίνακες, objects).

Αν το αποθηκευμένο κείμενο είναι χαλασμένο (π.χ. από παλιά έκδοση της app), το `JSON.parse` πετάει σφάλμα. Για ασφάλεια:
```tsx
const loadTodos = async (): Promise<Todo[]> => {
  try {
    const raw = await AsyncStorage.getItem("todos");
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];   // κάτι πήγε στραβά: ξεκίνα με άδεια λίστα
  }
};
```

### 4. Φόρτωση στην αρχή, αποθήκευση σε κάθε αλλαγή
```tsx
const [todos, setTodos] = useState<Todo[]>([]);
const [loaded, setLoaded] = useState(false);

// 1. φόρτωση μία φορά
useEffect(() => {
  const load = async () => {
    const raw = await AsyncStorage.getItem("todos");
    if (raw) setTodos(JSON.parse(raw));
    setLoaded(true);
  };
  load();
}, []);

// 2. αποθήκευση όταν αλλάζουν (ΜΟΝΟ αφού φορτώσουν)
useEffect(() => {
  if (!loaded) return;
  AsyncStorage.setItem("todos", JSON.stringify(todos));
}, [todos, loaded]);
```
⚠️ Χωρίς το `loaded`, το δεύτερο effect τρέχει **πριν** τελειώσει η φόρτωση και σώζει τον άδειο πίνακα πάνω από τα δεδομένα σου.

Γιατί γίνεται αυτό, στον χρόνο:
```
χωρίς loaded:
render 1: todos = []
effect 1: ξεκινάει getItem…            (περιμένει τη μνήμη)
effect 2: setItem("todos", "[]")  ❌   ← έσβησε τα σωσμένα!
… getItem επιστρέφει "[]" (αυτό που μόλις γράψαμε) → η λίστα μένει άδεια

με loaded:
render 1: todos = [], loaded = false
effect 1: ξεκινάει getItem…
effect 2: loaded = false → return, δεν σώζει τίποτα ✅
… getItem επιστρέφει τα σωσμένα → setTodos([...]), setLoaded(true)
render 2: todos = [...], loaded = true
effect 2: σώζει (τα ίδια, ακίνδυνο) ✅
```
Με το `loaded` μπορείς να δείξεις και κάτι όσο φορτώνει:
```tsx
if (!loaded) return <ActivityIndicator style={{ flex: 1 }} />;
```
Συνήθως διαρκεί κλάσματα του δευτερολέπτου, αλλά έτσι ο χρήστης δεν βλέπει για μια στιγμή «Καμία εργασία» πριν εμφανιστούν οι δικές του.

#### Ως custom hook
Είναι ακριβώς ο κώδικας του `useLocalStorage` της εβδ. 5, ασύγχρονος:
```tsx
export const useStoredState = <T,>(key: string, initial: T) => {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(key).then((raw) => {
      if (raw) setValue(JSON.parse(raw));
      setLoaded(true);
    });
  }, [key]);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(key, JSON.stringify(value));
  }, [key, value, loaded]);

  return [value, setValue, loaded] as const;
};

// χρήση
const [todos, setTodos, loaded] = useStoredState<Todo[]>("todos", []);
```
Το `.then(...)` είναι ο άλλος τρόπος να περιμένεις ένα Promise, χωρίς `async`/`await`. Κάνει το ίδιο.

### 5. Με `useReducer`
Ίδια ιδέα. Πρόσθεσε ένα action `{ type: "load"; todos: Todo[] }` και κάνε `dispatch` όταν φορτώσουν.

```tsx
// στον reducer
case "load":
  return action.todos;      // αντικαθιστά όλη τη λίστα με τα σωσμένα

// στο component
useEffect(() => {
  loadTodos().then((todos) => {
    dispatch({ type: "load", todos });
    setLoaded(true);
  });
}, []);
```
Στο `useReducer` της εβδ. 5 είχες βάλει την ανάγνωση στο τρίτο όρισμα. Εδώ **δεν** γίνεται: το τρίτο όρισμα πρέπει να επιστρέψει την τιμή **αμέσως**, ενώ το `AsyncStorage` χρειάζεται `await`.

### 6. Τι **δεν** βάζεις στο AsyncStorage
- **Κωδικούς και tokens**: δεν είναι κρυπτογραφημένο. Για αυτά υπάρχει το `expo-secure-store` (θα το δούμε στο Supabase).
- Μεγάλα δεδομένα (χιλιάδες εγγραφές): γι' αυτά υπάρχει το `expo-sqlite`.

### 7. Debug: καθάρισμα
```tsx
await AsyncStorage.clear(); // σβήνει ΤΑ ΠΑΝΤΑ
```
Βολεύει ένα κρυφό κουμπί «Reset» όσο δοκιμάζεις, για να δεις την app όπως την πρώτη φορά. Μην το αφήσεις στην τελική έκδοση.

Για να δεις τι έχει σωθεί:
```tsx
const keys = await AsyncStorage.getAllKeys();          // ["todos", "name", …]
const pairs = await AsyncStorage.multiGet(keys);       // [["todos", "[…]"], ["name", "Nick"]]
console.log(pairs);
```

### 8. Συνηθισμένα λάθη

| ❌ Λάθος | Τι γίνεται | ✅ Σωστό |
|---|---|---|
| χωρίς `await` | παίρνεις Promise αντί για τιμή | `await AsyncStorage.getItem(…)` |
| `setItem("todos", todos)` | σφάλμα: θέλει string | `JSON.stringify(todos)` |
| δεν ελέγχεις για `null` | `JSON.parse(null)` → `null`, σκάει στο `.map` | `raw ? JSON.parse(raw) : []` |
| σώζεις πριν φορτώσεις | σβήνονται τα δεδομένα | σημαία `loaded` |
| `npm install` αντί για `npx expo install` | πιθανή λάθος έκδοση | `npx expo install …` |
| token/κωδικός στο AsyncStorage | αποθηκεύεται ακρυπτογράφητο | `expo-secure-store` |

## Άσκηση (40')

Στο `projects/todo-app`:

1. Εγκατάστησε το AsyncStorage.
2. Στο `TodosContext`: φόρτωση των todos όταν ανοίγει η app, αποθήκευση σε κάθε αλλαγή, με τη σημαία `loaded`.
3. Όσο φορτώνει, δείξε `<ActivityIndicator size="large" />` (από το `react-native`).
4. Δοκίμασε: πρόσθεσε εργασίες, **κλείσε εντελώς** το Expo Go (όχι απλώς background) και άνοιξέ το ξανά.
5. Βγάλε προσωρινά τον έλεγχο `loaded` και κάνε το ίδιο τεστ. Τι γίνεται; (Μετά ξαναβάλ' τον!)
6. **Bonus:** φτιάξε ένα generic hook `usePersistentState<T>(key, initial)` που επιστρέφει `[value, setValue, loaded]`, το αντίστοιχο του `useLocalStorage` της εβδ. 5. Χρησιμοποίησέ το για μια ρύθμιση «Σκούρο θέμα» στο Προφίλ του `rn-lab`.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 8 – Μέρα 1"`, `git push`.
