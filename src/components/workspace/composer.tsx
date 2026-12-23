import { useState } from "react";
import {
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Pencil,
  Save,
  Send,
  X,
  BookOpen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAdminStore } from "@/lib/curriculum/admin-store";
import {
  DEMO_TODAY,
  useWorkspace,
  type ReadingContent,
  type TaskStatus,
} from "@/lib/curriculum/workspace-store";
import { readingPosition } from "@/lib/curriculum/task-engine";
import { bookTaskSteps, todayBookStep } from "@/lib/curriculum/book-task-steps";
import { canPublish } from "@/lib/curriculum/workspace-rules";
import { FormattedMessage } from "./telegram-preview";
import { TaskTextEditor } from "./task-text-editor";

import { GroupActivities } from "./group-activities";
import { dayBehavior } from "@/lib/curriculum/group-activities";

type StepRow = ReturnType<typeof bookTaskSteps>[number];

export function TaskComposer() {
  const { groupId, activeBooks } = useWorkspace();
  return <DailyTasks key={`${groupId}:${activeBooks[groupId] ?? ""}`} />;
}

function DailyTasks() {
  const { books, groups, batches } = useAdminStore();
  const { groupId, activeBooks, tasks, bank, role, activityDays } = useWorkspace();
  const group = groups.find((item) => item.id === groupId);
  const activeBook = books.find((item) => item.id === (activeBooks[groupId] ?? books[0]?.id));
  const [bookId, setBookId] = useState(activeBook?.id ?? "");
  const [showAll, setShowAll] = useState(false);
  const [opened, setOpened] = useState<number | null>(null);
  const [editing, setEditing] = useState<number | null>(null);
  if (!group || !activeBook) return <p>No reading group or book is available.</p>;
  const book = books.find((item) => item.id === bookId) ?? activeBook;
  const position = readingPosition(tasks, groupId, activeBook.id, group.size, activeBook.pageCount);
  const todayStep = todayBookStep(tasks, groupId, activeBook.id, DEMO_TODAY, position.step);
  const activeRows = bookTaskSteps(activeBook, group.size, groupId, bank, tasks);
  const today = activeRows.find((row) => row.step === todayStep);
  const rows = bookTaskSteps(book, group.size, groupId, bank, tasks);
  const allowed = canPublish(role);
  function openToday(edit: boolean) {
    setBookId(activeBook?.id ?? "");
    setOpened(todayStep);
    setEditing(edit ? todayStep : null);
  }
  return (
    <TooltipProvider delayDuration={150}>
      <div className="min-w-0 max-w-full [overflow-wrap:anywhere]">
        <header className="mb-7">
          <p className="mb-2 text-xs text-muted-foreground">
            {batches.find((item) => item.id === group.batchId)?.name} / {group.name}
          </p>
          <h1 className="text-3xl font-semibold">Daily tasks</h1>
        </header>
        <GroupActivities />
        {dayBehavior(activityDays[groupId]?.kind ?? "reading").readingRequired && (
          <section aria-label="Today's task" className="mb-9 border-y border-border py-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <CalendarClock className="size-5 text-teal" />
                Today’s task
              </h2>
              <span className="text-xs text-muted-foreground">1 December 2026 · Sample date</span>
            </div>
            <p className="mt-4 text-xl font-semibold">{activeBook.title}</p>
            {today ? (
              <>
                <div className="mt-3 flex flex-col gap-1">
                  <p className="font-medium">Step {today.step}</p>
                  <PageRange content={today.content} />
                  <p className="mt-1 text-xs text-muted-foreground">
                    {today.task?.date === DEMO_TODAY
                      ? statusLabel(today)
                      : today.entry
                        ? "Bank task ready · Not prepared for today"
                        : "Not prepared"}
                  </p>
                </div>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Button onClick={() => openToday(!today.entry && !today.task)}>
                    {today.task?.status === "published" ? <Eye /> : <Pencil />}
                    {today.task?.status === "published"
                      ? "View today’s task"
                      : today.task
                        ? "Open today’s task"
                        : "Prepare today’s task"}
                  </Button>
                  {(today.entry || today.task) && (
                    <Button variant="outline" onClick={() => openToday(false)}>
                      <Eye />
                      Preview
                    </Button>
                  )}
                </div>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                This book is complete. Choose the next book from the roadmap.
              </p>
            )}
            {book.id === activeBook.id && today && opened === today.step && !showAll && (
              <div className="mt-6">
                <TaskStepCard
                  row={today}
                  bookId={activeBook.id}
                  bookTitle={activeBook.title}
                  bookPages={activeBook.pageCount}
                  editions={activeBook.editions}
                  isOpen
                  isEditing={editing === today.step}
                  allowed={allowed}
                  onToggle={() => {
                    setOpened(null);
                    setEditing(null);
                  }}
                  onEdit={() => setEditing(today.step)}
                  onCloseEdit={() => setEditing(null)}
                />
              </div>
            )}
          </section>
        )}
        <section aria-label="Book tasks" className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <BookOpen className="size-5" />
              Book tasks
            </h2>
            <Button variant="outline" onClick={() => setShowAll(!showAll)}>
              {showAll ? <ChevronUp /> : <ChevronDown />}
              {showAll ? "Hide all tasks" : "Show all tasks"}
            </Button>
          </div>
          {showAll && (
            <>
              <div className="my-5 min-w-0 max-w-sm">
                <Select
                  value={book.id}
                  onValueChange={(id) => {
                    setBookId(id);
                    setOpened(null);
                    setEditing(null);
                  }}
                >
                  <SelectTrigger
                    className="w-full min-w-0 [&>span]:truncate"
                    aria-label="Task book"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {books.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.title}
                        {item.id === activeBook.id ? " · Current" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-4">
                {rows.map((row) => (
                  <TaskStepCard
                    key={`${groupId}:${book.id}:${row.step}`}
                    row={row}
                    bookId={book.id}
                    bookTitle={book.title}
                    bookPages={book.pageCount}
                    editions={book.editions}
                    isOpen={opened === row.step}
                    isEditing={editing === row.step}
                    allowed={allowed}
                    onToggle={() => {
                      setOpened(opened === row.step ? null : row.step);
                      setEditing(null);
                    }}
                    onEdit={() => {
                      setOpened(row.step);
                      setEditing(row.step);
                    }}
                    onCloseEdit={() => setEditing(null)}
                  />
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </TooltipProvider>
  );
}

function statusLabel(row: StepRow) {
  if (row.task)
    return `${row.task.status.charAt(0).toUpperCase()}${row.task.status.slice(1)} · ${row.task.date}`;
  return row.entry ? "Bank task ready" : "Not created";
}
function PageRange({ content }: { content: ReadingContent }) {
  return (
    <p className="text-xs leading-6 text-muted-foreground">
      EN pages {content.start}–{content.end}
      {content.amStart !== null && content.amEnd !== null
        ? ` · AM pages ${content.amStart}–${content.amEnd}`
        : ""}
    </p>
  );
}
function IconAction({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0"
          aria-label={label}
          onClick={onClick}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}
function TaskStepCard({
  row,
  bookId,
  bookPages,
  editions,
  isOpen,
  isEditing,
  allowed,
  onToggle,
  onEdit,
  onCloseEdit,
}: {
  row: StepRow;
  bookId: string;
  bookTitle: string;
  bookPages: number;
  editions: string[];
  isOpen: boolean;
  isEditing: boolean;
  allowed: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onCloseEdit: () => void;
}) {
  const { content } = row;
  const published = row.task?.status === "published";
  return (
    <article className="min-w-0 max-w-full rounded-lg border border-border bg-card">
      <div className="flex min-w-0 items-start gap-2 p-4">
        <Button
          variant="ghost"
          aria-label={`Open step ${row.step}`}
          aria-expanded={isOpen}
          className="h-auto min-w-0 flex-1 justify-start whitespace-normal p-0 text-left hover:bg-transparent"
          onClick={onToggle}
        >
          <span className="flex min-w-0 flex-col gap-1">
            <span className="font-semibold">Step {row.step}</span>
            <PageRange content={content} />
            <span className="text-xs font-normal text-muted-foreground">
              {statusLabel(row)}
              {row.task && row.entry && row.task.content.html !== row.entry.html
                ? " · Group version"
                : ""}
            </span>
          </span>
        </Button>
        {isOpen && (
          <IconAction label={`Close step ${row.step}`} onClick={onToggle}>
            <X />
          </IconAction>
        )}
        {allowed && !published && (
          <IconAction label={`Edit step ${row.step}`} onClick={onEdit}>
            <Pencil />
          </IconAction>
        )}
      </div>
      {isOpen && (
        <div className="min-w-0 px-4 pb-4 sm:px-5 sm:pb-5">
          {content.image && (
            <img
              src={content.image}
              alt={`Step ${row.step} reading image`}
              className="mb-5 max-h-96 w-full object-contain"
            />
          )}
          {isEditing ? (
            <StepEditor
              key={`${row.step}:${row.task?.id ?? "new"}`}
              row={row}
              bookId={bookId}
              bookPages={bookPages}
              editions={editions}
              onClose={onCloseEdit}
            />
          ) : (
            <>
              {content.title && <h3 className="mb-3 font-semibold">{content.title}</h3>}
              {content.html ? (
                <div className="min-w-0 [overflow-wrap:anywhere] [&_*]:max-w-full">
                  <FormattedMessage html={content.html} />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No task has been created for this step.
                </p>
              )}
              {!published && allowed && (
                <StepDelivery
                  key={`${row.step}:${row.task?.status ?? "new"}:${row.task?.date ?? ""}`}
                  row={row}
                  bookId={bookId}
                  onEdit={onEdit}
                />
              )}
              {published && (
                <p className="mt-5 flex items-center gap-2 text-xs text-success-foreground">
                  <CheckCircle2 className="size-4" />
                  Published to this group · Telegram preview only
                </p>
              )}
            </>
          )}
        </div>
      )}
    </article>
  );
}

function StepEditor({
  row,
  bookId,
  bookPages,
  editions,
  onClose,
}: {
  row: StepRow;
  bookId: string;
  bookPages: number;
  editions: string[];
  onClose: () => void;
}) {
  const { saveTask, groupId } = useWorkspace();
  const { groups } = useAdminStore();
  const group = groups.find((item) => item.id === groupId);
  const [content, setContent] = useState<ReadingContent>({ ...row.content });
  const [date, setDate] = useState(row.task?.date || DEMO_TODAY);
  const [error, setError] = useState("");
  function save() {
    if (!group) return;
    if (!date || date < DEMO_TODAY) {
      setError("Choose today or a future date.");
      return;
    }
    if (!content.title.trim() || !content.html.replace(/<[^>]*>/g, "").trim()) {
      setError("Add a title and message.");
      return;
    }
    if (content.start < 1 || content.end < content.start || content.end > bookPages) {
      setError("Enter a valid English page range.");
      return;
    }
    if (
      (content.amStart === null) !== (content.amEnd === null) ||
      (content.amStart !== null &&
        content.amEnd !== null &&
        (content.amStart < 1 || content.amEnd < content.amStart))
    ) {
      setError("Enter both Amharic page numbers in order, or leave both blank.");
      return;
    }
    try {
      saveTask(
        {
          id: row.task?.id ?? crypto.randomUUID(),
          groupId,
          bookId,
          step: row.step,
          date,
          status: "draft",
          bankId: row.entry?.id ?? null,
          content,
        },
        group.size,
      );
      onClose();
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to save.");
    }
  }
  return (
    <div className="min-w-0 space-y-4">
      <p className="text-xs text-muted-foreground">
        {row.entry
          ? "Changes apply only to your group. The bank version stays unchanged."
          : "The first publication adds this step to the shared bank."}
      </p>
      <Label className="grid min-w-0 max-w-xs gap-2">
        Posting date · EAT
        <Input
          aria-label={`Draft date for step ${row.step}`}
          className="min-w-0 w-full"
          type="date"
          min={DEMO_TODAY}
          value={date}
          onChange={(event) => setDate(event.target.value)}
        />
      </Label>
      <Label className="grid gap-2">
        Task title
        <Input
          aria-label="Task title"
          value={content.title}
          onChange={(event) => setContent({ ...content, title: event.target.value })}
        />
      </Label>
      {!row.entry && (
        <>
          <div className="grid min-w-0 grid-cols-2 gap-3">
            {(["start", "end"] as const).map((field) => (
              <Label key={field} className="grid min-w-0 gap-2">
                English {field === "start" ? "from" : "to"}
                <Input
                  className="min-w-0"
                  aria-label={`English ${field}`}
                  type="number"
                  min={1}
                  max={bookPages}
                  value={content[field]}
                  onChange={(event) =>
                    setContent({ ...content, [field]: Number(event.target.value) })
                  }
                />
              </Label>
            ))}
          </div>
          {editions.includes("AM") && (
            <div className="grid min-w-0 grid-cols-2 gap-3">
              {(["amStart", "amEnd"] as const).map((field) => (
                <Label key={field} className="grid min-w-0 gap-2">
                  Amharic {field === "amStart" ? "from" : "to"}
                  <Input
                    className="min-w-0"
                    aria-label={field}
                    type="number"
                    min={1}
                    placeholder="Optional"
                    value={content[field] ?? ""}
                    onChange={(event) =>
                      setContent({
                        ...content,
                        [field]: event.target.value ? Number(event.target.value) : null,
                      })
                    }
                  />
                </Label>
              ))}
            </div>
          )}
        </>
      )}
      <div>
        <p className="mb-2 text-sm font-medium">Post message</p>
        <TaskTextEditor
          initialHtml={content.html}
          onChange={(html) => setContent((current) => ({ ...current, html }))}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-end gap-2">
        <IconAction label="Cancel editing" onClick={onClose}>
          <X />
        </IconAction>
        <Button onClick={save}>
          <Save />
          Save draft
        </Button>
      </div>
    </div>
  );
}

function StepDelivery({
  row,
  bookId,
  onEdit,
}: {
  row: StepRow;
  bookId: string;
  onEdit: () => void;
}) {
  const { saveTask, groupId } = useWorkspace();
  const { groups } = useAdminStore();
  const group = groups.find((item) => item.id === groupId);
  const [date, setDate] = useState(row.task?.date || DEMO_TODAY);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  function submit(status: TaskStatus) {
    if (!group) return;
    setError("");
    if (!row.content.html.replace(/<[^>]*>/g, "").trim() || !row.content.title.trim()) {
      setError("Create this step’s task before scheduling or publishing.");
      return;
    }
    if (!date || date < DEMO_TODAY) {
      setError("Choose today or a future date.");
      return;
    }
    if (status === "published" && date !== DEMO_TODAY) {
      setError("Use Schedule for a future date.");
      return;
    }
    try {
      saveTask(
        {
          id: row.task?.id ?? crypto.randomUUID(),
          groupId,
          bookId,
          step: row.step,
          date,
          status,
          bankId: row.entry?.id ?? null,
          content: row.content,
        },
        group.size,
      );
      setFeedback(
        status === "published"
          ? "Published in the sample workspace. Telegram is not connected."
          : "Schedule saved in the sample workspace. No Telegram post will be sent.",
      );
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to save.");
    }
  }
  return (
    <div className="mt-5 min-w-0 space-y-3">
      {row.entry || row.task ? (
        <>
          <Label className="grid min-w-0 max-w-xs gap-2">
            Posting date · EAT
            <Input
              aria-label={`Posting date for step ${row.step}`}
              className="min-w-0 w-full"
              type="date"
              min={DEMO_TODAY}
              value={date}
              onChange={(event) => setDate(event.target.value)}
            />
          </Label>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => submit("scheduled")}>
              <CalendarClock />
              Schedule
            </Button>
            <Button onClick={() => submit("published")}>
              <Send />
              {row.entry ? "Approve & publish" : "Publish & save to bank"}
            </Button>
          </div>
        </>
      ) : (
        <Button variant="outline" onClick={onEdit}>
          <Pencil />
          Create task for step {row.step}
        </Button>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {feedback && (
        <p role="status" className="text-xs text-muted-foreground">
          {feedback}
        </p>
      )}
    </div>
  );
}
