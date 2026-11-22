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

### 3. Objects και πίνακες
Μόνο strings, οπότε `JSON` όπως στο web:
```tsx
await AsyncStorage.setItem("todos", JSON.stringify(todos));

const raw = await AsyncStorage.getItem("todos");
const todos: Todo[] = raw ? JSON.parse(raw) : [];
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

### 5. Με `useReducer`
Ίδια ιδέα. Πρόσθεσε ένα action `{ type: "load"; todos: Todo[] }` και κάνε `dispatch` όταν φορτώσουν.

### 6. Τι **δεν** βάζεις στο AsyncStorage
- **Κωδικούς και tokens**: δεν είναι κρυπτογραφημένο. Για αυτά υπάρχει το `expo-secure-store` (θα το δούμε στο Supabase).
- Μεγάλα δεδομένα (χιλιάδες εγγραφές): γι' αυτά υπάρχει το `expo-sqlite`.

### 7. Debug: καθάρισμα
```tsx
await AsyncStorage.clear(); // σβήνει ΤΑ ΠΑΝΤΑ
```

## Άσκηση (40')

Στο `projects/todo-app`:

1. Εγκατάστησε το AsyncStorage.
2. Στο `TodosContext`: φόρτωση των todos όταν ανοίγει η app, αποθήκευση σε κάθε αλλαγή, με τη σημαία `loaded`.
3. Όσο φορτώνει, δείξε `<ActivityIndicator size="large" />` (από το `react-native`).
4. Δοκίμασε: πρόσθεσε εργασίες, **κλείσε εντελώς** το Expo Go (όχι απλώς background) και άνοιξέ το ξανά.
5. Βγάλε προσωρινά τον έλεγχο `loaded` και κάνε το ίδιο τεστ. Τι γίνεται; (Μετά ξαναβάλ' τον!)
6. **Bonus:** φτιάξε ένα generic hook `usePersistentState<T>(key, initial)` που επιστρέφει `[value, setValue, loaded]`, το αντίστοιχο του `useLocalStorage` της εβδ. 5. Χρησιμοποίησέ το για μια ρύθμιση «Σκούρο θέμα» στο Προφίλ του `rn-lab`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 8 – Μέρα 1"`, `git push`.
