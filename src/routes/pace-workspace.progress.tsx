import { createFileRoute } from "@tanstack/react-router";
import { GroupProgress } from "@/components/workspace/progress";
import { headMeta } from "@/lib/curriculum/workspace-rules";

export const Route = createFileRoute("/pace-workspace/progress")({
  head: () =>
    headMeta(
      "Group progress",
      "Follow book completion, weekly attendance trends and reusable book-completion questions.",
    ),
  component: GroupProgress,
});
