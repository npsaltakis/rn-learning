# Εβδ. 5 – Μέρα 4: `useReducer`

Όταν ένα component έχει **πολλές** ενέργειες πάνω στο ίδιο state (προσθήκη, διαγραφή, αλλαγή, φίλτρο, καθάρισμα…), τα πολλά `setX` σκορπίζονται παντού. Το `useReducer` μαζεύει όλη τη λογική σε **ένα** σημείο.

## Θεωρία (20')

### 1. Η ιδέα
- **state**: τα δεδομένα
- **action**: ένα object που περιγράφει **τι έγινε**, π.χ. `{ type: "add", text: "Γάλα" }`
- **reducer**: μια function `(state, action) => νέο state`

Τα components **δεν** αλλάζουν το state. Στέλνουν (`dispatch`) actions.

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

### 4. Γιατί είναι καλύτερο σε μεγάλα states
- Όλη η λογική σε ένα αρχείο, εύκολη να τη διαβάσεις.
- Ο reducer είναι απλή function, εύκολη να τη δοκιμάσεις (tests) χωρίς React.
- Αν γράψεις λάθος `type`, η TS το πιάνει.

### 5. `useState` ή `useReducer`;
- 1–3 απλές τιμές: `useState`
- Ένα object/πίνακας με πολλές διαφορετικές ενέργειες: `useReducer`

### 6. Reducer + Context = μικρό «global store»
```tsx
import type { Dispatch } from "react";

const TodosContext = createContext<{ todos: Todo[]; dispatch: Dispatch<Action> } | null>(null);
```
Ο Provider κρατάει το `useReducer` και όλη η app στέλνει actions. Το Zustand (εβδ. 8) κάνει το ίδιο πιο απλά.

## Άσκηση (40')

1. Στο Todo app (`projects/todo-web`), αντικατέστησε το `useState` των todos με `useReducer`. Βάλε τον reducer και τους τύπους σε ξεχωριστό αρχείο `src/todosReducer.ts`.
2. Πρόσθεσε action `{ type: "edit"; id: string; text: string }` για την επεξεργασία κειμένου.
3. Πρόσθεσε action `{ type: "toggleAll" }`: αν όλα είναι done, γίνονται όλα undone, αλλιώς όλα done.
4. Γράψε επίτηδες λάθος `type` σε ένα `dispatch` και δες τι λέει η TS.
5. Κράτα την αποθήκευση στο `localStorage`. Υπόδειξη: τρίτο όρισμα του `useReducer` για την αρχική φόρτωση, ή `useReducer(reducer, [], () => JSON.parse(...))`.
6. **Bonus:** φτιάξε ένα `cartReducer` για καλάθι αγορών με actions `add`, `remove`, `increase`, `decrease`, `clear` και δείξε το σύνολο με `reduce`.

## Κλείσιμο της μέρας
Τσέκαρε τη μέρα στο `PROGRAM.md` και κάνε `git add .`, `git commit -m "Εβδ. 5 – Μέρα 4"`, `git push`.
