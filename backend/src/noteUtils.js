function searchNotes(notes, keyword) {
  if (!keyword) {
    return notes;
  }

  const normalizedKeyword = keyword.toLowerCase();

  return notes.filter((note) => {
    const title = note.title.toLowerCase();
    const content = note.content.toLowerCase();

    return title.includes(normalizedKeyword) || content.includes(normalizedKeyword);
  });
}

function sortNotes(notes, sortType) {
  const priorityWeight = {
    high: 3,
    medium: 2,
    low: 1,
  };

  const copiedNotes = [...notes];

  if (sortType === "priority") {
    return copiedNotes.sort((a, b) => {
      return priorityWeight[b.priority] - priorityWeight[a.priority];
    });
  }

  return copiedNotes.sort((a, b) => {
    return new Date(b.createdAt) - new Date(a.createdAt);
  });
}

function calculateStats(notes, baseStats) {
  const completed = notes.filter((note) => note.completed).length;

  return {
    created: notes.length,
    deleted: baseStats.deleted,
    completed,
    active: notes.length - completed,
    total: notes.length,
  };
}

function validateNoteData(title, content, priority) {
  if (!title || !content) {
    return {
      valid: false,
      message: "Назва та текст нотатки є обов'язковими",
    };
  }

  const allowedPriorities = ["low", "medium", "high"];

  if (!allowedPriorities.includes(priority)) {
    return {
      valid: false,
      message: "Некоректний пріоритет нотатки",
    };
  }

  return {
    valid: true,
    message: "Дані нотатки коректні",
  };
}

module.exports = {
  searchNotes,
  sortNotes,
  calculateStats,
  validateNoteData,
};