# Εβδ. 5 – Μέρα 4: `useReducer`

Όταν ένα component έχει **πολλές** ενέργειες πάνω στο ίδιο state (προσθήκη, διαγραφή, αλλαγή, φίλτρο, καθάρισμα…), τα πολλά `setX` σκορπίζονται παντού. Το `useReducer` μαζεύει όλη τη λογική σε **ένα** σημείο.

## Θεωρία (20')

### 1. Η ιδέα
- **state**: τα δεδομένα
- **action**: ένα object που περιγράφει **τι έγινε**, π.χ. `{ type: "add", text: "Γάλα" }`
- **reducer**: μια function `(state, action) => νέο state`

Τα components **δεν** αλλάζουν το state. Στέλνουν (`dispatch`) actions.

#### Μια εικόνα: ο ταμίας της τράπεζας
Δεν μπαίνεις στο θησαυροφυλάκιο να πάρεις μόνος σου λεφτά. Συμπληρώνεις ένα **έντυπο** («ανάληψη 50€») και το δίνεις στον **ταμία**. Ο ταμίας ξέρει τους κανόνες και ενημερώνει τον λογαριασμό.
- έντυπο = **action** (`{ type: "withdraw", amount: 50 }`)
- δίνω το έντυπο = **dispatch**
- ταμίας = **reducer**
- λογαριασμός = **state**

```
component ──dispatch({ type: "add", text: "Γάλα" })──▶ reducer(state, action) ──▶ νέο state ──▶ render
```

#### Το πιο μικρό παράδειγμα: μετρητής
```tsx
type CounterAction = { type: "increase" } | { type: "decrease" } | { type: "reset" };

const counterReducer = (state: number, action: CounterAction): number => {
  switch (action.type) {
    case "increase":
      return state + 1;
    case "decrease":
      return state - 1;
    case "reset":
      return 0;
  }
};

const Counter = () => {
  const [count, dispatch] = useReducer(counterReducer, 0);
  //     ↑ state  ↑ «στείλε»             ↑ reducer       ↑ αρχική τιμή

  return (
    <>
      <p>{count}</p>
      <button onClick={() => dispatch({ type: "increase" })}>+1</button>
      <button onClick={() => dispatch({ type: "decrease" })}>-1</button>
      <button onClick={() => dispatch({ type: "reset" })}>0</button>
    </>
  );
};
```
Μοιάζει πολύ με το `useState`: `[τιμή, κάτι για να την αλλάζεις]`. Η διαφορά είναι ότι αντί για `setCount(count + 1)` (το **πώς**), λες `dispatch({ type: "increase" })` (το **τι έγινε**). Το «πώς» το ξέρει μόνο ο reducer.

### 2. Παράδειγμα με το Todo
```tsx
type Todo = { id: string; text: string; done: boolean };

type Action =
  | { type: "add"; text: string }
  | { type: "toggle"; id: string }
  | { type: "delete"; id: string }
  | { type: "clearDone" };

const todosReducer = (state: Todo[], action: Action): Todo[] => {
  switch (action.type) {
    case "add":
      return [...state, { id: crypto.randomUUID(), text: action.text, done: false }];
    case "toggle":
      return state.map((t) => (t.id === action.id ? { ...t, done: !t.done } : t));
    case "delete":
      return state.filter((t) => t.id !== action.id);
    case "clearDone":
      return state.filter((t) => !t.done);
  }
};
```
Θυμάσαι τα union types της εβδ. 2; Μέσα στο `case "add"` η TS ξέρει ότι υπάρχει `action.text`, ενώ στο `case "toggle"` ξέρει ότι υπάρχει `action.id`.

Το `switch` είναι σαν πολλά `if` στη σειρά: ελέγχει την τιμή του `action.type`.

Ίδιο με:
```tsx
if (action.type === "add") return [...];
if (action.type === "toggle") return state.map(...);
…
```

Παρατήρησε ότι **μέσα** στον reducer κάνεις ακριβώς ό,τι έμαθες τη Μέρα 1 της εβδ. 4: spread, `map`, `filter`. Ο reducer επιστρέφει πάντα **νέο** πίνακα, δεν πειράζει τον παλιό.

#### Ο reducer βήμα-βήμα
```
state:  [ {id:"a", text:"Γάλα", done:false} ]
dispatch({ type: "toggle", id: "a" })
  → reducer: case "toggle" → map → αντίγραφο του "a" με done:true
state:  [ {id:"a", text:"Γάλα", done:true} ]
dispatch({ type: "add", text: "Ψωμί" })
  → reducer: case "add" → [...state, νέο]
state:  [ {id:"a", …, done:true}, {id:"b", text:"Ψωμί", done:false} ]
```

#### Κανόνες για τον reducer
1. **Καθαρή function**: ίδιο state + ίδιο action → πάντα ίδιο αποτέλεσμα. Μέσα του **όχι** fetch, `localStorage`, `console.log` για λογική, timers. (Το `crypto.randomUUID()` είναι μια μικρή «παρασπονδία» που συνηθίζεται, μπορείς όμως να φτιάχνεις το id και στο component και να το στέλνεις στο action.)
2. **Ποτέ μεταλλαγή**: όχι `state.push(...)`. Πάντα νέος πίνακας ή object.
3. **Πάντα επιστρέφει** state. Αν ένα action δεν σε αφορά, επιστρέφεις το `state` όπως είναι.

### 3. Χρήση
```tsx
import { useReducer } from "react";

const TodoApp = () => {
  const [todos, dispatch] = useReducer(todosReducer, []);

  return (
    <>
      <button onClick={() => dispatch({ type: "add", text: "Γάλα" })}>+</button>
      {todos.map((t) => (
        <div key={t.id}>
          <span onClick={() => dispatch({ type: "toggle", id: t.id })}>{t.text}</span>
          <button onClick={() => dispatch({ type: "delete", id: t.id })}>🗑</button>
        </div>
      ))}
    </>
  );
};
```

Με φόρμα (Μέρα 3 της εβδ. 4):
```tsx
const [text, setText] = useState("");          // το input μένει useState, είναι απλό

const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();
  if (!text.trim()) return;
  dispatch({ type: "add", text: text.trim() });
  setText("");
};
```
`useState` και `useReducer` ζουν άνετα μαζί στο ίδιο component.

Και το `dispatch` το δίνεις στα παιδιά όπως κάθε function:
```tsx
type TodoRowProps = { todo: Todo; dispatch: Dispatch<Action> };

const TodoRow = ({ todo, dispatch }: TodoRowProps) => (
  <button onClick={() => dispatch({ type: "delete", id: todo.id })}>🗑</button>
);
```

#### Η αρχική τιμή από το `localStorage`
Το `useReducer` δέχεται και **τρίτο** όρισμα: μια function που φτιάχνει την αρχική τιμή **μία** φορά (όπως το `useState(() => ...)`):
```tsx
const [todos, dispatch] = useReducer(todosReducer, [], () => {
  const saved = localStorage.getItem("todos");
  return saved ? JSON.parse(saved) : [];
});

useEffect(() => {
  localStorage.setItem("todos", JSON.stringify(todos));
}, [todos]);
```
Η αποθήκευση γίνεται στο `useEffect`, **όχι** μέσα στον reducer (κανόνας 1).

### 4. Γιατί είναι καλύτερο σε μεγάλα states
- Όλη η λογική σε ένα αρχείο, εύκολη να τη διαβάσεις.
- Ο reducer είναι απλή function, εύκολη να τη δοκιμάσεις (tests) χωρίς React.
- Αν γράψεις λάθος `type`, η TS το πιάνει.

Σύγκριση στην πράξη:
```tsx
// με useState: η λογική σκορπισμένη σε handlers, σε διάφορα components
const add = (text: string) => setTodos((p) => [...p, { … }]);
const toggle = (id: string) => setTodos((p) => p.map(…));
const remove = (id: string) => setTodos((p) => p.filter(…));
const clearDone = () => setTodos((p) => p.filter(…));

// με useReducer: τα components λένε μόνο «τι έγινε»
dispatch({ type: "add", text });
dispatch({ type: "toggle", id });
```

Ένα test χωρίς browser, χωρίς React (θα τα δεις σωστά στην εβδ. 18):
```ts
const after = todosReducer([], { type: "add", text: "Γάλα" });
console.log(after.length === 1 && after[0].text === "Γάλα"); // true
```

Και η TS σε προστατεύει:
```tsx
dispatch({ type: "ad", text: "Γάλα" });   // ❌ Type '"ad"' is not assignable…
dispatch({ type: "toggle" });             // ❌ λείπει το id
dispatch({ type: "add", id: "x" });       // ❌ το add θέλει text, όχι id
```

### 5. `useState` ή `useReducer`;
- 1–3 απλές τιμές: `useState`
- Ένα object/πίνακας με πολλές διαφορετικές ενέργειες: `useReducer`

| Σενάριο | Επιλογή |
|---|---|
| ανοιχτό/κλειστό μενού | `useState` |
| κείμενο ενός input | `useState` |
| λίστα todos με add/toggle/delete/edit/clear | `useReducer` |
| καλάθι αγορών με ποσότητες | `useReducer` |
| φόρμα με 10 πεδία και reset | και τα δύο δουλεύουν, το `useReducer` είναι πιο τακτοποιημένο |

Αν δεν είσαι σίγουρος, ξεκίνα με `useState`. Όταν δεις τους handlers να πληθαίνουν, πέρνα σε `useReducer`.

### 6. Reducer + Context = μικρό «global store»
```tsx
import type { Dispatch } from "react";

const TodosContext = createContext<{ todos: Todo[]; dispatch: Dispatch<Action> } | null>(null);
```
Ο Provider κρατάει το `useReducer` και όλη η app στέλνει actions. Το Zustand (εβδ. 8) κάνει το ίδιο πιο απλά.

Ολόκληρο, με όσα έμαθες χθες:
```tsx
export const TodosProvider = ({ children }: { children: ReactNode }) => {
  const [todos, dispatch] = useReducer(todosReducer, []);
  return (
    <TodosContext.Provider value={{ todos, dispatch }}>
      {children}
    </TodosContext.Provider>
  );
};

export const useTodos = () => {
  const ctx = useContext(TodosContext);
  if (!ctx) throw new Error("Το useTodos θέλει <TodosProvider> από πάνω");
  return ctx;
};

// οπουδήποτε στην app:
const { todos, dispatch } = useTodos();
```

## Άσκηση (40')

1. Στο Todo app (`projects/todo-web`), αντικατέστησε το `useState` των todos με `useReducer`. Βάλε τον reducer και τους τύπους σε ξεχωριστό αρχείο `src/todosReducer.ts`.
2. Πρόσθεσε action `{ type: "edit"; id: string; text: string }` για την επεξεργασία κειμένου.
3. Πρόσθεσε action `{ type: "toggleAll" }`: αν όλα είναι done, γίνονται όλα undone, αλλιώς όλα done.
4. Γράψε επίτηδες λάθος `type` σε ένα `dispatch` και δες τι λέει η TS.
5. Κράτα την αποθήκευση στο `localStorage`. Υπόδειξη: τρίτο όρισμα του `useReducer` για την αρχική φόρτωση, ή `useReducer(reducer, [], () => JSON.parse(...))`.
6. **Bonus:** φτιάξε ένα `cartReducer` για καλάθι αγορών με actions `add`, `remove`, `increase`, `decrease`, `clear` και δείξε το σύνολο με `reduce`.

## Κλείσιμο της μέρας
Τσέκαρε «Το ολοκλήρωσα» στο τέλος της σελίδας και κάνε `git add .`, `git commit -m "Εβδ. 5 – Μέρα 4"`, `git push`.
