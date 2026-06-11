function NoteCard({ note, onEdit, onDelete, onToggleCompleted }) {
  const getPriorityText = (priority) => {
    switch (priority) {
      case "high":
        return "Високий";
      case "medium":
        return "Середній";
      case "low":
        return "Низький";
      default:
        return "Не вказано";
    }
  };

  return (
    <article className={`note-card ${note.completed ? "note-completed" : ""}`}>
      <div className="note-card-header">
        <h3>{note.title}</h3>
        <span className={`priority priority-${note.priority}`}>
          {getPriorityText(note.priority)}
        </span>
      </div>

      <p>{note.content}</p>

      <div className="note-meta">
        <span>Створено: {new Date(note.createdAt).toLocaleDateString()}</span>
        <span>{note.completed ? "Завершена" : "Активна"}</span>
      </div>

      <div className="note-actions">
        <button type="button" onClick={() => onToggleCompleted(note)}>
          {note.completed ? "Зробити активною" : "Завершити"}
        </button>

        <button type="button" onClick={() => onEdit(note)}>
          Редагувати
        </button>

        <button
          type="button"
          className="danger-button"
          onClick={() => onDelete(note.id)}
        >
          Видалити
        </button>
      </div>
    </article>
  );
}

export default NoteCard;