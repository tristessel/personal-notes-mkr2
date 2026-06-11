import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import NoteForm from "./NoteForm";

describe("NoteForm", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("дозволяє вводити дані та створювати нотатку", async () => {
    const user = userEvent.setup();
    const onSubmit = jest.fn();

    render(
      <NoteForm
        selectedNote={null}
        onSubmit={onSubmit}
        onCancel={jest.fn()}
      />
    );

    await user.type(screen.getByPlaceholderText("Наприклад: Підготовка до МКР"), "Нова нотатка");
    await user.type(screen.getByPlaceholderText("Введіть текст нотатки"), "Текст нової нотатки");
    await user.selectOptions(screen.getByLabelText("Пріоритет"), "high");
    await user.click(screen.getByText("Створити нотатку"));

    expect(onSubmit).toHaveBeenCalledWith({
      title: "Нова нотатка",
      content: "Текст нової нотатки",
      priority: "high",
      completed: false,
    });
  });

  test("відображає дані вибраної нотатки під час редагування", () => {
    const selectedNote = {
      id: 2,
      title: "Редагована нотатка",
      content: "Старий текст",
      priority: "medium",
      completed: true,
    };

    render(
      <NoteForm
        selectedNote={selectedNote}
        onSubmit={jest.fn()}
        onCancel={jest.fn()}
      />
    );

    expect(screen.getByDisplayValue("Редагована нотатка")).toBeInTheDocument();
    expect(screen.getByDisplayValue("Старий текст")).toBeInTheDocument();
    expect(screen.getByText("Зберегти зміни")).toBeInTheDocument();
  });
});