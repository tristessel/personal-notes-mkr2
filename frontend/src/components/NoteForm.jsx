import { useEffect, useState } from "react";

const emptyForm = {
  title: "",
  content: "",
  priority: "medium",
  completed: false,
};

function NoteForm({ selectedNote, onSubmit, onCancel }) {
  const [form, setForm] = useState(emptyForm);
  const [autosaveMessage, setAutosaveMessage] = useState("");

  useEffect(() => {
    if (selectedNote) {
      setForm({
        title: selectedNote.title,
        content: selectedNote.content,
        priority: selectedNote.priority,
        completed: selectedNote.completed,
      });
    } else {
      const savedDraft = localStorage.getItem("note_draft");

      if (savedDraft) {
        setForm(JSON.parse(savedDraft));
      } else {
        setForm(emptyForm);
      }
    }
  }, [selectedNote]);

  useEffect(() => {
    if (selectedNote) {
      return;
    }

    const timer = setTimeout(() => {
      localStorage.setItem("note_draft", JSON.stringify(form));
      setAutosaveMessage("Чернетку автоматично збережено");
    }, 700);

    return () => clearTimeout(timer);
  }, [form, selectedNote]);

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setForm((previousForm) => ({
      ...previousForm,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    onSubmit(form);

    if (!selectedNote) {
      localStorage.removeItem("note_draft");
      setForm(emptyForm);
    }

    setAutosaveMessage("");
  };

  return (
    <section className="panel">
      <h2>{selectedNote ? "Редагування нотатки" : "Нова нотатка"}</h2>

      <form className="note-form" onSubmit={handleSubmit}>
        <label>
          Назва нотатки
          <input
            type="text"
            name="title"
            value={form.title}
            onChange={handleChange}
            placeholder="Наприклад: Підготовка до МКР"
          />
        </label>

        <label>
          Текст нотатки
          <textarea
            name="content"
            value={form.content}
            onChange={handleChange}
            placeholder="Введіть текст нотатки"
          />
        </label>

        <label>
          Пріоритет
          <select name="priority" value={form.priority} onChange={handleChange}>
            <option value="high">Високий</option>
            <option value="medium">Середній</option>
            <option value="low">Низький</option>
          </select>
        </label>

        <label className="checkbox-label">
          <input
            type="checkbox"
            name="completed"
            checked={form.completed}
            onChange={handleChange}
          />
          Завершена нотатка
        </label>

        <div className="form-actions">
          <button type="submit">
            {selectedNote ? "Зберегти зміни" : "Створити нотатку"}
          </button>

          {selectedNote && (
            <button type="button" className="secondary-button" onClick={onCancel}>
              Скасувати
            </button>
          )}
        </div>

        {autosaveMessage && !selectedNote && (
          <p className="success-message">{autosaveMessage}</p>
        )}
      </form>
    </section>
  );
}

export default NoteForm;