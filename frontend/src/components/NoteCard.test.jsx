import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import NoteCard from "./NoteCard";

const note = {
  id: 1,
  title: "Підготовка до МКР",
  content: "Текст нотатки для підготовки",
  priority: "high",
  completed: false,
  createdAt: "2026-06-11T10:00:00.000Z",
};

describe("NoteCard", () => {
  test("відображає дані нотатки, передані через props", () => {
    render(
      <NoteCard
        note={note}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        onToggleCompleted={jest.fn()}
      />
    );

    expect(screen.getByText("Підготовка до МКР")).toBeInTheDocument();
    expect(screen.getByText("Текст нотатки для підготовки")).toBeInTheDocument();
    expect(screen.getByText("Високий")).toBeInTheDocument();
    expect(screen.getByText("Активна")).toBeInTheDocument();
  });

  test("викликає функцію редагування після натискання кнопки", async () => {
    const user = userEvent.setup();
    const onEdit = jest.fn();

    render(
      <NoteCard
        note={note}
        onEdit={onEdit}
        onDelete={jest.fn()}
        onToggleCompleted={jest.fn()}
      />
    );

    await user.click(screen.getByText("Редагувати"));

    expect(onEdit).toHaveBeenCalledWith(note);
  });

  test("викликає функцію зміни стану нотатки", async () => {
    const user = userEvent.setup();
    const onToggleCompleted = jest.fn();

    render(
      <NoteCard
        note={note}
        onEdit={jest.fn()}
        onDelete={jest.fn()}
        onToggleCompleted={onToggleCompleted}
      />
    );

    await user.click(screen.getByText("Завершити"));

    expect(onToggleCompleted).toHaveBeenCalledWith(note);
  });
});