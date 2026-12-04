import { useState, type KeyboardEvent } from "react";
import type { todoType } from "../types";

type TodoItemProps = {
  todo: todoType;
  onToggle: (id: number) => void;
  onDelete: (id: number) => void;
  onEdit: (id: number, text: string) => void;
};

const TodoItem = ({ todo, onToggle, onDelete, onEdit }: TodoItemProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(todo.text);

  const startEditing = () => {
    setDraft(todo.text);
    setIsEditing(true);
  };

  const save = () => {
    const trimmed = draft.trim();
    if (trimmed && trimmed !== todo.text) onEdit(todo.id, trimmed);
    setIsEditing(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") save();
    if (e.key === "Escape") setIsEditing(false); // ακύρωση
  };

  return (
    <li className={`todo-item${todo.isCompleted ? " done" : ""}`}>
      <input
        type="checkbox"
        checked={todo.isCompleted}
        onChange={() => onToggle(todo.id)}
        aria-label={`Ολοκληρώθηκε: ${todo.text}`}
      />

      {isEditing ? (
        <input
          className="edit-input"
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={save}
          autoFocus
          aria-label="Επεξεργασία εργασίας"
        />
      ) : (
        <span className="todo-text" onDoubleClick={startEditing} title="Διπλό κλικ για επεξεργασία">
          {todo.text}
        </span>
      )}

      <button className="delete" onClick={() => onDelete(todo.id)} aria-label={`Διαγραφή: ${todo.text}`}>
        ✕
      </button>
    </li>
  );
};

export default TodoItem;
