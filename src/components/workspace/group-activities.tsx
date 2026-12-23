import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  Bell,
  Coffee,
  PartyPopper,
  BookOpen,
  Send,
  Smartphone,
  CalendarClock,
  Check,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAdminStore } from "@/lib/curriculum/admin-store";
import { DEMO_TODAY, useWorkspace } from "@/lib/curriculum/workspace-store";
import {
  DAY_KINDS,
  DAY_LABELS,
  dayBehavior,
  resumeReadingDate,
  type NoticeKind,
  type GroupNotice,
} from "@/lib/curriculum/group-activities";
import { canPublish } from "@/lib/curriculum/workspace-rules";
import { cn } from "@/lib/utils";
const noticeLabels: Record<NoticeKind, string> = {
  attendance: "Attendance reminder",
  break: "Break notice",
  celebration: "Book celebration",
  introduction: "Next-book introduction",
};
const icons = { attendance: Bell, break: Coffee, celebration: PartyPopper, introduction: BookOpen };
const explanations = {
  reading: "Prepare the reading task below. Reading marks and reflection attendance stay separate.",
  attendance:
    "No new pages today. Invite members to submit their reflection; the reminder itself never marks attendance.",
  break: "No reading required. This preview leaves existing tasks and member history unchanged.",
  final_reading:
    "Keep the final reading task and add a celebration or next-book introduction alongside it.",
  completed:
    "No extra reading step. Celebrate the group milestone without changing individual completion records.",
};
export function GroupActivities({ compact = false }: { compact?: boolean }) {
  const { groupId, activityDays, setActivityDay, activeBooks, notices } = useWorkspace();
  const { books, groups } = useAdminStore();
  const group = groups.find((item) => item.id === groupId);
  const book = books.find((item) => item.id === (activeBooks[groupId] ?? books[0]?.id));
  const day = activityDays[groupId] ?? { kind: "reading", breakEnd: DEMO_TODAY };
  if (!group || !book) return null;
  const nextBook = [...books].sort((a, b) => a.slot - b.slot).find((item) => item.slot > book.slot);
  const visible = notices.filter(
    (item) =>
      item.groupId === groupId &&
      item.bookId === book.id &&
      item.date === DEMO_TODAY &&
      item.status === "visible",
  );
  return (
    <section
      aria-label="Today's activity"
      className="mb-7 min-w-0 rounded-xl border border-border bg-card p-4 sm:p-6"
    >
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">1 December 2026 · Sample day</p>
          <h2 className="mt-1 text-xl font-semibold">Today’s activity</h2>
        </div>
        <div className="min-w-0">
          <Label className="mb-2 block text-xs" htmlFor="day-preview">
            Try a day condition
          </Label>
          <Select
            value={day.kind}
            onValueChange={(value) => {
              if (DAY_KINDS.some((kind) => kind === value))
                setActivityDay(groupId, { ...day, kind: value as typeof day.kind });
            }}
          >
            <SelectTrigger id="day-preview" className="w-full" aria-label="Try a day condition">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DAY_KINDS.map((kind) => (
                <SelectItem key={kind} value={kind}>
                  {DAY_LABELS[kind]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-muted-foreground">{explanations[day.kind]}</p>
      {visible.length > 0 && (
        <Button asChild variant="link" className="mt-3 h-auto px-0">
          <Link to="/member-workspace/today">Open member page preview</Link>
        </Button>
      )}
      {compact ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button asChild variant="outline">
            <Link to="/pace-workspace/compose">
              {day.kind === "reading" ? "Open reading task" : "Prepare group posts"}
            </Link>
          </Button>
          <span className="text-xs text-muted-foreground">
            {visible.length} notices visible to members · Sample
          </span>
        </div>
      ) : (
        <>
          {day.kind === "break" && (
            <div className="mt-5 max-w-sm">
              <Label htmlFor="break-end">Break ends (inclusive)</Label>
              <Input
                id="break-end"
                type="date"
                min={DEMO_TODAY}
                className="mt-2"
                value={day.breakEnd}
                onChange={(event) =>
                  setActivityDay(groupId, { ...day, breakEnd: event.target.value })
                }
              />
              <p className="mt-2 text-xs text-muted-foreground">
                Reading resumes:{" "}
                {resumeReadingDate(day.breakEnd, [1, 2, 3, 4, 5]) ?? "Choose a valid date"} · Sample
                Monday–Friday calendar
              </p>
            </div>
          )}
          <div className="mt-5 space-y-5">
            {dayBehavior(day.kind).noticeKinds.map((kind) => (
              <NoticeEditor
                key={`${groupId}:${book.id}:${kind}`}
                kind={kind}
                bookId={book.id}
                bookTitle={book.title}
                nextBookTitle={nextBook?.title ?? ""}
                breakEnd={day.breakEnd}
              />
            ))}
          </div>
          {(day.kind === "completed" || day.kind === "final_reading") && (
            <div className="mt-5 rounded-lg bg-surface-2 p-4">
              <p className="text-sm font-semibold">
                {nextBook ? `Up next · ${nextBook.title}` : "Last book in the catalog"}
              </p>
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                An introduction does not start the next book. Use the roadmap when the group is
                ready.
              </p>
              <Button asChild variant="ghost" className="mt-2">
                <Link to="/pace-workspace/roadmap">Open roadmap</Link>
              </Button>
            </div>
          )}
          <p className="mt-5 text-xs leading-5 text-muted-foreground">
            Preview controls only · Notices stay in this session. No Telegram messages are sent and
            the real calendar is not changed.
          </p>
        </>
      )}
    </section>
  );
}
function NoticeEditor({
  kind,
  bookId,
  bookTitle,
  nextBookTitle,
  breakEnd,
}: {
  kind: NoticeKind;
  bookId: string;
  bookTitle: string;
  nextBookTitle: string;
  breakEnd: string;
}) {
  const { groupId, notices, saveNotice, role } = useWorkspace();
  const saved = notices.find(
    (item) =>
      item.groupId === groupId &&
      item.bookId === bookId &&
      item.kind === kind &&
      item.date === DEMO_TODAY,
  );
  const template = () =>
    kind === "attendance"
      ? `Assalamu alaikum, readers.\n\nToday is our reflection day for ${bookTitle}. Share a lesson from your reading and one way you will apply it.\n\nSave your reflection in your member workspace. Your reflection records attendance.`
      : kind === "break"
        ? `Our group is taking a break through ${breakEnd}.\n\nNo new reading is required during the break. Reading resumes on ${resumeReadingDate(breakEnd, [1, 2, 3, 4, 5]) ?? "[confirm date]"}. Rest well and return ready to read together.`
        : kind === "celebration"
          ? `Congratulations on reaching the end of ${bookTitle}!\n\n[Add your summary of the book and the group's highlights.]\n\nWhat lesson will you carry forward? Save a final reflection in your member workspace.`
          : `Our next book is ${nextBookTitle || "[choose the next book]"}.\n\n[Add a short introduction and why we are reading it.]\n\nStart date: [confirm the date with your group].`;
  const [title, setTitle] = useState(saved?.title ?? noticeLabels[kind]);
  const [text, setText] = useState(saved?.text ?? template());
  const [schedule, setSchedule] = useState(saved?.scheduledFor ?? "2026-12-02T08:00");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const Icon = icons[kind];
  const changed = saved && (saved.text !== text || saved.title !== title);
  function save(status: GroupNotice["status"]) {
    setError("");
    try {
      if (
        kind === "break" &&
        (!resumeReadingDate(breakEnd, [1, 2, 3, 4, 5]) || breakEnd < DEMO_TODAY)
      )
        throw new Error("Choose a valid break end on or after the sample day.");
      saveNotice({
        id: `${groupId}:${bookId}:${DEMO_TODAY}:${kind}`,
        groupId,
        bookId,
        date: DEMO_TODAY,
        kind,
        title,
        text,
        status,
        scheduledFor: schedule,
      });
      setResult(
        status === "visible"
          ? "Visible in the member preview. Telegram has not been sent."
          : status === "scheduled"
            ? "Schedule saved in sample state only."
            : "Draft saved in this session.",
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the notice.");
    }
  }
  return (
    <article className="min-w-0 border-t border-border pt-5">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex min-w-0 items-center gap-2 font-semibold">
          <Icon className="size-4 shrink-0 text-teal" />
          {noticeLabels[kind]}
        </h3>
        <span className="shrink-0 text-xs text-muted-foreground">
          {changed
            ? "Unsaved changes"
            : saved?.status === "visible"
              ? "Member-visible"
              : (saved?.status ?? "Not saved")}
        </span>
      </div>
      <div className="mt-4 grid min-w-0 gap-5 xl:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setText(template());
                setResult("");
              }}
            >
              Use template
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setText("");
                setResult("");
              }}
            >
              Write my own
            </Button>
          </div>
          <div>
            <Label htmlFor={`${kind}-title`}>Post title</Label>
            <Input
              id={`${kind}-title`}
              value={title}
              className="mt-2"
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor={`${kind}-message`}>Message</Label>
            <Textarea
              id={`${kind}-message`}
              value={text}
              className="mt-2 min-h-52"
              onChange={(e) => setText(e.target.value)}
            />
          </div>
          <Button variant="outline" disabled={!canPublish(role)} onClick={() => save("draft")}>
            Save notice draft
          </Button>
        </div>
        <div className="min-w-0">
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <Send className="size-4" />
            Telegram preview · Not sent
          </p>
          <div className="rounded-xl bg-surface-2 p-4">
            <h4 className="break-words font-semibold">{title}</h4>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 [overflow-wrap:anywhere]">
              {text || "Your message appears here."}
            </p>
          </div>
          <p className="mb-2 mt-5 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <Smartphone className="size-4" />
            Member preview
          </p>
          <div className="rounded-xl border border-border p-4">
            <p className="text-xs text-muted-foreground">
              {saved?.status === "visible" ? "Visible now · Sample" : "Not visible until you share"}
            </p>
            <h4 className="mt-2 break-words font-semibold">{title}</h4>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 [overflow-wrap:anywhere]">
              {text || "Your message appears here."}
            </p>
            {kind === "attendance" && (
              <p className="mt-3 text-xs font-medium text-teal">Write reflection →</p>
            )}
          </div>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap items-end gap-3">
        <div className="min-w-0">
          <Label htmlFor={`${kind}-schedule`} className="text-xs">
            Schedule (EAT · sample)
          </Label>
          <Input
            id={`${kind}-schedule`}
            type="datetime-local"
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
            className="mt-2 w-full sm:w-auto"
          />
        </div>
        <Button variant="outline" disabled={!canPublish(role)} onClick={() => save("scheduled")}>
          <CalendarClock />
          Schedule preview
        </Button>
        <Button disabled={!canPublish(role)} onClick={() => save("visible")}>
          <Check />
          Show to members (sample)
        </Button>
      </div>
      {error && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {error}
        </p>
      )}
      {result && !error && (
        <p role="status" className="mt-3 text-xs text-muted-foreground">
          {result}
        </p>
      )}
      {!canPublish(role) && (
        <p className="mt-3 text-xs text-muted-foreground">
          Switch the workspace selector to Pace admin to save.
        </p>
      )}
    </article>
  );
}
export function MemberGroupNotices() {
  const { notices, groupId, activityDays, activeBooks } = useWorkspace();
  const { books } = useAdminStore();
  const bookId = activeBooks[groupId] ?? books[0]?.id;
  const items = notices.filter(
    (item) =>
      item.groupId === groupId &&
      item.bookId === bookId &&
      item.date === DEMO_TODAY &&
      item.status === "visible",
  );
  if (!items.length) return null;
  return (
    <section aria-label="Group notices" className="mb-7 space-y-4">
      <p className="text-xs text-muted-foreground">
        Selected pace-group preview · {DAY_LABELS[activityDays[groupId]?.kind ?? "reading"]} ·{" "}
        {DEMO_TODAY}
      </p>
      {items.map((item) => (
        <article key={item.id} className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-semibold">{item.title}</h2>
          <p className={cn("mt-3 whitespace-pre-wrap text-sm leading-6 [overflow-wrap:anywhere]")}>
            {item.text}
          </p>
          {item.kind === "attendance" && (
            <Button asChild variant="outline" className="mt-4">
              <Link to="/member-workspace/reflections">Write reflection</Link>
            </Button>
          )}
        </article>
      ))}
    </section>
  );
}
