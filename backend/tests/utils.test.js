const {
  searchNotes,
  sortNotes,
  calculateStats,
  validateNoteData,
} = require("../src/noteUtils");

const {
  createPasswordHash,
  verifyPassword,
  validateRegistrationData,
} = require("../src/authUtils");

const notes = [
  {
    id: 1,
    title: "Підготовка до МКР",
    content: "Зробити тести та звіт",
    priority: "high",
    completed: false,
    createdAt: "2026-06-11T10:00:00.000Z",
  },
  {
    id: 2,
    title: "Покупки",
    content: "Купити продукти",
    priority: "low",
    completed: true,
    createdAt: "2026-06-10T10:00:00.000Z",
  },
  {
    id: 3,
    title: "Навчання",
    content: "Повторити JavaScript",
    priority: "medium",
    completed: false,
    createdAt: "2026-06-12T10:00:00.000Z",
  },
];

describe("searchNotes", () => {
  test("знаходить нотатку за ключовим словом у назві", () => {
    const result = searchNotes(notes, "МКР");

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Підготовка до МКР");
  });

  test("знаходить нотатку за ключовим словом у тексті", () => {
    const result = searchNotes(notes, "продукти");

    expect(result).toHaveLength(1);
    expect(result[0].title).toBe("Покупки");
  });

  test("повертає всі нотатки, якщо пошуковий рядок порожній", () => {
    const result = searchNotes(notes, "");

    expect(result).toHaveLength(3);
  });
});

describe("sortNotes", () => {
  test("сортує нотатки за датою створення", () => {
    const result = sortNotes(notes, "date");

    expect(result[0].title).toBe("Навчання");
    expect(result[1].title).toBe("Підготовка до МКР");
    expect(result[2].title).toBe("Покупки");
  });

  test("сортує нотатки за пріоритетом", () => {
    const result = sortNotes(notes, "priority");

    expect(result[0].priority).toBe("high");
    expect(result[1].priority).toBe("medium");
    expect(result[2].priority).toBe("low");
  });
});

describe("authorization utils", () => {
  test("створює хеш пароля та перевіряє правильний пароль", () => {
    const hash = createPasswordHash("123456");

    expect(verifyPassword("123456", hash)).toBe(true);
  });

  test("відхиляє неправильний пароль", () => {
    const hash = createPasswordHash("123456");

    expect(verifyPassword("wrong-password", hash)).toBe(false);
  });

  test("перевіряє коректні реєстраційні дані", () => {
    const result = validateRegistrationData(
      "Veronika",
      "veronika@example.com",
      "123456"
    );

    expect(result.valid).toBe(true);
  });

  test("відхиляє некоректний email", () => {
    const result = validateRegistrationData("Kateryna", "wrong-email", "123456");

    expect(result.valid).toBe(false);
  });
});

describe("calculateStats", () => {
  test("правильно формує статистику нотаток", () => {
    const result = calculateStats(notes, {
      deleted: 2,
    });

    expect(result.total).toBe(3);
    expect(result.created).toBe(3);
    expect(result.completed).toBe(1);
    expect(result.active).toBe(2);
    expect(result.deleted).toBe(2);
  });
});

describe("validateNoteData", () => {
  test("приймає коректні дані нотатки", () => {
    const result = validateNoteData("Назва", "Текст нотатки", "high");

    expect(result.valid).toBe(true);
  });

  test("відхиляє порожню назву", () => {
    const result = validateNoteData("", "Текст нотатки", "medium");

    expect(result.valid).toBe(false);
  });

  test("відхиляє некоректний пріоритет", () => {
    const result = validateNoteData("Назва", "Текст нотатки", "wrong");

    expect(result.valid).toBe(false);
  });
});