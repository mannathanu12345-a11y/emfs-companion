import type { Book } from "./types";
import type { BankEntry, ReadingTask } from "./workspace-store";

export function bookTaskSteps(
  book: Book,
  pace: number,
  groupId: string,
  bank: BankEntry[],
  tasks: ReadingTask[],
) {
  if (pace <= 0) return [];
  return Array.from({ length: Math.ceil(book.pageCount / pace) }, (_, index) => {
    const step = index + 1;
    const entry = bank.find(
      (item) => item.bookId === book.id && item.pace === pace && item.step === step,
    );
    const task = tasks.find(
      (item) => item.groupId === groupId && item.bookId === book.id && item.step === step,
    );
    const content = task?.content ??
      entry ?? {
        title: "",
        html: "",
        start: index * pace + 1,
        end: Math.min(step * pace, book.pageCount),
        amStart: null,
        amEnd: null,
        image: "",
      };
    return { step, entry, task, content };
  });
}

export function todayBookStep(
  tasks: ReadingTask[],
  groupId: string,
  bookId: string,
  today: string,
  nextStep: number,
) {
  return (
    tasks.find((task) => task.groupId === groupId && task.bookId === bookId && task.date === today)
      ?.step ?? nextStep
  );
}
