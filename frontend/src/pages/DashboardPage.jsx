import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, removeToken } from "../api/api";
import NoteCard from "../components/NoteCard";
import NoteForm from "../components/NoteForm";
import StatsPanel from "../components/StatsPanel";

function DashboardPage() {
  const navigate = useNavigate();

  const [notes, setNotes] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("date");
  const [selectedNote, setSelectedNote] = useState(null);
  const [message, setMessage] = useState("");

  const loadNotes = async () => {
    try {
      const response = await api.get("/notes", {
        params: {
          search,
          sort,
        },
      });

      setNotes(response.data);
    } catch (error) {
      setMessage("Не вдалося завантажити нотатки");
    }
  };

  const loadStats = async () => {
    try {
      const response = await api.get("/stats");
      setStats(response.data);
    } catch (error) {
      setMessage("Не вдалося завантажити статистику");
    }
  };

  useEffect(() => {
    loadNotes();
    loadStats();
  }, [search, sort]);

  const handleCreateOrUpdate = async (form) => {
    try {
      if (selectedNote) {
        await api.put(`/notes/${selectedNote.id}`, form);
        setMessage("Нотатку оновлено");
        setSelectedNote(null);
      } else {
        await api.post("/notes", form);
        setMessage("Нотатку створено");
      }

      await loadNotes();
      await loadStats();
    } catch (error) {
      setMessage(error.response?.data?.message || "Помилка збереження нотатки");
    }
  };

  const handleDelete = async (noteId) => {
    try {
      await api.delete(`/notes/${noteId}`);
      setMessage("Нотатку видалено");
      await loadNotes();
      await loadStats();
    } catch (error) {
      setMessage("Не вдалося видалити нотатку");
    }
  };

  const handleToggleCompleted = async (note) => {
    try {
      await api.put(`/notes/${note.id}`, {
        title: note.title,
        content: note.content,
        priority: note.priority,
        completed: !note.completed,
      });

      setMessage("Стан нотатки оновлено");
      await loadNotes();
      await loadStats();
    } catch (error) {
      setMessage("Не вдалося змінити стан нотатки");
    }
  };

  const handleLogout = () => {
    removeToken();
    navigate("/login");
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <h1>Інформаційна система персональних нотаток</h1>
          <p>
            Fullstack-застосунок для створення, редагування, пошуку та
            автоматизованої обробки персональних нотаток.
          </p>
        </div>

        <button type="button" className="logout-button" onClick={handleLogout}>
          Вийти
        </button>
      </header>

      <main className="dashboard-content">
        <StatsPanel stats={stats} />

        <section className="panel filters-panel">
          <label>
            Пошук за ключовими словами
            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Пошук у назві або тексті"
            />
          </label>

          <label>
            Сортування
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option value="date">За датою створення</option>
              <option value="priority">За пріоритетом</option>
            </select>
          </label>
        </section>

        {message && <p className="global-message">{message}</p>}

        <NoteForm
          selectedNote={selectedNote}
          onSubmit={handleCreateOrUpdate}
          onCancel={() => setSelectedNote(null)}
        />

        <section className="notes-section">
          <h2>Список нотаток</h2>

          {notes.length === 0 ? (
            <p className="empty-message">Нотатки не знайдено</p>
          ) : (
            <div className="notes-grid">
              {notes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onEdit={setSelectedNote}
                  onDelete={handleDelete}
                  onToggleCompleted={handleToggleCompleted}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default DashboardPage;