import { createFileRoute } from "@tanstack/react-router";
import { WeeklyAttendance } from "@/components/workspace/attendance";
import { headMeta } from "@/lib/curriculum/workspace-rules";

export const Route = createFileRoute("/pace-workspace/attendance")({
  head: () =>
    headMeta(
      "Weekly attendance",
      "Review reading activity by member and export the weekly group report as a PDF.",
    ),
  component: WeeklyAttendance,
});
