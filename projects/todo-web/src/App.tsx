import { useState } from "react";
import type { todoType, todoFilterType } from "./types";

const initialTodos: todoType[] = [
  { id: 1, text: "Αγορά γάλακτος", isCompleted: false },
  { id: 2, text: "Διάβασμα Εβδ. 4 – Μέρα 3", isCompleted: true },
  { id: 3, text: "Πότισμα λουλουδιών", isCompleted: false },
  { id: 4, text: "Δες το Rocky απόψε 🎬", isCompleted: false },
  { id: 5, text: "Πλήρωσε τον λογαριασμό ρεύματος", isCompleted: true },
];

const App = () => {
  const [todos, setTodo] = useState<todoType[]>(initialTodos);
  const [filter, setFilter] = useState<todoFilterType>('All');
  
  const handleAdd = (taskText: string) => {
    const newTodo:todoType = {id:Date.now(), text: taskText, isCompleted: false}
    setTodo((prev) => [...prev, newTodo]);
  };

  return (
    <div>
      <button onClick={() => handleAdd("demooooooooooooo")}>Add todo</button>
      {todos.map((todo) => (
        <div key={todo.id}>
          {todo.id} = {todo.text}
        </div>
      ))}
    </div>
  );
}

export default App;