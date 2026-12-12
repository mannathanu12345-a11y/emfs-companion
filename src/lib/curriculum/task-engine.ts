import type { ReadingTask } from "./workspace-store";
import { nextRange } from "./workspace-rules";

export function readingPosition(
  tasks: ReadingTask[],
  groupId: string,
  bookId: string,
  pace: number,
  total: number,
) {
  const published = tasks.filter(
    (t) => t.groupId === groupId && t.bookId === bookId && t.status === "published",
  );
  const cursor = Math.max(0, ...published.map((t) => t.content.end));
  return {
    cursor,
    step: Math.max(0, ...published.map((t) => t.step)) + 1,
    range: nextRange(cursor, pace, total),
    published: published.length,
  };
}

export function putTask(tasks: ReadingTask[], task: ReadingTask) {
  const existing =
    tasks.find((t) => t.id === task.id) ??
    tasks.find((t) => t.groupId === task.groupId && t.date === task.date);
  if (existing?.status === "published") return tasks;
  return existing
    ? tasks.map((t) => (t.id === existing.id ? { ...task, id: existing.id } : t))
    : [...tasks, task];
}
