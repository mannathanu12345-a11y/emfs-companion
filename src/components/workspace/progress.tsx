import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, BookCheck, Check, RotateCcw, Route, X } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAdminStore } from "@/lib/curriculum/admin-store";
import { DEMO_TODAY, useWorkspace } from "@/lib/curriculum/workspace-store";
import { readingPosition } from "@/lib/curriculum/task-engine";
import {
  BOOK_CHECK_PASS_MARK,
  bookQuestions,
  formatShortDate,
  getGroupMembers,
  gradeAssessment,
  groupWeekAverage,
  mondayFor,
  readingDatesForWeek,
  shiftDate,
} from "@/lib/curriculum/member-activity";
import { PageTitle } from "./library";

export function GroupProgress() {
  const { books, groups, batches } = useAdminStore();
  const { groupId, tasks, activeBooks } = useWorkspace();
  const [preview, setPreview] = useState(false);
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
  const members = getGroupMembers(groupId);
  const weeks = Array.from({ length: 5 }, (_, index) =>
    shiftDate(mondayFor(DEMO_TODAY), (index - 4) * 7),
  );
  const chartData = weeks.map((week) => ({
    week: formatShortDate(week),
    attendance: groupWeekAverage(members, readingDatesForWeek(week)),
  }));
  const questions = bookQuestions.filter((question) => question.bookId === book?.id);
  const scores = members
    .map((member) => member.bookCheckScore)
    .filter((score): score is number => score !== null);
  const averageScore = scores.length
    ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
    : 0;
  if (!group || !book) return <p>No reading group or book is available.</p>;
  const readingsLeft = position.range
    ? Math.ceil((book.pageCount - position.cursor) / group.size)
    : 0;

  return (
    <>
      <PageTitle
        eyebrow={`${batch?.name ?? "Batch"} / ${group.name}`}
        title="Group progress"
        action={
          <Button asChild variant="outline">
            <Link to="/pace-workspace/roadmap">
              <Route />
              Book roadmap
            </Link>
          </Button>
        }
      />
      <section className="rounded-lg border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground">CURRENT BOOK</p>
            <h2 className="mt-2 text-2xl font-semibold">{book.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {book.author} · {group.size} pages per reading
            </p>
          </div>
          <p className="text-3xl font-semibold">
            {Math.round((position.cursor / book.pageCount) * 100)}%
          </p>
        </div>
        <progress
          className="reading-progress mt-6 w-full"
          value={position.cursor}
          max={book.pageCount}
        />
        <div className="mt-6 grid grid-cols-3 gap-4 border-t border-border pt-5">
          <div>
            <p className="text-xs text-muted-foreground">Pages read</p>
            <p className="mt-2 text-xl font-semibold">
              {position.cursor} / {book.pageCount}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Readings left</p>
            <p className="mt-2 text-xl font-semibold">{readingsLeft}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Next step</p>
            <p className="mt-2 text-xl font-semibold">{position.range ? position.step : "Done"}</p>
          </div>
        </div>
      </section>

      <section className="mt-8">
        <div className="mb-4">
          <h2 className="text-xl font-semibold">Attendance trend</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Weekly attendance based on reflection submissions
          </p>
        </div>
        <div
          className="h-64 w-full rounded-lg border border-border bg-card px-2 py-5"
          aria-label="Five-week attendance chart"
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 15, left: -20, bottom: 0 }}>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="week"
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--card)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                }}
                formatter={(value) => [`${value}%`, "Attendance"]}
              />
              <Area
                type="monotone"
                dataKey="attendance"
                stroke="var(--teal)"
                fill="var(--accent)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="mt-9 border-t border-border pt-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs text-muted-foreground">GLOBAL BOOK QUESTION BANK</p>
            <h2 className="mt-2 text-xl font-semibold">Book completion check</h2>
            <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
              Reusable questions for every batch. Answers are marked automatically; scores stay
              separate from attendance.
            </p>
          </div>
          <Button onClick={() => setPreview(true)} disabled={!questions.length}>
            <BookCheck />
            Preview book check
          </Button>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-4 border-y border-border py-5">
          <div>
            <p className="text-xs text-muted-foreground">Questions</p>
            <p className="mt-2 text-2xl font-semibold">{questions.length}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Sample pass mark</p>
            <p className="mt-2 text-2xl font-semibold">{BOOK_CHECK_PASS_MARK}%</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Member average</p>
            <p className="mt-2 text-2xl font-semibold">
              {scores.length ? `${averageScore}%` : "—"}
            </p>
          </div>
        </div>
        <div className="mt-2 divide-y divide-border">
          {questions.map((question, index) => (
            <article key={question.id} className="py-5">
              <p className="text-sm font-semibold">
                {index + 1}. {question.prompt}
              </p>
              <p className="mt-2 text-xs text-muted-foreground">
                Correct answer: {question.options[question.correctIndex]}
              </p>
            </article>
          ))}
          {!questions.length && (
            <p className="py-6 text-sm text-muted-foreground">
              No completion questions have been added for this book.
            </p>
          )}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Prototype: question creation, member attempts and score storage are not connected yet.
        </p>
      </section>
      <Dialog open={preview} onOpenChange={setPreview}>
        <DialogContent className="max-h-[90dvh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{book.title} · Book check</DialogTitle>
            <DialogDescription>Member preview · Answers are marked automatically</DialogDescription>
          </DialogHeader>
          <AssessmentPreview onClose={() => setPreview(false)} />
        </DialogContent>
      </Dialog>
    </>
  );
}

function AssessmentPreview({ onClose }: { onClose: () => void }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const questions = bookQuestions.filter((question) => question.bookId === "book-sealed-nectar");
  const result = gradeAssessment(answers, questions);
  return (
    <div>
      <div className="space-y-6">
        {questions.map((question, index) => (
          <fieldset key={question.id}>
            <legend className="text-sm font-semibold">
              {index + 1}. {question.prompt}
            </legend>
            <div className="mt-3 space-y-2">
              {question.options.map((option, optionIndex) => {
                const selected = answers[question.id] === optionIndex;
                const correct = submitted && optionIndex === question.correctIndex;
                return (
                  <label
                    key={option}
                    className={`flex items-center gap-3 rounded-md border p-3 text-sm ${correct ? "border-success bg-accent" : "border-border"}`}
                  >
                    <input
                      type="radio"
                      name={question.id}
                      disabled={submitted}
                      checked={selected}
                      onChange={() =>
                        setAnswers((current) => ({ ...current, [question.id]: optionIndex }))
                      }
                    />
                    <span className="flex-1">{option}</span>
                    {submitted && correct && <Check className="size-4 text-success-foreground" />}
                    {submitted && selected && !correct && <X className="size-4 text-destructive" />}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
      {submitted && (
        <div role="status" className="mt-6 border-y border-border py-5">
          <p className="text-2xl font-semibold">
            {result.score}% · {result.passed ? "Passed" : "Review and try again"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {result.correct} of {result.total} correct · Sample pass mark {BOOK_CHECK_PASS_MARK}%
          </p>
        </div>
      )}
      <div className="mt-6 flex flex-wrap gap-2">
        {!submitted ? (
          <Button
            disabled={Object.keys(answers).length !== questions.length}
            onClick={() => setSubmitted(true)}
          >
            Mark my answers
            <ArrowRight />
          </Button>
        ) : (
          <Button
            variant="outline"
            onClick={() => {
              setAnswers({});
              setSubmitted(false);
            }}
          >
            <RotateCcw />
            Try again
          </Button>
        )}
        <Button variant="ghost" onClick={onClose}>
          Close preview
        </Button>
      </div>
    </div>
  );
}
