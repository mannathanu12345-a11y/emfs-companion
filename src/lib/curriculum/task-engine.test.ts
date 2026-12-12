import { expect, test } from "vitest";
import { readingPosition, putTask } from "./task-engine";
import type { ReadingTask } from "./workspace-store";
const task: ReadingTask = {
  id: "one",
  groupId: "group",
  bookId: "book",
  step: 1,
  date: "2026-12-01",
  status: "published",
  bankId: "book:10:1",
  content: { title: "Reading", html: "", start: 1, end: 14, amStart: null, amEnd: null, image: "" },
};
test("next reading starts after the actual range even when pace changes", () => {
  expect(readingPosition([task], "group", "book", 5, 100)).toMatchObject({
    cursor: 14,
    step: 2,
    range: { start: 15, end: 19 },
  });
});
test("drafts do not advance reading progress", () => {
  expect(readingPosition([{ ...task, status: "draft" }], "group", "book", 10, 100)).toMatchObject({
    cursor: 0,
    step: 1,
  });
});
test("scheduled tasks do not advance reading progress", () => {
  expect(
    readingPosition([{ ...task, status: "scheduled" }], "group", "book", 10, 100),
  ).toMatchObject({ cursor: 0, step: 1 });
});
test("rescheduling a draft updates it instead of creating a second task", () => {
  const draft = { ...task, status: "draft" as const };
  expect(putTask([draft], { ...draft, date: "2026-12-02", status: "scheduled" })).toEqual([
    { ...draft, date: "2026-12-02", status: "scheduled" },
  ]);
});
test("duplicate publishing cannot replace an already published group date", () => {
  expect(putTask([task], { ...task, id: "two", content: { ...task.content, end: 30 } })).toEqual([
    task,
  ]);
});
test("follower local changes do not mutate the shared content", () => {
  const local = { ...task, content: { ...task.content, html: "Local announcement" } };
  expect(putTask([], local)[0]?.content.html).toBe("Local announcement");
  expect(task.content.html).toBe("");
});
