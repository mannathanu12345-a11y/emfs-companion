import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  MessageSquareText,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAdminStore } from "@/lib/curriculum/admin-store";
import { DEMO_TODAY, useWorkspace } from "@/lib/curriculum/workspace-store";
import { readingPosition } from "@/lib/curriculum/task-engine";
import {
  currentReadStreak,
  formatShortDate,
  getGroupMembers,
  groupWeekAverage,
  mondayFor,
  readingDatesForWeek,
  weeklySummary,
} from "@/lib/curriculum/member-activity";
import { PageTitle } from "./library";
import { Status } from "./monitoring";

import { GroupActivities } from "./group-activities";
import { dayBehavior } from "@/lib/curriculum/group-activities";

export function PaceOverview() {
  const { books, groups, batches } = useAdminStore();
  const { groupId, tasks, activeBooks, activityDays } = useWorkspace();
  const group = groups.find((item) => item.id === groupId);
  const book = books.find((item) => item.id === (activeBooks[groupId] ?? books[0]?.id));
  const batch = batches.find((item) => item.id === group?.batchId);
  const position = readingPosition(
    tasks,
    groupId,
    book?.id ?? "",
    group?.size ?? 10,
    book?.pageCount ?? 0,
  );
  const readingDay = dayBehavior(activityDays[groupId]?.kind ?? "reading").readingRequired;
  const todayTask = tasks.find((task) => task.groupId === groupId && task.date === DEMO_TODAY);
  const members = getGroupMembers(groupId);
  const weekDates = readingDatesForWeek(mondayFor(DEMO_TODAY));
  const average = groupWeekAverage(members, weekDates);
  const readingsLeft = position.range
    ? Math.ceil(((book?.pageCount ?? 0) - position.cursor) / (group?.size ?? 10))
    : 0;
  const needsAttention = members
    .map((member) => ({ member, summary: weeklySummary(member, weekDates) }))
    .filter((item) => item.summary.percent < 75)
    .sort((a, b) => a.summary.percent - b.summary.percent);
  if (!group || !book) return <p>No reading group or book is available.</p>;

  return (
    <>
      <PageTitle
        eyebrow={`${batch?.name ?? "Batch"} / ${group.name}`}
        title="Assalamu alaikum, Amina"
        action={
          <Button asChild>
            <Link to="/pace-workspace/compose">
              {!readingDay
                ? "Prepare group posts"
                : todayTask
                  ? "Open today’s task"
                  : "Prepare today’s task"}
              <ArrowRight />
            </Link>
          </Button>
        }
      />
      <GroupActivities compact />
      <div className="mb-8 grid grid-cols-2 gap-x-5 gap-y-7 border-y border-border py-6 lg:grid-cols-4">
        {[
          {
            label: "Pages remaining",
            value: Math.max(0, book.pageCount - position.cursor),
            note: `of ${book.pageCount} pages`,
            icon: BookOpen,
          },
          {
            label: "Readings left",
            value: readingsLeft,
            note: "at the current pace",
            icon: Clock3,
          },
          {
            label: "Weekly attendance",
            value: `${average}%`,
            note: "based on reflections",
            icon: ClipboardCheck,
          },
          {
            label: "Members to follow up",
            value: needsAttention.length,
            note: `from ${members.length} members`,
            icon: Users,
          },
        ].map((metric) => (
          <div key={metric.label}>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <metric.icon className="size-4" />
              {metric.label}
            </div>
            <p className="mt-3 text-3xl font-semibold">{metric.value}</p>
            <p className="mt-1 text-xs text-muted-foreground">{metric.note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-7 lg:grid-cols-[minmax(0,1.35fr)_minmax(280px,.65fr)]">
        <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs text-muted-foreground">CURRENT BOOK · STEP {position.step}</p>
              <h2 className="mt-2 text-2xl font-semibold">{book.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{book.author}</p>
            </div>
            <span className="text-sm font-semibold">
              {Math.round((position.cursor / book.pageCount) * 100)}%
            </span>
          </div>
          <progress
            className="reading-progress mt-6 w-full"
            value={position.cursor}
            max={book.pageCount}
          />
          <div className="mt-2 flex justify-between text-xs text-muted-foreground">
            <span>{position.cursor} pages completed</span>
            <span>{book.pageCount} total</span>
          </div>
          <div className="mt-6 border-t border-border pt-5">
            <p className="text-sm font-semibold">
              {position.range
                ? `Next reading · EN ${position.range.start}–${position.range.end}`
                : "Book completed"}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              {group.size} pages per reading · {readingsLeft} readings remaining
            </p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Button asChild variant="outline">
              <Link to="/pace-workspace/compose">
                {!readingDay
                  ? "Prepare group posts"
                  : todayTask?.status === "published"
                    ? "View published task"
                    : "Prepare task"}
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild variant="ghost">
              <Link to="/pace-workspace/progress">View group progress</Link>
            </Button>
          </div>
        </section>

        <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">
              {readingDay ? "Today’s task" : "Today’s posts"}
            </h2>
            {readingDay && <Status status={todayTask?.status ?? "not prepared"} />}
          </div>
          {!readingDay ? (
            <p className="mt-5 text-sm text-muted-foreground">
              No reading task required today. Prepare the reminder, break notice, or book-transition
              posts in the task workspace.
            </p>
          ) : todayTask ? (
            <>
              <p className="mt-5 font-semibold">{todayTask.content.title}</p>
              <p className="mt-2 text-sm text-muted-foreground">
                Step {todayTask.step} · EN {todayTask.content.start}–{todayTask.content.end}
              </p>
              <p className="mt-4 text-xs text-muted-foreground">
                {todayTask.status === "published"
                  ? "Saved for this group. Telegram is not connected in this demo."
                  : "Finish the draft before publishing."}
              </p>
            </>
          ) : (
            <p className="mt-5 text-sm text-muted-foreground">
              No task has been prepared for {formatShortDate(DEMO_TODAY)}.
            </p>
          )}
          <Button asChild variant="outline" className="mt-5 w-full">
            <Link to="/pace-workspace/compose">Open task workspace</Link>
          </Button>
        </section>
      </div>

      <div className="mt-7 grid gap-7 lg:grid-cols-2">
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">This week</h2>
            <Button asChild variant="ghost" size="sm">
              <Link to="/pace-workspace/attendance">
                Full report
                <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="rounded-lg border border-border bg-card p-5">
            <div className="mb-5 flex items-end justify-between">
              <div>
                <p className="text-3xl font-semibold">{average}%</p>
                <p className="mt-1 text-xs text-muted-foreground">Group attendance</p>
              </div>
              <CalendarCheck className="size-5 text-teal" />
            </div>
            {weekDates.map((date) => {
              const active =
                date <= DEMO_TODAY
                  ? members.filter((member) => {
                      const activity = weeklySummary(member, [date]);
                      return activePercent(activity);
                    }).length
                  : 0;
              return (
                <div
                  key={date}
                  className="mt-3 grid grid-cols-[70px_1fr_45px] items-center gap-3 text-xs"
                >
                  <span>{formatShortDate(date)}</span>
                  <div className="h-2 rounded-full bg-muted">
                    <div
                      className="h-full rounded-full bg-teal"
                      style={{
                        width: `${date <= DEMO_TODAY ? (active / members.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <span className="text-right text-muted-foreground">
                    {date <= DEMO_TODAY ? `${active}/${members.length}` : "Upcoming"}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Member follow-up</h2>
            <Button asChild variant="ghost" size="sm">
              <Link to="/pace-workspace/members">
                View roster
                <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {needsAttention.slice(0, 4).map(({ member, summary }) => (
              <Link
                to="/pace-workspace/members"
                key={member.id}
                className="flex items-center gap-3 py-4"
              >
                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-container text-xs font-semibold">
                  {member.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold">{member.name}</span>
                  <span className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <MessageSquareText className="size-3" />
                    {summary.present}/{summary.possible} reflections this week
                  </span>
                </span>
                <span className="text-xs text-muted-foreground">
                  {currentReadStreak(member)} day read streak
                </span>
              </Link>
            ))}
            {!needsAttention.length && (
              <p className="flex items-center gap-2 py-6 text-sm">
                <CheckCircle2 className="size-4 text-success" />
                Everyone is participating this week.
              </p>
            )}
          </div>
        </section>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        Sample member activity · Attendance counts reflections. Daily read marks track streaks and
        full-week recognition separately.
      </p>
    </>
  );
}

function activePercent(summary: { percent: number }) {
  return summary.percent === 100;
}
