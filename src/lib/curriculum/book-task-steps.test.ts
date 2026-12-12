import { expect, test } from "vitest";
import { bookTaskSteps, todayBookStep } from "./book-task-steps";
import type { BankEntry, ReadingTask } from "./workspace-store";
const book = { id: "book", title: "Book", author: "Author", slot: 1, pageCount: 23, editions: [] };
const content = {
  title: "Bank reading",
  html: "<p>Read</p>",
  start: 1,
  end: 10,
  amStart: null,
  amEnd: null,
  image: "",
};
const entry: BankEntry = {
  ...content,
  id: "bank",
  bookId: "book",
  pace: 10,
  step: 1,
  sourceGroupId: "leader",
};
const task: ReadingTask = {
  id: "task",
  groupId: "follower",
  bookId: "book",
  step: 1,
  date: "2026-12-01",
  status: "draft",
  bankId: "bank",
  content: { ...content, title: "My version" },
};
test("a follower with no group tasks still sees the bank task for its pace", () => {
  expect(bookTaskSteps(book, 10, "follower", [entry], [])[0]?.content.title).toBe("Bank reading");
  expect(bookTaskSteps(book, 5, "follower", [entry], [])[0]?.entry).toBeUndefined();
});
test("missing steps remain available to create, with a capped last page", () => {
  const steps = bookTaskSteps(book, 10, "follower", [], []);
  expect(steps.map((row) => row.step)).toEqual([1, 2, 3]);
  expect(steps[2]?.content).toMatchObject({ start: 21, end: 23 });
});
test("a local version takes precedence without changing the bank", () => {
  expect(bookTaskSteps(book, 10, "follower", [entry], [task])[0]?.content.title).toBe("My version");
  expect(entry.title).toBe("Bank reading");
});
test("today keeps its published step instead of jumping to the next step", () => {
  expect(
    todayBookStep([{ ...task, status: "published" }], "follower", "book", "2026-12-01", 2),
  ).toBe(1);
});
