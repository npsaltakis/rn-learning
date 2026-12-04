import { useEffect, useState } from "react";
import type { todoType, todoFilterType } from "./types";
import TodoForm from "./components/TodoForm";
import TodoList from "./components/TodoList";
import FilterBar from "./components/FilterBar";
import "./App.css";

const STORAGE_KEY = "todo-web.todos";

const initialTodos: todoType[] = [
  { id: 1, text: "Αγορά γάλακτος", isCompleted: false },
  { id: 2, text: "Διάβασμα Εβδ. 4 – Μέρα 3", isCompleted: true },
  { id: 3, text: "Πότισμα λουλουδιών", isCompleted: false },
  { id: 4, text: "Δες το Rocky απόψε 🎬", isCompleted: false },
  { id: 5, text: "Πλήρωσε τον λογαριασμό ρεύματος", isCompleted: true },
];

// Διαβάζει μία φορά, στο πρώτο render (lazy initial state).
// Αν δεν υπάρχει τίποτα αποθηκευμένο ή είναι χαλασμένο, ξεκινάμε με τα initialTodos.
const loadTodos = (): todoType[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as todoType[]) : initialTodos;
  } catch {
    return initialTodos;
  }
};

const App = () => {
  const [todos, setTodos] = useState<todoType[]>(loadTodos);
  const [filter, setFilter] = useState<todoFilterType>("All");

  // Κάθε φορά που αλλάζουν τα todos, τα γράφουμε στο localStorage.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  }, [todos]);

  const handleAdd = (text: string) => {
    const newTodo: todoType = { id: Date.now(), text, isCompleted: false };
    setTodos((prev) => [...prev, newTodo]);
  };

  const handleToggle = (id: number) => {
    setTodos((prev) =>
      prev.map((todo) => (todo.id === id ? { ...todo, isCompleted: !todo.isCompleted } : todo))
    );
  };

  const handleDelete = (id: number) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id));
  };

  const handleEdit = (id: number, text: string) => {
    setTodos((prev) => prev.map((todo) => (todo.id === id ? { ...todo, text } : todo)));
  };

  const handleClearCompleted = () => {
    setTodos((prev) => prev.filter((todo) => !todo.isCompleted));
  };

  // Παράγωγα δεδομένα: δεν τα κρατάμε σε state, τα υπολογίζουμε σε κάθε render.
  const visibleTodos = todos.filter((todo) => {
    if (filter === "Active") return !todo.isCompleted;
    if (filter === "Done") return todo.isCompleted;
    return true;
  });
  const remaining = todos.filter((todo) => !todo.isCompleted).length;
  const hasCompleted = todos.some((todo) => todo.isCompleted);

  return (
    <main className="todo-app">
      <h1>Todo ✅</h1>

      <TodoForm onAdd={handleAdd} />

      <FilterBar filter={filter} onChange={setFilter} />

      <TodoList todos={visibleTodos} onToggle={handleToggle} onDelete={handleDelete} onEdit={handleEdit} />

      <div className="todo-footer">
        <span>
          {remaining === 1 ? "Απομένει 1" : `Απομένουν ${remaining}`}
        </span>
        <button onClick={handleClearCompleted} disabled={!hasCompleted}>
          Καθάρισε τις ολοκληρωμένες
        </button>
      </div>
    </main>
  );
};

export default App;
