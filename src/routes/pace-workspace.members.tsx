import { createFileRoute } from "@tanstack/react-router";
import { MemberRoster } from "@/components/workspace/members";
import { headMeta } from "@/lib/curriculum/workspace-rules";

export const Route = createFileRoute("/pace-workspace/members")({
  head: () =>
    headMeta(
      "Member activity",
      "Review assigned members’ attendance, reading streaks, reflections and book-check results.",
    ),
  component: MemberRoster,
});
