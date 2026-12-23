import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Award, Check, ChevronLeft, ChevronRight, Download, Minus, Users, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/lib/curriculum/workspace-store";
import { useAdminStore } from "@/lib/curriculum/admin-store";
import { DEMO_TODAY } from "@/lib/curriculum/workspace-store";
import {
  activityFor,
  currentReadStreak,
  formatShortDate,
  getGroupMembers,
  groupWeekAverage,
  hasFullWeekReadMark,
  isPresent,
  mondayFor,
  readingDatesForWeek,
  shiftDate,
  weeklySummary,
} from "@/lib/curriculum/member-activity";
import { PageTitle } from "./library";
import { GroupActivities } from "./group-activities";

export function WeeklyAttendance() {
  const { groupId } = useWorkspace();
  const { groups, batches } = useAdminStore();
  const [weekStart, setWeekStart] = useState(mondayFor(DEMO_TODAY));
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const group = groups.find((item) => item.id === groupId);
  const batch = batches.find((item) => item.id === group?.batchId);
  const members = getGroupMembers(groupId);
  const dates = readingDatesForWeek(weekStart);
  const average = groupWeekAverage(members, dates);
  const previousAverage = groupWeekAverage(members, readingDatesForWeek(shiftDate(weekStart, -7)));
  const isCurrentWeek = weekStart === mondayFor(DEMO_TODAY);

  async function exportPdf() {
    setExporting(true);
    setError("");
    try {
      const [{ jsPDF }, { default: autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);
      const doc = new jsPDF({ orientation: "landscape" });
      doc.setFontSize(16);
      doc.text("EMFSC Weekly Attendance", 14, 16);
      doc.setFontSize(10);
      doc.text(
        `${batch?.name ?? "Batch"} · ${group?.name ?? "Pace group"} · Week of ${formatShortDate(weekStart)}`,
        14,
        24,
      );
      doc.text(
        "Present = reflection submitted. Read streaks and full-week recognition are separate.",
        14,
        31,
      );
      autoTable(doc, {
        startY: 38,
        head: [
          [
            "Member",
            ...dates.map((date) => formatShortDate(date)),
            "Attendance",
            "Read streak",
            "Recognition",
          ],
        ],
        body: members.map((member) => {
          const summary = weeklySummary(member, dates);
          return [
            member.name,
            ...dates.map((date) =>
              date > DEMO_TODAY ? "—" : isPresent(activityFor(member, date)) ? "Present" : "Absent",
            ),
            `${summary.percent}% (${summary.present}/${summary.possible})`,
            `${currentReadStreak(member)} days`,
            hasFullWeekReadMark(
              dates.filter((date) => date <= DEMO_TODAY).map((date) => activityFor(member, date)),
            )
              ? "Full-week reader"
              : "—",
          ];
        }),
        styles: { fontSize: 9, cellPadding: 3 },
        columnStyles: {
          0: { cellWidth: 44 },
          6: { cellWidth: 31 },
          7: { cellWidth: 23 },
          8: { cellWidth: 31 },
        },
      });
      doc.save(`EMFSC-attendance-${groupId}-${weekStart}.pdf`);
    } catch {
      setError("The PDF could not be created. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <PageTitle
        eyebrow={`${batch?.name ?? "Batch"} / ${group?.name ?? "Pace group"}`}
        title="Weekly attendance"
        action={
          <Button onClick={exportPdf} disabled={exporting}>
            <Download />
            {exporting ? "Creating PDF…" : "Export PDF"}
          </Button>
        }
      />
      <GroupActivities compact />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-y border-border py-4">
        <Button variant="outline" size="sm" onClick={() => setWeekStart(shiftDate(weekStart, -7))}>
          <ChevronLeft />
          Previous week
        </Button>
        <div className="text-center">
          <p className="text-sm font-semibold">Week of {formatShortDate(weekStart)}</p>
          <p className="mt-1 text-xs text-muted-foreground">Monday–Friday reading report</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          disabled={isCurrentWeek}
          onClick={() => setWeekStart(shiftDate(weekStart, 7))}
        >
          Next week
          <ChevronRight />
        </Button>
      </div>
      <div className="mb-7 grid grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-muted-foreground">This week</p>
          <p className="mt-2 text-3xl font-semibold">{average}%</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Previous week</p>
          <p className="mt-2 text-3xl font-semibold">{previousAverage}%</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Members</p>
          <p className="mt-2 text-3xl font-semibold">{members.length}</p>
        </div>
      </div>
      {error && (
        <p role="alert" className="mb-4 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="overflow-x-auto border-y border-border">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-surface-2 text-xs text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Member</th>
              {dates.map((date) => (
                <th key={date} className="px-3 py-3 text-center font-medium">
                  {new Intl.DateTimeFormat("en", { weekday: "short", timeZone: "UTC" }).format(
                    new Date(`${date}T00:00:00Z`),
                  )}
                  <span className="mt-1 block">{formatShortDate(date)}</span>
                </th>
              ))}
              <th className="px-3 py-3 text-center font-medium">Attendance</th>
              <th className="px-4 py-3 text-right font-medium">Read streak</th>
              <th className="px-4 py-3 text-right font-medium">Recognition</th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => {
              const summary = weeklySummary(member, dates);
              const elapsedActivities = dates
                .filter((date) => date <= DEMO_TODAY)
                .map((date) => activityFor(member, date));
              const fullWeek = hasFullWeekReadMark(elapsedActivities);
              return (
                <tr key={member.id} className="border-t border-border">
                  <td className="px-4 py-4 font-medium">{member.name}</td>
                  {dates.map((date) => {
                    const future = date > DEMO_TODAY;
                    const present = !future && isPresent(activityFor(member, date));
                    return (
                      <td key={date} className="px-3 py-4 text-center">
                        {future ? (
                          <Minus
                            className="mx-auto size-4 text-muted-foreground"
                            aria-label="Upcoming"
                          />
                        ) : present ? (
                          <Check
                            className="mx-auto size-4 text-success-foreground"
                            aria-label={`Present on ${date}`}
                          />
                        ) : (
                          <X
                            className="mx-auto size-4 text-muted-foreground"
                            aria-label={`Absent on ${date}`}
                          />
                        )}
                      </td>
                    );
                  })}
                  <td className="px-3 py-4 text-center">
                    <span className="font-semibold">{summary.percent}%</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {summary.present}/{summary.possible}
                    </span>
                  </td>
                  <td className="px-4 py-4 text-right">{currentReadStreak(member)} days</td>
                  <td className="px-4 py-4 text-right text-xs">
                    {fullWeek ? (
                      <span className="inline-flex items-center gap-1 font-medium text-gold-foreground">
                        <Award className="size-4" />
                        Full-week reader
                      </span>
                    ) : elapsedActivities.length < 5 ? (
                      "In progress"
                    ) : (
                      "—"
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-5 flex items-start gap-2 text-xs text-muted-foreground">
        <Users className="mt-0.5 size-4 shrink-0" />
        <p>
          A member is present when they submit a reflection. Daily read marks build streaks; five
          read marks in a completed week earn full-week recognition. Future days, book-check scores
          and recognition do not change attendance.
        </p>
      </div>
      <Button asChild variant="outline" className="mt-6">
        <Link to="/pace-workspace/members">Open member details</Link>
      </Button>
    </>
  );
}
