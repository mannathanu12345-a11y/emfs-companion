import { createContext, useContext, useState, type ReactNode } from "react";
import { bankKey, canPublish, type WorkspaceRole } from "./workspace-rules";
import { putTask } from "./task-engine";
import { putNotice, type ActivityDay, type GroupNotice } from "./group-activities";
export type TaskStatus = "published" | "draft" | "scheduled" | "upcoming";
export interface ReadingContent {
  title: string;
  html: string;
  start: number;
  end: number;
  amStart: number | null;
  amEnd: number | null;
  image: string;
}
export interface BankEntry extends ReadingContent {
  id: string;
  bookId: string;
  pace: number;
  step: number;
  sourceGroupId: string;
}
export interface ReadingTask {
  id: string;
  groupId: string;
  bookId: string;
  step: number;
  date: string;
  status: TaskStatus;
  bankId: string | null;
  content: ReadingContent;
}
export const DEMO_TODAY = "2026-12-01";
const seedBank: BankEntry[] = [1, 2, 3].map((step) => ({
  id: bankKey("book-sealed-nectar", 10, step),
  bookId: "book-sealed-nectar",
  pace: 10,
  step,
  sourceGroupId: "g-b4-10",
  title:
    ["Arabia before the message", "The tribe of Quraysh", "Birth and childhood"][step - 1] ??
    "Reading reflection",
  html: `<p>Assalamu alaikum, readers 🌿</p><p>Read with intention. Notice the people, places, and choices that shaped this chapter.</p><ul><li>What stood out to you in today’s reading?</li><li>Share one lesson you can carry into your day.</li></ul><p><em>Small, consistent steps make a meaningful journey.</em></p><p>Submit your reflection by 9:00 PM EAT.</p>`,
  start: (step - 1) * 10 + 1,
  end: step * 10,
  amStart: (step - 1) * 12 + 1,
  amEnd: step * 12,
  image: "",
}));
const seedTasks: ReadingTask[] = seedBank.slice(0, 2).map((entry, i) => ({
  id: `task-${i}`,
  groupId: "g-b4-10",
  bookId: entry.bookId,
  step: entry.step,
  date: `2026-11-${27 + i}`,
  status: "published",
  bankId: entry.id,
  content: entry,
}));
const first = seedBank[0];
if (first)
  seedTasks.push({
    id: "follower-1",
    groupId: "g-b5-10",
    bookId: first.bookId,
    step: 1,
    date: "2026-11-30",
    status: "published",
    bankId: first.id,
    content: first,
  });
interface State {
  activityDays: Record<string, ActivityDay>;
  setActivityDay: (groupId: string, day: ActivityDay) => void;
  notices: GroupNotice[];
  saveNotice: (notice: GroupNotice) => void;
  role: WorkspaceRole;
  setRole: (r: WorkspaceRole) => void;
  batchId: string;
  setBatchId: (id: string) => void;
  groupId: string;
  setGroupId: (id: string) => void;
  bank: BankEntry[];
  tasks: ReadingTask[];
  saveTask: (task: ReadingTask, pace: number) => void;
  activeBooks: Record<string, string>;
  startBook: (groupId: string, bookId: string) => void;
  readIds: string[];
  markRead: (id: string) => void;
  reflections: Record<string, string>;
  reflect: (id: string, text: string) => void;
}
const Context = createContext<State | null>(null);
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [activityDays, setActivityDays] = useState<Record<string, ActivityDay>>({});
  const [notices, setNotices] = useState<GroupNotice[]>([]);
  const [role, setRole] = useState<WorkspaceRole>("super_admin");
  const [batchId, setBatchId] = useState("batch-4");
  const [groupId, setGroupId] = useState("g-b4-10");
  const [bank, setBank] = useState(seedBank);
  const [tasks, setTasks] = useState(seedTasks);
  const [activeBooks, setActiveBooks] = useState<Record<string, string>>({});
  const [readIds, setReadIds] = useState<string[]>([]);
  const [reflections, setReflections] = useState<Record<string, string>>({});
  function saveTask(task: ReadingTask, pace: number) {
    if (!canPublish(role))
      throw new Error("Only the pace admin can prepare or publish reading tasks.");
    if (tasks.some((t) => t.groupId === task.groupId && t.date === task.date && t.id !== task.id))
      throw new Error("This date already has a task. Choose another date.");
    if (tasks.some((t) => t.id === task.id && t.status === "published"))
      throw new Error("This task has already been published.");
    let bankId = task.bankId;
    if (task.status === "published") {
      const key = bankKey(task.bookId, pace, task.step);
      const existing = bank.find((e) => e.id === key);
      bankId = existing?.id ?? key;
      if (!existing)
        setBank((s) =>
          s.some((e) => e.id === key)
            ? s
            : [
                ...s,
                {
                  ...task.content,
                  id: key,
                  bookId: task.bookId,
                  pace,
                  step: task.step,
                  sourceGroupId: task.groupId,
                },
              ],
        );
    }
    setTasks((s) => putTask(s, { ...task, bankId }));
  }
  return (
    <Context.Provider
      value={{
        activityDays,
        setActivityDay: (id, day) => setActivityDays((items) => ({ ...items, [id]: day })),
        notices,
        saveNotice: (notice) => {
          const next = putNotice(notices, notice, role);
          setNotices(next);
        },
        role,
        setRole,
        batchId,
        setBatchId,
        groupId,
        setGroupId,
        bank,
        tasks,
        saveTask,
        activeBooks,
        startBook: (id, bookId) => setActiveBooks((s) => ({ ...s, [id]: bookId })),
        readIds,
        markRead: (id) => setReadIds((s) => (s.includes(id) ? s : [...s, id])),
        reflections,
        reflect: (id, text) => {
          setReflections((s) => ({ ...s, [id]: text }));
          setReadIds((s) => (s.includes(id) ? s : [...s, id]));
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useWorkspace() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error("Workspace provider is required");
  return ctx;
}
