const express = require("express");
const cors = require("cors");

const { readDatabase, writeDatabase } = require("./src/storage");
const {
  createPasswordHash,
  verifyPassword,
  createToken,
  validateRegistrationData,
} = require("./src/authUtils");
const {
  searchNotes,
  sortNotes,
  calculateStats,
  validateNoteData,
} = require("./src/noteUtils");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

function getCurrentUser(req, res, next) {
  const token = req.headers.authorization?.replace("Bearer ", "");

  if (!token) {
    return res.status(401).json({
      message: "Токен авторизації відсутній",
    });
  }

  const db = readDatabase();
  const user = db.users.find((item) => item.token === token);

  if (!user) {
    return res.status(401).json({
      message: "Користувача не авторизовано",
    });
  }

  req.user = user;
  next();
}

app.get("/", (req, res) => {
  res.json({
    message: "Personal Notes API is running",
  });
});

app.post("/api/auth/register", (req, res) => {
  const { name, email, password } = req.body;
  const validation = validateRegistrationData(name, email, password);

  if (!validation.valid) {
    return res.status(400).json({
      message: validation.message,
    });
  }

  const db = readDatabase();
  const existingUser = db.users.find((user) => user.email === email);

  if (existingUser) {
    return res.status(400).json({
      message: "Користувач з таким email вже існує",
    });
  }

  const newUser = {
    id: Date.now(),
    name,
    email,
    passwordHash: createPasswordHash(password),
    token: createToken(),
  };

  db.users.push(newUser);
  writeDatabase(db);

  res.status(201).json({
    message: "Реєстрація успішна",
    token: newUser.token,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
    },
  });
});

app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  const db = readDatabase();
  const user = db.users.find((item) => item.email === email);

  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({
      message: "Неправильний email або пароль",
    });
  }

  user.token = createToken();
  writeDatabase(db);

  res.json({
    message: "Авторизація успішна",
    token: user.token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  });
});

app.get("/api/notes", getCurrentUser, (req, res) => {
  const { search = "", sort = "date" } = req.query;

  const db = readDatabase();
  const userNotes = db.notes.filter((note) => note.userId === req.user.id);

  const searchedNotes = searchNotes(userNotes, search);
  const sortedNotes = sortNotes(searchedNotes, sort);

  res.json(sortedNotes);
});

app.post("/api/notes", getCurrentUser, (req, res) => {
  const { title, content, priority = "medium" } = req.body;
  const validation = validateNoteData(title, content, priority);

  if (!validation.valid) {
    return res.status(400).json({
      message: validation.message,
    });
  }

  const db = readDatabase();

  const newNote = {
    id: Date.now(),
    userId: req.user.id,
    title,
    content,
    priority,
    completed: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  db.notes.push(newNote);
  db.stats.created += 1;

  writeDatabase(db);

  res.status(201).json({
    message: "Нотатку створено",
    note: newNote,
  });
});

app.put("/api/notes/:id", getCurrentUser, (req, res) => {
  const noteId = Number(req.params.id);
  const { title, content, priority, completed } = req.body;

  const validation = validateNoteData(title, content, priority);

  if (!validation.valid) {
    return res.status(400).json({
      message: validation.message,
    });
  }

  const db = readDatabase();
  const note = db.notes.find(
    (item) => item.id === noteId && item.userId === req.user.id
  );

  if (!note) {
    return res.status(404).json({
      message: "Нотатку не знайдено",
    });
  }

  const wasCompleted = note.completed;

  note.title = title;
  note.content = content;
  note.priority = priority;
  note.completed = Boolean(completed);
  note.updatedAt = new Date().toISOString();

  if (!wasCompleted && note.completed) {
    db.stats.completed += 1;
  }

  writeDatabase(db);

  res.json({
    message: "Нотатку оновлено",
    note,
  });
});

app.delete("/api/notes/:id", getCurrentUser, (req, res) => {
  const noteId = Number(req.params.id);

  const db = readDatabase();
  const noteIndex = db.notes.findIndex(
    (item) => item.id === noteId && item.userId === req.user.id
  );

  if (noteIndex === -1) {
    return res.status(404).json({
      message: "Нотатку не знайдено",
    });
  }

  db.notes.splice(noteIndex, 1);
  db.stats.deleted += 1;

  writeDatabase(db);

  res.json({
    message: "Нотатку видалено",
  });
});

app.get("/api/stats", getCurrentUser, (req, res) => {
  const db = readDatabase();
  const userNotes = db.notes.filter((note) => note.userId === req.user.id);
  const stats = calculateStats(userNotes, db.stats);

  res.json(stats);
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});