import type { WorkspaceRole } from "./workspace-rules";
export const DAY_KINDS = ["reading", "attendance", "break", "final_reading", "completed"] as const;
export type DayKind = (typeof DAY_KINDS)[number];
export type NoticeKind = "attendance" | "break" | "celebration" | "introduction";
export const DAY_LABELS: Record<DayKind, string> = {
  reading: "Reading day",
  attendance: "Attendance day",
  break: "Break day",
  final_reading: "Last reading day",
  completed: "Book finished",
};
export interface ActivityDay {
  kind: DayKind;
  breakEnd: string;
}
export interface GroupNotice {
  id: string;
  groupId: string;
  bookId: string;
  date: string;
  kind: NoticeKind;
  title: string;
  text: string;
  status: "draft" | "scheduled" | "visible";
  scheduledFor: string;
}
export function dayBehavior(kind: DayKind) {
  return {
    readingRequired: kind === "reading" || kind === "final_reading",
    noticeKinds: (kind === "attendance"
      ? ["attendance"]
      : kind === "break"
        ? ["break"]
        : kind === "final_reading" || kind === "completed"
          ? ["celebration", "introduction"]
          : []) as NoticeKind[],
  };
}
export function resumeReadingDate(end: string, readingDays: number[]): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(end) || !readingDays.length) return null;
  const date = new Date(`${end}T00:00:00Z`);
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== end) return null;
  for (let i = 0; i < 7; i++) {
    date.setUTCDate(date.getUTCDate() + 1);
    if (readingDays.includes(date.getUTCDay())) return date.toISOString().slice(0, 10);
  }
  return null;
}
export function putNotice(
  list: GroupNotice[],
  notice: GroupNotice,
  role: WorkspaceRole,
): GroupNotice[] {
  if (role !== "pace_admin")
    throw new Error("Switch to the pace admin workspace to save a notice.");
  if (!notice.title.trim() || !notice.text.trim())
    throw new Error("Add a title and message first.");
  if (
    notice.status === "scheduled" &&
    (!notice.scheduledFor || notice.scheduledFor <= `${notice.date}T00:00`)
  )
    throw new Error("Choose a scheduling time after the start of this sample day.");
  const same = (item: GroupNotice) =>
    item.groupId === notice.groupId &&
    item.bookId === notice.bookId &&
    item.date === notice.date &&
    item.kind === notice.kind;
  return [...list.filter((item) => !same(item)), notice];
}
