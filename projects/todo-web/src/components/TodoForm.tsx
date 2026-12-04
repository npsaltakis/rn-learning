import { useState, type FormEvent } from "react";

type TodoFormProps = {
  onAdd: (text: string) => void;
};

const TodoForm = ({ onAdd }: TodoFormProps) => {
  const [text, setText] = useState("");

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return; // όχι κενές εργασίες
    onAdd(trimmed);
    setText("");
  };

  return (
    <form className="todo-form" onSubmit={handleSubmit}>
      <input
        type="text"
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Τι έχεις να κάνεις;"
        aria-label="Νέα εργασία"
      />
      <button type="submit" disabled={!text.trim()}>
        Προσθήκη
      </button>
    </form>
  );
};

export default TodoForm;
