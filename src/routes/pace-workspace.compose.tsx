import { createFileRoute } from "@tanstack/react-router";
import { TaskComposer } from "@/components/workspace/composer";
import { headMeta } from "@/lib/curriculum/workspace-rules";

export const Route = createFileRoute("/pace-workspace/compose")({
  head: () =>
    headMeta(
      "Daily tasks and group posts",
      "Prepare reading tasks, attendance reminders, break notices, and book-transition previews.",
    ),
  component: TaskComposer,
});
